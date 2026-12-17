import crypto from 'crypto';
import Stripe from 'stripe';
import { env } from '../config/env';
import { stripeClient } from '../config/stripe';
import {
  IBillSummary,
  IBillingDetails,
  IOrderItem,
  IShippingAddressSnapshot,
  OrderModel,
  OrderStatus,
} from '../models/Order.model';
import { ProductModel } from '../models/Product.model';
import { UserModel } from '../models/User.model';
import {
  BillPreviewDTO,
  OrderInvoiceDTO,
  OrderInvoiceViewModel,
} from '../viewmodels/OrderInvoice.viewmodel';
import { AdminViewModel, DashboardStatsDTO } from '../viewmodels/Admin.viewmodel';
import { AppError } from '../middlewares/errorHandler.middleware';
import { brevoEmailService } from './brevoEmail.service';

const FREE_SHIPPING_THRESHOLD = 100;
const STANDARD_SHIPPING_FEE = 5;
const UK_STANDARD_VAT_RATE = 20;

/**
 * Line-item input for bill calculation and checkout.
 */
export interface BillItemInput {
  productId: string;
  variant?: string;
  quantity: number;
}

/**
 * Payload for checkout session creation.
 */
export interface CheckoutInput {
  items: BillItemInput[];
  shippingAddress: IShippingAddressSnapshot;
  billingDetails: IBillingDetails;
  couponCode?: string;
  gateway?: 'stripe' | 'cod';
}

/**
 * Service handling UK VAT bill calculation, Stripe Checkout & Webhooks, stock updates, and invoice emails.
 */
export class BillingOrderService {
  /**
   * Computes promo coupon discount based on subtotal after product discounts (GBP).
   */
  private computeCouponDiscount(subtotalAfterProductDiscount: number, couponCode?: string): {
    normalizedCode?: string;
    discount: number;
  } {
    if (!couponCode?.trim()) {
      return { discount: 0 };
    }

    const code = couponCode.trim().toUpperCase();
    if (code === 'JAIPUR10') {
      return {
        normalizedCode: code,
        discount: Number((subtotalAfterProductDiscount * 0.1).toFixed(2)),
      };
    }
    if (code === 'HERITAGE20') {
      if (subtotalAfterProductDiscount < 150) {
        throw new AppError('Coupon HERITAGE20 requires a minimum order of £150.00.', 400);
      }
      return {
        normalizedCode: code,
        discount: 20,
      };
    }

    throw new AppError(`Invalid or expired promo code: ${code}`, 400);
  }

