import { Types } from 'mongoose';
import { IReview, IReviewImage } from '../models/Review.model';

/**
 * Populated reviewer fields from User collection.
 */
export interface PopulatedReviewer {
  _id: Types.ObjectId;
  fullName?: string;
  profileImage?: {
    url?: string;
    publicId?: string;
  };
}

/**
 * Populated product summary fields for admin review listings.
 */
export interface PopulatedReviewProduct {
  _id: Types.ObjectId;
  title: string;
  slug: string;
}

/**
 * Formatted customer review DTO.
 */
export interface ReviewDTO {
  id: string;
  productId: string;
  product?: {
    id: string;
    title: string;
    slug: string;
  };
  userId: string;
  reviewer: {
    fullName: string;
    profileImageUrl: string | null;
  };
  rating: number;
  title: string;
  comment: string;
  images: IReviewImage[];
  isVerifiedPurchase: boolean;
  isApproved: boolean;
  createdAt: string;
  updatedAt: string;
}

/**
 * Star rating distribution breakdown (`5` down to `1`).
 */
export interface RatingDistribution {
  5: number;
  4: number;
  3: number;
  2: number;
  1: number;
}

/**
 * Rating summary DTO for a product.
 */
export interface RatingSummaryDTO {
  averageRating: number;
  reviewCount: number;
  ratingDistribution: RatingDistribution;
}

/**
 * Paginated product reviews response DTO.
 */
export interface ProductReviewsResponseDTO {
  items: ReviewDTO[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  summary: RatingSummaryDTO;
}

function isPopulatedReviewer(
  val: Types.ObjectId | PopulatedReviewer
): val is PopulatedReviewer {
  return typeof val === 'object' && val !== null && !(val instanceof Types.ObjectId) && '_id' in val;
}

function isPopulatedProduct(
  val: Types.ObjectId | PopulatedReviewProduct
): val is PopulatedReviewProduct {
  return (
    typeof val === 'object' &&
    val !== null &&
    !(val instanceof Types.ObjectId) &&
    'title' in val
  );
}

/**
 * ViewModel responsible for formatting product review & rating summary DTOs.
 */
export class ReviewViewModel {
  /**
   * Transforms a Mongoose `IReview` document into a `ReviewDTO`.
   */
  static toDTO(
    review: Omit<IReview, 'userId' | 'productId'> & {
      userId: Types.ObjectId | PopulatedReviewer;
      productId: Types.ObjectId | PopulatedReviewProduct;
    }
  ): ReviewDTO {
    const reviewerObj = isPopulatedReviewer(review.userId) ? review.userId : null;
    const productObj = isPopulatedProduct(review.productId) ? review.productId : null;

    return {
      id: review._id.toString(),
      productId: productObj ? productObj._id.toString() : review.productId.toString(),
      ...(productObj
        ? {
            product: {
              id: productObj._id.toString(),
              title: productObj.title,
              slug: productObj.slug,
            },
          }
        : {}),
      userId: reviewerObj ? reviewerObj._id.toString() : review.userId.toString(),
      reviewer: {
        fullName: reviewerObj?.fullName?.trim() || 'Lucky Heritage Patron',
        profileImageUrl: reviewerObj?.profileImage?.url ?? null,
      },
      rating: review.rating,
      title: review.title,
      comment: review.comment,
      images: review.images,
      isVerifiedPurchase: review.isVerifiedPurchase,
      isApproved: review.isApproved,
      createdAt: review.createdAt.toISOString(),
      updatedAt: review.updatedAt.toISOString(),
    };
  }
}
