import { NextFunction, Request, Response } from 'express';
import { IGallery } from '../models/Gallery.model';
import { AppError } from '../middlewares/errorHandler.middleware';
import { BlogInput, editorialService, GalleryInput } from '../services/editorial.service';

/**
 * Thin HTTP controller for Jaipur Journal Blogs and Lookbook Gallery.
 */
export class EditorialController {
  /**
   * Public: GET /api/v1/blogs
   */
  async listBlogs(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const page = req.query.page ? Number(req.query.page) : 1;
      const limit = req.query.limit ? Number(req.query.limit) : 10;
      const result = await editorialService.listPublishedBlogs(page, limit);
      res.status(200).json({
        success: true,
        message: 'Published blogs retrieved.',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Public: GET /api/v1/blogs/:slug
   */
  async getBlogBySlug(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const blog = await editorialService.getPublishedBlogBySlug(String(req.params.slug));
      res.status(200).json({
        success: true,
        message: 'Blog post retrieved.',
        data: blog,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Admin: GET /api/v1/admin/blogs
   */
  async adminListBlogs(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const blogs = await editorialService.listAllBlogsForAdmin();
      res.status(200).json({
        success: true,
        message: 'All blogs retrieved.',
        data: blogs,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Admin: POST /api/v1/admin/blogs
   */
  async adminCreateBlog(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const blog = await editorialService.createBlog(req.body as BlogInput, req.file);
      res.status(201).json({
        success: true,
        message: 'Blog post created.',
        data: blog,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Admin: PATCH /api/v1/admin/blogs/:id
   */
  async adminUpdateBlog(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const blog = await editorialService.updateBlog(
        String(req.params.id),
        req.body as Partial<BlogInput>,
        req.file
      );
      res.status(200).json({
        success: true,
        message: 'Blog post updated.',
        data: blog,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Admin: DELETE /api/v1/admin/blogs/:id
   */
  async adminDeleteBlog(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      await editorialService.deleteBlog(String(req.params.id));
      res.status(200).json({
        success: true,
        message: 'Blog post deleted.',
        data: null,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Public: GET /api/v1/gallery
   */
  async listGallery(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const category = req.query.category as IGallery['category'] | undefined;
      const items = await editorialService.listGallery(category);
      res.status(200).json({
        success: true,
        message: 'Gallery items retrieved.',
        data: items,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Admin: POST /api/v1/admin/gallery
   */
  async adminCreateGallery(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.file) {
        throw new AppError('Media file (image or video) is required.', 400);
      }
      const item = await editorialService.createGalleryItem(
        req.body as GalleryInput,
        req.file
      );
      res.status(201).json({
        success: true,
        message: 'Gallery item created.',
        data: item,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Admin: DELETE /api/v1/admin/gallery/:id
   */
  async adminDeleteGallery(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      await editorialService.deleteGalleryItem(String(req.params.id));
      res.status(200).json({
        success: true,
        message: 'Gallery item deleted.',
        data: null,
      });
    } catch (error) {
      next(error);
    }
  }
}

export const editorialController = new EditorialController();
