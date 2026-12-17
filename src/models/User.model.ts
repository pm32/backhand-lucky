import mongoose, { Document, Schema, Types } from 'mongoose';

/**
 * Cloudinary media reference for a user's profile avatar.
 */
export interface IProfileImage {
  url: string;
  publicId: string;
}

/**
 * Saved customer shipping/billing address subdocument.
 */
export interface IAddress {
  _id: Types.ObjectId;
  label: 'Home' | 'Work' | 'Other';
  recipientName: string;
  mobileNumber: string;
  street: string;
  landmark?: string;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
}

/**
 * Persistent server-side shopping cart item subdocument.
 */
export interface ICartItem {
  productId: Types.ObjectId;
  variant?: string;
  quantity: number;
}

/**
 * Optional B2B GST billing preferences for a customer.
 */
export interface IBillingPreferences {
  gstin?: string;
  companyName?: string;
}

/**
 * Customer User document interface.
 */
export interface IUser extends Document {
  _id: Types.ObjectId;
  fullName: string;
  email: string;
  mobileNumber?: string;
  profileImage?: IProfileImage;
  addresses: Types.DocumentArray<IAddress & Document>;
  cart: ICartItem[];
  likedProducts: Types.ObjectId[];
  billingPreferences?: IBillingPreferences;
  isEmailVerified: boolean;
  isActive: boolean;
  lastLoginAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const addressSchema = new Schema<IAddress>(
  {
    label: {
      type: String,
      enum: ['Home', 'Work', 'Other'],
      default: 'Home',
    },
    recipientName: { type: String, required: true, trim: true },
    mobileNumber: { type: String, required: true, trim: true },
    street: { type: String, required: true, trim: true },
    landmark: { type: String, trim: true },
    city: { type: String, required: true, trim: true },
    state: { type: String, required: true, trim: true },
    pincode: { type: String, required: true, trim: true },
    isDefault: { type: Boolean, default: false },
  },
  { _id: true }
);

const cartItemSchema = new Schema<ICartItem>(
  {
    productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    variant: { type: String, trim: true },
    quantity: { type: Number, required: true, min: 1, max: 20, default: 1 },
  },
  { _id: false }
);

const userSchema = new Schema<IUser>(
  {
    fullName: { type: String, required: true, trim: true, maxlength: 120 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    mobileNumber: { type: String, trim: true },
    profileImage: {
      url: { type: String },
      publicId: { type: String },
    },
    addresses: { type: [addressSchema], default: [] },
    cart: { type: [cartItemSchema], default: [] },
    likedProducts: [{ type: Schema.Types.ObjectId, ref: 'Product' }],
    billingPreferences: {
      gstin: { type: String, trim: true, uppercase: true },
      companyName: { type: String, trim: true },
    },
    isEmailVerified: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    lastLoginAt: { type: Date },
  },
  { timestamps: true }
);

export const UserModel = mongoose.model<IUser>('User', userSchema);
