import { NextFunction, Request, Response } from 'express';
import { AuthenticatedUserRequest } from '../middlewares/authUser.middleware';
import { cartWishlistService } from '../services/cartWishlist.service';
import {
  AddressInput,
  UpdateProfileInput,
  userProfileService,
} from '../services/userProfile.service';

/**
 * Thin HTTP controller for Customer Profile, Addresses, Cart, Wishlist, and Admin user management.
 */
export class UserController {
  /**
   * GET /api/v1/users/me
   */
  async getMe(req: AuthenticatedUserRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const profile = await userProfileService.getProfile(req.userId!);
      res.status(200).json({
        success: true,
        message: 'Customer profile retrieved.',
        data: profile,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * PATCH /api/v1/users/me
   */
  async updateMe(req: AuthenticatedUserRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const profile = await userProfileService.updateProfile(
        req.userId!,
        req.body as UpdateProfileInput
      );
      res.status(200).json({
        success: true,
        message: 'Customer profile updated.',
        data: profile,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/v1/users/me/addresses
   */
  async addAddress(req: AuthenticatedUserRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const addresses = await userProfileService.addAddress(
        req.userId!,
        req.body as AddressInput
      );
      res.status(201).json({
        success: true,
        message: 'Address added successfully.',
        data: addresses,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * PATCH /api/v1/users/me/addresses/:addressId
   */
  async updateAddress(
    req: AuthenticatedUserRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const addresses = await userProfileService.updateAddress(
        req.userId!,
        String(req.params.addressId),
        req.body as Partial<AddressInput>
      );
      res.status(200).json({
        success: true,
        message: 'Address updated successfully.',
        data: addresses,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * DELETE /api/v1/users/me/addresses/:addressId
   */
  async deleteAddress(
    req: AuthenticatedUserRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const addresses = await userProfileService.deleteAddress(
        req.userId!,
        String(req.params.addressId)
      );
      res.status(200).json({
        success: true,
        message: 'Address removed successfully.',
        data: addresses,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/users/me/cart
   */
  async getCart(req: AuthenticatedUserRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const cart = await cartWishlistService.getCart(req.userId!);
      res.status(200).json({
        success: true,
        message: 'Cart retrieved.',
        data: cart,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/v1/users/me/cart
   */
  async addToCart(req: AuthenticatedUserRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { productId, quantity, variant } = req.body as {
        productId: string;
        quantity?: number;
        variant?: string;
      };
      const cart = await cartWishlistService.addToCart(req.userId!, productId, quantity, variant);
      res.status(200).json({
        success: true,
        message: 'Item added to cart.',
        data: cart,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * PATCH /api/v1/users/me/cart/:productId
   */
  async updateCartItem(
    req: AuthenticatedUserRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { productId: bodyProductId, quantity, variant } = req.body as {
        productId?: string;
        quantity: number;
        variant?: string;
      };
      const targetProductId = String(req.params.productId || bodyProductId || '');
      const cart = await cartWishlistService.updateCartItem(
        req.userId!,
        targetProductId,
        quantity,
        variant
      );
      res.status(200).json({
        success: true,
        message: 'Cart updated.',
        data: cart,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * DELETE /api/v1/users/me/cart/:productId
   */
  async removeCartItem(
    req: AuthenticatedUserRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const variant = typeof req.query.variant === 'string' ? req.query.variant : undefined;
      const cart = await cartWishlistService.removeCartItem(
        req.userId!,
        String(req.params.productId),
        variant
      );
      res.status(200).json({
        success: true,
        message: 'Item removed from cart.',
        data: cart,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/v1/users/me/wishlist/toggle/:productId
   */
  async toggleWishlist(
    req: AuthenticatedUserRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const result = await cartWishlistService.toggleWishlist(
        req.userId!,
        String(req.params.productId)
      );
      res.status(200).json({
        success: true,
        message: result.liked ? 'Added to wishlist.' : 'Removed from wishlist.',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/users/me/wishlist
   */
  async getWishlist(
    req: AuthenticatedUserRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const items = await cartWishlistService.getWishlist(req.userId!);
      res.status(200).json({
        success: true,
        message: 'Wishlist retrieved.',
        data: items,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Admin: GET /api/v1/admin/users
   */
  async adminListUsers(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const page = Number(req.query.page ?? 1);
      const limit = Number(req.query.limit ?? 20);
      const search = typeof req.query.search === 'string' ? req.query.search : undefined;
      const result = await userProfileService.listCustomersForAdmin(page, limit, search);
      res.status(200).json({
        success: true,
        message: 'Customers retrieved.',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Admin: GET /api/v1/admin/users/:id
   */
  async adminGetUserById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const profile = await userProfileService.getProfile(String(req.params.id));
      res.status(200).json({
        success: true,
        message: 'Customer retrieved.',
        data: profile,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Admin: PATCH /api/v1/admin/users/:id/status
   */
  async adminUpdateUserStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { isActive } = req.body as { isActive: boolean };
      const profile = await userProfileService.updateCustomerStatus(String(req.params.id), isActive);
      res.status(200).json({
        success: true,
        message: 'Customer status updated.',
        data: profile,
      });
    } catch (error) {
      next(error);
    }
  }
}

export const userController = new UserController();
