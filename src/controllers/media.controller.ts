import { NextFunction, Request, Response } from 'express';
import { AuthenticatedUserRequest } from '../middlewares/authUser.middleware';
import { AppError } from '../middlewares/errorHandler.middleware';
import { productService } from '../services/product.service';
import { userProfileService } from '../services/userProfile.service';

/**
 * Thin HTTP controller for Cloudinary media uploads (Customer Avatars & Product Images/Videos).
 */
export class MediaController {
  /**
   * POST /api/v1/users/me/avatar
   */
  async uploadAvatar(
    req: AuthenticatedUserRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      if (!req.file) {
        throw new AppError('Avatar image file is required.', 400);
      }
      const profile = await userProfileService.updateAvatar(req.userId!, req.file);
      res.status(200).json({
        success: true,
        message: 'Profile avatar updated.',
        data: profile,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Admin: POST /api/v1/admin/products/:id/media
   */
  async uploadProductMedia(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const files = req.files as
        | { images?: Express.Multer.File[]; videos?: Express.Multer.File[] }
        | undefined;
      const imageFiles = files?.images ?? [];
      const videoFiles = files?.videos ?? [];

      const product = await productService.attachMedia(
        String(req.params.id),
        imageFiles,
        videoFiles
      );

      res.status(200).json({
        success: true,
        message: 'Product media uploaded successfully.',
        data: product,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Admin: DELETE /api/v1/admin/products/:id/media/:publicId
   */
  async deleteProductMedia(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const product = await productService.removeMedia(
        String(req.params.id),
        String(req.params.publicId)
      );
      res.status(200).json({
        success: true,
        message: 'Product media removed successfully.',
        data: product,
      });
    } catch (error) {
      next(error);
    }
  }
}

export const mediaController = new MediaController();
