import jwt, { SignOptions } from 'jsonwebtoken';
import { env } from '../config/env';
import { UserModel } from '../models/User.model';
import { UserProfileDTO, UserViewModel } from '../viewmodels/User.viewmodel';
import { AppError } from '../middlewares/errorHandler.middleware';
import { brevoEmailService } from './brevoEmail.service';
import { otpService } from './otp.service';

/**
 * Customer JWT payload structure.
 */
export interface UserJwtPayload {
  sub: string;
  email: string;
  type: 'user';
}

/**
 * Response returned upon successful customer OTP verification.
 */
export interface UserAuthResponse {
  token: string;
  user: UserProfileDTO;
  isNewUser: boolean;
}

/**
 * Service handling Customer Email + OTP authentication and JWT issuance.
 */
export class UserAuthService {
  /**
   * Generates a 6-digit OTP and dispatches the branded Lucky Heritage Co. email via Brevo.
   */
  async sendLoginOtp(email: string, fullName?: string): Promise<void> {
    const normalizedEmail = email.trim().toLowerCase();
    const existingUser = await UserModel.findOne({ email: normalizedEmail });

    if (existingUser && !existingUser.isActive) {
      throw new AppError('Your account has been suspended. Please contact support.', 403);
    }

    const otp = await otpService.createAndStoreOtp(
      normalizedEmail,
      'customer-auth',
      fullName ?? existingUser?.fullName
    );

    await brevoEmailService.sendOtpEmail({
      toEmail: normalizedEmail,
      fullName: fullName ?? existingUser?.fullName,
      otp,
    });
  }

  /**
   * Verifies the 6-digit OTP, creates a new customer account if needed, and issues a Customer JWT.
   */
  async verifyLoginOtp(
    email: string,
    otp: string,
    fullName?: string
  ): Promise<UserAuthResponse> {
    const normalizedEmail = email.trim().toLowerCase();
    const { fullName: storedName } = await otpService.verifyOtp(
      normalizedEmail,
      otp,
      'customer-auth'
    );

    let user = await UserModel.findOne({ email: normalizedEmail });
    let isNewUser = false;

    if (!user) {
      isNewUser = true;
      const derivedName =
        fullName?.trim() || storedName?.trim() || normalizedEmail.split('@')[0] || 'Patron';
      user = await UserModel.create({
        fullName: derivedName,
        email: normalizedEmail,
        isEmailVerified: true,
        isActive: true,
        lastLoginAt: new Date(),
      });
    } else {
      if (!user.isActive) {
        throw new AppError('Your account has been suspended. Please contact support.', 403);
      }
      user.isEmailVerified = true;
      user.lastLoginAt = new Date();
      if (fullName?.trim() && !user.fullName) {
        user.fullName = fullName.trim();
      }
      await user.save();
    }

    const payload: UserJwtPayload = {
      sub: user._id.toString(),
      email: user.email,
      type: 'user',
    };

    const signOptions: SignOptions = {
      expiresIn: env.JWT_USER_EXPIRES_IN as SignOptions['expiresIn'],
    };

    const token = jwt.sign(payload, env.JWT_USER_SECRET, signOptions);

    return {
      token,
      user: UserViewModel.toProfileDTO(user),
      isNewUser,
    };
  }
}

export const userAuthService = new UserAuthService();
