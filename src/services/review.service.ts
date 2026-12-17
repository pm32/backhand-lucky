import { Types } from 'mongoose';
import { AppError } from '../middlewares/errorHandler.middleware';
import { OrderModel } from '../models/Order.model';
import { ProductModel } from '../models/Product.model';
import { IReviewImage, ReviewModel } from '../models/Review.model';
import {
  PopulatedReviewer,
  PopulatedReviewProduct,
  ProductReviewsResponseDTO,
  RatingDistribution,
  ReviewDTO,
  ReviewViewModel,
} from '../viewmodels/Review.viewmodel';
import { cloudinaryMediaService } from './cloudinaryMedia.service';

export type ReviewSortOption = 'newest' | 'oldest' | 'highest' | 'lowest';

export interface GetProductReviewsQuery {
  page?: number;
  limit?: number;
  ratingFilter?: number;
  sort?: ReviewSortOption;
}

export interface CreateReviewInput {
  rating: number;
  title: string;
  comment: string;
}

export interface UpdateReviewInput {
  rating?: number;
  title?: string;
  comment?: string;
  removePublicIds?: string[];
}

export interface AdminListReviewsQuery {
  page?: number;
  limit?: number;
  isApproved?: boolean;
  rating?: number;
  productId?: string;
}

/**
 * Service handling Product Reviews, Cloudinary photo uploads, verified purchase checks, and rating aggregation.
 */
export class ReviewService {
  /**
   * Resolves a product by MongoDB ObjectId or slug.
   */
  private async resolveProduct(productIdOrSlug: string) {
    const isObjectId = Types.ObjectId.isValid(productIdOrSlug);
    const product = isObjectId
      ? await ProductModel.findById(productIdOrSlug)
      : await ProductModel.findOne({ slug: productIdOrSlug.toLowerCase(), isActive: true });

    if (!product) {
      throw new AppError('Product not found.', 404);
    }
    return product;
  }

  /**
   * Checks whether the customer has a paid or delivered order containing the product.
   */
  private async checkVerifiedPurchase(
    userId: string,
    productId: Types.ObjectId
  ): Promise<boolean> {
    const orderExists = await OrderModel.exists({
      userId,
      'items.productId': productId,
      $or: [{ 'payment.status': 'paid' }, { orderStatus: 'delivered' }],
    });
    return Boolean(orderExists);
  }

  /**
   * Recalculates and persists `averageRating` and `reviewCount` on the parent Product document.
   */
  async recalculateProductRating(productId: Types.ObjectId): Promise<{
    averageRating: number;
    reviewCount: number;
  }> {
    const stats = await ReviewModel.aggregate<{
      _id: null;
      averageRating: number;
      reviewCount: number;
    }>([
      { $match: { productId, isApproved: true } },
      {
        $group: {
          _id: null,
          averageRating: { $avg: '$rating' },
          reviewCount: { $sum: 1 },
        },
      },
    ]);

    const averageRating = stats[0] ? Math.round(stats[0].averageRating * 10) / 10 : 0;
    const reviewCount = stats[0]?.reviewCount ?? 0;

    await ProductModel.findByIdAndUpdate(productId, {
      $set: { averageRating, reviewCount },
    });

    return { averageRating, reviewCount };
  }

  /**
   * Computes star rating distribution (`5` down to `1`) for approved reviews of a product.
   */
  private async getRatingDistribution(productId: Types.ObjectId): Promise<RatingDistribution> {
    const buckets = await ReviewModel.aggregate<{ _id: number; count: number }>([
      { $match: { productId, isApproved: true } },
      { $group: { _id: '$rating', count: { $sum: 1 } } },
    ]);

    const distribution: RatingDistribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    for (const bucket of buckets) {
      const star = bucket._id as keyof RatingDistribution;
      if (star >= 1 && star <= 5) {
        distribution[star] = bucket.count;
      }
    }
    return distribution;
  }

