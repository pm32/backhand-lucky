import { Router } from 'express';
import { z } from 'zod';
import { productController } from '../controllers/product.controller';
import { reviewController } from '../controllers/review.controller';
import { authUserMiddleware } from '../middlewares/authUser.middleware';
import { uploadReviewImages } from '../middlewares/upload.middleware';
import { validateMiddleware } from '../middlewares/validate.middleware';

const router = Router();

const createReviewSchema = z.object({
  rating: z.coerce.number().int().min(1).max(5),
  title: z.string().trim().min(2).max(120),
  comment: z.string().trim().min(5).max(1000),
});

router.get('/', (req, res, next) => productController.list(req, res, next));
router.get('/featured', (req, res, next) => productController.featured(req, res, next));

// Product Reviews
router.get('/:productId/reviews', (req, res, next) =>
  reviewController.getProductReviews(req, res, next)
);
router.post(
  '/:productId/reviews',
  authUserMiddleware,
  uploadReviewImages,
  validateMiddleware({ body: createReviewSchema }),
  (req, res, next) => reviewController.createOrUpdateReview(req, res, next)
);

router.get('/:slug', (req, res, next) => productController.getBySlug(req, res, next));
router.get('/:slug/related', (req, res, next) => productController.related(req, res, next));

export const productRoutes = router;
