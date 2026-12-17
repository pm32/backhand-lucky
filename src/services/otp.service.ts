import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { OtpModel, OtpPurpose } from '../models/Otp.model';
import { AppError } from '../middlewares/errorHandler.middleware';

const OTP_EXPIRY_MINUTES = 5;
const MAX_OTP_ATTEMPTS = 5;
const BCRYPT_ROUNDS = 10;

/**
 * Service managing cryptographically secure 6-digit OTP generation, hashing, and verification.
 */
export class OtpService {
  /**
   * Generates a 6-digit OTP, hashes it with bcrypt, and persists it with a 5-minute TTL.
   */
  async createAndStoreOtp(
    email: string,
    purpose: OtpPurpose = 'customer-auth',
    fullName?: string
  ): Promise<string> {
    const normalizedEmail = email.trim().toLowerCase();
    const otp = crypto.randomInt(100000, 1000000).toString();
    const otpHash = await bcrypt.hash(otp, BCRYPT_ROUNDS);
    const expiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);

    // Replace any active OTP for this email & purpose
    await OtpModel.deleteMany({ email: normalizedEmail, purpose });

    await OtpModel.create({
      email: normalizedEmail,
      otpHash,
      purpose,
      fullName,
      attempts: 0,
      expiresAt,
    });

    return otp;
  }

  /**
   * Verifies a submitted 6-digit OTP against the stored hash, enforcing expiry and attempt limits.
   * Returns the optional `fullName` captured when the OTP was requested.
   */
  async verifyOtp(
    email: string,
    otp: string,
    purpose: OtpPurpose = 'customer-auth'
  ): Promise<{ fullName?: string }> {
    const normalizedEmail = email.trim().toLowerCase();
    const record = await OtpModel.findOne({ email: normalizedEmail, purpose });

    if (!record) {
      throw new AppError('OTP has expired or was not requested. Please request a new code.', 400);
    }

    if (record.expiresAt.getTime() < Date.now()) {
      await record.deleteOne();
      throw new AppError('OTP has expired. Please request a new code.', 400);
    }

    if (record.attempts >= MAX_OTP_ATTEMPTS) {
      await record.deleteOne();
      throw new AppError('Too many invalid OTP attempts. Please request a new code.', 429);
    }

    const isMatch = await bcrypt.compare(otp, record.otpHash);
    if (!isMatch) {
      record.attempts += 1;
      await record.save();
      throw new AppError('Invalid verification code. Please try again.', 400);
    }

    const capturedFullName = record.fullName;
    await record.deleteOne();
    return { fullName: capturedFullName };
  }
}

export const otpService = new OtpService();
