import { Router } from 'express';
import { z } from 'zod';
import { editorialController } from '../controllers/editorial.controller';
import { mediaController } from '../controllers/media.controller';
import { orderBillingController } from '../controllers/orderBilling.controller';
import { productController } from '../controllers/product.controller';
import { reviewController } from '../controllers/review.controller';
import { userController } from '../controllers/user.controller';
import { authAdminMiddleware } from '../middlewares/authAdmin.middleware';
import {
  uploadEditorialMedia,
  uploadProductMedia,
  uploadSingleImage,
} from '../middlewares/upload.middleware';
import { validateMiddleware } from '../middlewares/validate.middleware';

const router = Router();

router.use(authAdminMiddleware);

const productBodySchema = z.object({
  title: z.string().min(2).max(180),
  sku: z.string().max(40).optional(),
  description: z.string().min(10),
  craftStory: z.string().optional(),
  category: z.enum(['jewellery', 'tote-bags', 'charms']),
  motifs: z
    .array(z.enum(['elephant', 'peacock', 'lotus', 'evil-eye', 'tree-of-life']))
    .optional(),
  price: z.number().nonnegative(),
  discountPercent: z.number().min(0).max(90).optional(),
  taxRate: z.number().min(0).max(28).optional(),
  isFeatured: z.boolean().optional(),
  stock: z.number().int().min(0),
  variants: z
    .array(
      z.object({
        name: z.string().min(1),
        value: z.string().min(1),
        stock: z.number().int().min(0),
      })
    )
    .optional(),
  isActive: z.boolean().optional(),
});

const toggleFeaturedSchema = z.object({
  isFeatured: z.boolean().optional(),
});

const updateUserStatusSchema = z.object({
  isActive: z.boolean(),
});

const updateOrderStatusSchema = z.object({
  orderStatus: z.enum([
    'placed',
    'confirmed',
    'handcrafting',
    'shipped',
    'delivered',
    'cancelled',
  ]),
});

const resendInvoiceSchema = z.object({
  email: z.string().email().optional(),
});

const blogSchema = z.object({
  title: z.string().min(3).max(200),
  excerpt: z.string().min(10).max(400),
  content: z.string().min(20),
  authorName: z.string().optional(),
  tags: z.array(z.string()).optional(),
  isPublished: z.boolean().optional(),
});

const gallerySchema = z.object({
  title: z.string().min(2).max(160),
  caption: z.string().max(500).optional(),
  category: z.enum(['lookbook', 'artisans', 'jaipur-studio', 'campaigns']).optional(),
  linkedProductIds: z.array(z.string()).optional(),
  isFeatured: z.boolean().optional(),
  displayOrder: z.coerce.number().int().optional(),
});

const moderateReviewSchema = z.object({
  isApproved: z.boolean(),
});

// Dashboard Analytics
router.get('/dashboard/stats', (req, res, next) =>
  orderBillingController.adminDashboardStats(req, res, next)
);

// Product & Media Management
router.get('/products', (req, res, next) => productController.adminList(req, res, next));

router.post(
  '/products',
  validateMiddleware({ body: productBodySchema }),
  (req, res, next) => productController.create(req, res, next)
);

router.patch(
  '/products/:id',
  validateMiddleware({ body: productBodySchema.partial() }),
  (req, res, next) => productController.update(req, res, next)
);

router.delete('/products/:id', (req, res, next) => productController.remove(req, res, next));

router.patch(
  '/products/:id/featured',
  validateMiddleware({ body: toggleFeaturedSchema }),
  (req, res, next) => productController.toggleFeatured(req, res, next)
);

router.post('/products/:id/media', uploadProductMedia, (req, res, next) =>
  mediaController.uploadProductMedia(req, res, next)
);

router.delete('/products/:id/media/:publicId', (req, res, next) =>
  mediaController.deleteProductMedia(req, res, next)
);

// Customer Management
router.get('/users', (req, res, next) => userController.adminListUsers(req, res, next));
router.get('/users/:id', (req, res, next) => userController.adminGetUserById(req, res, next));
router.patch(
  '/users/:id/status',
  validateMiddleware({ body: updateUserStatusSchema }),
  (req, res, next) => userController.adminUpdateUserStatus(req, res, next)
);

// Order & Billing Management
router.get('/orders', (req, res, next) =>
  orderBillingController.adminListOrders(req, res, next)
);

router.patch(
  '/orders/:id/status',
  validateMiddleware({ body: updateOrderStatusSchema }),
  (req, res, next) => orderBillingController.adminUpdateOrderStatus(req, res, next)
);

router.post(
  '/orders/:id/resend-invoice',
  validateMiddleware({ body: resendInvoiceSchema }),
  (req, res, next) => orderBillingController.adminResendInvoice(req, res, next)
);

// Editorial Management (Blogs & Gallery)
router.get('/blogs', (req, res, next) => editorialController.adminListBlogs(req, res, next));

router.post(
  '/blogs',
  uploadSingleImage,
  validateMiddleware({ body: blogSchema }),
  (req, res, next) => editorialController.adminCreateBlog(req, res, next)
);

router.patch(
  '/blogs/:id',
  uploadSingleImage,
  validateMiddleware({ body: blogSchema.partial() }),
  (req, res, next) => editorialController.adminUpdateBlog(req, res, next)
);

router.delete('/blogs/:id', (req, res, next) =>
  editorialController.adminDeleteBlog(req, res, next)
);

router.post(
  '/gallery',
  uploadEditorialMedia,
  validateMiddleware({ body: gallerySchema }),
  (req, res, next) => editorialController.adminCreateGallery(req, res, next)
);

router.delete('/gallery/:id', (req, res, next) =>
  editorialController.adminDeleteGallery(req, res, next)
);

// Product Review Moderation
router.get('/reviews', (req, res, next) => reviewController.adminListReviews(req, res, next));

router.patch(
  '/reviews/:reviewId/status',
  validateMiddleware({ body: moderateReviewSchema }),
  (req, res, next) => reviewController.adminModerateReview(req, res, next)
);

router.delete('/reviews/:reviewId', (req, res, next) =>
  reviewController.adminDeleteReview(req, res, next)
);

export const adminRoutes = router;
