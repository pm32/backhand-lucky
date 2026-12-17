import { Types } from 'mongoose';
import { IProduct, ProductModel } from '../models/Product.model';
import { UserModel } from '../models/User.model';
import { CartItemDTO, UserViewModel } from '../viewmodels/User.viewmodel';
import { ProductDTO, ProductViewModel } from '../viewmodels/Product.viewmodel';
import { AppError } from '../middlewares/errorHandler.middleware';

/**
 * Service managing persistent server-side Cart and Liked/Wishlist synchronization.
 */
export class CartWishlistService {
  /**
   * Returns the customer's populated shopping cart.
   */
  async getCart(userId: string): Promise<CartItemDTO[]> {
    const user = await UserModel.findById(userId).populate<{
      cart: Array<{ productId: IProduct; variant?: string; quantity: number }>;
    }>('cart.productId');

    if (!user) throw new AppError('Customer not found.', 404);

    // Filter out any deleted products gracefully
    const validItems = user.cart.filter((item) => item.productId !== null);
    return UserViewModel.toCartDTO(validItems);
  }

  /**
   * Adds a product to the customer's cart or increments its quantity.
   */
  async addToCart(
    userId: string,
    productId: string,
    quantity = 1,
    variant?: string
  ): Promise<CartItemDTO[]> {
    const product = await ProductModel.findById(productId);
    if (!product || !product.isActive) {
      throw new AppError('Product not found or unavailable.', 404);
    }
    if (product.stock < quantity) {
      throw new AppError(`Only ${product.stock} unit(s) available in stock.`, 400);
    }

    const user = await UserModel.findById(userId);
    if (!user) throw new AppError('Customer not found.', 404);

    const existing = user.cart.find(
      (item) =>
        item.productId.toString() === productId &&
        (item.variant ?? '') === (variant ?? '')
    );

    if (existing) {
      const nextQty = existing.quantity + quantity;
      if (nextQty > product.stock) {
        throw new AppError(`Cannot add more than ${product.stock} unit(s).`, 400);
      }
      existing.quantity = Math.min(20, nextQty);
    } else {
      user.cart.push({
        productId: new Types.ObjectId(productId),
        variant,
        quantity,
      });
    }

    await user.save();
    return this.getCart(userId);
  }

  /**
   * Updates quantity for a cart item (removes if quantity <= 0).
   */
  async updateCartItem(
    userId: string,
    productId: string,
    quantity: number,
    variant?: string
  ): Promise<CartItemDTO[]> {
    const user = await UserModel.findById(userId);
    if (!user) throw new AppError('Customer not found.', 404);

    const index = user.cart.findIndex(
      (item) =>
        item.productId.toString() === productId &&
        (item.variant ?? '') === (variant ?? '')
    );

    if (index === -1) {
      throw new AppError('Item not found in cart.', 404);
    }

    if (quantity <= 0) {
      user.cart.splice(index, 1);
    } else {
      const product = await ProductModel.findById(productId);
      if (!product || product.stock < quantity) {
        throw new AppError(`Only ${product?.stock ?? 0} unit(s) available in stock.`, 400);
      }
      user.cart[index].quantity = Math.min(20, quantity);
    }

    await user.save();
    return this.getCart(userId);
  }

  /**
   * Removes an item from the customer's cart.
   */
  async removeCartItem(
    userId: string,
    productId: string,
    variant?: string
  ): Promise<CartItemDTO[]> {
    const user = await UserModel.findById(userId);
    if (!user) throw new AppError('Customer not found.', 404);

    user.cart = user.cart.filter(
      (item) =>
        !(
          item.productId.toString() === productId &&
          (variant === undefined || (item.variant ?? '') === variant)
        )
    );

    await user.save();
    return this.getCart(userId);
  }

  /**
   * Toggles a product in the customer's liked/wishlist collection.
   */
  async toggleWishlist(
    userId: string,
    productId: string
  ): Promise<{ liked: boolean; wishlistCount: number }> {
    const product = await ProductModel.findById(productId);
    if (!product || !product.isActive) {
      throw new AppError('Product not found.', 404);
    }

    const user = await UserModel.findById(userId);
    if (!user) throw new AppError('Customer not found.', 404);

    const existingIndex = user.likedProducts.findIndex(
      (id) => id.toString() === productId
    );

    let liked = false;
    if (existingIndex >= 0) {
      user.likedProducts.splice(existingIndex, 1);
      liked = false;
    } else {
      user.likedProducts.push(new Types.ObjectId(productId));
      liked = true;
    }

    await user.save();
    return { liked, wishlistCount: user.likedProducts.length };
  }

  /**
   * Returns all active products in the customer's wishlist.
   */
  async getWishlist(userId: string): Promise<ProductDTO[]> {
    const user = await UserModel.findById(userId).populate<{
      likedProducts: IProduct[];
    }>('likedProducts');

    if (!user) throw new AppError('Customer not found.', 404);

    const activeProducts = user.likedProducts.filter((p) => p && p.isActive);
    return ProductViewModel.toListDTO(activeProducts);
  }
}

export const cartWishlistService = new CartWishlistService();
