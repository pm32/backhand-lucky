import { NextFunction, Request, Response } from 'express';
import { ProductCategory, ProductMotif } from '../models/Product.model';
import { ProductCreateInput, productService } from '../services/product.service';

/**
 * Thin HTTP controller for Public Product Catalog and Admin Product CRUD.
 */
export class ProductController {
  /**
   * GET /api/v1/products
   */
  async list(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await productService.listProducts({
        page: req.query.page ? Number(req.query.page) : undefined,
        limit: req.query.limit ? Number(req.query.limit) : undefined,
        category: req.query.category as ProductCategory | undefined,
        motif: req.query.motif as ProductMotif | undefined,
        minPrice: req.query.minPrice ? Number(req.query.minPrice) : undefined,
        maxPrice: req.query.maxPrice ? Number(req.query.maxPrice) : undefined,
        search: typeof req.query.search === 'string' ? req.query.search : undefined,
        sort: req.query.sort as
          | 'newest'
          | 'price-asc'
          | 'price-desc'
          | 'discount'
          | undefined,
      });

      res.status(200).json({
        success: true,
        message: 'Products retrieved.',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/products/featured
   */
  async featured(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const limit = req.query.limit ? Number(req.query.limit) : 8;
      const items = await productService.getFeaturedProducts(limit);
      res.status(200).json({
        success: true,
        message: 'Featured products retrieved.',
        data: items,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/products/:slug
   */
  async getBySlug(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const product = await productService.getProductBySlug(String(req.params.slug));
      res.status(200).json({
        success: true,
        message: 'Product retrieved.',
        data: product,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/products/:slug/related
   */
  async related(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const limit = req.query.limit ? Number(req.query.limit) : 4;
      const items = await productService.getRelatedProducts(String(req.params.slug), limit);
      res.status(200).json({
        success: true,
        message: 'Related products retrieved.',
        data: items,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Admin: GET /api/v1/admin/products
   */
  async adminList(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await productService.listProducts({
        page: req.query.page ? Number(req.query.page) : undefined,
        limit: req.query.limit ? Number(req.query.limit) : undefined,
        category: req.query.category as ProductCategory | undefined,
        motif: req.query.motif as ProductMotif | undefined,
        search: typeof req.query.search === 'string' ? req.query.search : undefined,
        includeInactive: true,
      });

      res.status(200).json({
        success: true,
        message: 'Admin products retrieved.',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Admin: POST /api/v1/admin/products
   */
  async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const product = await productService.createProduct(req.body as ProductCreateInput);
      res.status(201).json({
        success: true,
        message: 'Product created successfully.',
        data: product,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Admin: PATCH /api/v1/admin/products/:id
   */
  async update(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const product = await productService.updateProduct(
        String(req.params.id),
        req.body as Partial<ProductCreateInput>
      );
      res.status(200).json({
        success: true,
        message: 'Product updated successfully.',
        data: product,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Admin: PATCH /api/v1/admin/products/:id/featured
   */
  async toggleFeatured(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { isFeatured } = req.body as { isFeatured?: boolean };
      const product = await productService.toggleFeatured(String(req.params.id), isFeatured);
      res.status(200).json({
        success: true,
        message: 'Product featured status updated.',
        data: product,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Admin: DELETE /api/v1/admin/products/:id
   */
  async remove(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      await productService.deleteProduct(String(req.params.id));
      res.status(200).json({
        success: true,
        message: 'Product and associated media deleted.',
        data: null,
      });
    } catch (error) {
      next(error);
    }
  }
}

export const productController = new ProductController();
