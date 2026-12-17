import { NextFunction, Request, Response } from 'express';
import { AuthenticatedUserRequest } from '../middlewares/authUser.middleware';
import { ReviewSortOption, reviewService } from '../services/review.service';

/**
 * Normalizes `removePublicIds` from multipart/form-data or JSON body.
 */
function parseRemovePublicIds(raw: unknown): string[] | undefined {
  if (!raw) return undefined;
  if (Array.isArray(raw)) {
    return raw.map((item) => String(item).trim()).filter(Boolean);
  }
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (!trimmed) return undefined;
    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed) as unknown;
        if (Array.isArray(parsed)) {
          return parsed.map((item) => String(item).trim()).filter(Boolean);
        }
      } catch {
        // Fallback to comma-separated string
      }
    }
    return trimmed
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return undefined;
}

/**
 * Thin HTTP controller for Product Reviews & Photo Uploads.
 */
export class ReviewController {
  /**
   * Public: GET /api/v1/products/:productId/reviews
   */
  async getProductReviews(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const page = req.query.page ? Number(req.query.page) : 1;
      const limit = req.query.limit ? Number(req.query.limit) : 10;
      const ratingFilter = req.query.ratingFilter ? Number(req.query.ratingFilter) : undefined;
      const sort = (req.query.sort as ReviewSortOption | undefined) ?? 'newest';

      const result = await reviewService.getProductReviews(String(req.params.productId), {
        page,
        limit,
        ratingFilter,
        sort,
      });

      res.status(200).json({
        success: true,
        message: 'Product reviews retrieved successfully.',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Customer: POST /api/v1/products/:productId/reviews
   */
  async createOrUpdateReview(
    req: AuthenticatedUserRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const files = (req.files as Express.Multer.File[] | undefined) ?? [];
      const { rating, title, comment } = req.body as {
        rating: number;
        title: string;
        comment: string;
      };

      const review = await reviewService.createOrUpdateReview(
        req.userId!,
        String(req.params.productId),
        { rating: Number(rating), title, comment },
        files
      );

      res.status(201).json({
        success: true,
        message: 'Review submitted successfully.',
        data: review,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Customer: PATCH /api/v1/reviews/:reviewId
   */
  async updateReview(
    req: AuthenticatedUserRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const files = (req.files as Express.Multer.File[] | undefined) ?? [];
      const { rating, title, comment, removePublicIds } = req.body as {
        rating?: number;
        title?: string;
        comment?: string;
        removePublicIds?: unknown;
      };

      const review = await reviewService.updateReview(
        String(req.params.reviewId),
        req.userId!,
        {
          rating: rating !== undefined ? Number(rating) : undefined,
          title,
          comment,
          removePublicIds: parseRemovePublicIds(removePublicIds),
        },
        files
      );

      res.status(200).json({
        success: true,
        message: 'Review updated successfully.',
        data: review,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Customer: DELETE /api/v1/reviews/:reviewId
   */
  async deleteReview(
    req: AuthenticatedUserRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      await reviewService.deleteReview(String(req.params.reviewId), req.userId!, false);
      res.status(200).json({
        success: true,
        message: 'Review deleted successfully.',
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Admin: GET /api/v1/admin/reviews
   */
  async adminListReviews(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const page = req.query.page ? Number(req.query.page) : 1;
      const limit = req.query.limit ? Number(req.query.limit) : 20;
      const rating = req.query.rating ? Number(req.query.rating) : undefined;
      const isApproved =
        req.query.isApproved !== undefined ? req.query.isApproved === 'true' : undefined;
      const productId = req.query.productId ? String(req.query.productId) : undefined;

      const result = await reviewService.adminListReviews({
        page,
        limit,
        rating,
        isApproved,
        productId,
      });

      res.status(200).json({
        success: true,
        message: 'Admin reviews retrieved successfully.',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Admin: PATCH /api/v1/admin/reviews/:reviewId/status
   */
  async adminModerateReview(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { isApproved } = req.body as { isApproved: boolean };
      const review = await reviewService.adminModerateReview(
        String(req.params.reviewId),
        isApproved
      );

      res.status(200).json({
        success: true,
        message: `Review ${isApproved ? 'approved' : 'hidden'} successfully.`,
        data: review,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Admin: DELETE /api/v1/admin/reviews/:reviewId
   */
  async adminDeleteReview(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      await reviewService.deleteReview(String(req.params.reviewId), '', true);
      res.status(200).json({
        success: true,
        message: 'Review deleted by admin.',
      });
    } catch (error) {
      next(error);
    }
  }
}

export const reviewController = new ReviewController();
