import Stripe from 'stripe';
import { env } from './env';

/**
 * Initialized Stripe Node SDK client pinned to the current API version.
 */
export const stripeClient = new Stripe(env.STRIPE_SECRET_KEY, {
  apiVersion: '2026-11-18.endive',
});
