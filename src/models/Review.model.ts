import mongoose, { Document, Schema, Types } from 'mongoose';

/**
 * Customer-uploaded review photo stored in Cloudinary.
 */
export interface IReviewImage {
  url: string;
  publicId: string;
}

/**
 * Product Review document interface.
 */
export interface IReview extends Document {
  _id: Types.ObjectId;
  productId: Types.ObjectId;
  userId: Types.ObjectId;
  rating: number;
  title: string;
  comment: string;
  images: IReviewImage[];
  isVerifiedPurchase: boolean;
  isApproved: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const reviewImageSchema = new Schema<IReviewImage>(
  {
    url: { type: String, required: true },
    publicId: { type: String, required: true },
  },
  { _id: false }
);

const reviewSchema = new Schema<IReview>(
  {
    productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    comment: { type: String, required: true, trim: true, maxlength: 1000 },
    images: {
      type: [reviewImageSchema],
      default: [],
      validate: {
        validator: (imgs: IReviewImage[]) => imgs.length <= 4,
        message: 'A review can contain at most 4 images.',
      },
    },
    isVerifiedPurchase: { type: Boolean, default: false },
    isApproved: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

// Enforce one review per customer per product
reviewSchema.index({ productId: 1, userId: 1 }, { unique: true });

export const ReviewModel = mongoose.model<IReview>('Review', reviewSchema);