  /**
   * Calculates itemized UK 20% Standard VAT, discounts, and GBP shipping.
   */
  async calculateBill(
    itemsInput: BillItemInput[],
    _shippingState?: string,
    couponCode?: string
  ): Promise<BillPreviewDTO> {
    if (itemsInput.length === 0) {
      throw new AppError('At least one item is required to calculate the bill.', 400);
    }

    const productIds = itemsInput.map((i) => i.productId);
    const products = await ProductModel.find({ _id: { $in: productIds }, isActive: true });
    const productMap = new Map(products.map((p) => [p._id.toString(), p]));

    let itemsMrpTotal = 0;
    let productDiscountTotal = 0;

    const baseLineItems: Array<{
      productId: typeof products[number]['_id'];
      title: string;
      sku: string;
      image?: string;
      variant?: string;
      quantity: number;
      unitMrp: number;
      discountPercent: number;
      unitSellingPrice: number;
      taxRate: number;
      lineSubtotal: number;
    }> = [];

    for (const input of itemsInput) {
      const product = productMap.get(input.productId);
      if (!product) {
        throw new AppError(`Product ${input.productId} not found or unavailable.`, 404);
      }
      if (product.stock < input.quantity) {
        throw new AppError(
          `Insufficient stock for "${product.title}". Available: ${product.stock}.`,
          400
        );
      }

      const unitMrp = product.price;
      const unitSellingPrice = product.finalPrice;
      const lineMrp = unitMrp * input.quantity;
      const lineSubtotal = unitSellingPrice * input.quantity;

      itemsMrpTotal += lineMrp;
      productDiscountTotal += lineMrp - lineSubtotal;

      const primaryImage =
        product.images.find((img) => img.isPrimary)?.url ?? product.images[0]?.url;

      baseLineItems.push({
        productId: product._id,
        title: product.title,
        sku: product.sku,
        image: primaryImage,
        variant: input.variant,
        quantity: input.quantity,
        unitMrp,
        discountPercent: product.discountPercent,
        unitSellingPrice,
        taxRate: UK_STANDARD_VAT_RATE,
        lineSubtotal,
      });
    }

    itemsMrpTotal = Number(itemsMrpTotal.toFixed(2));
    productDiscountTotal = Number(productDiscountTotal.toFixed(2));

    const subtotalAfterProductDiscount = Number((itemsMrpTotal - productDiscountTotal).toFixed(2));
    const { normalizedCode, discount: couponDiscount } = this.computeCouponDiscount(
      subtotalAfterProductDiscount,
      couponCode
    );

    const netAmount = Math.max(0, Number((subtotalAfterProductDiscount - couponDiscount).toFixed(2)));
    const discountRatio =
      subtotalAfterProductDiscount > 0 ? netAmount / subtotalAfterProductDiscount : 1;

    let vatAmount = 0;
    const orderItems: IOrderItem[] = baseLineItems.map((item) => {
      const apportionedNet = item.lineSubtotal * discountRatio;
      const lineTaxAmount = Number(((apportionedNet * UK_STANDARD_VAT_RATE) / 100).toFixed(2));
      vatAmount += lineTaxAmount;

      return {
        productId: item.productId,
        title: item.title,
        sku: item.sku,
        image: item.image,
        variant: item.variant,
        quantity: item.quantity,
        unitMrp: item.unitMrp,
        discountPercent: item.discountPercent,
        unitSellingPrice: item.unitSellingPrice,
        taxRate: UK_STANDARD_VAT_RATE,
        lineTaxAmount,
        lineTotal: Number((apportionedNet + lineTaxAmount).toFixed(2)),
      };
    });

    vatAmount = Number(vatAmount.toFixed(2));
    const shippingFee = netAmount >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
    const grandTotal = Number((netAmount + vatAmount + shippingFee).toFixed(2));

    const billSummary: IBillSummary = {
      itemsMrpTotal,
      productDiscountTotal,
      couponCode: normalizedCode,
      couponDiscount,
      netAmount,
      vatAmount,
      shippingFee,
      grandTotal,
    };

    return OrderInvoiceViewModel.toBillPreviewDTO(orderItems, billSummary, FREE_SHIPPING_THRESHOLD);
  }

  /**
   * Generates sequential-like unique Order & Tax Invoice numbers.
   */
  private generateOrderIdentifiers(): { orderNumber: string; invoiceNumber: string } {
    const year = new Date().getFullYear();
    const randomSuffix = crypto.randomInt(100000, 999999).toString();
    return {
      orderNumber: `LHC-${year}-${randomSuffix}`,
      invoiceNumber: `INV-${year}-${randomSuffix}`,
    };
  }

  /**
   * Creates a pending Order in MongoDB (GBP) and a Stripe Checkout Session when gateway is `stripe`.
   */
  async createCheckoutSession(userId: string, input: CheckoutInput) {
    const preview = await this.calculateBill(
      input.items,
      input.shippingAddress.state,
      input.couponCode
    );

    const gateway = input.gateway ?? 'stripe';
    const { orderNumber, invoiceNumber } = this.generateOrderIdentifiers();

    const order = await OrderModel.create({
      orderNumber,
      invoiceNumber,
      userId,
      shippingAddress: input.shippingAddress,
      billingDetails: input.billingDetails,
      items: preview.items,
      billSummary: preview.billSummary,
      payment: {
        gateway,
        currency: env.CURRENCY,
        status: 'pending',
      },
      orderStatus: 'placed',
    });

    if (gateway === 'cod') {
      return {
        sessionId: undefined,
        checkoutUrl: undefined,
        order: OrderInvoiceViewModel.toDTO(order),
      };
    }

    const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = preview.items.map((item) => ({
      price_data: {
        currency: 'gbp',
        product_data: {
          name: item.variant ? `${item.title} (${item.variant})` : item.title,
          ...(item.image ? { images: [item.image] } : {}),
        },
        unit_amount: Math.round((item.lineTotal / item.quantity) * 100),
      },
      quantity: item.quantity,
    }));

    if (preview.billSummary.shippingFee > 0) {
      lineItems.push({
        price_data: {
          currency: 'gbp',
          product_data: {
            name: 'UK Standard Delivery',
          },
          unit_amount: Math.round(preview.billSummary.shippingFee * 100),
        },
        quantity: 1,
      });
    }

    const session = await stripeClient.checkout.sessions.create({
      mode: 'payment',
      line_items: lineItems,
      customer_email: input.billingDetails.email,
      metadata: {
        orderId: order._id.toString(),
        orderNumber,
      },
      success_url: `${env.CLIENT_URL}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${env.CLIENT_URL}/checkout`,
    });

    order.payment.stripeSessionId = session.id;
    await order.save();

    return {
      sessionId: session.id,
      checkoutUrl: session.url,
      order: OrderInvoiceViewModel.toDTO(order),
    };
  }

