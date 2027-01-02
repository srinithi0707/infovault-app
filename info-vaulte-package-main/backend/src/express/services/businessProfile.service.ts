import { Prisma, PublicationStatus } from '@prisma/client';
import {
  LAUNCH_LOCATIONS,
  canonicalLaunchLocation,
} from '../config/launchLocations';
import { prisma } from '../config/prisma';
import { AppError } from '../middleware/error.middleware';
import { recordAccountHistory } from './history.service';
import { clearHomeCache } from './home.service';
import { withUserLock } from '../utils/userLock';

export function resolveHomeBusinessCategory(businessCategory: string): string {
  const lower = businessCategory.trim().toLowerCase();
  if (
    lower.includes('shop') ||
    lower.includes('retail') ||
    lower.includes('store') ||
    lower.includes('supermarket') ||
    lower.includes('textile') ||
    lower.includes('jewel') ||
    lower.includes('fashion') ||
    lower.includes('food')
  ) {
    return 'shops';
  }
  if (
    lower.includes('travel') ||
    lower.includes('tour')
  ) {
    return 'travels';
  }
  if (
    lower.includes('transport') ||
    lower.includes('taxi') ||
    lower.includes('auto') ||
    lower.includes('logistics') ||
    lower.includes('carrier') ||
    lower.includes('bus')
  ) {
    return 'transport';
  }
  return 'services';
}

export interface BusinessProfileInput {
  businessName: string;
  businessCategory: string;
  category?: string;
  subCategory?: string | null;
  description: string;
  contactNumber: string;
  whatsappNumber?: string | null;
  email?: string | null;
  address?: string | null;
  district: string;
  locality?: string | null;
  profileImage?: string | null;
  galleryImages?: string[] | null;
  portfolioVideos?: string[] | null;
  socialLinks?: Record<string, string> | null;
  dynamicFields?: Record<string, unknown> | null;
  publicationStatus?: PublicationStatus;
}

function normalizeBusinessName(name: string): string {
  return name.trim().toLowerCase().replace(/\s+/g, ' ');
}

let bizIndexChecked = false;
async function ensureBusinessDuplicateIndex(): Promise<void> {
  if (bizIndexChecked) return;
  bizIndexChecked = true;
  await prisma
    .$executeRawUnsafe(
      `CREATE UNIQUE INDEX IF NOT EXISTS "BusinessProfiles_unique_norm_name_district_idx"
       ON "BusinessProfiles" (LOWER(REGEXP_REPLACE(TRIM("businessName"), '\\s+', ' ', 'g')), LOWER(TRIM("district")))`
    )
    .catch(() => {});
}

export async function createBusinessProfile(
  userId: string,
  input: BusinessProfileInput
) {
  return withUserLock(`biz:${userId}`, async () => {
    await ensureBusinessDuplicateIndex();
    const canonicalDistrict = canonicalLaunchLocation(input.district);
    if (!canonicalDistrict) {
      throw new AppError(
        400,
        `Business profiles can currently only be created in: ${LAUNCH_LOCATIONS.join(', ')}.`,
        'INVALID_LAUNCH_LOCATION'
      );
    }

    const normalizedName = normalizeBusinessName(input.businessName);
    const sameDistrictBusinesses = await prisma.businessProfile.findMany({
      where: {
        district: { equals: canonicalDistrict, mode: 'insensitive' },
      },
      select: { id: true, businessName: true },
    });
    if (
      sameDistrictBusinesses.some(
        (b) => normalizeBusinessName(b.businessName) === normalizedName
      )
    ) {
      throw new AppError(
        409,
        'This business profile already exists.',
        'DUPLICATE_BUSINESS_PROFILE'
      );
    }

    const allowedCategories = [
      'shops',
      'services',
      'clubs',
      'education',
      'real_estate',
      'events',
      'government',
      'other-business',
      'rooms',
      'packages',
      'gym',
    ];
    const resolvedCategory =
      input.category && allowedCategories.includes(input.category.toLowerCase())
        ? input.category.toLowerCase()
        : resolveHomeBusinessCategory(input.businessCategory);

    // Strict payment-before-publication: all newly created business profiles start as DRAFT
    // and are published only after server-side Razorpay verification.
    const pubStatus: PublicationStatus = 'DRAFT';
    const publishedAt = null;

    return prisma.$transaction(async (tx) => {
      const created = await tx.businessProfile.create({
        data: {
          userId,
          businessName: input.businessName.trim(),
          businessCategory: input.businessCategory.trim(),
          category: resolvedCategory,
          subCategory: input.subCategory?.trim() || null,
          description: input.description.trim(),
          contactNumber: input.contactNumber.trim(),
          whatsappNumber: input.whatsappNumber?.trim() || input.contactNumber.trim(),
          email: input.email?.trim() || null,
          address: input.address?.trim() || null,
          district: canonicalDistrict,
          locality: input.locality?.trim() || null,
          profileImage: input.profileImage?.trim() || null,
          galleryImages: (input.galleryImages ?? []).slice(0, 5),
          portfolioVideos: (input.portfolioVideos ?? []).slice(0, 10),
          socialLinks: (input.socialLinks || {}) as Prisma.InputJsonValue,
          dynamicFields: (input.dynamicFields || {}) as Prisma.InputJsonValue,
          publicationStatus: pubStatus,
          publishedAt,
        },
      });

      await recordAccountHistory(
        userId,
        'BUSINESS_PROFILE_CREATED',
        `Created Business Profile "${created.businessName}" (${created.businessCategory})`,
        tx
      );

      clearHomeCache();
      return created;
    }, { timeout: 15000, maxWait: 10000 });
  });
}

