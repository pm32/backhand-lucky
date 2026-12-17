import mongoose, { Document, Schema, Types } from 'mongoose';

/**
 * Jaipur Journal blog post document interface.
 */
export interface IBlog extends Document {
  _id: Types.ObjectId;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage?: {
    url: string;
    publicId: string;
  };
  authorName: string;
  tags: string[];
  isPublished: boolean;
  publishedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const blogSchema = new Schema<IBlog>(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    excerpt: { type: String, required: true, trim: true, maxlength: 400 },
    content: { type: String, required: true },
    coverImage: {
      url: { type: String },
      publicId: { type: String },
    },
    authorName: { type: String, default: 'Lucky Heritage Editorial' },
    tags: { type: [String], default: [] },
    isPublished: { type: Boolean, default: false, index: true },
    publishedAt: { type: Date },
  },
  { timestamps: true }
);

export const BlogModel = mongoose.model<IBlog>('Blog', blogSchema);
