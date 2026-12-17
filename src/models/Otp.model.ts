import mongoose, { Document, Schema, Types } from 'mongoose';

/**
 * Supported OTP verification purposes.
 */
export type OtpPurpose = 'customer-auth';

/**
 * TTL-indexed OTP document interface.
 */
export interface IOtp extends Document {
  _id: Types.ObjectId;
  email: string;
  otpHash: string;
  purpose: OtpPurpose;
  fullName?: string;
  attempts: number;
  expiresAt: Date;
  createdAt: Date;
}

const otpSchema = new Schema<IOtp>(
  {
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    otpHash: { type: String, required: true },
    purpose: {
      type: String,
      enum: ['customer-auth'],
      default: 'customer-auth',
    },
    fullName: { type: String, trim: true },
    attempts: { type: Number, default: 0 },
    expiresAt: {
      type: Date,
      required: true,
      index: { expireAfterSeconds: 0 }, // MongoDB TTL auto-cleanup at expiresAt
    },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const OtpModel = mongoose.model<IOtp>('Otp', otpSchema);
