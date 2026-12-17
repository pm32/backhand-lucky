import { Router } from 'express';
import { editorialController } from '../controllers/editorial.controller';

const blogRouter = Router();
blogRouter.get('/', (req, res, next) => editorialController.listBlogs(req, res, next));
blogRouter.get('/:slug', (req, res, next) => editorialController.getBlogBySlug(req, res, next));

const galleryRouter = Router();
galleryRouter.get('/', (req, res, next) => editorialController.listGallery(req, res, next));

export const blogRoutes = blogRouter;
export const galleryRoutes = galleryRouter;
