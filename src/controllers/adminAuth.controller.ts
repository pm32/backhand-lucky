import { NextFunction, Request, Response } from 'express';
import { AuthenticatedAdminRequest } from '../middlewares/authAdmin.middleware';
import { adminAuthService } from '../services/adminAuth.service';

/**
 * Thin HTTP controller for Admin authentication (isolated `admins` collection).
 */
export class AdminAuthController {
  /**
   * POST /api/v1/auth/admin/login
   */
  async login(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { email, password } = req.body as { email: string; password: string };
      const result = await adminAuthService.loginAdmin(email, password);

      res.status(200).json({
        success: true,
        message: 'Admin authenticated successfully.',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/auth/admin/me
   */
  async me(req: AuthenticatedAdminRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const admin = await adminAuthService.getAdminProfile(req.adminId!);
      res.status(200).json({
        success: true,
        message: 'Admin profile retrieved.',
        data: admin,
      });
    } catch (error) {
      next(error);
    }
  }
}

export const adminAuthController = new AdminAuthController();
