import { Router } from 'express';
import { z } from 'zod';
import { adminAuthController } from '../controllers/adminAuth.controller';
import { authAdminMiddleware } from '../middlewares/authAdmin.middleware';
import { validateMiddleware } from '../middlewares/validate.middleware';

const router = Router();

const adminLoginSchema = z.object({
  email: z.string().email('Valid admin email is required'),
  password: z.string().min(6, 'Password is required'),
});

router.post(
  '/login',
  validateMiddleware({ body: adminLoginSchema }),
  (req, res, next) => adminAuthController.login(req, res, next)
);

router.get('/me', authAdminMiddleware, (req, res, next) =>
  adminAuthController.me(req, res, next)
);

export const adminAuthRoutes = router;