  /**
   * Verifies Stripe webhook signature and processes `checkout.session.completed` idempotently.
   */
  async handleStripeWebhook(rawBody: Buffer, signature: string) {
    if (!signature) {
      throw new AppError('Missing stripe-signature header.', 400);
    }

    let event: Stripe.Event;
    try {
      event = stripeClient.webhooks.constructEvent(rawBody, signature, env.STRIPE_WEBHOOK_SECRET);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Invalid Stripe webhook signature.';
      throw new AppError(`Webhook signature verification failed: ${message}`, 400);
    }

    if (event.type === 'checkout.session.completed') {
      const session = event.data.object as Stripe.Checkout.Session;
      const orderId = session.metadata?.orderId;

      const order = orderId
        ? await OrderModel.findById(orderId)
        : await OrderModel.findOne({ 'payment.stripeSessionId': session.id });

      if (!order) {
        return { received: true, ignored: true };
      }

      // Idempotency guard: skip if already marked paid
      if (order.payment.status === 'paid') {
        return { received: true, alreadyProcessed: true };
      }

      // Atomically decrement product stock
      for (const item of order.items) {
        const updated = await ProductModel.findOneAndUpdate(
          { _id: item.productId, stock: { $gte: item.quantity } },
          { $inc: { stock: -item.quantity } },
          { new: true }
        );
        if (!updated) {
          throw new AppError(
            `Stock depleted for "${item.title}" during Stripe webhook fulfillment.`,
            409
          );
        }
      }

      order.payment.stripeSessionId = session.id;
      order.payment.stripePaymentIntentId =
        typeof session.payment_intent === 'string'
          ? session.payment_intent
          : session.payment_intent?.id;
      order.payment.status = 'paid';
      order.payment.paidAt = new Date();
      order.orderStatus = 'confirmed';
      await order.save();

      // Clear customer cart
      await UserModel.findByIdAndUpdate(order.userId, { $set: { cart: [] } });

      const invoiceDTO = OrderInvoiceViewModel.toDTO(order);

      // Automatically email itemized UK VAT invoice via Brevo
      try {
        await brevoEmailService.sendOrderInvoiceEmail({
          toEmail: order.billingDetails.email,
          invoice: invoiceDTO,
        });
        order.invoiceSentAt = new Date();
        await order.save();
      } catch (emailErr) {
        console.error('Failed to send automated UK VAT invoice email:', emailErr);
      }
    } else if (event.type === 'checkout.session.expired') {
      const session = event.data.object as Stripe.Checkout.Session;
      const order = await OrderModel.findOne({ 'payment.stripeSessionId': session.id });
      if (order && order.payment.status === 'pending') {
        order.payment.status = 'failed';
        await order.save();
      }
    }

    return { received: true, eventType: event.type };
  }

  /**
   * Retrieves Stripe Checkout Session status and matching MongoDB order for `/checkout/success`.
   */
  async getSessionStatus(sessionId: string, userId?: string) {
    const session = await stripeClient.checkout.sessions.retrieve(sessionId);
    const order = await OrderModel.findOne({ 'payment.stripeSessionId': sessionId });

    if (order && userId && order.userId.toString() !== userId) {
      throw new AppError('You are not authorized to access this order.', 403);
    }

    return {
      sessionId: session.id,
      status: session.status,
      paymentStatus: session.payment_status,
      order: order ? OrderInvoiceViewModel.toDTO(order) : null,
    };
  }

