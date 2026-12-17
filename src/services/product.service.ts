import crypto from 'crypto';
import { FilterQuery, SortOrder } from 'mongoose';
import {
  IProduct,
  IProductVariant,
  ProductCategory,
  ProductModel,
  ProductMotif,
} from '../models/Product.model';
import { ProductDTO, ProductViewModel } from '../viewmodels/Product.viewmodel';
import { AppError } from '../middlewares/errorHandler.middleware';
import { cloudinaryMediaService } from './cloudinaryMedia.service';

/**
 * Query parameters for filtering and sorting the public product catalog.
 */
export interface ProductCatalogQuery {
  page?: number;
  limit?: number;
  category?: ProductCategory;
  motif?: ProductMotif;
  minPrice?: number;
  maxPrice?: number;
  search?: string;
  sort?: 'newest' | 'price-asc' | 'price-desc' | 'discount';
  includeInactive?: boolean;
}

/**
 * Input payload for creating or updating a Product.
 */
export interface ProductCreateInput {
  title: string;
  sku?: string;
  description: string;
  craftStory?: string;
  category: ProductCategory;
  motifs?: ProductMotif[];
  price: number;
  discountPercent?: number;
  taxRate?: number;
  isFeatured?: boolean;
  stock: number;
  variants?: IProductVariant[];
  isActive?: boolean;
}

/**
 * Service managing product catalog queries, related-motif recommendations, and Cloudinary media attachments.
 */
export class ProductService {
  /**
   * Generates a URL-safe unique slug from the product title.
   */
  private async generateUniqueSlug(title: string): Promise<string> {
    const baseSlug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');

    const existing = await ProductModel.findOne({ slug: baseSlug });
    if (!existing) return baseSlug;

    const suffix = crypto.randomBytes(3).toString('hex');
    return `${baseSlug}-${suffix}`;
  }

  /**
   * Generates a unique SKU when not explicitly provided.
   */
  private generateSku(category: ProductCategory): string {
    const prefix =
      category === 'jewellery' ? 'LHC-JWL' : category === 'tote-bags' ? 'LHC-TOT' : 'LHC-CHM';
    const code = crypto.randomBytes(3).toString('hex').toUpperCase();
    return `${prefix}-${code}`;
  }