  /**
   * Public: returns paginated approved reviews and rating summary for a product.
   */
  async getProductReviews(
    productIdOrSlug: string,
    query: GetProductReviewsQuery
  ): Promise<ProductReviewsResponseDTO> {
    const product = await this.resolveProduct(productIdOrSlug);
    const page = Math.max(1, query.page ?? 1);
    const limit = Math.min(50, Math.max(1, query.limit ?? 10));
    const skip = (page - 1) * limit;

    const filter: Record<string, unknown> = {
      productId: product._id,
      isApproved: true,
    };
    if (query.ratingFilter && query.ratingFilter >= 1 && query.ratingFilter <= 5) {
      filter.rating = query.ratingFilter;
    }

    const sortMap: Record<ReviewSortOption, Record<string, 1 | -1>> = {
      newest: { createdAt: -1 },
      oldest: { createdAt: 1 },
      highest: { rating: -1, createdAt: -1 },
      lowest: { rating: 1, createdAt: -1 },
    };
    const sortOrder = sortMap[query.sort ?? 'newest'];

    const [reviews, total, ratingDistribution] = await Promise.all([
      ReviewModel.find(filter)
        .populate<{ userId: PopulatedReviewer }>('userId', 'fullName profileImage')
        .sort(sortOrder)
        .skip(skip)
        .limit(limit),
      ReviewModel.countDocuments(filter),
      this.getRatingDistribution(product._id),
    ]);

    return {
      items: reviews.map((r) => ReviewViewModel.toDTO(r)),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
      summary: {
        averageRating: product.averageRating ?? 0,
        reviewCount: product.reviewCount ?? 0,
        ratingDistribution,
      },
    };
  }

  /**
   * Customer: creates or updates their review for a product, uploading up to 4 photos to Cloudinary.
   */
  async createOrUpdateReview(
    userId: string,
    productIdOrSlug: string,
    payload: CreateReviewInput,
    uploadedFiles: Express.Multer.File[] = []
  ): Promise<ReviewDTO> {
    if (uploadedFiles.length > 4) {
      throw new AppError('A maximum of 4 review photos can be uploaded.', 400);
    }

    const product = await this.resolveProduct(productIdOrSlug);
    const isVerifiedPurchase = await this.checkVerifiedPurchase(userId, product._id);

    const existing = await ReviewModel.findOne({ productId: product._id, userId });

    const uploadedImages: IReviewImage[] = [];
    for (const file of uploadedFiles) {
      const uploaded = await cloudinaryMediaService.uploadReviewImage(file);
      uploadedImages.push({ url: uploaded.url, publicId: uploaded.publicId });
    }

    let savedReview;
    if (existing) {
      const combinedCount = existing.images.length + uploadedImages.length;
      if (combinedCount > 4) {
        // Clean up newly uploaded images before throwing
        await Promise.all(
          uploadedImages.map((img) => cloudinaryMediaService.deleteAsset(img.publicId, 'image'))
        );
        throw new AppError('A review can contain at most 4 photos in total.', 400);
      }

      existing.rating = payload.rating;
      existing.title = payload.title.trim();
      existing.comment = payload.comment.trim();
      existing.isVerifiedPurchase = existing.isVerifiedPurchase || isVerifiedPurchase;
      existing.images.push(...uploadedImages);
      savedReview = await existing.save();
    } else {
      savedReview = await ReviewModel.create({
        productId: product._id,
        userId,
        rating: payload.rating,
        title: payload.title.trim(),
        comment: payload.comment.trim(),
        images: uploadedImages,
        isVerifiedPurchase,
        isApproved: true,
      });
    }

    await this.recalculateProductRating(product._id);

    const populated = await ReviewModel.findById(savedReview._id).populate<{
      userId: PopulatedReviewer;
    }>('userId', 'fullName profileImage');

    if (!populated) {
      throw new AppError('Review not found after saving.', 500);
    }

    return ReviewViewModel.toDTO(populated);
  }

