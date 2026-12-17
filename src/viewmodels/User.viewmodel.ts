import { IAddress, IBillingPreferences, IProfileImage, IUser } from '../models/User.model';
import { IProduct } from '../models/Product.model';
import { ProductDTO, ProductViewModel } from './Product.viewmodel';

/**
 * Sanitized customer address DTO.
 */
export interface AddressDTO {
  id: string;
  label: 'Home' | 'Work' | 'Other';
  recipientName: string;
  mobileNumber: string;
  street: string;
  landmark?: string;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
}

/**
 * Populated cart item DTO.
 */
export interface CartItemDTO {
  productId: string;
  variant?: string;
  quantity: number;
  product?: ProductDTO;
}

/**
 * Sanitized customer profile DTO exposed by API responses.
 */
export interface UserProfileDTO {
  id: string;
  fullName: string;
  email: string;
  mobileNumber?: string;
  profileImage?: IProfileImage;
  addresses: AddressDTO[];
  cartCount: number;
  wishlistCount: number;
  billingPreferences?: IBillingPreferences;
  isEmailVerified: boolean;
  isActive: boolean;
  lastLoginAt?: string;
  createdAt: string;
}

/**
 * ViewModel responsible for transforming Mongoose `User` documents into safe, structured DTOs.
 */
export class UserViewModel {
  /**
   * Maps a single `IAddress` subdocument to an `AddressDTO`.
   */
  static toAddressDTO(address: IAddress): AddressDTO {
    return {
      id: address._id.toString(),
      label: address.label,
      recipientName: address.recipientName,
      mobileNumber: address.mobileNumber,
      street: address.street,
      landmark: address.landmark,
      city: address.city,
      state: address.state,
      pincode: address.pincode,
      isDefault: address.isDefault,
    };
  }

  /**
   * Maps an `IUser` document into a sanitized `UserProfileDTO`.
   */
  static toProfileDTO(user: IUser): UserProfileDTO {
    const cartCount = user.cart.reduce((sum, item) => sum + item.quantity, 0);

    return {
      id: user._id.toString(),
      fullName: user.fullName,
      email: user.email,
      mobileNumber: user.mobileNumber,
      profileImage: user.profileImage?.url
        ? { url: user.profileImage.url, publicId: user.profileImage.publicId }
        : undefined,
      addresses: user.addresses.map((addr) => UserViewModel.toAddressDTO(addr)),
      cartCount,
      wishlistCount: user.likedProducts.length,
      billingPreferences: user.billingPreferences,
      isEmailVerified: user.isEmailVerified,
      isActive: user.isActive,
      lastLoginAt: user.lastLoginAt?.toISOString(),
      createdAt: user.createdAt.toISOString(),
    };
  }

  /**
   * Maps a populated cart array into `CartItemDTO[]`.
   */
  static toCartDTO(
    cartItems: Array<{ productId: IProduct | string; variant?: string; quantity: number }>
  ): CartItemDTO[] {
    return cartItems.map((item) => {
      if (typeof item.productId === 'object' && item.productId !== null && 'title' in item.productId) {
        return {
          productId: item.productId._id.toString(),
          variant: item.variant,
          quantity: item.quantity,
          product: ProductViewModel.toDTO(item.productId),
        };
      }
      return {
        productId: String(item.productId),
        variant: item.variant,
        quantity: item.quantity,
      };
    });
  }
}
