import mongoose, { Document, Schema, Types } from 'mongoose';

/**
 * Lookbook & artisan gallery item document interface.
 */
export interface IGallery extends Document {
  _id: Types.ObjectId;
  title: string;
  caption?: string;
  category: 'lookbook' | 'artisans' | 'jaipur-studio' | 'campaigns';
  mediaType: 'image' | 'video';
  media: {
    url: string;
    publicId: string;
    thumbnailUrl?: string;
  };
  linkedProductIds: Types.ObjectId[];
  isFeatured: boolean;
  displayOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const gallerySchema = new Schema<IGallery>(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    caption: { type: String, trim: true, maxlength: 500 },
    category: {
      type: String,
      enum: ['lookbook', 'artisans', 'jaipur-studio', 'campaigns'],
      default: 'lookbook',
      index: true,
    },
    mediaType: {
      type: String,
      enum: ['image', 'video'],
      default: 'image',
    },
    media: {
      url: { type: String, required: true },
      publicId: { type: String, required: true },
      thumbnailUrl: { type: String },
    },
    linkedProductIds: [{ type: Schema.Types.ObjectId, ref: 'Product' }],
    isFeatured: { type: Boolean, default: false },
    displayOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const GalleryModel = mongoose.model<IGallery>('Gallery', gallerySchema);
