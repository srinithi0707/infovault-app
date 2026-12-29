import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { ENV } from '../config/env';
import { prisma } from '../config/prisma';
import { AppError } from '../middleware/error.middleware';
import { recordAccountHistory } from './history.service';

const BCRYPT_ROUNDS = 10;

function normalizePhone(raw: string): string {
  const cleaned = raw.replace(/[\s()-]/g, '');
  if (/^\+91\d{10}$/.test(cleaned)) return cleaned.slice(3);
  if (/^91\d{10}$/.test(cleaned)) return cleaned.slice(2);
  if (/^0\d{10}$/.test(cleaned)) return cleaned.slice(1);
  return cleaned;
}

function getPhoneVariants(raw: string): string[] {
  const cleaned = raw.replace(/[\s()-]/g, '');
  const canonical = normalizePhone(raw);
  const set = new Set<string>([cleaned, canonical]);
  if (/^\d{10}$/.test(canonical)) {
    set.add(`+91${canonical}`);
    set.add(`91${canonical}`);
    set.add(`0${canonical}`);
  }
  return Array.from(set).filter(Boolean);
}

function hashRefreshToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function signAccessToken(user: { id: string; username: string }): string {
  return jwt.sign(
    { sub: user.id, username: user.username, type: 'access' },
    ENV.JWT_SECRET,
    { expiresIn: ENV.ACCESS_TOKEN_TTL as jwt.SignOptions['expiresIn'] }
  );
}

function signRefreshToken(userId: string, sessionId: string): string {
  return jwt.sign(
    { sub: userId, sid: sessionId, type: 'refresh' },
    ENV.JWT_REFRESH_SECRET,
    { expiresIn: `${ENV.REFRESH_TOKEN_DAYS}d` as jwt.SignOptions['expiresIn'] }
  );
}

async function createSessionTokens(user: {
  id: string;
  username: string;
}) {
  const sessionId = crypto.randomUUID();
  const refreshToken = signRefreshToken(user.id, sessionId);
  const accessToken = signAccessToken(user);
  const expiresAt = new Date(
    Date.now() + ENV.REFRESH_TOKEN_DAYS * 24 * 60 * 60 * 1000
  );

  await prisma.session.create({
    data: {
      id: sessionId,
      userId: user.id,
      refreshTokenHash: hashRefreshToken(refreshToken),
      expiresAt,
    },
  });

  return { accessToken, refreshToken, expiresAt };
}

