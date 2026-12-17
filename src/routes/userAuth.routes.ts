import { Request, Router } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { userAuthController } from '../controllers/userAuth.controller';
import { validateMiddleware } from '../middlewares/validate.middleware';

const router = Router();

/**
 * Rate limiter restricting OTP requests to max 3 per 10 minutes per email/IP.
 */
const otpRateLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 3,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req: Request): string => {
    const email =
      typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    return `${req.ip ?? 'unknown'}:${email}`;
  },
  message: {
    success: false,
    message: 'Too many OTP requests. Please wait 10 minutes before trying again.',
  },
});

const sendOtpSchema = z.object({
  email: z.string().email('Valid email address is required'),
  fullName: z.string().min(2).max(120).optional(),
});

const verifyOtpSchema = z.object({
  email: z.string().email('Valid email address is required'),
  otp: z.string().regex(/^\d{6}$/, 'OTP must be a 6-digit numeric code'),
  fullName: z.string().min(2).max(120).optional(),
});

router.post(
  '/send-otp',
  otpRateLimiter,
  validateMiddleware({ body: sendOtpSchema }),
  (req, res, next) => userAuthController.sendOtp(req, res, next)
);

router.post(
  '/verify-otp',
  validateMiddleware({ body: verifyOtpSchema }),
  (req, res, next) => userAuthController.verifyOtp(req, res, next)
);

export const userAuthRoutes = router;
