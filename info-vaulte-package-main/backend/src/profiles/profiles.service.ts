import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomBytes } from 'node:crypto';
import { z } from 'zod';
import { PrismaService } from '../prisma/prisma.service';

const VALID_PROFILE_TYPES = [
  'BUSINESS',
  'PORTFOLIO',
  'business',
  'portfolio',
  'career',
] as const;

function normalizeProfileType(raw?: string): 'BUSINESS' | 'PORTFOLIO' {
  const upper = String(raw || 'BUSINESS').trim().toUpperCase();
  if (upper === 'PORTFOLIO' || upper === 'CAREER') return 'PORTFOLIO';
  return 'BUSINESS';
}

export const createProfileSchema = z.object({
  categoryKey: z.string().trim().min(1, 'Category is required'),
  subcategory: z.string().trim().optional().default(''),
  portfolioCategory: z.string().trim().optional().default(''),
  profileType: z.enum(VALID_PROFILE_TYPES).default('BUSINESS'),
  title: z.string().trim().min(2, 'Title must be at least 2 characters').max(120),
  description: z.string().trim().min(5, 'Description must be at least 5 characters').max(2000),
  logoUrl: z.string().trim().optional().nullable(),
  coverImageUrl: z.string().trim().optional().nullable(),
  district: z.string().trim().min(2, 'District is required'),
  city: z.string().trim().optional().default(''),
  locality: z.string().trim().optional().default(''),
  phone: z.string().trim().optional().default(''),
  whatsapp: z.string().trim().optional().default(''),
  email: z.string().trim().optional().default(''),
  websiteUrl: z.string().trim().optional().default(''),
  socialLinks: z.record(z.string(), z.any()).optional().default({}),
  gallery: z.array(z.string()).optional().default([]),
  details: z.record(z.string(), z.any()).optional().default({}),
  status: z.enum(['DRAFT', 'PENDING_APPROVAL']).optional().default('PENDING_APPROVAL'),
});

export type CreateProfileInput = z.infer<typeof createProfileSchema>;

@Injectable()
export class ProfilesService {
  constructor(private readonly prisma: PrismaService) {}

  private sanitizePublicProfile(profile: any, viewerId?: string) {
    const isOwner = Boolean(viewerId && profile.ownerId === viewerId);
    const details = (profile.detailsJson as Record<string, any>) || {};
    const isPortfolio =
      profile.profileType === 'PORTFOLIO' ||
      profile.categoryKey === 'career' ||
      profile.profileType === 'career' ||
      profile.categoryKey === 'portfolio';

    if (isPortfolio && !isOwner) {
      const showPhone = Boolean(details.showPhone === true);
      const showWhatsapp = Boolean(details.showWhatsapp === true);
      return {
        ...profile,
        phone: showPhone ? profile.phone : '',
        whatsapp: showWhatsapp ? profile.whatsapp : '',
      };
    }
    return profile;
  }

  async createProfile(ownerId: string, rawBody: unknown) {
    const parsed = createProfileSchema.safeParse(rawBody);
    if (!parsed.success) {
      throw new BadRequestException(
        parsed.error.issues.map((i) => `${i.path.join('.') || 'body'}: ${i.message}`).join('; ')
      );
    }
    const data = parsed.data;
    const canonicalType = normalizeProfileType(data.profileType);
    const isPortfolio = canonicalType === 'PORTFOLIO';
    const resolvedPortfolioCategory =
      data.portfolioCategory?.trim() ||
      data.subcategory?.trim() ||
      (typeof data.details?.portfolioCategory === 'string'
        ? data.details.portfolioCategory.trim()
        : '');

    const showPhone = isPortfolio ? Boolean(data.details?.showPhone === true) : true;
    const showWhatsapp = isPortfolio ? Boolean(data.details?.showWhatsapp === true) : true;

    const profileCode = `SM-${data.categoryKey.slice(0, 3).toUpperCase()}-${Date.now().toString(36).toUpperCase().slice(-4)}${randomBytes(2).toString('hex').toUpperCase()}`;

    const created = await this.prisma.listingProfile.create({
      data: {
        profileCode,
        ownerId,
        categoryKey: data.categoryKey,
        subcategory: resolvedPortfolioCategory || data.subcategory || null,
        profileType: canonicalType,
        title: data.title,
        description: data.description,
        logoUrl: data.logoUrl || null,
        coverImageUrl: data.coverImageUrl || null,
        district: data.district,
        city: data.city || null,
        locality: data.locality || null,
        phone: showPhone ? data.phone || null : null,
        whatsapp: showWhatsapp ? data.whatsapp || null : null,
        email: data.email || null,
        websiteUrl: data.websiteUrl || null,
        socialLinksJson: data.socialLinks,
        galleryJson: data.gallery,
        detailsJson: {
          ...data.details,
          ...(isPortfolio
            ? {
                showPhone,
                showWhatsapp,
                ...(resolvedPortfolioCategory
                  ? { portfolioCategory: resolvedPortfolioCategory }
                  : {}),
              }
            : {}),
        },
        status: data.status,
        isPublished: false,
      },
    });

    return { profile: created };
  }