export async function getMyBusinessProfile(userId: string) {
  return prisma.businessProfile.findFirst({
    where: { userId },
    orderBy: { updatedAt: 'desc' },
  });
}

export async function getMyBusinessProfiles(userId: string) {
  return prisma.businessProfile.findMany({
    where: { userId },
    orderBy: { updatedAt: 'desc' },
  });
}

export async function getBusinessProfileByIdPublic(id: string) {
  const profile = await prisma.businessProfile.findUnique({
    where: { id },
  });
  if (!profile || profile.publicationStatus !== 'PUBLISHED') {
    throw new AppError(404, 'Business profile not found.', 'NOT_FOUND');
  }
  return profile;
}

const fullBusinessCache = new Map<string, { data: unknown; expiresAt: number }>();

export async function getFullBusinessProfilePublic(id: string) {
  const now = Date.now();
  const cached = fullBusinessCache.get(id);
  if (cached && cached.expiresAt > now) {
    return cached.data;
  }

  const profile = await prisma.businessProfile.findUnique({
    where: { id },
  });
  if (!profile || profile.publicationStatus !== 'PUBLISHED') {
    return { business: null, posts: [], projects: [], mediaGallery: [] };
  }

  const rawSocial = (profile.socialLinks || {}) as Record<string, string>;
  const socialLinks = Object.entries(rawSocial)
    .filter(([, url]) => Boolean(url && String(url).trim()))
    .map(([platform, url], idx) => ({
      id: `${profile.id}-soc-${idx}`,
      platform,
      url: String(url).trim(),
      isVisible: true,
    }));

  const dyn = (profile.dynamicFields || {}) as Record<string, unknown>;
  const result = {
    business: {
      id: profile.id,
      ownerId: profile.userId,
      shopName: profile.businessName,
      shopCategory: profile.businessCategory || profile.category,
      description: profile.description,
      logoUrl: profile.profileImage || '',
      phoneNumber: profile.contactNumber,
      whatsappNumber: profile.whatsappNumber,
      address: profile.address,
      district: profile.district,
      city: profile.locality || profile.district,
      area: profile.locality || profile.district,
      mapUrl: typeof dyn.mapUrl === 'string' ? dyn.mapUrl : null,
      isElite: true,
      coverImages: Array.isArray(profile.galleryImages) ? profile.galleryImages : [],
      brandName: typeof dyn.brandName === 'string' ? dyn.brandName : null,
      aboutIntro: typeof dyn.aboutIntro === 'string' ? dyn.aboutIntro : null,
      brandStory: typeof dyn.brandStory === 'string' ? dyn.brandStory : null,
      servicesSummary: typeof dyn.servicesSummary === 'string' ? dyn.servicesSummary : null,
      specialties: typeof dyn.specialties === 'string' ? dyn.specialties : null,
      experience: typeof dyn.experience === 'string' ? dyn.experience : null,
      achievements: typeof dyn.achievements === 'string' ? dyn.achievements : null,
      socialLinks,
    },
    posts: [],
    projects: [],
    mediaGallery: [],
  };

  fullBusinessCache.set(id, { data: result, expiresAt: now + 30_000 });
  return result;
}

