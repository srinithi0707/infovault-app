import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import * as argon2 from 'argon2';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async getMe(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        phone: true,
        preferredLanguage: true,
        status: true,
        createdAt: true,
        profile: true,
      },
    });
    if (!user) throw new NotFoundException('User not found.');
    return user;
  }

  async updateLanguage(userId: string, language: string) {
    const normalized = String(language || '').trim().toLowerCase();
    if (normalized !== 'en' && normalized !== 'ta') {
      throw new BadRequestException('Language must be "en" or "ta".');
    }
    const updated = await this.prisma.user.update({
      where: { id: userId },
      data: { preferredLanguage: normalized },
      select: { id: true, preferredLanguage: true },
    });
    return updated;
  }

  async updateProfile(
    userId: string,
    body: {
      fullName?: string;
      avatarUrl?: string;
      bio?: string;
      district?: string;
      city?: string;
      locality?: string;
    }
  ) {
    return this.prisma.userProfile.upsert({
      where: { userId },
      update: {
        ...(body.fullName !== undefined ? { fullName: body.fullName.trim() } : {}),
        ...(body.avatarUrl !== undefined ? { avatarUrl: body.avatarUrl } : {}),
        ...(body.bio !== undefined ? { bio: body.bio.trim() } : {}),
        ...(body.district !== undefined ? { district: body.district.trim() } : {}),
        ...(body.city !== undefined ? { city: body.city.trim() } : {}),
        ...(body.locality !== undefined ? { locality: body.locality.trim() } : {}),
      },
      create: {
        userId,
        fullName: body.fullName?.trim() || 'StoreMate User',
        avatarUrl: body.avatarUrl || null,
        bio: body.bio?.trim() || null,
        district: body.district?.trim() || null,
        city: body.city?.trim() || null,
        locality: body.locality?.trim() || null,
      },
    });
  }

  async updatePhone(userId: string, phone: string) {
    const cleaned = phone.trim();
    const dup = await this.prisma.user.findUnique({ where: { phone: cleaned } });
    if (dup && dup.id !== userId) {
      throw new ConflictException('Phone number already in use.');
    }
    return this.prisma.user.update({
      where: { id: userId },
      data: { phone: cleaned },
      select: { id: true, phone: true },
    });
  }

  async updateEmail(userId: string, email: string) {
    const cleaned = email.trim().toLowerCase();
    const dup = await this.prisma.user.findUnique({ where: { email: cleaned } });
    if (dup && dup.id !== userId) {
      throw new ConflictException('Email already in use.');
    }
    return this.prisma.user.update({
      where: { id: userId },
      data: { email: cleaned },
      select: { id: true, email: true },
    });
  }

  async changePassword(
    userId: string,
    currentPassword: string,
    newPassword: string
  ) {
    if (!newPassword || newPassword.length < 8) {
      throw new BadRequestException('New password must be at least 8 characters.');
    }
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found.');
    if (user.passwordHash) {
      const ok = await argon2.verify(user.passwordHash, currentPassword);
      if (!ok) throw new UnauthorizedException('Current password is incorrect.');
    }
    const passwordHash = await argon2.hash(newPassword, { type: argon2.argon2id });
    await this.prisma.user.update({
      where: { id: userId },
      data: { passwordHash },
    });
    return { updated: true };
  }

  async deleteAccount(userId: string) {
    await this.prisma.user.update({
      where: { id: userId },
      data: { status: 'DELETED' },
    });
    return { deleted: true };
  }

  async getMyMemberships(userId: string) {
    return this.prisma.membershipSubscription.findMany({
      where: { userId },
      include: { plan: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getMyActivity(userId: string) {
    const [sessions, payments] = await Promise.all([
      this.prisma.userSession.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: 10,
      }),
      this.prisma.payment.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: 20,
      }),
    ]);
    return { sessions, payments };
  }
}