  /**
   * Queries products with pagination, category/motif filters, price range, text search, and sorting.
   */
  async listProducts(query: ProductCatalogQuery) {
    const page = Math.max(1, query.page ?? 1);
    const limit = Math.min(50, Math.max(1, query.limit ?? 12));
    const skip = (page - 1) * limit;

    const filter: FilterQuery<IProduct> = {};
    if (!query.includeInactive) {
      filter.isActive = true;
    }
    if (query.category) {
      filter.category = query.category;
    }
    if (query.motif) {
      filter.motifs = query.motif;
    }
    if (query.minPrice !== undefined || query.maxPrice !== undefined) {
      filter.finalPrice = {};
      if (query.minPrice !== undefined) filter.finalPrice.$gte = query.minPrice;
      if (query.maxPrice !== undefined) filter.finalPrice.$lte = query.maxPrice;
    }
    if (query.search?.trim()) {
      const regex = new RegExp(query.search.trim(), 'i');
      filter.$or = [{ title: regex }, { description: regex }, { sku: regex }];
    }

    const sortMap: Record<string, Record<string, SortOrder>> = {
      newest: { createdAt: -1 },
      'price-asc': { finalPrice: 1 },
      'price-desc': { finalPrice: -1 },
      discount: { discountPercent: -1, createdAt: -1 },
    };
    const sortSpec = sortMap[query.sort ?? 'newest'] ?? { createdAt: -1 };

    const [products, total] = await Promise.all([
      ProductModel.find(filter).sort(sortSpec).skip(skip).limit(limit),
      ProductModel.countDocuments(filter),
    ]);

    return {
      items: ProductViewModel.toListDTO(products),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Returns featured products for the storefront Home page.
   */
  async getFeaturedProducts(limit = 8): Promise<ProductDTO[]> {
    const products = await ProductModel.find({ isActive: true, isFeatured: true })
      .sort({ updatedAt: -1 })
      .limit(limit);
    return ProductViewModel.toListDTO(products);
  }

  /**
   * Returns a single active product by its URL slug.
   */
  async getProductBySlug(slug: string): Promise<ProductDTO> {
    const product = await ProductModel.findOne({ slug: slug.toLowerCase(), isActive: true });
    if (!product) {
      throw new AppError('Product not found.', 404);
    }
    return ProductViewModel.toDTO(product);
  }

  /**
   * Returns related products sharing motifs or complementary categories (cross-sell engine).
   */
  async getRelatedProducts(slug: string, limit = 4): Promise<ProductDTO[]> {
    const target = await ProductModel.findOne({ slug: slug.toLowerCase(), isActive: true });
    if (!target) {
      throw new AppError('Product not found.', 404);
    }

    const related = await ProductModel.find({
      _id: { $ne: target._id },
      isActive: true,
      $or: [
        ...(target.motifs.length > 0 ? [{ motifs: { $in: target.motifs } }] : []),
        { category: target.category },
      ],
    })
      .sort({ isFeatured: -1, createdAt: -1 })
      .limit(limit);

    return ProductViewModel.toListDTO(related);
  }

  /**
   * Admin: creates a new product.
   */
  async createProduct(input: ProductCreateInput): Promise<ProductDTO> {
    const slug = await this.generateUniqueSlug(input.title);
    const sku = input.sku?.trim().toUpperCase() || this.generateSku(input.category);

    const product = await ProductModel.create({
      ...input,
      slug,
      sku,
    });

    return ProductViewModel.toDTO(product);
  }

  /**
   * Admin: updates product fields and recalculates `finalPrice` via save hook.
   */
  async updateProduct(
    productId: string,
    input: Partial<ProductCreateInput>
  ): Promise<ProductDTO> {
    const product = await ProductModel.findById(productId);
    if (!product) {
      throw new AppError('Product not found.', 404);
    }

    if (input.title !== undefined && input.title !== product.title) {
      product.title = input.title;
      product.slug = await this.generateUniqueSlug(input.title);
    }
    if (input.sku !== undefined) product.sku = input.sku.trim().toUpperCase();
    if (input.description !== undefined) product.description = input.description;
    if (input.craftStory !== undefined) product.craftStory = input.craftStory;
    if (input.category !== undefined) product.category = input.category;
    if (input.motifs !== undefined) product.motifs = input.motifs;
    if (input.price !== undefined) product.price = input.price;
    if (input.discountPercent !== undefined) product.discountPercent = input.discountPercent;
    if (input.taxRate !== undefined) product.taxRate = input.taxRate;
    if (input.isFeatured !== undefined) product.isFeatured = input.isFeatured;
    if (input.stock !== undefined) product.stock = input.stock;
    if (input.variants !== undefined) product.variants = input.variants;
    if (input.isActive !== undefined) product.isActive = input.isActive;

    await product.save();
    return ProductViewModel.toDTO(product);
  }

  /**
   * Admin: toggles the `isFeatured` flag for a product.
   */
  async toggleFeatured(productId: string, isFeatured?: boolean): Promise<ProductDTO> {
    const product = await ProductModel.findById(productId);
    if (!product) throw new AppError('Product not found.', 404);

    product.isFeatured = isFeatured !== undefined ? isFeatured : !product.isFeatured;
    await product.save();
    return ProductViewModel.toDTO(product);
  }

  /**
   * Admin: uploads and attaches product images and 360° videos to Cloudinary and MongoDB.
   */
  async attachMedia(
    productId: string,
    imageFiles: Express.Multer.File[],
    videoFiles: Express.Multer.File[]
  ): Promise<ProductDTO> {
    const product = await ProductModel.findById(productId);
    if (!product) throw new AppError('Product not found.', 404);

    if (imageFiles.length === 0 && videoFiles.length === 0) {
      throw new AppError('Please provide at least one image or video file.', 400);
    }

    const hasPrimary = product.images.some((img) => img.isPrimary);

    for (let i = 0; i < imageFiles.length; i += 1) {
      const uploaded = await cloudinaryMediaService.uploadProductImage(imageFiles[i]);
      product.images.push({
        url: uploaded.url,
        publicId: uploaded.publicId,
        alt: product.title,
        isPrimary: !hasPrimary && i === 0,
      });
    }

    for (const videoFile of videoFiles) {
      const uploaded = await cloudinaryMediaService.uploadProductVideo(videoFile);
      product.videos.push({
        url: uploaded.url,
        publicId: uploaded.publicId,
        thumbnailUrl: uploaded.thumbnailUrl,
        duration: uploaded.duration,
      });
    }

    await product.save();
    return ProductViewModel.toDTO(product);
  }

  /**
   * Admin: removes a media asset (image or video) from both Cloudinary and MongoDB.
   */
  async removeMedia(productId: string, publicId: string): Promise<ProductDTO> {
    const product = await ProductModel.findById(productId);
    if (!product) throw new AppError('Product not found.', 404);

    const decodedPublicId = decodeURIComponent(publicId);
    const imgIndex = product.images.findIndex((img) => img.publicId === decodedPublicId);
    const vidIndex = product.videos.findIndex((vid) => vid.publicId === decodedPublicId);

    if (imgIndex === -1 && vidIndex === -1) {
      throw new AppError('Media asset not found on this product.', 404);
    }

    if (imgIndex >= 0) {
      const wasPrimary = product.images[imgIndex].isPrimary;
      product.images.splice(imgIndex, 1);
      if (wasPrimary && product.images.length > 0) {
        product.images[0].isPrimary = true;
      }
      await cloudinaryMediaService.deleteAsset(decodedPublicId, 'image');
    }

    if (vidIndex >= 0) {
      product.videos.splice(vidIndex, 1);
      await cloudinaryMediaService.deleteAsset(decodedPublicId, 'video');
    }

    await product.save();
    return ProductViewModel.toDTO(product);
  }

  /**
   * Admin: deletes a product and cleans up all associated Cloudinary images and videos.
   */
  async deleteProduct(productId: string): Promise<void> {
    const product = await ProductModel.findById(productId);
    if (!product) throw new AppError('Product not found.', 404);

    const cleanupTasks: Promise<void>[] = [
      ...product.images.map((img) =>
        cloudinaryMediaService.deleteAsset(img.publicId, 'image').catch(() => undefined)
      ),
      ...product.videos.map((vid) =>
        cloudinaryMediaService.deleteAsset(vid.publicId, 'video').catch(() => undefined)
      ),
    ];

    await Promise.all(cleanupTasks);
    await product.deleteOne();
  }
}

export const productService = new ProductService();