  async listProfiles(filters: {
    categoryKey?: string;
    district?: string;
    search?: string;
    ownerId?: string;
    viewerId?: string;
  }) {
    const where: any = { softDeletedAt: null };
    if (filters.ownerId) {
      where.ownerId = filters.ownerId;
    } else {
      where.OR = [{ isPublished: true }, { status: 'APPROVED' }];
    }
    if (filters.categoryKey) where.categoryKey = filters.categoryKey;
    if (filters.district && filters.district !== 'ALL') where.district = filters.district;
    if (filters.search) {
      where.title = { contains: filters.search, mode: 'insensitive' };
    }

    const rows = await this.prisma.listingProfile.findMany({
      where,
      orderBy: { updatedAt: 'desc' },
      take: 100,
    });

    return {
      profiles: rows.map((r) => this.sanitizePublicProfile(r, filters.viewerId)),
    };
  }

  async getProfileById(id: string, viewerId?: string) {
    const profile = await this.prisma.listingProfile.findFirst({
      where: { id, softDeletedAt: null },
    });
    if (!profile) {
      throw new NotFoundException('Profile not found.');
    }
    return {
      profile: this.sanitizePublicProfile(profile, viewerId),
    };
  }

  async updateProfile(ownerId: string, id: string, rawBody: unknown) {
    const existing = await this.prisma.listingProfile.findFirst({
      where: { id, softDeletedAt: null },
    });
    if (!existing) {
      throw new NotFoundException('Profile not found.');
    }
    if (existing.ownerId !== ownerId) {
      throw new ForbiddenException('You can only edit your own profiles.');
    }

    const partialSchema = createProfileSchema.partial();
    const parsed = partialSchema.safeParse(rawBody);
    if (!parsed.success) {
      throw new BadRequestException(
        parsed.error.issues.map((i) => `${i.path.join('.') || 'body'}: ${i.message}`).join('; ')
      );
    }
    const d = parsed.data;
    const prevDetails = (existing.detailsJson as Record<string, any>) || {};
    const nextPortfolioCategory =
      d.portfolioCategory?.trim() ||
      (typeof d.details?.portfolioCategory === 'string'
        ? d.details.portfolioCategory.trim()
        : undefined);
    const nextDetails: Record<string, any> = {
      ...prevDetails,
      ...(d.details || {}),
      ...(nextPortfolioCategory ? { portfolioCategory: nextPortfolioCategory } : {}),
    };
    const isPortfolio =
      existing.profileType === 'PORTFOLIO' ||
      existing.categoryKey === 'career' ||
      existing.profileType === 'career' ||
      existing.categoryKey === 'portfolio';

    const updated = await this.prisma.listingProfile.update({
      where: { id },
      data: {
        ...(d.title !== undefined ? { title: d.title } : {}),
        ...(d.description !== undefined ? { description: d.description } : {}),
        ...(d.subcategory !== undefined || nextPortfolioCategory
          ? { subcategory: nextPortfolioCategory || d.subcategory }
          : {}),
        ...(d.logoUrl !== undefined ? { logoUrl: d.logoUrl } : {}),
        ...(d.coverImageUrl !== undefined ? { coverImageUrl: d.coverImageUrl } : {}),
        ...(d.district !== undefined ? { district: d.district } : {}),
        ...(d.city !== undefined ? { city: d.city } : {}),
        ...(d.locality !== undefined ? { locality: d.locality } : {}),
        ...(d.phone !== undefined
          ? { phone: !isPortfolio || nextDetails.showPhone ? d.phone : null }
          : {}),
        ...(d.whatsapp !== undefined
          ? { whatsapp: !isPortfolio || nextDetails.showWhatsapp ? d.whatsapp : null }
          : {}),
        ...(d.email !== undefined ? { email: d.email } : {}),
        ...(d.websiteUrl !== undefined ? { websiteUrl: d.websiteUrl } : {}),
        ...(d.socialLinks !== undefined ? { socialLinksJson: d.socialLinks } : {}),
        ...(d.gallery !== undefined ? { galleryJson: d.gallery } : {}),
        detailsJson: nextDetails,
      },
    });

    return { profile: updated };
  }

  async deleteProfile(ownerId: string, id: string) {
    const existing = await this.prisma.listingProfile.findFirst({
      where: { id, softDeletedAt: null },
    });
    if (!existing) {
      throw new NotFoundException('Profile not found.');
    }
    if (existing.ownerId !== ownerId) {
      throw new ForbiddenException('You can only delete your own profiles.');
    }

    await this.prisma.listingProfile.update({
      where: { id },
      data: { softDeletedAt: new Date(), isPublished: false },
    });

    return { deleted: true, id };
  }
}
