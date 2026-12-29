import { BadRequestException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as argon2 from 'argon2';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AdminService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService
  ) {}

  async ensureDefaultAdmin() {
    const count = await this.prisma.admin.count();
    if (count > 0) return;
    const username = process.env.ADMIN_USERNAME || 'admin';
    const password = process.env.ADMIN_PASSWORD || 'StoreMateAdmin@2026';
    const passwordHash = await argon2.hash(password, { type: argon2.argon2id });
    await this.prisma.admin.create({
      data: {
        username,
        email: 'admin@storemate.in',
        passwordHash,
        role: 'SUPER_ADMIN',
      },
    });
  }

  async login(identifierRaw: string, password: string) {
    const identifier = String(identifierRaw || '').trim();
    const pwd = String(password || '');
    if (!identifier || !pwd) {
      throw new BadRequestException('Username/email and password are required.');
    }

    await this.ensureDefaultAdmin();
    let admin = await this.prisma.admin.findUnique({
      where: { username: identifier },
    });
    if (!admin && identifier.includes('@')) {
      admin = await this.prisma.admin.findUnique({
        where: { email: identifier.toLowerCase() },
      });
    }
    if (!admin || !admin.isActive) {
      throw new UnauthorizedException('Invalid admin credentials');
    }
    const valid = await argon2.verify(admin.passwordHash, pwd);
    if (!valid) {
      throw new UnauthorizedException('Invalid admin credentials');
    }

    const token = await this.jwtService.signAsync(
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
      token,
      admin: {
        id: admin.id,
        username: admin.username,
        email: admin.email,
        fullName: admin.username,
        role: admin.role,
      },
    };
  }

  async getMe(adminId: string) {
    const admin = await this.prisma.admin.findUnique({
      where: { id: adminId },
      select: { id: true, username: true, email: true, role: true, isActive: true },
    });
    if (!admin || !admin.isActive) {
      throw new UnauthorizedException('Invalid admin session');
    }
    return {
      admin: {
        id: admin.id,
        username: admin.username,
        email: admin.email,
        fullName: admin.username,
        role: admin.role,
      },
    };
  }

  async getDashboard() {
    const [
      totalUsers,
      totalProfiles,
      pendingProfiles,
      activeMemberships,
      payments,
    ] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.listingProfile.count({ where: { softDeletedAt: null } }),
      this.prisma.listingProfile.count({
        where: { softDeletedAt: null, status: 'PENDING_APPROVAL' },
      }),
      this.prisma.membershipSubscription.count({ where: { status: 'ACTIVE' } }),
      this.prisma.payment.findMany({ select: { status: true, amountPaise: true, isTestData: true } }),
    ]);

    const successful = payments.filter((p) => p.status === 'SUCCESSFUL');
    const failed = payments.filter((p) => p.status === 'FAILED');
    const realRevenueInr =
      successful.filter((p) => !p.isTestData).reduce((s, p) => s + p.amountPaise, 0) / 100;

    return {
      stats: {
        totalUsers,
        totalProfiles,
        pendingProfiles,
        activeMemberships,
        totalPayments: payments.length,
        successfulPayments: successful.length,
        failedPayments: failed.length,
        realRevenueInr,
      },
    };
  }

  async listUsers(search?: string) {
    const where: any = {};
    if (search) {
      where.OR = [
        { email: { contains: search, mode: 'insensitive' } },
        { phone: { contains: search, mode: 'insensitive' } },
      ];
    }
    const users = await this.prisma.user.findMany({
      where,
      select: {
        id: true,
        email: true,
        phone: true,
        emailVerified: true,
        status: true,
        createdAt: true,
        profile: true,
      },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
    return { users };
  }

  async listProfiles(status?: string) {
    const where: any = { softDeletedAt: null };
    if (status) where.status = status.toUpperCase();
    const profiles = await this.prisma.listingProfile.findMany({
      where,
      include: {
        owner: { select: { id: true, email: true, phone: true } },
      },
      orderBy: { updatedAt: 'desc' },
      take: 100,
    });
    return { profiles };
  }

  async updateProfileStatus(
    adminId: string,
    profileId: string,
    status: 'APPROVED' | 'REJECTED' | 'SUSPENDED'
  ) {
    const existing = await this.prisma.listingProfile.findUnique({ where: { id: profileId } });
    if (!existing) throw new NotFoundException('Profile not found.');

    const updated = await this.prisma.listingProfile.update({
      where: { id: profileId },
      data: {
        status,
        isPublished: status === 'APPROVED',
      },
    });

    await this.prisma.auditLog.create({
      data: {
        adminId,
        action: `PROFILE_${status}`,
        entityType: 'ListingProfile',
        entityId: profileId,
        details: `Set status=${status}`,
      },
    });

    return { profile: updated };
  }

  async listPayments(status?: string) {
    const where: any = {};
    if (status) where.status = status.toUpperCase();
    const payments = await this.prisma.payment.findMany({
      where,
      include: {
        user: { select: { id: true, email: true, phone: true, profile: true } },
        plan: true,
      },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
    return {
      payments: payments.map((p) => ({
        ...p,
        amountInr: p.amountPaise / 100,
      })),
    };
  }

  async listPlans() {
    const plans = await this.prisma.membershipPlan.findMany({
      orderBy: [{ module: 'asc' }, { pricePaise: 'asc' }],
    });
    return { plans };
  }

  async updatePlan(
    adminId: string,
    planId: string,
    body: { pricePaise?: number; maxItems?: number | null; validityDays?: number; isActive?: boolean }
  ) {
    const plan = await this.prisma.membershipPlan.findUnique({ where: { id: planId } });
    if (!plan) throw new NotFoundException('Plan not found.');
    const updated = await this.prisma.membershipPlan.update({
      where: { id: planId },
      data: {
        ...(body.pricePaise !== undefined ? { pricePaise: body.pricePaise } : {}),
        ...(body.maxItems !== undefined ? { maxItems: body.maxItems } : {}),
        ...(body.validityDays !== undefined ? { validityDays: body.validityDays } : {}),
        ...(body.isActive !== undefined ? { isActive: body.isActive } : {}),
      },
    });
    await this.prisma.auditLog.create({
      data: {
        adminId,
        action: 'UPDATE_PLAN',
        entityType: 'MembershipPlan',
        entityId: planId,
      },
    });
    return { plan: updated };
  }

  async listCategories() {
    const categories = await this.prisma.category.findMany({
      include: { subcategories: true },
      orderBy: { sortOrder: 'asc' },
    });
    return { categories };
  }

  async listPublicCategories() {
    const categories = await this.prisma.category.findMany({
      where: { isActive: true },
      include: {
        subcategories: {
          where: { isActive: true },
          orderBy: { name: 'asc' },
        },
      },
      orderBy: { sortOrder: 'asc' },
    });
    return { categories };
  }

  async createCategory(body: {
    key: string;
    name: string;
    nameTamil?: string;
    icon?: string;
    imageUrl?: string;
    description?: string;
    isActive?: boolean;
    sortOrder?: number;
  }) {
    if (!body.key?.trim() || !body.name?.trim()) {
      throw new BadRequestException('Category key and name are required.');
    }
    const category = await this.prisma.category.create({
      data: {
        key: body.key.trim().toLowerCase().replace(/\s+/g, '-'),
        name: body.name.trim(),
        nameTamil: body.nameTamil?.trim() || null,
        icon: body.icon?.trim() || null,
        imageUrl: body.imageUrl?.trim() || null,
        description: body.description?.trim() || null,
        isActive: body.isActive ?? true,
        sortOrder: body.sortOrder ?? 0,
      },
      include: { subcategories: true },
    });
    return { category };
  }

  async updateCategory(
    id: string,
    body: {
      name?: string;
      nameTamil?: string;
      icon?: string;
      imageUrl?: string;
      description?: string;
      isActive?: boolean;
      sortOrder?: number;
    }
  ) {
    const existing = await this.prisma.category.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Category not found.');
    const category = await this.prisma.category.update({
      where: { id },
      data: {
        ...(body.name !== undefined ? { name: body.name.trim() } : {}),
        ...(body.nameTamil !== undefined ? { nameTamil: body.nameTamil?.trim() || null } : {}),
        ...(body.icon !== undefined ? { icon: body.icon?.trim() || null } : {}),
        ...(body.imageUrl !== undefined ? { imageUrl: body.imageUrl?.trim() || null } : {}),
        ...(body.description !== undefined ? { description: body.description?.trim() || null } : {}),
        ...(body.isActive !== undefined ? { isActive: body.isActive } : {}),
        ...(body.sortOrder !== undefined ? { sortOrder: body.sortOrder } : {}),
      },
      include: { subcategories: true },
    });
    return { category };
  }

  async deleteCategory(id: string) {
    const existing = await this.prisma.category.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Category not found.');
    await this.prisma.category.delete({ where: { id } });
    return { deleted: true, id };
  }

  async createSubcategory(categoryId: string, name: string, nameTamil?: string) {
    if (!categoryId || !name?.trim()) {
      throw new BadRequestException('categoryId and subcategory name are required.');
    }
    const subcategory = await this.prisma.subcategory.create({
      data: {
        categoryId,
        name: name.trim(),
        nameTamil: nameTamil?.trim() || null,
      },
    });
    return { subcategory };
  }

  async updateSubcategory(
    id: string,
    body: { name?: string; nameTamil?: string; isActive?: boolean }
  ) {
    const existing = await this.prisma.subcategory.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Subcategory not found.');
    const subcategory = await this.prisma.subcategory.update({
      where: { id },
      data: {
        ...(body.name !== undefined ? { name: body.name.trim() } : {}),
        ...(body.nameTamil !== undefined ? { nameTamil: body.nameTamil?.trim() || null } : {}),
        ...(body.isActive !== undefined ? { isActive: body.isActive } : {}),
      },
    });
    return { subcategory };
  }

  async deleteSubcategory(id: string) {
    const existing = await this.prisma.subcategory.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Subcategory not found.');
    await this.prisma.subcategory.delete({ where: { id } });
    return { deleted: true, id };
  }

  async sendNotification(userId: string, title: string, body: string) {
    const notification = await this.prisma.notification.create({
      data: { userId, title, body },
    });
    return { notification };
  }
}
