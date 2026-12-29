import { Prisma } from '@prisma/client';
import { prisma } from '../config/prisma';
import { AppError } from '../middleware/error.middleware';
import { ensureEmergencySeeded } from './emergency.seed';
import { recordAccountHistory } from './history.service';
import { withUserLock } from '../utils/userLock';
import { sortByPaidAndReviewRanking } from './home.service';
import { getRankingStatusForTargets } from './pricing.service';
import { getReviewSummariesForTargets } from './review.service';

function stripPrivateDocs<T extends { verificationDocsJson?: unknown }>(
  row: T,
  includePrivate = false
): Omit<T, 'verificationDocsJson'> & { verificationDocsJson?: unknown } {
  if (includePrivate) return row;
  const copy = { ...row };
  delete copy.verificationDocsJson;
  return copy;
}

export async function getEmergencyLocations() {
  await ensureEmergencySeeded();
  const tn = await prisma.state.findUnique({ where: { code: 'TN' } });
  const districts = await prisma.district.findMany({
    where: tn ? { stateId: tn.id } : {},
    orderBy: { name: 'asc' },
    include: {
      towns: {
        orderBy: { name: 'asc' },
      },
    },
  });
  return { state: tn, districts };
}

const ORDERED_EMERGENCY_CATEGORY_NAMES = [
  'Ambulance Services',
  'Hospitals',
  'Eye Hospitals',
  'Dental Hospitals & Clinics',
  'General Clinics',
  'Multi-Speciality Hospitals',
  'Blood Banks',
  'Medical Services',
  'Pharmacy / Medical Shops',
  'Police Stations',
  'Fire Stations',
  'Other Emergency Services',
];

export async function getEmergencyCategories() {
  await ensureEmergencySeeded();
  const all = await prisma.emergencyCategory.findMany({
    where: { status: 'ACTIVE' },
    orderBy: { name: 'asc' },
  });
  const ordered = ORDERED_EMERGENCY_CATEGORY_NAMES.map((target) =>
    all.find((c) => c.name.toLowerCase() === target.toLowerCase())
  ).filter((c): c is NonNullable<typeof c> => Boolean(c));
  return ordered.length > 0 ? ordered : all;
}

const EMERGENCY_LAUNCH_LOCATIONS = ['Palani', 'Madathukulam', 'Udumalpet', 'Pollachi'];

