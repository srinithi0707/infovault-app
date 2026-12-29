import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as argon2 from 'argon2';
import * as crypto from 'node:crypto';
import { OAuth2Client } from 'google-auth-library';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto, RegisterDto } from './dto/auth.dto';

@Injectable()
export class AuthService {
  private readonly googleClient = new OAuth2Client();

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService
  ) {}

  private hashRefreshToken(token: string): string {
    return crypto.createHash('sha256').update(token).digest('hex');
  }

  private async issueTokens(userId: string, email: string | null, phone: string | null, sessionId: string) {
    const accessPayload = { sub: userId, email, phone, sessionId, type: 'access' };
    const refreshPayload = { sub: userId, sessionId, type: 'refresh', jti: crypto.randomUUID() };

    const accessToken = await this.jwtService.signAsync(accessPayload, {
      secret: process.env.JWT_ACCESS_SECRET || 'dev-access-secret',
      expiresIn: (process.env.JWT_ACCESS_EXPIRES_IN || '15m') as any,
    });

    const refreshToken = await this.jwtService.signAsync(refreshPayload, {
      secret: process.env.JWT_REFRESH_SECRET || 'dev-refresh-secret',
      expiresIn: (process.env.JWT_REFRESH_EXPIRES_IN || '30d') as any,
    });

    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    await this.prisma.refreshToken.create({
      data: {
        userId,
        sessionId,
        tokenHash: this.hashRefreshToken(refreshToken),
        expiresAt,
      },
    });

    return { accessToken, refreshToken };
  }

  async register(dto: RegisterDto, deviceInfo?: string, ipAddress?: string) {
    const email = dto.email ? dto.email.trim().toLowerCase() : null;
    const phone = dto.phone ? dto.phone.trim() : null;

    if (!email && !phone) {
      throw new BadRequestException('Either email or phone number is required.');
    }

    if (email) {
      const existingEmail = await this.prisma.user.findUnique({ where: { email } });
      if (existingEmail) throw new ConflictException('Email is already registered.');
    }
    if (phone) {
      const existingPhone = await this.prisma.user.findUnique({ where: { phone } });
      if (existingPhone) throw new ConflictException('Phone number is already registered.');
    }

    const passwordHash = await argon2.hash(dto.password, { type: argon2.argon2id });

    const user = await this.prisma.user.create({
      data: {
        email,
        phone,
        passwordHash,
        preferredLanguage: dto.preferredLanguage === 'ta' ? 'ta' : 'en',
        status: 'ACTIVE',
        profile: {
          create: {
            fullName: dto.fullName.trim(),
            district: dto.district?.trim() || null,
            city: dto.city?.trim() || null,
            avatarUrl: dto.profileImage?.trim() || null,
          },
        },
        authProviders: {
          create: {
            provider: 'LOCAL',
            providerUserId: email || phone!,
            verifiedEmail: email,
          },
        },
      },
      include: { profile: true },
    });

    const session = await this.prisma.userSession.create({
      data: {
        userId: user.id,
        deviceInfo,
        ipAddress,
      },
    });
    const tokens = await this.issueTokens(user.id, user.email, user.phone, session.id);

    return {
      user: {
        id: user.id,
        email: user.email,
        phone: user.phone,
        preferredLanguage: user.preferredLanguage,
        status: user.status,
        profile: user.profile,
      },
      ...tokens,
    };
  }

  async login(dto: LoginDto, deviceInfo?: string, ipAddress?: string) {
    const identifier = dto.identifier.trim();
    const user = await this.prisma.user.findFirst({
      where: {
        OR: [
          { email: identifier.toLowerCase() },
          { phone: identifier },
        ],
      },
      include: { profile: true },
    });

    if (user && user.passwordHash) {
      if (user.status === 'SUSPENDED') {
        throw new ForbiddenException('Your account has been suspended.');
      }
      if (user.status === 'DELETED') {
        throw new UnauthorizedException('Account does not exist.');
      }

      const valid = await argon2.verify(user.passwordHash, dto.password);
      if (!valid) {
        throw new UnauthorizedException('Invalid credentials.');
      }

      const session = await this.prisma.userSession.create({
        data: { userId: user.id, deviceInfo, ipAddress },
      });

      const tokens = await this.issueTokens(user.id, user.email, user.phone, session.id);
      return {
        role: 'USER',
        user: {
          id: user.id,
          email: user.email,
          phone: user.phone,
          preferredLanguage: user.preferredLanguage,
          status: user.status,
          profile: user.profile,
        },
        ...tokens,
      };
    }

    // Unified role-based login: check Admin credentials on the backend
    if (this.prisma.admin) {
      const admin = await this.prisma.admin.findFirst({
        where: {
          OR: [
            { username: identifier },
            { email: identifier.toLowerCase() },
          ],
        },
      });
      if (admin && admin.isActive && admin.passwordHash) {
        const validAdmin = await argon2.verify(admin.passwordHash, dto.password);
        if (validAdmin) {
          const adminToken = await this.jwtService.signAsync(
            {
              sub: admin.id,
              username: admin.username,
              role: admin.role,
              type: 'admin',
            },
            {
              secret: process.env.JWT_ACCESS_SECRET || 'dev-access-secret',
              expiresIn: '8h',
            }
          );
          return {
            role: admin.role,
            token: adminToken,
            accessToken: adminToken,
            admin: {
              id: admin.id,
              username: admin.username,
              email: admin.email,
              fullName: admin.username,
              role: admin.role,
            },
          };
        }
      }
    }

    throw new UnauthorizedException('Invalid credentials.');
  }

  async googleLogin(idToken: string, deviceInfo?: string, ipAddress?: string) {
    const audiences = (process.env.GOOGLE_CLIENT_IDS || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    if (audiences.length === 0) {
      throw new BadRequestException(
        'GOOGLE_CLIENT_IDS is not configured on the backend.'
      );
    }

    let payload: any;
    try {
      const ticket = await this.googleClient.verifyIdToken({
        idToken,
        audience: audiences,
      });
      payload = ticket.getPayload();
    } catch {
      throw new UnauthorizedException('Invalid or expired Google ID token.');
    }

    if (!payload || !payload.sub || !payload.email || !payload.email_verified) {
      throw new UnauthorizedException('Google account email is not verified.');
    }

    const googleSub = String(payload.sub);
    const verifiedEmail = String(payload.email).toLowerCase();

    let authLink = await this.prisma.authProvider.findUnique({
      where: {
        provider_providerUserId: {
          provider: 'GOOGLE',
          providerUserId: googleSub,
        },
      },
      include: { user: { include: { profile: true } } },
    });

    let user = authLink?.user || null;

    if (!user) {
      user = await this.prisma.$transaction(async (tx) => {
        let existingByEmail = await tx.user.findUnique({
          where: { email: verifiedEmail },
          include: { profile: true },
        });

        if (!existingByEmail) {
          existingByEmail = await tx.user.create({
            data: {
              email: verifiedEmail,
              status: 'ACTIVE',
              profile: {
                create: {
                  fullName: payload.name || verifiedEmail.split('@')[0],
                  avatarUrl: payload.picture || null,
                },
              },
            },
            include: { profile: true },
          });
        }

        await tx.authProvider.create({
          data: {
            userId: existingByEmail.id,
            provider: 'GOOGLE',
            providerUserId: googleSub,
            verifiedEmail,
          },
        });

        return existingByEmail;
      });
    }

    if (user.status === 'SUSPENDED') {
      throw new ForbiddenException('Your account has been suspended.');
    }

    const session = await this.prisma.userSession.create({
      data: { userId: user.id, deviceInfo, ipAddress },
    });
    const tokens = await this.issueTokens(user.id, user.email, user.phone, session.id);

    return {
      user: {
        id: user.id,
        email: user.email,
        phone: user.phone,
        status: user.status,
        profile: user.profile,
      },
      ...tokens,
    };
  }

  async refresh(refreshToken: string) {
    let decoded: any;
    try {
      decoded = await this.jwtService.verifyAsync(refreshToken, {
        secret: process.env.JWT_REFRESH_SECRET || 'dev-refresh-secret',
      });
    } catch {
      throw new UnauthorizedException('Invalid or expired refresh token.');
    }

    const tokenHash = this.hashRefreshToken(refreshToken);
    const stored = await this.prisma.refreshToken.findUnique({
      where: { tokenHash },
      include: { session: true, user: true },
    });

    if (
      !stored ||
      stored.revokedAt ||
      stored.session.revokedAt ||
      stored.expiresAt < new Date()
    ) {
      throw new UnauthorizedException('Refresh token is revoked or expired.');
    }

    if (stored.user.status === 'SUSPENDED') {
      throw new ForbiddenException('Your account has been suspended.');
    }

    // Rotate refresh token
    await this.prisma.refreshToken.update({
      where: { id: stored.id },
      data: { revokedAt: new Date() },
    });

    return this.issueTokens(
      stored.user.id,
      stored.user.email,
      stored.user.phone,
      stored.sessionId
    );
  }

  async logout(refreshToken: string) {
    const tokenHash = this.hashRefreshToken(refreshToken);
    const stored = await this.prisma.refreshToken.findUnique({
      where: { tokenHash },
    });
    if (stored) {
      await this.prisma.$transaction([
        this.prisma.refreshToken.update({
          where: { id: stored.id },
          data: { revokedAt: new Date() },
        }),
        this.prisma.userSession.update({
          where: { id: stored.sessionId },
          data: { revokedAt: new Date() },
        }),
      ]);
    }
    return { loggedOut: true };
  }

  async logoutAll(userId: string) {
    const now = new Date();
    await this.prisma.$transaction([
      this.prisma.refreshToken.updateMany({
        where: { userId, revokedAt: null },
        data: { revokedAt: now },
      }),
      this.prisma.userSession.updateMany({
        where: { userId, revokedAt: null },
        data: { revokedAt: now },
      }),
    ]);
    return { loggedOutAll: true };
  }

  private hashOtpCode(otp: string, salt: string): string {
    const secret = process.env.JWT_ACCESS_SECRET || 'dev-otp-secret';
    return crypto.createHmac('sha256', secret).update(`${salt}:${otp}`).digest('hex');
  }

  async sendOtp(identifierRaw: string, purpose = 'verify_email') {
    const identifier = String(identifierRaw || '').trim().toLowerCase();
    if (!identifier || identifier.length < 5) {
      throw new BadRequestException('Valid email address or phone number is required.');
    }

    const latest = await this.prisma.otpVerification.findFirst({
      where: { identifier, purpose },
      orderBy: { createdAt: 'desc' },
    });
    if (latest && Date.now() - latest.createdAt.getTime() < 60_000) {
      const waitSec = Math.ceil((60_000 - (Date.now() - latest.createdAt.getTime())) / 1000);
      throw new BadRequestException(`Please wait ${waitSec}s before requesting another OTP.`);
    }

    const otp = String(crypto.randomInt(100000, 999999));
    const salt = crypto.randomBytes(12).toString('hex');
    const otpHash = this.hashOtpCode(otp, salt);
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

    await this.prisma.otpVerification.create({
      data: {
        identifier,
        purpose,
        otpHash,
        salt,
        expiresAt,
      },
    });

    const isDev = (process.env.NODE_ENV || 'development') !== 'production';
    return {
      sent: true,
      expiresInSeconds: 300,
      ...(isDev ? { devOtp: otp } : {}),
    };
  }

  async verifyOtp(identifierRaw: string, otpRaw: string, purpose = 'verify_email') {
    const identifier = String(identifierRaw || '').trim().toLowerCase();
    const otp = String(otpRaw || '').trim();
    if (!identifier || !/^\d{6}$/.test(otp)) {
      throw new BadRequestException('Valid identifier and 6-digit OTP are required.');
    }

    const record = await this.prisma.otpVerification.findFirst({
      where: { identifier, purpose, consumedAt: null },
      orderBy: { createdAt: 'desc' },
    });
    if (!record) {
      throw new BadRequestException('No active OTP found. Please request a new one.');
    }
    if (record.expiresAt.getTime() < Date.now()) {
      throw new BadRequestException('OTP has expired. Please request a new one.');
    }
    if (record.attempts >= 5) {
      throw new BadRequestException('Too many failed OTP attempts. Please request a new OTP.');
    }

    const expected = this.hashOtpCode(otp, record.salt);
    const match = crypto.timingSafeEqual(
      Buffer.from(expected, 'utf8'),
      Buffer.from(record.otpHash, 'utf8')
    );

    if (!match) {
      await this.prisma.otpVerification.update({
        where: { id: record.id },
        data: { attempts: { increment: 1 } },
      });
      throw new BadRequestException('Invalid OTP code.');
    }

    await this.prisma.otpVerification.update({
      where: { id: record.id },
      data: { consumedAt: new Date() },
    });

    if (purpose === 'verify_email' && identifier.includes('@')) {
      await this.prisma.user.updateMany({
        where: { email: identifier },
        data: { emailVerified: true },
      });
    }

    return { verified: true };
  }

  async forgotPassword(identifierRaw: string) {
    const identifier = String(identifierRaw || '').trim().toLowerCase();
    if (!identifier) {
      throw new BadRequestException('Email or phone is required.');
    }
    const user = await this.prisma.user.findFirst({
      where: { OR: [{ email: identifier }, { phone: identifier }] },
    });
    if (!user) {
      return { sent: true, message: 'If an account matches, an OTP has been issued.' };
    }
    return this.sendOtp(identifier, 'password_reset');
  }

  async resetPassword(identifierRaw: string, otp: string, newPassword: string) {
    if (!newPassword || newPassword.length < 8) {
      throw new BadRequestException('New password must be at least 8 characters.');
    }
    await this.verifyOtp(identifierRaw, otp, 'password_reset');
    const identifier = String(identifierRaw || '').trim().toLowerCase();
    const user = await this.prisma.user.findFirst({
      where: { OR: [{ email: identifier }, { phone: identifier }] },
    });
    if (!user) {
      throw new BadRequestException('Account not found.');
    }
    const passwordHash = await argon2.hash(newPassword, { type: argon2.argon2id });
    await this.prisma.user.update({
      where: { id: user.id },
      data: { passwordHash },
    });
    await this.logoutAll(user.id);
    return { reset: true };
  }

  async getMe(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        profile: true,
        subscriptions: {
          where: { status: 'ACTIVE' },
          include: { plan: true },
          orderBy: { createdAt: 'desc' },
        },
      },
    });
    if (!user) {
      throw new UnauthorizedException('User account not found.');
    }
    return {
      user: {
        id: user.id,
        email: user.email,
        phone: user.phone,
        emailVerified: user.emailVerified,
        preferredLanguage: user.preferredLanguage,
        status: user.status,
        profile: user.profile,
      },
      subscriptions: user.subscriptions,
    };
  }
}