  /**
   * Customer: updates their own review by reviewId, supporting adding/removing Cloudinary photos.
   */
  async updateReview(
    reviewId: string,
    userId: string,
    payload: UpdateReviewInput,
    uploadedFiles: Express.Multer.File[] = []
  ): Promise<ReviewDTO> {
    const review = await ReviewModel.findById(reviewId);
    if (!review) {
      throw new AppError('Review not found.', 404);
    }

    if (review.userId.toString() !== userId) {
      throw new AppError('You are not authorized to edit this review.', 403);
    }

    const removeSet = new Set(payload.removePublicIds ?? []);
    const retainedImages = review.images.filter((img) => !removeSet.has(img.publicId));

    if (retainedImages.length + uploadedFiles.length > 4) {
      throw new AppError('A review can contain at most 4 photos in total.', 400);
    }

    // Delete removed images from Cloudinary
    const removedImages = review.images.filter((img) => removeSet.has(img.publicId));
    await Promise.all(
      removedImages.map((img) => cloudinaryMediaService.deleteAsset(img.publicId, 'image'))
    );

    const newImages: IReviewImage[] = [];
    for (const file of uploadedFiles) {
      const uploaded = await cloudinaryMediaService.uploadReviewImage(file);
      newImages.push({ url: uploaded.url, publicId: uploaded.publicId });
    }

    if (payload.rating !== undefined) review.rating = payload.rating;
    if (payload.title !== undefined) review.title = payload.title.trim();
    if (payload.comment !== undefined) review.comment = payload.comment.trim();
    review.images = [...retainedImages, ...newImages];

    await review.save();
    await this.recalculateProductRating(review.productId);

    const populated = await ReviewModel.findById(review._id).populate<{
      userId: PopulatedReviewer;
    }>('userId', 'fullName profileImage');

    if (!populated) {
      throw new AppError('Review not found after update.', 500);
    }

    return ReviewViewModel.toDTO(populated);
  }

  /**
   * Customer or Admin: deletes a review, purges its Cloudinary photos, and recalculates product rating stats.
   */
  async deleteReview(reviewId: string, requesterId: string, isAdmin: boolean): Promise<void> {
    const review = await ReviewModel.findById(reviewId);
    if (!review) {
      throw new AppError('Review not found.', 404);
    }

    if (!isAdmin && review.userId.toString() !== requesterId) {
      throw new AppError('You are not authorized to delete this review.', 403);
    }

    await Promise.all(
      review.images.map((img) => cloudinaryMediaService.deleteAsset(img.publicId, 'image'))
    );

    const productId = review.productId;
    await review.deleteOne();
    await this.recalculateProductRating(productId);
  }

  /**
   * Admin: lists all reviews across products with optional filters.
   */
  async adminListReviews(query: AdminListReviewsQuery) {
    const page = Math.max(1, query.page ?? 1);
    const limit = Math.min(50, Math.max(1, query.limit ?? 20));
    const skip = (page - 1) * limit;

    const filter: Record<string, unknown> = {};
    if (query.isApproved !== undefined) filter.isApproved = query.isApproved;
    if (query.rating !== undefined) filter.rating = query.rating;
    if (query.productId && Types.ObjectId.isValid(query.productId)) {
      filter.productId = new Types.ObjectId(query.productId);
    }

    const [reviews, total] = await Promise.all([
      ReviewModel.find(filter)
        .populate<{ userId: PopulatedReviewer }>('userId', 'fullName profileImage')
        .populate<{ productId: PopulatedReviewProduct }>('productId', 'title slug')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      ReviewModel.countDocuments(filter),
    ]);

    return {
      items: reviews.map((r) => ReviewViewModel.toDTO(r)),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Admin: approves or hides a review and recalculates product rating stats.
   */
  async adminModerateReview(reviewId: string, isApproved: boolean): Promise<ReviewDTO> {
    const review = await ReviewModel.findByIdAndUpdate(
      reviewId,
      { $set: { isApproved } },
      { new: true }
    )
      .populate<{ userId: PopulatedReviewer }>('userId', 'fullName profileImage')
      .populate<{ productId: PopulatedReviewProduct }>('productId', 'title slug');

    if (!review) {
      throw new AppError('Review not found.', 404);
    }

    await this.recalculateProductRating(review.productId._id);
    return ReviewViewModel.toDTO(review);
  }
}

export const reviewService = new ReviewService();
