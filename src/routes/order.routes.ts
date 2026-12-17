import { Router } from 'express';
import { z } from 'zod';
import { orderBillingController } from '../controllers/orderBilling.controller';
import { authUserMiddleware } from '../middlewares/authUser.middleware';
import { validateMiddleware } from '../middlewares/validate.middleware';

const router = Router();

const billItemSchema = z.object({
  productId: z.string().min(1),
  variant: z.string().optional(),
  quantity: z.number().int().min(1).max(20),
});

const calculateBillSchema = z.object({
  items: z.array(billItemSchema).min(1),
  shippingState: z.string().min(2).optional(),
  couponCode: z.string().optional(),
});

const checkoutSchema = z.object({
  items: z.array(billItemSchema).min(1),
  shippingAddress: z.object({
    recipientName: z.string().min(2),
    mobileNumber: z.string().min(8),
    street: z.string().min(3),
    landmark: z.string().optional(),
    city: z.string().min(2),
    state: z.string().min(2),
    pincode: z.string().min(3).max(12),
  }),
  billingDetails: z.object({
    billingName: z.string().min(2),
    email: z.string().email(),
    mobileNumber: z.string().min(8),
    billingAddress: z.string().min(5),
    gstin: z.string().max(15).optional(),
  }),
  couponCode: z.string().optional(),
  gateway: z.enum(['stripe', 'cod']).default('stripe'),
});

const sendInvoiceSchema = z
  .object({
    recipientEmail: z.string().email('Valid recipient email is required').optional(),
    email: z.string().email('Valid recipient email is required').optional(),
  })
  .refine((data) => Boolean(data.recipientEmail || data.email), {
    message: 'recipientEmail is required',
  });

// Live bill preview (public or authenticated)
router.post(
  '/calculate-bill',
  validateMiddleware({ body: calculateBillSchema }),
  (req, res, next) => orderBillingController.calculateBill(req, res, next)
);

// Authenticated customer order & billing routes
router.use(authUserMiddleware);

router.get('/', (req, res, next) => orderBillingController.getMyOrders(req, res, next));
router.get('/my-orders', (req, res, next) =>
  orderBillingController.getMyOrders(req, res, next)
);
router.get('/session-status/:sessionId', (req, res, next) =>
  orderBillingController.getSessionStatus(req, res, next)
);
router.get('/:orderId', (req, res, next) =>
  orderBillingController.getMyOrderById(req, res, next)
);

router.post(
  '/checkout',
  validateMiddleware({ body: checkoutSchema }),
  (req, res, next) => orderBillingController.checkout(req, res, next)
);

router.post(
  '/:orderId/send-invoice',
  validateMiddleware({ body: sendInvoiceSchema }),
  (req, res, next) => orderBillingController.sendInvoice(req, res, next)
);

export const orderRoutes = router;
