import { NextFunction, Request, Response } from 'express';
import { OrderStatus } from '../models/Order.model';
import { AuthenticatedUserRequest } from '../middlewares/authUser.middleware';
import {
  BillItemInput,
  billingOrderService,
  CheckoutInput,
} from '../services/billingOrder.service';

/**
 * Thin HTTP controller for Billing Calculation, Stripe Checkout, Webhooks, and Invoices.
 */
export class OrderBillingController {
  /**
   * POST /api/v1/orders/calculate-bill
   */
  async calculateBill(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { items, shippingState, couponCode } = req.body as {
        items: BillItemInput[];
        shippingState?: string;
        couponCode?: string;
      };
      const bill = await billingOrderService.calculateBill(items, shippingState, couponCode);
      res.status(200).json({
        success: true,
        message: 'Bill calculated successfully.',
        data: bill,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/v1/orders/checkout
   */
  async checkout(req: AuthenticatedUserRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await billingOrderService.createCheckoutSession(
        req.userId!,
        req.body as CheckoutInput
      );
      res.status(201).json({
        success: true,
        message: 'Stripe checkout session initialized.',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/orders/session-status/:sessionId
   */
  async getSessionStatus(
    req: AuthenticatedUserRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const result = await billingOrderService.getSessionStatus(
        String(req.params.sessionId),
        req.userId
      );
      res.status(200).json({
        success: true,
        message: 'Stripe checkout session status retrieved.',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/v1/webhooks/stripe
   */
  async handleStripeWebhook(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const signature = req.headers['stripe-signature'];
      const signatureStr = Array.isArray(signature) ? signature[0] : (signature ?? '');
      const result = await billingOrderService.handleStripeWebhook(
        req.body as Buffer,
        signatureStr
      );
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/v1/orders/:orderId/send-invoice
   */
  async sendInvoice(
    req: AuthenticatedUserRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { recipientEmail, email } = req.body as {
        recipientEmail?: string;
        email?: string;
      };
      const targetEmail = (recipientEmail ?? email ?? '').trim();
      const invoice = await billingOrderService.sendInvoiceToEmail(
        String(req.params.orderId),
        targetEmail,
        req.userId,
        false
      );
      res.status(200).json({
        success: true,
        message: `Tax Invoice forwarded to ${targetEmail}.`,
        data: invoice,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/orders
   */
  async getMyOrders(
    req: AuthenticatedUserRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const orders = await billingOrderService.getUserOrders(req.userId!);
      res.status(200).json({
        success: true,
        message: 'Orders retrieved.',
        data: orders,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/orders/:orderId
   */
  async getMyOrderById(
    req: AuthenticatedUserRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const order = await billingOrderService.getOrderById(String(req.params.orderId), req.userId!);
      res.status(200).json({
        success: true,
        message: 'Order retrieved.',
        data: order,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Admin: GET /api/v1/admin/dashboard/stats
   */
  async adminDashboardStats(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const stats = await billingOrderService.getDashboardStats();
      res.status(200).json({
        success: true,
        message: 'Dashboard analytics retrieved.',
        data: stats,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Admin: GET /api/v1/admin/orders
   */
  async adminListOrders(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const page = req.query.page ? Number(req.query.page) : 1;
      const limit = req.query.limit ? Number(req.query.limit) : 20;
      const status = req.query.status as OrderStatus | undefined;
      const result = await billingOrderService.listAllOrdersForAdmin(page, limit, status);
      res.status(200).json({
        success: true,
        message: 'Orders retrieved.',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Admin: PATCH /api/v1/admin/orders/:id/status
   */
  async adminUpdateOrderStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { orderStatus } = req.body as { orderStatus: OrderStatus };
      const order = await billingOrderService.updateOrderStatus(String(req.params.id), orderStatus);
      res.status(200).json({
        success: true,
        message: 'Order status updated.',
        data: order,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Admin: POST /api/v1/admin/orders/:id/resend-invoice
   */
  async adminResendInvoice(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { email } = req.body as { email?: string };
      const existing = await billingOrderService.sendInvoiceToEmail(
        String(req.params.id),
        email ?? '',
        undefined,
        true
      );
      res.status(200).json({
        success: true,
        message: 'Tax Invoice resent successfully.',
        data: existing,
      });
    } catch (error) {
      next(error);
    }
  }
}

export const orderBillingController = new OrderBillingController();
