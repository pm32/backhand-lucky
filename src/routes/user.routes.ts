import { Router } from 'express';
import { z } from 'zod';
import { mediaController } from '../controllers/media.controller';
import { userController } from '../controllers/user.controller';
import { authUserMiddleware } from '../middlewares/authUser.middleware';
import { uploadAvatarImage } from '../middlewares/upload.middleware';
import { validateMiddleware } from '../middlewares/validate.middleware';

const router = Router();

router.use(authUserMiddleware);

const updateProfileSchema = z.object({
  fullName: z.string().min(2).max(120).optional(),
  mobileNumber: z.string().min(8).max(15).optional(),
  billingPreferences: z
    .object({
      gstin: z.string().max(15).optional(),
      companyName: z.string().max(150).optional(),
    })
    .optional(),
});

const addressSchema = z.object({
  label: z.enum(['Home', 'Work', 'Other']).optional(),
  recipientName: z.string().min(2).max(120),
  mobileNumber: z.string().min(8).max(15),
  street: z.string().min(3).max(250),
  landmark: z.string().max(150).optional(),
  city: z.string().min(2).max(100),
  state: z.string().min(2).max(100),
  pincode: z.string().regex(/^\d{6}$/, 'Pincode must be 6 digits'),
  isDefault: z.boolean().optional(),
});

const cartAddSchema = z.object({
  productId: z.string().min(1),
  variant: z.string().optional(),
  quantity: z.number().int().min(1).max(20).default(1),
});

const cartUpdateSchema = z.object({
  productId: z.string().min(1).optional(),
  variant: z.string().optional(),
  quantity: z.number().int().min(0).max(20),
});

router.get('/me', (req, res, next) => userController.getMe(req, res, next));

router.patch(
  '/me',
  validateMiddleware({ body: updateProfileSchema }),
  (req, res, next) => userController.updateMe(req, res, next)
);

router.post('/me/avatar', uploadAvatarImage, (req, res, next) =>
  mediaController.uploadAvatar(req, res, next)
);

router.post(
  '/me/addresses',
  validateMiddleware({ body: addressSchema }),
  (req, res, next) => userController.addAddress(req, res, next)
);

router.patch(
  '/me/addresses/:addressId',
  validateMiddleware({ body: addressSchema.partial() }),
  (req, res, next) => userController.updateAddress(req, res, next)
);

router.delete('/me/addresses/:addressId', (req, res, next) =>
  userController.deleteAddress(req, res, next)
);

router.get('/me/cart', (req, res, next) => userController.getCart(req, res, next));

router.post(
  '/me/cart',
  validateMiddleware({ body: cartAddSchema }),
  (req, res, next) => userController.addToCart(req, res, next)
);

router.patch(
  '/me/cart/:productId',
  validateMiddleware({ body: cartUpdateSchema }),
  (req, res, next) => userController.updateCartItem(req, res, next)
);

router.delete('/me/cart/:productId', (req, res, next) =>
  userController.removeCartItem(req, res, next)
);

router.post('/me/wishlist/toggle/:productId', (req, res, next) =>
  userController.toggleWishlist(req, res, next)
);

router.get('/me/wishlist', (req, res, next) => userController.getWishlist(req, res, next));

export const userRoutes = router;
