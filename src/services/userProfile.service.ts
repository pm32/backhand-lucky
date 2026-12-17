import { Types } from 'mongoose';
import { IBillingPreferences, IUser, UserModel } from '../models/User.model';
import { AddressDTO, UserProfileDTO, UserViewModel } from '../viewmodels/User.viewmodel';
import { AppError } from '../middlewares/errorHandler.middleware';
import { cloudinaryMediaService } from './cloudinaryMedia.service';

/**
 * Input payload for updating customer profile fields.
 */
export interface UpdateProfileInput {
  fullName?: string;
  mobileNumber?: string;
  billingPreferences?: IBillingPreferences;
}

/**
 * Input payload for creating or updating a customer address.
 */
export interface AddressInput {
  label?: 'Home' | 'Work' | 'Other';
  recipientName: string;
  mobileNumber: string;
  street: string;
  landmark?: string;
  city: string;
  state: string;
  pincode: string;
  isDefault?: boolean;
}

/**
 * Service managing customer profile, avatar uploads, and multiple delivery addresses.
 */
export class UserProfileService {
  /**
   * Loads an active user or throws 404.
   */
  private async findActiveUser(userId: string): Promise<IUser> {
    const user = await UserModel.findById(userId);
    if (!user || !user.isActive) {
      throw new AppError('Customer account not found.', 404);
    }
    return user;
  }

  /**
   * Returns the authenticated customer's profile DTO.
   */
  async getProfile(userId: string): Promise<UserProfileDTO> {
    const user = await this.findActiveUser(userId);
    return UserViewModel.toProfileDTO(user);
  }

  /**
   * Updates basic profile fields and billing GSTIN preferences.
   */
  async updateProfile(userId: string, input: UpdateProfileInput): Promise<UserProfileDTO> {
    const user = await this.findActiveUser(userId);

    if (input.fullName !== undefined) user.fullName = input.fullName.trim();
    if (input.mobileNumber !== undefined) user.mobileNumber = input.mobileNumber.trim();
    if (input.billingPreferences !== undefined) {
      user.billingPreferences = {
        gstin: input.billingPreferences.gstin?.trim().toUpperCase(),
        companyName: input.billingPreferences.companyName?.trim(),
      };
    }

    await user.save();
    return UserViewModel.toProfileDTO(user);
  }

  /**
   * Uploads a new customer avatar to Cloudinary and removes the previous avatar asset.
   */
  async updateAvatar(userId: string, file: Express.Multer.File): Promise<UserProfileDTO> {
    const user = await this.findActiveUser(userId);
    const previousPublicId = user.profileImage?.publicId;

    const uploaded = await cloudinaryMediaService.uploadAvatar(file);
    user.profileImage = {
      url: uploaded.url,
      publicId: uploaded.publicId,
    };
    await user.save();

    if (previousPublicId) {
      await cloudinaryMediaService.deleteAsset(previousPublicId, 'image').catch(() => undefined);
    }

    return UserViewModel.toProfileDTO(user);
  }

  /**
   * Adds a new address to the customer's address book.
   */
  async addAddress(userId: string, input: AddressInput): Promise<AddressDTO[]> {
    const user = await this.findActiveUser(userId);

    const shouldBeDefault = input.isDefault === true || user.addresses.length === 0;
    if (shouldBeDefault) {
      for (const addr of user.addresses) {
        addr.isDefault = false;
      }
    }

    user.addresses.push({
      _id: new Types.ObjectId(),
      label: input.label ?? 'Home',
      recipientName: input.recipientName,
      mobileNumber: input.mobileNumber,
      street: input.street,
      landmark: input.landmark,
      city: input.city,
      state: input.state,
      pincode: input.pincode,
      isDefault: shouldBeDefault,
    });

    await user.save();
    return user.addresses.map((addr) => UserViewModel.toAddressDTO(addr));
  }

  /**
   * Updates an existing saved address by ID.
   */
  async updateAddress(
    userId: string,
    addressId: string,
    input: Partial<AddressInput>
  ): Promise<AddressDTO[]> {
    const user = await this.findActiveUser(userId);
    const address = user.addresses.id(addressId);

    if (!address) {
      throw new AppError('Address not found.', 404);
    }

    if (input.isDefault === true) {
      for (const addr of user.addresses) {
        addr.isDefault = false;
      }
    }

    if (input.label !== undefined) address.label = input.label;
    if (input.recipientName !== undefined) address.recipientName = input.recipientName;
    if (input.mobileNumber !== undefined) address.mobileNumber = input.mobileNumber;
    if (input.street !== undefined) address.street = input.street;
    if (input.landmark !== undefined) address.landmark = input.landmark;
    if (input.city !== undefined) address.city = input.city;
    if (input.state !== undefined) address.state = input.state;
    if (input.pincode !== undefined) address.pincode = input.pincode;
    if (input.isDefault !== undefined) address.isDefault = input.isDefault;

    await user.save();
    return user.addresses.map((addr) => UserViewModel.toAddressDTO(addr));
  }

  /**
   * Deletes an address from the customer's address book.
   */
  async deleteAddress(userId: string, addressId: string): Promise<AddressDTO[]> {
    const user = await this.findActiveUser(userId);
    const address = user.addresses.id(addressId);

    if (!address) {
      throw new AppError('Address not found.', 404);
    }

    const wasDefault = address.isDefault;
    address.deleteOne();

    if (wasDefault && user.addresses.length > 0) {
      user.addresses[0].isDefault = true;
    }

    await user.save();
    return user.addresses.map((addr) => UserViewModel.toAddressDTO(addr));
  }

  /**
   * Admin helper: lists customers with pagination and search.
   */
  async listCustomersForAdmin(page = 1, limit = 20, search?: string) {
    const skip = (page - 1) * limit;
    const filter: Record<string, unknown> = {};

    if (search?.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [{ fullName: regex }, { email: regex }, { mobileNumber: regex }];
    }

    const [users, total] = await Promise.all([
      UserModel.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      UserModel.countDocuments(filter),
    ]);

    return {
      items: users.map((u) => UserViewModel.toProfileDTO(u)),
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  /**
   * Admin helper: updates a customer's `isActive` status.
   */
  async updateCustomerStatus(userId: string, isActive: boolean): Promise<UserProfileDTO> {
    const user = await UserModel.findByIdAndUpdate(
      userId,
      { isActive },
      { new: true }
    );
    if (!user) {
      throw new AppError('Customer not found.', 404);
    }
    return UserViewModel.toProfileDTO(user);
  }
}

export const userProfileService = new UserProfileService();
