import express, { Router } from 'express';
import { orderBillingController } from '../controllers/orderBilling.controller';

const router = Router();

/**
 * Stripe webhook endpoint requiring raw Buffer body for signature verification.
 */
router.post(
  '/stripe',
  express.raw({ type: 'application/json' }),
  (req, res, next) => orderBillingController.handleStripeWebhook(req, res, next)
);

export const webhookRoutes = router;