export async function searchEmergencyProviders(params: {
  districtId?: string;
  townId?: string;
  categoryId?: string;
  location?: string;
  includeDistrictFallback?: boolean;
}) {
  await ensureEmergencySeeded();

  const baseWhere: Prisma.EmergencyServiceWhereInput = {
    status: 'ACTIVE',
    verificationStatus: 'APPROVED',
    isVerified: true,
  };

  if (params.categoryId && params.categoryId !== 'ALL') {
    baseWhere.categoryId = params.categoryId;
  }
  if (params.districtId && params.districtId !== 'ALL') {
    baseWhere.districtId = params.districtId;
  }

  const loc = params.location?.trim();
  if (loc && loc.toUpperCase() !== 'ALL' && loc.toLowerCase() !== 'all tamil nadu') {
    const matchedLoc = EMERGENCY_LAUNCH_LOCATIONS.find(
      (l) => l.toLowerCase() === loc.toLowerCase()
    );
    if (!matchedLoc) {
      return { providers: [], areaEmpty: true, districtCount: 0 };
    }
    baseWhere.OR = [
      { town: { name: { equals: matchedLoc, mode: 'insensitive' } } },
      { district: { name: { equals: matchedLoc, mode: 'insensitive' } } },
      { address: { contains: matchedLoc, mode: 'insensitive' } },
      { landmark: { contains: matchedLoc, mode: 'insensitive' } },
    ];
  } else if (!params.districtId && !params.townId) {
    baseWhere.OR = EMERGENCY_LAUNCH_LOCATIONS.flatMap((l) => [
      { town: { name: { equals: l, mode: 'insensitive' } } },
      { district: { name: { equals: l, mode: 'insensitive' } } },
      { address: { contains: l, mode: 'insensitive' } },
    ]);
  }

  const exactWhere: Prisma.EmergencyServiceWhereInput = {
    ...baseWhere,
    ...(params.townId && params.townId !== 'ALL' && !params.includeDistrictFallback
      ? { townId: params.townId }
      : {}),
  };

  const providers = await prisma.emergencyService.findMany({
    where: exactWhere,
    orderBy: [{ updatedAt: 'desc' }],
    include: {
      category: true,
      district: true,
      town: true,
    },
  });

  let districtCount = providers.length;
  if (
    providers.length === 0 &&
    params.townId &&
    params.townId !== 'ALL' &&
    !params.includeDistrictFallback &&
    params.districtId
  ) {
    districtCount = await prisma.emergencyService.count({ where: baseWhere });
  }

  const ids = providers.map((p) => p.id);
  const [ratings, rankings] = await Promise.all([
    getReviewSummariesForTargets(ids),
    getRankingStatusForTargets('emergency_provider', ids),
  ]);

  const sortedProviders = sortByPaidAndReviewRanking(
    providers.map((p) => {
      const r = ratings.get(p.id);
      const rk = rankings.get(p.id);
      return {
        ...stripPrivateDocs(p, false),
        createdAt: p.createdAt,
        isRanked: Boolean(rk?.isRanked),
        rankingSequence: rk?.rankingSequence ?? null,
        averageRating: r?.averageRating ?? 0,
        reviewCount: r?.reviewCount ?? 0,
        lastReviewAt: r?.lastReviewAt ?? null,
      };
    })
  );

  return {
    providers: sortedProviders,
    areaEmpty: providers.length === 0,
    districtCount,
  };
}

export async function getEmergencyProviderById(id: string, requesterId?: string) {
  const provider = await prisma.emergencyService.findUnique({
    where: { id },
    include: {
      category: true,
      district: true,
      town: true,
    },
  });

  if (!provider) {
    throw new AppError(404, 'Emergency service provider not found.', 'NOT_FOUND');
  }

  const isOwner = Boolean(requesterId && provider.ownerId === requesterId);
  if (!isOwner && (provider.verificationStatus !== 'APPROVED' || !provider.isVerified || provider.status !== 'ACTIVE')) {
    throw new AppError(404, 'Emergency service provider not found.', 'NOT_FOUND');
  }

  return stripPrivateDocs(provider, isOwner);
}

export interface EmergencyProviderInput {
  categoryId?: string;
  subCategoryKey?: string | null;
  name: string;
  description?: string | null;
  imageUrl?: string | null;
  galleryImages?: string[];
  phone: string;
  altPhone?: string | null;
  whatsapp?: string | null;
  contactPerson?: string | null;
  address: string;
  landmark?: string | null;
  pincode?: string | null;
  districtId?: string;
  districtName?: string;
  townId?: string | null;
  townName?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  operatingHours?: string | null;
  detailsJson?: Record<string, unknown> | null;
  availabilityJson?: Record<string, unknown> | null;
  verificationDocsJson?: Record<string, unknown> | null;
}

export async function createEmergencyProvider(
  ownerId: string,
  input: EmergencyProviderInput
) {
  return withUserLock(`emg:${ownerId}`, () =>
    _createEmergencyProvider(ownerId, input)
  );
}

