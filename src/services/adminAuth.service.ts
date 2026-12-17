import bcrypt from 'bcryptjs';
import jwt, { SignOptions } from 'jsonwebtoken';
import { env } from '../config/env';
import { AdminModel, AdminRole } from '../models/Admin.model';
import { AdminDTO, AdminViewModel } from '../viewmodels/Admin.viewmodel';
import { AppError } from '../middlewares/errorHandler.middleware';

/**
 * Admin JWT payload structure (signed with separate `JWT_ADMIN_SECRET`).
 */
export interface AdminJwtPayload {
  sub: string;
  email: string;
  role: AdminRole;
  type: 'admin';
}

/**
 * Response returned upon successful Admin login.
 */
export interface AdminAuthResponse {
  token: string;
  admin: AdminDTO;
}

/**
 * Service handling isolated Admin authentication and super-admin seeding.
 */
export class AdminAuthService {
  /**
   * Authenticates an Admin against the separate `admins` collection.
   */
  async loginAdmin(email: string, password: string): Promise<AdminAuthResponse> {
    const normalizedEmail = email.trim().toLowerCase();
    const admin = await AdminModel.findOne({ email: normalizedEmail });

    if (!admin) {
      throw new AppError('Invalid admin credentials.', 401);
    }

    if (!admin.isActive) {
      throw new AppError('Admin account is disabled.', 403);
    }

    const isPasswordValid = await bcrypt.compare(password, admin.passwordHash);
    if (!isPasswordValid) {
      throw new AppError('Invalid admin credentials.', 401);
    }

    admin.lastLoginAt = new Date();
    await admin.save();

    const payload: AdminJwtPayload = {
      sub: admin._id.toString(),
      email: admin.email,
      role: admin.role,
      type: 'admin',
    };

    const signOptions: SignOptions = {
      expiresIn: env.JWT_ADMIN_EXPIRES_IN as SignOptions['expiresIn'],
    };

    const token = jwt.sign(payload, env.JWT_ADMIN_SECRET, signOptions);

    return {
      token,
      admin: AdminViewModel.toDTO(admin),
    };
  }

  /**
   * Fetches the authenticated Admin profile DTO.
   */
  async getAdminProfile(adminId: string): Promise<AdminDTO> {
    const admin = await AdminModel.findById(adminId);
    if (!admin || !admin.isActive) {
      throw new AppError('Admin account not found or inactive.', 404);
    }
    return AdminViewModel.toDTO(admin);
  }

  /**
   * Idempotently seeds the primary Super-Admin account from environment variables.
   */
  async seedSuperAdmin(): Promise<{ created: boolean; admin: AdminDTO }> {
    const email = env.ADMIN_SEED_EMAIL.trim().toLowerCase();
    const existing = await AdminModel.findOne({ email });

    if (existing) {
      return { created: false, admin: AdminViewModel.toDTO(existing) };
    }

    const passwordHash = await bcrypt.hash(env.ADMIN_SEED_PASSWORD, 12);
    const admin = await AdminModel.create({
      name: env.ADMIN_SEED_NAME,
      email,
      passwordHash,
      role: 'super-admin',
      permissions: ['*'],
      isActive: true,
    });

    return { created: true, admin: AdminViewModel.toDTO(admin) };
  }
}

export const adminAuthService = new AdminAuthService();
