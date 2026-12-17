import { NextFunction, Request, Response } from 'express';
import { userAuthService } from '../services/userAuth.service';

/**
 * Thin HTTP controller for Customer Email + OTP authentication.
 */
export class UserAuthController {
  /**
   * POST /api/v1/auth/user/send-otp
   */
  async sendOtp(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { email, fullName } = req.body as { email: string; fullName?: string };
      await userAuthService.sendLoginOtp(email, fullName);

      res.status(200).json({
        success: true,
        message: 'Verification OTP sent to your email address.',
        data: { email: email.trim().toLowerCase(), expiresInSeconds: 300 },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/v1/auth/user/verify-otp
   */
  async verifyOtp(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { email, otp, fullName } = req.body as {
        email: string;
        otp: string;
        fullName?: string;
      };
      const result = await userAuthService.verifyLoginOtp(email, otp, fullName);

      res.status(200).json({
        success: true,
        message: result.isNewUser
          ? 'Welcome to Lucky Heritage Co.! Account created.'
          : 'Signed in successfully.',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }
}

export const userAuthController = new UserAuthController();