async function _createEmergencyProvider(
  ownerId: string,
  input: EmergencyProviderInput
) {
  await ensureEmergencySeeded();

  const tn = await prisma.state.findUnique({ where: { code: 'TN' } });
  if (!tn) {
    throw new AppError(500, 'Tamil Nadu state record missing.', 'STATE_MISSING');
  }

  // Resolve Category
  let category = input.categoryId
    ? await prisma.emergencyCategory.findUnique({ where: { id: input.categoryId } })
    : null;
  if (!category && input.subCategoryKey) {
    const key = input.subCategoryKey.toLowerCase();
    const targetName = key.includes('ambulance')
      ? 'Ambulance Services'
      : key.includes('eye')
        ? 'Eye Hospitals'
        : key.includes('dental')
          ? 'Dental Hospitals & Clinics'
          : key.includes('general-clinic') || key.includes('clinic')
            ? 'General Clinics'
            : key.includes('multi-speciality')
              ? 'Multi-Speciality Hospitals'
              : key.includes('hospital')
                ? 'Hospitals'
                : key.includes('blood')
                  ? 'Blood Banks'
                  : key.includes('pharmacy')
                    ? 'Pharmacy / Medical Shops'
                    : key.includes('medical')
                      ? 'Medical Services'
                      : key.includes('police')
                        ? 'Police Stations'
                        : key.includes('fire')
                          ? 'Fire Stations'
                          : 'Other Emergency Services';
    category = await prisma.emergencyCategory.findFirst({
      where: { name: { equals: targetName, mode: 'insensitive' } },
    });
  }
  if (!category) {
    throw new AppError(400, 'Valid emergency category is required.', 'INVALID_CATEGORY');
  }

  // Resolve District (supports all 38 official TN districts, spelling aliases, and town names like Palani/Madathukulam/Udumalpet/Pollachi)
  const TN_DISTRICT_ALIASES: Record<string, string> = {
    palani: 'Dindigul',
    madathukulam: 'Tiruppur',
    udumalpet: 'Tiruppur',
    udumalaipettai: 'Tiruppur',
    pollachi: 'Coimbatore',
    kanyakumari: 'Kanniyakumari',
    trichy: 'Tiruchirappalli',
    tiruchy: 'Tiruchirappalli',
    tuticorin: 'Thoothukudi',
    villupuram: 'Viluppuram',
    kanchipuram: 'Kancheepuram',
    thiruvallur: 'Tiruvallur',
    thiruvannamalai: 'Tiruvannamalai',
    thiruvarur: 'Tiruvarur',
    sivagangai: 'Sivaganga',
    tirupur: 'Tiruppur',
    thirupathur: 'Tirupathur',
  };

  let district = input.districtId
    ? await prisma.district.findUnique({ where: { id: input.districtId } })
    : null;
  let inferredTownName: string | undefined;

  if (!district && input.districtName && input.districtName.trim()) {
    const rawDistrict = input.districtName.trim();
    const mappedDistrict =
      TN_DISTRICT_ALIASES[rawDistrict.toLowerCase()] || rawDistrict;
    if (mappedDistrict.toLowerCase() !== rawDistrict.toLowerCase()) {
      inferredTownName =
        ['palani', 'madathukulam', 'udumalpet', 'udumalaipettai', 'pollachi'].includes(
          rawDistrict.toLowerCase()
        )
          ? rawDistrict
          : undefined;
    }

    district = await prisma.district.findFirst({
      where: {
        stateId: tn.id,
        name: { equals: mappedDistrict, mode: 'insensitive' },
      },
    });

    if (!district) {
      const townMatch = await prisma.town.findFirst({
        where: { name: { equals: rawDistrict, mode: 'insensitive' } },
        include: { district: true },
      });
      if (townMatch?.district) {
        district = townMatch.district;
        inferredTownName = townMatch.name;
      }
    }
  }
  if (!district) {
    throw new AppError(400, 'Valid Tamil Nadu district is required.', 'INVALID_DISTRICT');
  }

  // Resolve Town / Area
  let townId: string | null = input.townId || null;
  const resolvedTownName = (input.townName || inferredTownName || '').trim();
  if (!townId && resolvedTownName) {
    const existingTown = await prisma.town.findFirst({
      where: {
        districtId: district.id,
        name: { equals: resolvedTownName, mode: 'insensitive' },
      },
    });
    if (existingTown) {
      townId = existingTown.id;
    } else {
      const createdTown = await prisma.town.create({
        data: { districtId: district.id, name: resolvedTownName },
      });
      townId = createdTown.id;
    }
  }

  return prisma.$transaction(
    async (tx) => {
      const created = await tx.emergencyService.create({
        data: {
          ownerId,
          categoryId: category!.id,
          subCategoryKey: input.subCategoryKey || null,
          name: input.name.trim(),
          description: input.description?.trim() || null,
          imageUrl: input.imageUrl?.trim() || null,
          galleryImages: (input.galleryImages ?? []).slice(0, 5),
          phone: input.phone.trim(),
          altPhone: input.altPhone?.trim() || null,
          whatsapp: input.whatsapp?.trim() || input.phone.trim(),
          contactPerson: input.contactPerson?.trim() || null,
          address: input.address.trim(),
          landmark: input.landmark?.trim() || null,
          pincode: input.pincode?.trim() || null,
          stateId: tn.id,
          districtId: district!.id,
          townId,
          latitude: input.latitude ?? null,
          longitude: input.longitude ?? null,
          operatingHours: input.operatingHours?.trim() || '24/7',
          detailsJson: (input.detailsJson || {}) as Prisma.InputJsonValue,
          availabilityJson: (input.availabilityJson || {}) as Prisma.InputJsonValue,
          verificationDocsJson: (input.verificationDocsJson || {}) as Prisma.InputJsonValue,
          verificationStatus: 'APPROVED',
          isVerified: true,
          status: 'ACTIVE',
        },
        include: {
          category: true,
          district: true,
          town: true,
        },
      });

      await recordAccountHistory(
        ownerId,
        'EMERGENCY_PROVIDER_SUBMITTED',
        `Submitted Emergency Profile "${created.name}" (${category!.name}) for verification`,
        tx
      );

      return created;
    },
    { timeout: 15000, maxWait: 10000 }
  );
}

