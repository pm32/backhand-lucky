import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { UserModel } from '../models/User.model';
import { UserJwtPayload } from '../services/userAuth.service';
import { AppError } from './errorHandler.middleware';

/**
 * Extended Express Request carrying authenticated customer identity.
 */
export interface AuthenticatedUserRequest extends Request {
  userId?: string;
  userEmail?: string;
}

/**
 * Middleware that verifies a Customer JWT (`Authorization: Bearer <token>`)
 * against `JWT_USER_SECRET` and ensures the customer account is active.
 */
export async function authUserMiddleware(
  req: AuthenticatedUserRequest,
  _res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError('Authentication required. Missing Bearer token.', 401);
    }

    const token = authHeader.slice(7).trim();
    const decoded = jwt.verify(token, env.JWT_USER_SECRET) as UserJwtPayload;

    if (decoded.type !== 'user' || !decoded.sub) {
      throw new AppError('Invalid customer authentication token.', 401);
    }

    const user = await UserModel.findById(decoded.sub).select('_id email isActive');
    if (!user || !user.isActive) {
      throw new AppError('Customer account not found or inactive.', 401);
    }

    req.userId = user._id.toString();
    req.userEmail = user.email;
    next();
  } catch (error) {
    if (error instanceof AppError) {
      next(error);
      return;
    }
    next(new AppError('Invalid or expired authentication token.', 401));
  }
}