export async function updateMyBusinessProfile(
  userId: string,
  input: Partial<BusinessProfileInput>,
  profileId?: string
) {
  const existing = profileId
    ? await prisma.businessProfile.findFirst({ where: { id: profileId, userId } })
    : await prisma.businessProfile.findFirst({ where: { userId }, orderBy: { updatedAt: 'desc' } });

  if (!existing) {
    throw new AppError(
      404,
      'Business Profile not found. Please create one first.',
      'NOT_FOUND'
    );
  }

  const allowedCategories = [
    'shops',
    'services',
    'clubs',
    'education',
    'real_estate',
    'events',
    'government',
    'other-business',
    'rooms',
    'packages',
    'gym',
  ];
  const nextBusinessCategory = input.businessCategory ?? existing.businessCategory;
  const resolvedCategory =
    input.category && allowedCategories.includes(input.category.toLowerCase())
      ? input.category.toLowerCase()
      : resolveHomeBusinessCategory(nextBusinessCategory);

  const requestedPubStatus = input.publicationStatus ?? existing.publicationStatus;
  if (requestedPubStatus === 'PUBLISHED' && existing.publicationStatus !== 'PUBLISHED') {
    const paidRows = await prisma.$queryRawUnsafe<{ id: string }[]>(
      `SELECT "id"::text FROM "AppPaymentTransaction"
       WHERE "userId" = $1::uuid AND "targetId" = $2 AND "status" = 'SUCCESS' AND "verified" = TRUE
       LIMIT 1`,
      userId,
      existing.id
    ).catch(() => []);
    if (!paidRows[0]) {
      throw new AppError(
        402,
        'Payment verification is required before publishing this business profile.',
        'PAYMENT_REQUIRED'
      );
    }
  }
  const nextPubStatus = requestedPubStatus;
  const publishedAt =
    nextPubStatus === 'PUBLISHED' ? existing.publishedAt || new Date() : null;

  let nextDistrict = existing.district;
  if (input.district !== undefined) {
    const canonical = canonicalLaunchLocation(input.district);
    if (!canonical) {
      throw new AppError(
        400,
        `Business profiles can currently only be published in: ${LAUNCH_LOCATIONS.join(', ')}.`,
        'INVALID_LAUNCH_LOCATION'
      );
    }
    nextDistrict = canonical;
  }

  if (input.businessName !== undefined || input.district !== undefined) {
    const checkName = normalizeBusinessName(input.businessName ?? existing.businessName);
    const sameDistrict = await prisma.businessProfile.findMany({
      where: {
        district: { equals: nextDistrict, mode: 'insensitive' },
        id: { not: existing.id },
      },
      select: { id: true, businessName: true },
    });
    if (sameDistrict.some((b) => normalizeBusinessName(b.businessName) === checkName)) {
      throw new AppError(
        409,
        'This business profile already exists.',
        'DUPLICATE_BUSINESS_PROFILE'
      );
    }
  }

  return prisma.$transaction(async (tx) => {
    const updated = await tx.businessProfile.update({
      where: { id: existing.id },
      data: {
        businessName: input.businessName?.trim() ?? existing.businessName,
        businessCategory: nextBusinessCategory.trim(),
        category: resolvedCategory,
        subCategory:
          input.subCategory !== undefined
            ? input.subCategory?.trim() || null
            : existing.subCategory,
        description: input.description?.trim() ?? existing.description,
        contactNumber: input.contactNumber?.trim() ?? existing.contactNumber,
        whatsappNumber:
          input.whatsappNumber !== undefined
            ? input.whatsappNumber?.trim() || null
            : existing.whatsappNumber,
        email:
          input.email !== undefined ? input.email?.trim() || null : existing.email,
        address:
          input.address !== undefined
            ? input.address?.trim() || null
            : existing.address,
        district: nextDistrict,
        locality:
          input.locality !== undefined
            ? input.locality?.trim() || null
            : existing.locality,
        profileImage:
          input.profileImage !== undefined
            ? input.profileImage?.trim() || null
            : existing.profileImage,
        galleryImages:
          input.galleryImages !== undefined
            ? (input.galleryImages ?? []).slice(0, 5)
            : existing.galleryImages,
        portfolioVideos:
          input.portfolioVideos !== undefined
            ? (input.portfolioVideos ?? []).slice(0, 10)
            : existing.portfolioVideos,
        socialLinks:
          input.socialLinks !== undefined
            ? ((input.socialLinks || {}) as Prisma.InputJsonValue)
            : (existing.socialLinks as Prisma.InputJsonValue),
        dynamicFields:
          input.dynamicFields !== undefined
            ? ((input.dynamicFields || {}) as Prisma.InputJsonValue)
            : (existing.dynamicFields as Prisma.InputJsonValue),
        publicationStatus: nextPubStatus,
        publishedAt,
      },
    });

    await recordAccountHistory(
      userId,
      'BUSINESS_PROFILE_UPDATED',
      `Updated Business Profile "${updated.businessName}"`,
      tx
    );

    clearHomeCache();
    return updated;
  }, { timeout: 15000, maxWait: 10000 });
}

export async function deleteMyBusinessProfile(userId: string, profileId?: string) {
  const existing = profileId
    ? await prisma.businessProfile.findFirst({ where: { id: profileId, userId } })
    : await prisma.businessProfile.findFirst({ where: { userId } });
  if (!existing) {
    throw new AppError(404, 'Business Profile not found.', 'NOT_FOUND');
  }

  await prisma.$transaction(async (tx) => {
    await tx.businessProfile.delete({ where: { id: existing.id } });
    await recordAccountHistory(
      userId,
      'BUSINESS_PROFILE_DELETED',
      `Deleted Business Profile "${existing.businessName}"`,
      tx
    );
  });
  clearHomeCache();
  return { deleted: true, id: existing.id };
}
