import {
  IProduct,
  IProductImage,
  IProductVariant,
  IProductVideo,
  ProductCategory,
  ProductMotif,
} from '../models/Product.model';

/**
 * Structured product media gallery DTO.
 */
export interface ProductMediaGalleryDTO {
  primaryImage: IProductImage | null;
  images: IProductImage[];
  videos: IProductVideo[];
}

/**
 * Public & Admin Product DTO with computed pricing and display badges.
 */
export interface ProductDTO {
  id: string;
  title: string;
  slug: string;
  sku: string;
  description: string;
  craftStory?: string;
  category: ProductCategory;
  motifs: ProductMotif[];
  media: ProductMediaGalleryDTO;
  price: number;
  discountPercent: number;
  finalPrice: number;
  savingsAmount: number;
  taxRate: number;
  isFeatured: boolean;
  stock: number;
  inStock: boolean;
  variants: IProductVariant[];
  averageRating: number;
  reviewCount: number;
  badges: string[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

/**
 * ViewModel responsible for computing effective prices, gallery ordering, and merchandising badges.
 */
export class ProductViewModel {
  /**
   * Transforms a Mongoose `IProduct` document into a `ProductDTO`.
   */
  static toDTO(product: IProduct): ProductDTO {
    const finalPrice = Math.round(product.price * (1 - product.discountPercent / 100));
    const savingsAmount = Math.max(0, product.price - finalPrice);
    const primaryImage =
      product.images.find((img) => img.isPrimary) ?? product.images[0] ?? null;

    const badges: string[] = [];
    if (product.isFeatured) badges.push('Featured');
    if (product.discountPercent > 0) badges.push(`${product.discountPercent}% OFF`);
    if (product.videos.length > 0) badges.push('360° Video');
    if (product.stock > 0 && product.stock <= 5) badges.push('Only a few left');
    if (product.stock === 0) badges.push('Sold Out');

    return {
      id: product._id.toString(),
      title: product.title,
      slug: product.slug,
      sku: product.sku,
      description: product.description,
      craftStory: product.craftStory,
      category: product.category,
      motifs: product.motifs,
      media: {
        primaryImage,
        images: product.images,
        videos: product.videos,
      },
      price: product.price,
      discountPercent: product.discountPercent,
      finalPrice,
      savingsAmount,
      taxRate: product.taxRate,
      isFeatured: product.isFeatured,
      stock: product.stock,
      inStock: product.stock > 0,
      variants: product.variants,
      averageRating: product.averageRating ?? 0,
      reviewCount: product.reviewCount ?? 0,
      badges,
      isActive: product.isActive,
      createdAt: product.createdAt.toISOString(),
      updatedAt: product.updatedAt.toISOString(),
    };
  }

  /**
   * Transforms an array of `IProduct` documents into `ProductDTO[]`.
   */
  static toListDTO(products: IProduct[]): ProductDTO[] {
    return products.map((product) => ProductViewModel.toDTO(product));
  }
}