function sanitizeUser(user: {
  id: string;
  fullName: string;
  phoneNumber: string;
  username: string;
  preferredLanguage: string;
  accountStatus: string;
  createdAt: Date;
  updatedAt: Date;
}) {
  return {
    id: user.id,
    fullName: user.fullName,
    phoneNumber: user.phoneNumber,
    username: user.username,
    preferredLanguage: user.preferredLanguage,
    accountStatus: user.accountStatus,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

export async function registerUser(input: {
  fullName: string;
  phoneNumber: string;
  username: string;
  password: string;
}) {
  const phoneNumber = normalizePhone(input.phoneNumber);
  const variants = getPhoneVariants(input.phoneNumber);
  const username = input.username.trim().toLowerCase();

  const existing = await prisma.appUser.findFirst({
    where: {
      OR: [{ phoneNumber: { in: variants } }, { username }],
    },
    select: { phoneNumber: true, username: true },
  });

  if (existing) {
    if (variants.includes(existing.phoneNumber) || existing.phoneNumber === phoneNumber) {
      throw new AppError(
        409,
        'An account with this phone number already exists.',
        'DUPLICATE_PHONE'
      );
    }
    throw new AppError(
      409,
      'This username is already taken. Please choose another.',
      'DUPLICATE_USERNAME'
    );
  }

  const passwordHash = await bcrypt.hash(input.password, BCRYPT_ROUNDS);

  let createdUser;
  try {
    createdUser = await prisma.$transaction(async (tx) => {
      const user = await tx.appUser.create({
        data: {
          fullName: input.fullName.trim(),
          phoneNumber,
          username,
          passwordHash,
          accountStatus: 'ACTIVE',
        },
      });

      await recordAccountHistory(
        user.id,
        'ACCOUNT_CREATED',
        'Registered InfoVault account',
        tx
      );

      return user;
    }, { timeout: 15000, maxWait: 10000 });
  } catch (err: unknown) {
    const code = (err as { code?: string })?.code;
    if (code === 'P2002') {
      const target = String((err as { meta?: { target?: unknown } })?.meta?.target || '');
      if (target.includes('phone')) {
        throw new AppError(409, 'An account with this phone number already exists.', 'DUPLICATE_PHONE');
      }
      throw new AppError(409, 'This username is already taken. Please choose another.', 'DUPLICATE_USERNAME');
    }
    throw err;
  }

  const tokens = await createSessionTokens(createdUser);

  return {
    user: sanitizeUser(createdUser),
    ...tokens,
  };
}

export async function loginUser(input: {
  identifier: string;
  password: string;
}) {
  const raw = input.identifier.trim();
  const variants = getPhoneVariants(raw);
  const normalizedUsername = raw.toLowerCase();

  const user = await prisma.appUser.findFirst({
    where: {
      OR: [
        { username: normalizedUsername },
        { phoneNumber: { in: variants } },
      ],
    },
  });

  if (!user) {
    throw new AppError(401, 'Invalid username/phone or password.', 'INVALID_CREDENTIALS');
  }

  if (user.accountStatus !== 'ACTIVE') {
    throw new AppError(403, 'Account is suspended or inactive.', 'ACCOUNT_INACTIVE');
  }

  const valid = await bcrypt.compare(input.password, user.passwordHash);
  if (!valid) {
    throw new AppError(401, 'Invalid username/phone or password.', 'INVALID_CREDENTIALS');
  }

  const tokens = await createSessionTokens(user);
  await recordAccountHistory(user.id, 'LOGIN', 'Logged into InfoVault account');

  return {
    user: sanitizeUser(user),
    ...tokens,
  };
}

export async function refreshSession(refreshToken: string) {
  let decoded: { sub: string; sid: string; type: string };
  try {
    decoded = jwt.verify(refreshToken, ENV.JWT_REFRESH_SECRET) as {
      sub: string;
      sid: string;
      type: string;
    };
  } catch {
    throw new AppError(401, 'Invalid or expired refresh token.', 'INVALID_REFRESH');
  }

  if (decoded.type !== 'refresh' || !decoded.sub || !decoded.sid) {
    throw new AppError(401, 'Invalid refresh token payload.', 'INVALID_REFRESH');
  }

  const tokenHash = hashRefreshToken(refreshToken);
  const session = await prisma.session.findUnique({
    where: { id: decoded.sid },
    include: { user: true },
  });

  if (
    !session ||
    session.userId !== decoded.sub ||
    session.refreshTokenHash !== tokenHash ||
    session.expiresAt.getTime() <= Date.now()
  ) {
    if (session) {
      await prisma.session.delete({ where: { id: session.id } }).catch(() => {});
    }
    throw new AppError(401, 'Session expired. Please login again.', 'SESSION_EXPIRED');
  }

  // Rotate refresh token
  const newRefreshToken = signRefreshToken(session.user.id, session.id);
  const newAccessToken = signAccessToken(session.user);
  const newExpiresAt = new Date(
    Date.now() + ENV.REFRESH_TOKEN_DAYS * 24 * 60 * 60 * 1000
  );

  await prisma.session.update({
    where: { id: session.id },
    data: {
      refreshTokenHash: hashRefreshToken(newRefreshToken),
      expiresAt: newExpiresAt,
    },
  });

  return {
    user: sanitizeUser(session.user),
    accessToken: newAccessToken,
    refreshToken: newRefreshToken,
    expiresAt: newExpiresAt,
  };
}

export async function logoutSession(userId: string, refreshToken?: string) {
  if (refreshToken) {
    const tokenHash = hashRefreshToken(refreshToken);
    await prisma.session.deleteMany({
      where: { userId, refreshTokenHash: tokenHash },
    });
  } else {
    await prisma.session.deleteMany({
      where: { userId },
    });
  }

  await recordAccountHistory(userId, 'LOGOUT', 'Logged out of InfoVault account');
}

export async function getCurrentUser(userId: string) {
  const user = await prisma.appUser.findUnique({
    where: { id: userId },
    include: {
      businessProfiles: { select: { id: true, businessName: true, publicationStatus: true } },
      portfolioProfiles: { select: { id: true, fullName: true, profession: true, publicationStatus: true } },
    },
  });

  if (!user) {
    throw new AppError(404, 'User not found.', 'NOT_FOUND');
  }

  return {
    ...sanitizeUser(user),
    hasBusinessProfile: user.businessProfiles.length > 0,
    hasPortfolioProfile: user.portfolioProfiles.length > 0,
  };
}

export async function updateLanguagePreference(
  userId: string,
  preferredLanguage: 'en' | 'ta'
) {
  const user = await prisma.appUser.update({
    where: { id: userId },
    data: { preferredLanguage },
  });
  await recordAccountHistory(
    userId,
    'LANGUAGE_UPDATED',
    `Changed language to ${preferredLanguage === 'ta' ? 'Tamil' : 'English'}`
  );
  return sanitizeUser(user);
}
