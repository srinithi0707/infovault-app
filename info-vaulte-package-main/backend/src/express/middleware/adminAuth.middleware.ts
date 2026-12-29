import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { ENV } from '../config/env';
import { prisma } from '../config/prisma';
import { AppError } from './error.middleware';

export interface AuthenticatedAdmin {
  id: string;
  username: string;
  email: string;
  role: string;
}

declare global {
  namespace Express {
    interface Request {
      authAdmin?: AuthenticatedAdmin;
    }
  }
}

interface AdminTokenPayload {
  sub: string;
  username: string;
  role: string;
  type: string;
}

export async function requireAdminAuth(
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const header = req.headers.authorization;
    if (!header || !header.startsWith('Bearer ')) {
      throw new AppError(401, 'Admin authentication token is required.', 'ADMIN_UNAUTHORIZED');
    }

    const token = header.slice(7).trim();
    if (!token) {
      throw new AppError(401, 'Admin authentication token is missing.', 'ADMIN_UNAUTHORIZED');
    }

    let decoded: AdminTokenPayload;
    try {
      decoded = jwt.verify(token, ENV.JWT_SECRET) as AdminTokenPayload;
    } catch {
      throw new AppError(401, 'Invalid or expired admin session.', 'ADMIN_TOKEN_EXPIRED');
    }

    if (decoded.type !== 'admin' || !decoded.sub) {
      throw new AppError(403, 'Administrator access required.', 'ADMIN_FORBIDDEN');
    }

    const admin = await prisma.admin.findUnique({
      where: { id: decoded.sub },
      select: {
        id: true,
        username: true,
        email: true,
        role: true,
        isActive: true,
      },
    });

    if (!admin || !admin.isActive) {
      throw new AppError(401, 'Admin account is inactive or not found.', 'ADMIN_UNAUTHORIZED');
    }

    req.authAdmin = {
      id: admin.id,
      username: admin.username,
      email: admin.email,
      role: admin.role,
    };
    next();
  } catch (err) {
    next(err);
  }
}
