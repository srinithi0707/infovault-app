import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { ENV } from '../config/env';
import { prisma } from '../config/prisma';
import { AppError } from './error.middleware';

export interface AuthenticatedUser {
  id: string;
  fullName: string;
  phoneNumber: string;
  username: string;
  preferredLanguage: string;
  accountStatus: string;
}

declare global {
  namespace Express {
    interface Request {
      authUser?: AuthenticatedUser;
    }
  }
}

interface AccessTokenPayload {
  sub: string;
  username: string;
  type: 'access';
}

export async function requireAuth(
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const header = req.headers.authorization;
    if (!header || !header.startsWith('Bearer ')) {
      throw new AppError(401, 'Authentication token is required.', 'UNAUTHORIZED');
    }

    const token = header.slice(7).trim();
    if (!token) {
      throw new AppError(401, 'Authentication token is missing.', 'UNAUTHORIZED');
    }

    let decoded: AccessTokenPayload;
    try {
      decoded = jwt.verify(token, ENV.JWT_SECRET) as AccessTokenPayload;
    } catch {
      throw new AppError(401, 'Invalid or expired access token.', 'TOKEN_EXPIRED');
    }

    if (decoded.type !== 'access' || !decoded.sub) {
      throw new AppError(401, 'Invalid token payload.', 'UNAUTHORIZED');
    }

    const user = await prisma.appUser.findUnique({
      where: { id: decoded.sub },
      select: {
        id: true,
        fullName: true,
        phoneNumber: true,
        username: true,
        preferredLanguage: true,
        accountStatus: true,
      },
    });

    if (!user) {
      throw new AppError(401, 'Account not found.', 'UNAUTHORIZED');
    }

    if (user.accountStatus !== 'ACTIVE') {
      throw new AppError(403, 'Account is not active.', 'ACCOUNT_INACTIVE');
    }

    req.authUser = user;
    next();
  } catch (err) {
    next(err);
  }
}

export async function optionalAuth(
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const header = req.headers.authorization;
    if (!header || !header.startsWith('Bearer ')) {
      next();
      return;
    }
    const token = header.slice(7).trim();
    if (!token) {
      next();
      return;
    }
    const decoded = jwt.verify(token, ENV.JWT_SECRET) as AccessTokenPayload;
    if (decoded.type !== 'access' || !decoded.sub) {
      next();
      return;
    }
    const user = await prisma.appUser.findUnique({
      where: { id: decoded.sub },
      select: {
        id: true,
        fullName: true,
        phoneNumber: true,
        username: true,
        preferredLanguage: true,
        accountStatus: true,
      },
    });
    if (user && user.accountStatus === 'ACTIVE') {
      req.authUser = user;
    }
  } catch {
    // Optional auth ignores invalid/expired tokens and treats request as anonymous.
  }
  next();
}
