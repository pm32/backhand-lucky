import { v2 as cloudinary } from 'cloudinary';
import { env } from './env';

cloudinary.config({
  cloud_name: env.CLOUDINARY_CLOUD_NAME,
  api_key: env.CLOUDINARY_API_KEY,
  api_secret: env.CLOUDINARY_API_SECRET,
  secure: true,
});

/**
 * Standardized Cloudinary folder paths and upload presets for Lucky Heritage Co.
 */
export const CLOUDINARY_FOLDERS = {
  AVATARS: 'lucky-heritage/avatars',
  PRODUCT_IMAGES: 'lucky-heritage/products/images',
  PRODUCT_VIDEOS: 'lucky-heritage/products/videos',
  EDITORIAL: 'lucky-heritage/editorial',
  REVIEWS: 'lucky-heritage/reviews',
} as const;

/**
 * Upload size and MIME constraints.
 */
export const MEDIA_LIMITS = {
  IMAGE_MAX_BYTES: 5 * 1024 * 1024, // 5 MB
  VIDEO_MAX_BYTES: 50 * 1024 * 1024, // 50 MB
  ALLOWED_IMAGE_MIMES: ['image/jpeg', 'image/png', 'image/webp', 'image/avif'] as readonly string[],
  ALLOWED_VIDEO_MIMES: ['video/mp4', 'video/webm', 'video/quicktime'] as readonly string[],
} as const;

export { cloudinary };
