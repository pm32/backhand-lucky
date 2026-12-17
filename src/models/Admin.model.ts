import mongoose, { Document, Schema, Types } from 'mongoose';

/**
 * Supported administrative roles in the isolated `admins` collection.
 */
export type AdminRole = 'super-admin' | 'manager';

/**
 * Admin document interface (stored separately from Customer `users`).
 */
export interface IAdmin extends Document {
  _id: Types.ObjectId;
  name: string;
  email: string;
  passwordHash: string;
  role: AdminRole;
  permissions: string[];
  isActive: boolean;
  lastLoginAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const adminSchema = new Schema<IAdmin>(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    passwordHash: { type: String, required: true },
    role: {
      type: String,
      enum: ['super-admin', 'manager'],
      default: 'manager',
    },
    permissions: {
      type: [String],
      default: ['products:manage', 'orders:manage', 'editorial:manage', 'users:read'],
    },
    isActive: { type: Boolean, default: true },
    lastLoginAt: { type: Date },
  },
  { timestamps: true, collection: 'admins' }
);

export const AdminModel = mongoose.model<IAdmin>('Admin', adminSchema);
