import {
  IBillSummary,
  IBillingDetails,
  IOrder,
  IOrderItem,
  IPaymentInfo,
  IShippingAddressSnapshot,
  OrderStatus,
} from '../models/Order.model';

/**
 * Formatted UK VAT Tax Invoice & Order DTO for API responses and email rendering.
 */
export interface OrderInvoiceDTO {
  id: string;
  orderNumber: string;
  invoiceNumber: string;
  userId: string;
  shippingAddress: IShippingAddressSnapshot;
  billingDetails: IBillingDetails;
  items: IOrderItem[];
  billSummary: IBillSummary;
  payment: {
    gateway: IPaymentInfo['gateway'];
    stripeSessionId?: string;
    stripePaymentIntentId?: string;
    currency: IPaymentInfo['currency'];
    status: IPaymentInfo['status'];
    paidAt?: string;
  };
  orderStatus: OrderStatus;
  vatRate: number;
  currency: 'gbp';
  invoiceSentAt?: string;
  createdAt: string;
}

/**
 * Live bill preview DTO returned by `/api/v1/orders/calculate-bill`.
 */
export interface BillPreviewDTO {
  items: IOrderItem[];
  billSummary: IBillSummary;
  vatRate: number;
  currency: 'gbp';
  freeShippingThreshold: number;
  amountForFreeShipping: number;
}

/**
 * ViewModel responsible for formatting Order & UK VAT Invoice payloads.
 */
export class OrderInvoiceViewModel {
  /**
   * Formats a persisted `IOrder` document into `OrderInvoiceDTO`.
   */
  static toDTO(order: IOrder): OrderInvoiceDTO {
    return {
      id: order._id.toString(),
      orderNumber: order.orderNumber,
      invoiceNumber: order.invoiceNumber,
      userId: order.userId.toString(),
      shippingAddress: order.shippingAddress,
      billingDetails: order.billingDetails,
      items: order.items,
      billSummary: order.billSummary,
      payment: {
        gateway: order.payment.gateway,
        stripeSessionId: order.payment.stripeSessionId,
        stripePaymentIntentId: order.payment.stripePaymentIntentId,
        currency: order.payment.currency ?? 'gbp',
        status: order.payment.status,
        paidAt: order.payment.paidAt?.toISOString(),
      },
      orderStatus: order.orderStatus,
      vatRate: 20,
      currency: 'gbp',
      invoiceSentAt: order.invoiceSentAt?.toISOString(),
      createdAt: order.createdAt.toISOString(),
    };
  }

  /**
   * Formats a live bill calculation into `BillPreviewDTO`.
   */
  static toBillPreviewDTO(
    items: IOrderItem[],
    billSummary: IBillSummary,
    freeShippingThreshold = 100
  ): BillPreviewDTO {
    const subtotalAfterDiscount =
      billSummary.itemsMrpTotal - billSummary.productDiscountTotal - billSummary.couponDiscount;
    const amountForFreeShipping = Math.max(0, Number((freeShippingThreshold - subtotalAfterDiscount).toFixed(2)));

    return {
      items,
      billSummary,
      vatRate: 20,
      currency: 'gbp',
      freeShippingThreshold,
      amountForFreeShipping,
    };
  }
}