export async function getMyEmergencyProviders(ownerId: string) {
  return prisma.emergencyService.findMany({
    where: { ownerId },
    orderBy: { updatedAt: 'desc' },
    include: {
      category: true,
      district: true,
      town: true,
    },
  });
}

export async function updateMyEmergencyProvider(
  ownerId: string,
  id: string,
  input: Partial<EmergencyProviderInput>
) {
  const existing = await prisma.emergencyService.findFirst({
    where: { id, ownerId },
  });
  if (!existing) {
    throw new AppError(404, 'Emergency profile not found.', 'NOT_FOUND');
  }

  return prisma.$transaction(
    async (tx) => {
      const updated = await tx.emergencyService.update({
        where: { id: existing.id },
        data: {
          name: input.name?.trim() ?? existing.name,
          description:
            input.description !== undefined
              ? input.description?.trim() || null
              : existing.description,
          imageUrl:
            input.imageUrl !== undefined
              ? input.imageUrl?.trim() || null
              : existing.imageUrl,
          galleryImages:
            input.galleryImages !== undefined
              ? input.galleryImages.slice(0, 5)
              : existing.galleryImages,
          phone: input.phone?.trim() ?? existing.phone,
          altPhone:
            input.altPhone !== undefined
              ? input.altPhone?.trim() || null
              : existing.altPhone,
          whatsapp:
            input.whatsapp !== undefined
              ? input.whatsapp?.trim() || null
              : existing.whatsapp,
          contactPerson:
            input.contactPerson !== undefined
              ? input.contactPerson?.trim() || null
              : existing.contactPerson,
          address: input.address?.trim() ?? existing.address,
          landmark:
            input.landmark !== undefined
              ? input.landmark?.trim() || null
              : existing.landmark,
          pincode:
            input.pincode !== undefined
              ? input.pincode?.trim() || null
              : existing.pincode,
          operatingHours:
            input.operatingHours !== undefined
              ? input.operatingHours?.trim() || null
              : existing.operatingHours,
          detailsJson:
            input.detailsJson !== undefined
              ? ((input.detailsJson || {}) as Prisma.InputJsonValue)
              : (existing.detailsJson as Prisma.InputJsonValue),
          availabilityJson:
            input.availabilityJson !== undefined
              ? ((input.availabilityJson || {}) as Prisma.InputJsonValue)
              : (existing.availabilityJson as Prisma.InputJsonValue),
        },
        include: {
          category: true,
          district: true,
          town: true,
        },
      });

      await recordAccountHistory(
        ownerId,
        'EMERGENCY_PROVIDER_UPDATED',
        `Updated Emergency Profile "${updated.name}"`,
        tx
      );

      return updated;
    },
    { timeout: 15000, maxWait: 10000 }
  );
}

