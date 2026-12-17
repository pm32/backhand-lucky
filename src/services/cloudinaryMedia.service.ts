import { UploadApiResponse } from 'cloudinary';
import { cloudinary, CLOUDINARY_FOLDERS } from '../config/cloudinary';
import { AppError } from '../middlewares/errorHandler.middleware';

/**
 * Standardized uploaded media asset result.
 */
export interface UploadedMediaResult {
  url: string;
  publicId: string;
  resourceType: 'image' | 'video';
  thumbnailUrl?: string;
  duration?: number;
}

/**
 * Service handling Cloudinary media uploads and deletions for avatars, products, and editorial content.
 */
export class CloudinaryMediaService {
  /**
   * Streams a Multer file buffer directly to Cloudinary.
   */
  private uploadBuffer(
    buffer: Buffer,
    folder: string,
    resourceType: 'image' | 'video'
  ): Promise<UploadApiResponse> {
    return new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder,
          resource_type: resourceType,
          ...(resourceType === 'image' ? { quality: 'auto', fetch_format: 'auto' } : {}),
        },
        (error, result) => {
          if (error || !result) {
            reject(new AppError(error?.message || 'Cloudinary upload failed', 502));
            return;
          }
          resolve(result);
        }
      );

      stream.end(buffer);
    });
  }

  /**
   * Uploads a customer profile avatar to `lucky-heritage/avatars/`.
   */
  async uploadAvatar(file: Express.Multer.File): Promise<UploadedMediaResult> {
    const result = await this.uploadBuffer(file.buffer, CLOUDINARY_FOLDERS.AVATARS, 'image');
    return {
      url: result.secure_url,
      publicId: result.public_id,
      resourceType: 'image',
    };
  }

  /**
   * Uploads a product image to `lucky-heritage/products/images/`.
   */
  async uploadProductImage(file: Express.Multer.File): Promise<UploadedMediaResult> {
    const result = await this.uploadBuffer(
      file.buffer,
      CLOUDINARY_FOLDERS.PRODUCT_IMAGES,
      'image'
    );
    return {
      url: result.secure_url,
      publicId: result.public_id,
      resourceType: 'image',
    };
  }

  /**
   * Uploads a 360° product showcase video to `lucky-heritage/products/videos/` with an auto-generated thumbnail.
   */
  async uploadProductVideo(file: Express.Multer.File): Promise<UploadedMediaResult> {
    const result = await this.uploadBuffer(
      file.buffer,
      CLOUDINARY_FOLDERS.PRODUCT_VIDEOS,
      'video'
    );
    const thumbnailUrl = cloudinary.url(result.public_id, {
      resource_type: 'video',
      format: 'jpg',
      transformation: [{ width: 600, crop: 'scale' }],
      secure: true,
    });

    return {
      url: result.secure_url,
      publicId: result.public_id,
      resourceType: 'video',
      thumbnailUrl,
      duration: typeof result.duration === 'number' ? Math.round(result.duration) : undefined,
    };
  }

  /**
   * Uploads an editorial (Blog or Gallery) image or video to `lucky-heritage/editorial/`.
   */
  async uploadEditorialMedia(
    file: Express.Multer.File,
    resourceType: 'image' | 'video' = 'image'
  ): Promise<UploadedMediaResult> {
    const result = await this.uploadBuffer(
      file.buffer,
      CLOUDINARY_FOLDERS.EDITORIAL,
      resourceType
    );

    const thumbnailUrl =
      resourceType === 'video'
        ? cloudinary.url(result.public_id, {
            resource_type: 'video',
            format: 'jpg',
            secure: true,
          })
        : undefined;

    return {
      url: result.secure_url,
      publicId: result.public_id,
      resourceType,
      thumbnailUrl,
      duration: typeof result.duration === 'number' ? Math.round(result.duration) : undefined,
    };
  }

  /**
   * Uploads a customer product review photo to `lucky-heritage/reviews/`.
   */
  async uploadReviewImage(file: Express.Multer.File): Promise<UploadedMediaResult> {
    const result = await this.uploadBuffer(file.buffer, CLOUDINARY_FOLDERS.REVIEWS, 'image');
    return {
      url: result.secure_url,
      publicId: result.public_id,
      resourceType: 'image',
    };
  }

  /**
   * Deletes an asset from Cloudinary by `publicId` and `resourceType`.
   */
  async deleteAsset(
    publicId: string,
    resourceType: 'image' | 'video' = 'image'
  ): Promise<void> {
    if (!publicId) return;
    await cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
  }
}

export const cloudinaryMediaService = new CloudinaryMediaService();