  /**
   * On-demand invoice email forwarding to any specified email address.
   */
  async sendInvoiceToEmail(
    orderId: string,
    targetEmail: string,
    requesterUserId?: string,
    isAdmin = false
  ): Promise<OrderInvoiceDTO> {
    const order = await OrderModel.findById(orderId);
    if (!order) {
      throw new AppError('Order not found.', 404);
    }

    if (!isAdmin && order.userId.toString() !== requesterUserId) {
      throw new AppError('You are not authorized to access this order.', 403);
    }

    const resolvedEmail = (targetEmail?.trim() || order.billingDetails.email).toLowerCase();
    const invoiceDTO = OrderInvoiceViewModel.toDTO(order);
    await brevoEmailService.sendOrderInvoiceEmail({
      toEmail: resolvedEmail,
      invoice: invoiceDTO,
    });

    order.invoiceSentAt = new Date();
    await order.save();
    invoiceDTO.invoiceSentAt = order.invoiceSentAt.toISOString();

    return invoiceDTO;
  }

  /**
   * Lists orders belonging to a specific customer.
   */
  async getUserOrders(userId: string): Promise<OrderInvoiceDTO[]> {
    const orders = await OrderModel.find({ userId }).sort({ createdAt: -1 });
    return orders.map((o) => OrderInvoiceViewModel.toDTO(o));
  }

  /**
   * Retrieves a single order for a customer.
   */
  async getOrderById(orderId: string, userId: string): Promise<OrderInvoiceDTO> {
    const order = await OrderModel.findOne({ _id: orderId, userId });
    if (!order) throw new AppError('Order not found.', 404);
    return OrderInvoiceViewModel.toDTO(order);
  }

  /**
   * Admin: lists all orders with pagination and optional status filter.
   */
  async listAllOrdersForAdmin(page = 1, limit = 20, status?: OrderStatus) {
    const skip = (page - 1) * limit;
    const filter: Record<string, unknown> = {};
    if (status) filter.orderStatus = status;

    const [orders, total] = await Promise.all([
      OrderModel.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      OrderModel.countDocuments(filter),
    ]);

    return {
      items: orders.map((o) => OrderInvoiceViewModel.toDTO(o)),
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  /**
   * Admin: updates order fulfillment status.
   */
  async updateOrderStatus(orderId: string, status: OrderStatus): Promise<OrderInvoiceDTO> {
    const order = await OrderModel.findByIdAndUpdate(
      orderId,
      { orderStatus: status },
      { new: true }
    );
    if (!order) throw new AppError('Order not found.', 404);
    return OrderInvoiceViewModel.toDTO(order);
  }

  /**
   * Admin: computes dashboard analytics (revenue, orders, active users, low-stock alerts).
   */
  async getDashboardStats(): Promise<DashboardStatsDTO> {
    const [revenueAgg, totalOrders, paidOrders, activeCustomers, totalProducts, lowStock] =
      await Promise.all([
        OrderModel.aggregate<{ totalRevenue: number }>([
          { $match: { 'payment.status': 'paid' } },
          { $group: { _id: null, totalRevenue: { $sum: '$billSummary.grandTotal' } } },
        ]),
        OrderModel.countDocuments(),
        OrderModel.countDocuments({ 'payment.status': 'paid' }),
        UserModel.countDocuments({ isActive: true }),
        ProductModel.countDocuments({ isActive: true }),
        ProductModel.find({ isActive: true, stock: { $lte: 5 } })
          .select('title sku stock category')
          .sort({ stock: 1 })
          .limit(10),
      ]);

    return AdminViewModel.toDashboardStatsDTO({
      totalRevenue: revenueAgg[0]?.totalRevenue ?? 0,
      totalOrders,
      paidOrders,
      activeCustomers,
      totalProducts,
      lowStockAlerts: lowStock.map((p) => ({
        id: p._id.toString(),
        title: p.title,
        sku: p.sku,
        stock: p.stock,
        category: p.category,
      })),
    });
  }
}

export const billingOrderService = new BillingOrderService();