export async function reportEmergencyProvider(id: string) {
  const existing = await prisma.emergencyService.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError(404, 'Emergency profile not found.', 'NOT_FOUND');
  }
  return prisma.emergencyService.update({
    where: { id },
    data: { reportCount: { increment: 1 } },
    select: { id: true, reportCount: true },
  });
}

// ============================================================================
// Admin Verification & Moderation
// ============================================================================

export async function adminListEmergencyProviders(status?: string) {
  await ensureEmergencySeeded();
  const where: Prisma.EmergencyServiceWhereInput =
    status && status !== 'ALL'
      ? status === 'REPORTED'
        ? { reportCount: { gt: 0 } }
        : { verificationStatus: status }
      : {};

  return prisma.emergencyService.findMany({
    where,
    orderBy: [{ updatedAt: 'desc' }],
    include: {
      category: true,
      district: true,
      town: true,
      owner: {
        select: { id: true, fullName: true, username: true, phoneNumber: true },
      },
    },
  });
}

export async function adminModerateEmergencyProvider(
  id: string,
  action: 'APPROVE' | 'REJECT' | 'SUSPEND',
  isVerified?: boolean
) {
  const existing = await prisma.emergencyService.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError(404, 'Emergency profile not found.', 'NOT_FOUND');
  }

  const nextVerification =
    action === 'APPROVE'
      ? 'APPROVED'
      : action === 'REJECT'
        ? 'REJECTED'
        : 'SUSPENDED';

  const nextStatus = action === 'SUSPEND' ? 'SUSPENDED' : 'ACTIVE';
  const nextVerified =
    action === 'APPROVE' ? (isVerified !== undefined ? isVerified : true) : false;

  return prisma.emergencyService.update({
    where: { id },
    data: {
      verificationStatus: nextVerification,
      status: nextStatus,
      isVerified: nextVerified,
    },
    include: {
      category: true,
      district: true,
      town: true,
    },
  });
}

export async function adminUpdateEmergencyProvider(
  id: string,
  input: Partial<EmergencyProviderInput>
) {
  const existing = await prisma.emergencyService.findUnique({ where: { id } });
  if (!existing) {
    throw new AppError(404, 'Emergency profile not found.', 'NOT_FOUND');
  }

  return prisma.emergencyService.update({
    where: { id },
    data: {
      name: input.name?.trim() ?? existing.name,
      description:
        input.description !== undefined
          ? input.description?.trim() || null
          : existing.description,
      phone: input.phone?.trim() ?? existing.phone,
      altPhone:
        input.altPhone !== undefined
          ? input.altPhone?.trim() || null
          : existing.altPhone,
      whatsapp:
        input.whatsapp !== undefined
          ? input.whatsapp?.trim() || null
          : existing.whatsapp,
      address: input.address?.trim() ?? existing.address,
      operatingHours:
        input.operatingHours !== undefined
          ? input.operatingHours?.trim() || null
          : existing.operatingHours,
    },
    include: {
      category: true,
      district: true,
      town: true,
    },
  });
}

export async function deleteMyEmergencyProvider(ownerId: string, id: string) {
  const existing = await prisma.emergencyService.findFirst({
    where: { id, ownerId },
  });
  if (!existing) {
    throw new AppError(404, 'Emergency profile not found.', 'NOT_FOUND');
  }

  await prisma.$transaction(async (tx) => {
    await tx.emergencyService.delete({ where: { id: existing.id } });
    await recordAccountHistory(
      ownerId,
      'EMERGENCY_PROFILE_DELETED',
      `Deleted Emergency Profile "${existing.name}"`,
      tx
    );
  });
  return { deleted: true, id: existing.id };
}
