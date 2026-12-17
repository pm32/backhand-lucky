import { Router } from 'express';
import { adminAuthRoutes } from './adminAuth.routes';
import { adminRoutes } from './admin.routes';
import { blogRoutes, galleryRoutes } from './editorial.routes';
import { orderRoutes } from './order.routes';
import { productRoutes } from './product.routes';
import { reviewRoutes } from './review.routes';
import { userRoutes } from './user.routes';
import { userAuthRoutes } from './userAuth.routes';

const v1Router = Router();

v1Router.get('/health', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'Lucky Heritage Co. API v1 is healthy.',
    data: { timestamp: new Date().toISOString() },
  });
});

v1Router.use('/auth/user', userAuthRoutes);
v1Router.use('/auth/admin', adminAuthRoutes);
v1Router.use('/users', userRoutes);
v1Router.use('/products', productRoutes);
v1Router.use('/reviews', reviewRoutes);
v1Router.use('/orders', orderRoutes);
v1Router.use('/blogs', blogRoutes);
v1Router.use('/gallery', galleryRoutes);
v1Router.use('/admin', adminRoutes);

export { v1Router };
