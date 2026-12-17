import crypto from 'crypto';
import { BlogModel, IBlog } from '../models/Blog.model';
import { GalleryModel, IGallery } from '../models/Gallery.model';
import { AppError } from '../middlewares/errorHandler.middleware';
import { cloudinaryMediaService } from './cloudinaryMedia.service';

/**
 * Input payload for creating or updating a Jaipur Journal blog post.
 */
export interface BlogInput {
  title: string;
  excerpt: string;
  content: string;
  authorName?: string;
  tags?: string[];
  isPublished?: boolean;
}

/**
 * Input payload for creating or updating a Gallery lookbook item.
 */
export interface GalleryInput {
  title: string;
  caption?: string;
  category?: IGallery['category'];
  linkedProductIds?: string[];
  isFeatured?: boolean;
  displayOrder?: number;
}

/**
 * Service managing Jaipur Journal blogs and Lookbook & Artisan Gallery items.
 */
export class EditorialService {
  /**
   * Generates a unique URL slug for a blog post.
   */
  private async generateUniqueBlogSlug(title: string): Promise<string> {
    const base = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
    const existing = await BlogModel.findOne({ slug: base });
    if (!existing) return base;
    return `${base}-${crypto.randomBytes(3).toString('hex')}`;
  }

  /**
   * Public: lists published blog posts with pagination.
   */
  async listPublishedBlogs(page = 1, limit = 10) {
    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
      BlogModel.find({ isPublished: true }).sort({ publishedAt: -1 }).skip(skip).limit(limit),
      BlogModel.countDocuments({ isPublished: true }),
    ]);

    return {
      items,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  /**
   * Public: retrieves a single published blog post by slug.
   */
  async getPublishedBlogBySlug(slug: string): Promise<IBlog> {
    const blog = await BlogModel.findOne({ slug: slug.toLowerCase(), isPublished: true });
    if (!blog) throw new AppError('Blog post not found.', 404);
    return blog;
  }

  /**
   * Admin: lists all blog posts (drafts and published).
   */
  async listAllBlogsForAdmin(): Promise<IBlog[]> {
    return BlogModel.find().sort({ createdAt: -1 });
  }

  /**
   * Admin: creates a blog post with optional cover image upload.
   */
  async createBlog(input: BlogInput, coverFile?: Express.Multer.File): Promise<IBlog> {
    const slug = await this.generateUniqueBlogSlug(input.title);
    let coverImage: IBlog['coverImage'];

    if (coverFile) {
      const uploaded = await cloudinaryMediaService.uploadEditorialMedia(coverFile, 'image');
      coverImage = { url: uploaded.url, publicId: uploaded.publicId };
    }

    return BlogModel.create({
      ...input,
      slug,
      coverImage,
      publishedAt: input.isPublished ? new Date() : undefined,
    });
  }

  /**
   * Admin: updates a blog post and optionally replaces its cover image.
   */
  async updateBlog(
    blogId: string,
    input: Partial<BlogInput>,
    coverFile?: Express.Multer.File
  ): Promise<IBlog> {
    const blog = await BlogModel.findById(blogId);
    if (!blog) throw new AppError('Blog post not found.', 404);

    if (input.title !== undefined && input.title !== blog.title) {
      blog.title = input.title;
      blog.slug = await this.generateUniqueBlogSlug(input.title);
    }
    if (input.excerpt !== undefined) blog.excerpt = input.excerpt;
    if (input.content !== undefined) blog.content = input.content;
    if (input.authorName !== undefined) blog.authorName = input.authorName;
    if (input.tags !== undefined) blog.tags = input.tags;
    if (input.isPublished !== undefined) {
      blog.isPublished = input.isPublished;
      if (input.isPublished && !blog.publishedAt) {
        blog.publishedAt = new Date();
      }
    }

    if (coverFile) {
      const oldPublicId = blog.coverImage?.publicId;
      const uploaded = await cloudinaryMediaService.uploadEditorialMedia(coverFile, 'image');
      blog.coverImage = { url: uploaded.url, publicId: uploaded.publicId };
      if (oldPublicId) {
        await cloudinaryMediaService.deleteAsset(oldPublicId, 'image').catch(() => undefined);
      }
    }

    await blog.save();
    return blog;
  }

  /**
   * Admin: deletes a blog post and its Cloudinary cover image.
   */
  async deleteBlog(blogId: string): Promise<void> {
    const blog = await BlogModel.findById(blogId);
    if (!blog) throw new AppError('Blog post not found.', 404);

    if (blog.coverImage?.publicId) {
      await cloudinaryMediaService
        .deleteAsset(blog.coverImage.publicId, 'image')
        .catch(() => undefined);
    }
    await blog.deleteOne();
  }

  /**
   * Public: lists gallery lookbook items with optional category filter.
   */
  async listGallery(category?: IGallery['category']): Promise<IGallery[]> {
    const filter: Record<string, unknown> = {};
    if (category) filter.category = category;
    return GalleryModel.find(filter)
      .populate('linkedProductIds', 'title slug finalPrice images')
      .sort({ displayOrder: 1, createdAt: -1 });
  }

  /**
   * Admin: creates a gallery lookbook item with Cloudinary image or video upload.
   */
  async createGalleryItem(
    input: GalleryInput,
    mediaFile: Express.Multer.File
  ): Promise<IGallery> {
    const resourceType = mediaFile.mimetype.startsWith('video/') ? 'video' : 'image';
    const uploaded = await cloudinaryMediaService.uploadEditorialMedia(mediaFile, resourceType);

    return GalleryModel.create({
      ...input,
      mediaType: resourceType,
      media: {
        url: uploaded.url,
        publicId: uploaded.publicId,
        thumbnailUrl: uploaded.thumbnailUrl,
      },
    });
  }

  /**
   * Admin: deletes a gallery item and its Cloudinary asset.
   */
  async deleteGalleryItem(galleryId: string): Promise<void> {
    const item = await GalleryModel.findById(galleryId);
    if (!item) throw new AppError('Gallery item not found.', 404);

    await cloudinaryMediaService
      .deleteAsset(item.media.publicId, item.mediaType)
      .catch(() => undefined);
    await item.deleteOne();
  }
}

export const editorialService = new EditorialService();
