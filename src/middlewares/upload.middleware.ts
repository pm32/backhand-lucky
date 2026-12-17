import multer, { FileFilterCallback } from 'multer';
import { Request } from 'express';
import { MEDIA_LIMITS } from '../config/cloudinary';
import { AppError } from './errorHandler.middleware';

const memoryStorage = multer.memoryStorage();

/**
 * File filter permitting only supported image MIME types (max 5MB).
 */
function imageFileFilter(
  _req: Request,
  file: Express.Multer.File,
  cb: FileFilterCallback
): void {
  if (MEDIA_LIMITS.ALLOWED_IMAGE_MIMES.includes(file.mimetype)) {
    cb(null, true);
    return;
  }
  cb(new AppError(`Unsupported image type: ${file.mimetype}`, 400));
}

/**
 * File filter permitting supported product images (<= 5MB) and videos (<= 50MB).
 */
function mediaFileFilter(
  _req: Request,
  file: Express.Multer.File,
  cb: FileFilterCallback
): void {
  const isImage = MEDIA_LIMITS.ALLOWED_IMAGE_MIMES.includes(file.mimetype);
  const isVideo = MEDIA_LIMITS.ALLOWED_VIDEO_MIMES.includes(file.mimetype);

  if (isImage || isVideo) {
    cb(null, true);
    return;
  }
  cb(new AppError(`Unsupported media type: ${file.mimetype}`, 400));
}

/**
 * Multer middleware for single image uploads (blog covers) <= 5MB.
 */
export const uploadSingleImage = multer({
  storage: memoryStorage,
  limits: { fileSize: MEDIA_LIMITS.IMAGE_MAX_BYTES },
  fileFilter: imageFileFilter,
}).single('image');

/**
 * Multer middleware for customer profile avatar uploads (`avatar` field) <= 5MB.
 */
export const uploadAvatarImage = multer({
  storage: memoryStorage,
  limits: { fileSize: MEDIA_LIMITS.IMAGE_MAX_BYTES },
  fileFilter: imageFileFilter,
}).single('avatar');

/**
 * Multer middleware for product multi-file uploads (`images[]` up to 8, `videos[]` up to 3, max 50MB).
 */
export const uploadProductMedia = multer({
  storage: memoryStorage,
  limits: { fileSize: MEDIA_LIMITS.VIDEO_MAX_BYTES },
  fileFilter: mediaFileFilter,
}).fields([
  { name: 'images', maxCount: 8 },
  { name: 'videos', maxCount: 3 },
]);

/**
 * Multer middleware for single editorial media (image or video <= 50MB).
 */
export const uploadEditorialMedia = multer({
  storage: memoryStorage,
  limits: { fileSize: MEDIA_LIMITS.VIDEO_MAX_BYTES },
  fileFilter: mediaFileFilter,
}).single('media');

/**
 * Multer middleware for customer product review photo uploads (`images[]`, up to 4 images <= 5MB each).
 */
export const uploadReviewImages = multer({
  storage: memoryStorage,
  limits: { fileSize: MEDIA_LIMITS.IMAGE_MAX_BYTES },
  fileFilter: imageFileFilter,
}).array('images', 4);
