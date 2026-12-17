import mongoose, { Document, Schema, Types } from 'mongoose';

/**
 * Product catalog categories for Lucky Heritage Co.
 */
export type ProductCategory = 'jewellery' | 'tote-bags' | 'charms';

/**
 * Traditional Jaipuri & artisanal motifs.
 */
export type ProductMotif = 'elephant' | 'peacock' | 'lotus' | 'evil-eye' | 'tree-of-life';

/**
 * Product image metadata stored in Cloudinary.
 */
export interface IProductImage {
  url: string;
  publicId: string;
  alt?: string;
  isPrimary: boolean;
}

/**
 * Product 360-degree showcase video metadata stored in Cloudinary.
 */
export interface IProductVideo {
  url: string;
  publicId: string;
  thumbnailUrl?: string;
  duration?: number;
}

/**
 * Optional product variant (e.g., Finish, Size, Color).
 */
export interface IProductVariant {
  name: string;
  value: string;
  stock: number;
}

/**
 * Product document interface.
 */
export interface IProduct extends Document {
  _id: Types.ObjectId;
  title: string;
  slug: string;
  sku: string;
  description: string;
  craftStory?: string;
  category: ProductCategory;
  motifs: ProductMotif[];
  images: IProductImage[];
  videos: IProductVideo[];
  price: number;
  discountPercent: number;
  finalPrice: number;
  taxRate: number;
  isFeatured: boolean;
  stock: number;
  variants: IProductVariant[];
  averageRating: number;
  reviewCount: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const productImageSchema = new Schema<IProductImage>(
  {
    url: { type: String, required: true },
    publicId: { type: String, required: true },
    alt: { type: String, trim: true },
    isPrimary: { type: Boolean, default: false },
  },
  { _id: false }
);

const productVideoSchema = new Schema<IProductVideo>(
  {
    url: { type: String, required: true },
    publicId: { type: String, required: true },
    thumbnailUrl: { type: String },
    duration: { type: Number },
  },
  { _id: false }
);

const productVariantSchema = new Schema<IProductVariant>(
  {
    name: { type: String, required: true, trim: true },
    value: { type: String, required: true, trim: true },
    stock: { type: Number, required: true, min: 0, default: 0 },
  },
  { _id: false }
);

const productSchema = new Schema<IProduct>(
  {
    title: { type: String, required: true, trim: true, maxlength: 180 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    sku: { type: String, required: true, unique: true, uppercase: true, trim: true },
    description: { type: String, required: true, trim: true },
    craftStory: { type: String, trim: true },
    category: {
      type: String,
      enum: ['jewellery', 'tote-bags', 'charms'],
      required: true,
      index: true,
    },
    motifs: {
      type: [String],
      enum: ['elephant', 'peacock', 'lotus', 'evil-eye', 'tree-of-life'],
      default: [],
      index: true,
    },
    images: { type: [productImageSchema], default: [] },
    videos: { type: [productVideoSchema], default: [] },
    price: { type: Number, required: true, min: 0 },
    discountPercent: { type: Number, default: 0, min: 0, max: 90 },
    finalPrice: { type: Number, required: true, min: 0 },
    taxRate: { type: Number, default: 3, min: 0, max: 28 },
    isFeatured: { type: Boolean, default: false, index: true },
    stock: { type: Number, required: true, min: 0, default: 0 },
    variants: { type: [productVariantSchema], default: [] },
    averageRating: { type: Number, default: 0, min: 0, max: 5 },
    reviewCount: { type: Number, default: 0, min: 0 },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

productSchema.index({ title: 'text', description: 'text', craftStory: 'text' });

/**
 * Pre-validate hook to auto-compute `finalPrice` and default `taxRate` by category.
 */
productSchema.pre('validate', function (next) {
  if (typeof this.price === 'number') {
    const discount = typeof this.discountPercent === 'number' ? this.discountPercent : 0;
    this.finalPrice = Math.round(this.price * (1 - discount / 100));
  }
  if (this.isNew && this.taxRate === undefined) {
    this.taxRate = this.category === 'jewellery' ? 3 : 12;
  }
  next();
});

export const ProductModel = mongoose.model<IProduct>('Product', productSchema);
