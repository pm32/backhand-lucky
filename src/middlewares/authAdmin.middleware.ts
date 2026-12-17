import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { AdminModel, AdminRole } from '../models/Admin.model';
import { AdminJwtPayload } from '../services/adminAuth.service';
import { AppError } from './errorHandler.middleware';

/**
 * Extended Express Request carrying authenticated Admin identity.
 */
export interface AuthenticatedAdminRequest extends Request {
  adminId?: string;
  adminEmail?: string;
  adminRole?: AdminRole;
}

/**
 * Middleware that verifies an Admin JWT (`Authorization: Bearer <token>`)
 * against `JWT_ADMIN_SECRET` and validates membership in the separate `admins` collection.
 */
export async function authAdminMiddleware(
  req: AuthenticatedAdminRequest,
  _res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError('Admin authentication required.', 401);
    }

    const token = authHeader.slice(7).trim();
    const decoded = jwt.verify(token, env.JWT_ADMIN_SECRET) as AdminJwtPayload;

    if (decoded.type !== 'admin' || !decoded.sub) {
      throw new AppError('Invalid admin authentication token.', 401);
    }

    const admin = await AdminModel.findById(decoded.sub).select('_id email role isActive');
    if (!admin || !admin.isActive) {
      throw new AppError('Admin account not found or disabled.', 401);
    }

    req.adminId = admin._id.toString();
    req.adminEmail = admin.email;
    req.adminRole = admin.role;
    next();
  } catch (error) {
    if (error instanceof AppError) {
      next(error);
      return;
    }
    next(new AppError('Invalid or expired admin token.', 401));
  }
}
