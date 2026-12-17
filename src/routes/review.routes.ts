import { Router } from 'express';
import { z } from 'zod';
import { reviewController } from '../controllers/review.controller';
import { authUserMiddleware } from '../middlewares/authUser.middleware';
import { uploadReviewImages } from '../middlewares/upload.middleware';
import { validateMiddleware } from '../middlewares/validate.middleware';

const router = Router();

const updateReviewSchema = z.object({
  rating: z.coerce.number().int().min(1).max(5).optional(),
  title: z.string().trim().min(2).max(120).optional(),
  comment: z.string().trim().min(5).max(1000).optional(),
  removePublicIds: z.union([z.string(), z.array(z.string())]).optional(),
});

router.use(authUserMiddleware);

router.patch(
  '/:reviewId',
  uploadReviewImages,
  validateMiddleware({ body: updateReviewSchema }),
  (req, res, next) => reviewController.updateReview(req, res, next)
);

router.delete('/:reviewId', (req, res, next) =>
  reviewController.deleteReview(req, res, next)
);

export const reviewRoutes = router;
