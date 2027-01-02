import { randomUUID } from 'crypto';
import { Prisma, PublicationStatus } from '@prisma/client';
import { prisma } from '../config/prisma';
import { canonicalLaunchLocation } from '../config/launchLocations';
import { AppError } from '../middleware/error.middleware';
import { recordAccountHistory } from './history.service';
import { clearHomeCache } from './home.service';

export const MAX_CAREER_PROFILE_POSTS = 5;

export interface CareerProfilePostRecord {
  id: string;
  imageUrl: string;
  caption: string;
  width?: number;
  height?: number;
  createdAt: string;
  updatedAt?: string;
}

const VALID_CAREER_CATEGORIES = new Set([
  'Professional / Normal Portfolio Profile',
  'IT Professionals',
  'Influencers & Digital Marketing',
  'Sports Players',
  'Photography & Video Editing',
  'E-sports Players',
  'Students & College',
  'Other Business Profiles',
  'YouTubers',
  'Instagram Influencers',
  'Couples',
  'Friends',
  'Teams',
  'Professionals',
  'Companies',
]);

function validatePortfolioMemberLimits(
  category: string,
  details?: Record<string, unknown> | null
) {
  if (!details || typeof details !== 'object') return;
  const membersRaw = Array.isArray((details as { members?: unknown[] }).members)
    ? (details as { members: unknown[] }).members
    : Array.isArray((details as { teamMembers?: unknown[] }).teamMembers)
      ? (details as { teamMembers: unknown[] }).teamMembers
      : [];

  if (category === 'Friends' && membersRaw.length > 5) {
    throw new AppError(
      400,
      'Friends profile supports a maximum of 5 members.',
      'MEMBER_LIMIT_EXCEEDED'
    );
  }
  if (category === 'Teams' && membersRaw.length > 15) {
    throw new AppError(
      400,
      'Teams profile supports a maximum of 15 members.',
      'MEMBER_LIMIT_EXCEEDED'
    );
  }
}

export function resolvePortfolioCategory(profession: string, explicitCategory?: string): string {
  if (explicitCategory && explicitCategory.trim()) {
    const trimmed = explicitCategory.trim();
    if (VALID_CAREER_CATEGORIES.has(trimmed)) return trimmed;
  }
  const lower = profession.trim().toLowerCase();
  if (
    lower.includes('esport') ||
    lower.includes('e-sport') ||
    lower.includes('gamer') ||
    lower.includes('bgmi') ||
    lower.includes('valorant')
  ) {
    return 'E-sports Players';
  }
  if (
    lower.includes('influencer') ||
    lower.includes('digital market') ||
    lower.includes('content creator') ||
    lower.includes('youtuber')
  ) {
    return 'Influencers & Digital Marketing';
  }
  if (
    lower.includes('sport') ||
    lower.includes('cricket') ||
    lower.includes('football') ||
    lower.includes('kabaddi') ||
    lower.includes('athlete')
  ) {
    return 'Sports Players';
  }
  if (
    lower.includes('photo') ||
    lower.includes('video') ||
    lower.includes('editor') ||
    lower.includes('cinematograph')
  ) {
    return 'Photography & Video Editing';
  }
  if (
    lower.includes('student') ||
    lower.includes('college') ||
    lower.includes('b.tech') ||
    lower.includes('b.e') ||
    lower.includes('mca')
  ) {
    return 'Students & College';
  }
  if (
    lower.includes('software') ||
    lower.includes('developer') ||
    lower.includes('programmer') ||
    lower.includes('engineer') ||
    lower.includes('it ') ||
    lower === 'it' ||
    lower.includes('web') ||
    lower.includes('data')
  ) {
    return 'IT Professionals';
  }
  return 'Other Business Profiles';
}

export interface PortfolioProfileInput {
  portfolioType?: 'professional' | 'student';
  fullName: string;
  profession: string;
  category?: string;
  subCategory?: string | null;
  description: string;
  contactNumber: string;
  whatsappNumber?: string | null;
  email?: string | null;
  location: string;
  district: string;
  locality?: string | null;
  profileImage?: string | null;
  portfolioDetails?: {
    age?: string;
    expectedSalary?: string;
    careerObjective?: string;
    professionalDescription?: string;
    skills?: string[];
    additionalSkills?: string[];
    specialization?: string;
    experience?: string;
    experienceYears?: string;
    experienceSummary?: string;
    education?: string;
    educationInstitution?: string;
    educationYear?: string;
    certificates?: string[];
    socialLinks?: Record<string, string>;
    resumeUrl?: string | null;
    resumeFileName?: string | null;
    projects?: {
      name: string;
      imageUrl?: string | null;
      websiteUrl?: string | null;
      description?: string | null;
    }[];
  } | null;
  dynamicFields?: Record<string, unknown> | null;
  publicationStatus?: PublicationStatus;
}

let droppedPortfolioUnique = false;
async function ensureUnlimitedPortfoliosConstraintDropped(): Promise<void> {
  if (droppedPortfolioUnique) return;
  droppedPortfolioUnique = true;
  await prisma
    .$executeRawUnsafe(
      `DROP INDEX IF EXISTS "PortfolioProfiles_userId_portfolioType_key"`
    )
    .catch(() => {});
  await prisma
    .$executeRawUnsafe(
      `ALTER TABLE "PortfolioProfiles" DROP CONSTRAINT IF EXISTS "PortfolioProfiles_userId_portfolioType_key"`
    )
    .catch(() => {});
}

export async function createPortfolioProfile(
  userId: string,
  input: PortfolioProfileInput
) {
  await ensureUnlimitedPortfoliosConstraintDropped();
  const incomingPosts = (input.portfolioDetails as { posts?: unknown[] } | null)?.posts;
  if (Array.isArray(incomingPosts) && incomingPosts.length > MAX_CAREER_PROFILE_POSTS) {
    throw new AppError(
      400,
      `Maximum ${MAX_CAREER_PROFILE_POSTS} active posts allowed per profile. Delete an existing post first.`,
      'POST_LIMIT_REACHED'
    );
  }
  const incomingMemories = (input.portfolioDetails as { memories?: unknown[] } | null)?.memories;
  if (Array.isArray(incomingMemories) && incomingMemories.length > 5) {
    throw new AppError(400, 'Maximum 5 memories allowed per profile.', 'MEMORY_LIMIT_REACHED');
  }

  const resolvedCategory = resolvePortfolioCategory(input.profession, input.category);
  validatePortfolioMemberLimits(
    resolvedCategory,
    input.portfolioDetails as Record<string, unknown> | null
  );
  // Strict payment-before-publication: all newly created portfolio profiles start as DRAFT
  // and are published only after server-side Razorpay verification.
  const pubStatus: PublicationStatus = 'DRAFT';
  const publishedAt = null;

  const canonicalDistrict = canonicalLaunchLocation(input.district);
  if (!canonicalDistrict) {
    throw new AppError(
      400,
      'Location must be one of Udumalpet, Palani, Pollachi, or Madathukulam.',
      'INVALID_LOCATION'
    );
  }

  return prisma.$transaction(async (tx) => {
    const created = await tx.appPortfolioProfile.create({
      data: {
        userId,
        portfolioType: input.portfolioType || 'professional',
        fullName: input.fullName.trim(),
        profession: input.profession.trim(),
        category: resolvedCategory,
        subCategory: input.subCategory?.trim() || null,
        description: input.description.trim(),
        contactNumber: input.contactNumber.trim(),
        whatsappNumber: input.whatsappNumber?.trim() || input.contactNumber.trim(),
        email: input.email?.trim() || null,
        location: input.location.trim(),
        district: canonicalDistrict,
        locality: input.locality?.trim() || null,
        profileImage: input.profileImage?.trim() || null,
        portfolioDetails: (input.portfolioDetails || {}) as Prisma.InputJsonValue,
        dynamicFields: (input.dynamicFields || {}) as Prisma.InputJsonValue,
        publicationStatus: pubStatus,
        publishedAt,
      },
    });

    await recordAccountHistory(
      userId,
      'PORTFOLIO_PROFILE_CREATED',
      `Created Portfolio Profile "${created.fullName}" (${created.profession})`,
      tx
    );

    clearHomeCache();
    return created;
  }, { timeout: 15000, maxWait: 10000 });
}

export async function getMyPortfolioProfile(userId: string) {
  return prisma.appPortfolioProfile.findFirst({
    where: { userId },
    orderBy: { updatedAt: 'desc' },
  });
}

export async function getMyPortfolioProfiles(userId: string) {
  return prisma.appPortfolioProfile.findMany({
    where: { userId },
    orderBy: { updatedAt: 'desc' },
  });
}

export async function getPortfolioProfileByIdPublic(id: string) {
  const profile = await prisma.appPortfolioProfile.findUnique({
    where: { id },
  });
  if (!profile || profile.publicationStatus !== 'PUBLISHED') {
    throw new AppError(404, 'Portfolio profile not found.', 'NOT_FOUND');
  }
  return profile;
}

export async function updateMyPortfolioProfile(
  userId: string,
  input: Partial<PortfolioProfileInput>,
  profileId?: string
) {
  const existing = profileId
    ? await prisma.appPortfolioProfile.findFirst({ where: { id: profileId, userId } })
    : await prisma.appPortfolioProfile.findFirst({
        where: {
          userId,
          ...(input.portfolioType ? { portfolioType: input.portfolioType } : {}),
        },
        orderBy: { updatedAt: 'desc' },
      });

  if (!existing) {
    throw new AppError(
      404,
      'Portfolio Profile not found. Please create one first.',
      'NOT_FOUND'
    );
  }

  const incomingPosts = (input.portfolioDetails as { posts?: unknown[] } | null)?.posts;
  if (Array.isArray(incomingPosts) && incomingPosts.length > MAX_CAREER_PROFILE_POSTS) {
    throw new AppError(
      400,
      `Maximum ${MAX_CAREER_PROFILE_POSTS} active posts allowed per profile. Delete an existing post first.`,
      'POST_LIMIT_REACHED'
    );
  }
  const incomingMemories = (input.portfolioDetails as { memories?: unknown[] } | null)?.memories;
  if (Array.isArray(incomingMemories) && incomingMemories.length > 5) {
    throw new AppError(400, 'Maximum 5 memories allowed per profile.', 'MEMORY_LIMIT_REACHED');
  }

  const nextProfession = input.profession ?? existing.profession;
  const resolvedCategory = resolvePortfolioCategory(
    nextProfession,
    input.category ?? existing.category
  );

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
        'Payment verification is required before publishing this portfolio profile.',
        'PAYMENT_REQUIRED'
      );
    }
  }
  const nextPubStatus = requestedPubStatus;
  const publishedAt =
    nextPubStatus === 'PUBLISHED' ? existing.publishedAt || new Date() : null;

  return prisma.$transaction(async (tx) => {
    const updated = await tx.appPortfolioProfile.update({
      where: { id: existing.id },
      data: {
        portfolioType: input.portfolioType ?? existing.portfolioType,
        fullName: input.fullName?.trim() ?? existing.fullName,
        profession: nextProfession.trim(),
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
        location: input.location?.trim() ?? existing.location,
        district: input.district
          ? (() => {
              const c = canonicalLaunchLocation(input.district);
              if (!c) {
                throw new AppError(
                  400,
                  'Location must be one of Udumalpet, Palani, Pollachi, or Madathukulam.',
                  'INVALID_LOCATION'
                );
              }
              return c;
            })()
          : existing.district,
        locality:
          input.locality !== undefined
            ? input.locality?.trim() || null
            : existing.locality,
        profileImage:
          input.profileImage !== undefined
            ? input.profileImage?.trim() || null
            : existing.profileImage,
        portfolioDetails:
          input.portfolioDetails !== undefined
            ? ({
                ...((existing.portfolioDetails as Record<string, unknown>) || {}),
                ...(input.portfolioDetails as Record<string, unknown>),
              } as Prisma.InputJsonValue)
            : (existing.portfolioDetails as Prisma.InputJsonValue),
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
      'PORTFOLIO_PROFILE_UPDATED',
      `Updated Portfolio Profile "${updated.fullName}"`,
      tx
    );

    clearHomeCache();
    return updated;
  }, { timeout: 15000, maxWait: 10000 });
}

export async function deleteMyPortfolioProfile(userId: string, profileId?: string) {
  const existing = profileId
    ? await prisma.appPortfolioProfile.findFirst({ where: { id: profileId, userId } })
    : await prisma.appPortfolioProfile.findFirst({ where: { userId } });
  if (!existing) {
    throw new AppError(404, 'Portfolio Profile not found.', 'NOT_FOUND');
  }

  await prisma.$transaction(async (tx) => {
    await tx.appPortfolioProfile.delete({ where: { id: existing.id } });
    await recordAccountHistory(
      userId,
      'PORTFOLIO_PROFILE_DELETED',
      `Deleted Portfolio Profile "${existing.fullName}"`,
      tx
    );
  });
  clearHomeCache();
  return { deleted: true, id: existing.id };
}

function getProfilePosts(details: Prisma.JsonValue | null | undefined): CareerProfilePostRecord[] {
  if (!details || typeof details !== 'object' || Array.isArray(details)) return [];
  const raw = (details as Record<string, unknown>).posts;
  if (!Array.isArray(raw)) return [];
  return raw.filter((p): p is CareerProfilePostRecord => Boolean(p && typeof p === 'object'));
}

export async function addPortfolioPost(
  userId: string,
  profileId: string,
  input: { imageUrl: string; caption: string; width?: number; height?: number },
  userRole?: string
) {
  const existing = await prisma.appPortfolioProfile.findUnique({ where: { id: profileId } });
  if (!existing) {
    throw new AppError(404, 'Portfolio Profile not found.', 'NOT_FOUND');
  }
  if (existing.userId !== userId && userRole !== 'ADMIN') {
    throw new AppError(403, 'You can only add posts to your own profile.', 'FORBIDDEN');
  }

  const currentPosts = getProfilePosts(existing.portfolioDetails);
  if (currentPosts.length >= MAX_CAREER_PROFILE_POSTS) {
    throw new AppError(
      400,
      `Maximum ${MAX_CAREER_PROFILE_POSTS} active posts reached. Please delete an existing post before adding another.`,
      'POST_LIMIT_REACHED'
    );
  }

  const newPost: CareerProfilePostRecord = {
    id: randomUUID(),
    imageUrl: input.imageUrl.trim(),
    caption: (input.caption || '').trim(),
    ...(input.width ? { width: input.width } : {}),
    ...(input.height ? { height: input.height } : {}),
    createdAt: new Date().toISOString(),
  };

  const nextDetails = {
    ...((existing.portfolioDetails && typeof existing.portfolioDetails === 'object' && !Array.isArray(existing.portfolioDetails)
      ? existing.portfolioDetails
      : {}) as Record<string, unknown>),
    posts: [newPost, ...currentPosts],
  };

  const updated = await prisma.appPortfolioProfile.update({
    where: { id: existing.id },
    data: { portfolioDetails: nextDetails as unknown as Prisma.InputJsonValue },
  });
  clearHomeCache();
  return { post: newPost, portfolioProfile: updated };
}

export async function updatePortfolioPost(
  userId: string,
  profileId: string,
  postId: string,
  input: { imageUrl?: string; caption?: string; width?: number; height?: number },
  userRole?: string
) {
  const existing = await prisma.appPortfolioProfile.findUnique({ where: { id: profileId } });
  if (!existing) {
    throw new AppError(404, 'Portfolio Profile not found.', 'NOT_FOUND');
  }
  if (existing.userId !== userId && userRole !== 'ADMIN') {
    throw new AppError(403, 'You can only edit posts on your own profile.', 'FORBIDDEN');
  }

  const currentPosts = getProfilePosts(existing.portfolioDetails);
  const idx = currentPosts.findIndex((p) => p.id === postId);
  if (idx === -1) {
    throw new AppError(404, 'Post not found.', 'POST_NOT_FOUND');
  }

  const updatedPost: CareerProfilePostRecord = {
    ...currentPosts[idx],
    ...(input.imageUrl ? { imageUrl: input.imageUrl.trim() } : {}),
    ...(input.caption !== undefined ? { caption: input.caption.trim() } : {}),
    ...(input.width ? { width: input.width } : {}),
    ...(input.height ? { height: input.height } : {}),
    updatedAt: new Date().toISOString(),
  };
  const nextPosts = [...currentPosts];
  nextPosts[idx] = updatedPost;

  const nextDetails = {
    ...((existing.portfolioDetails && typeof existing.portfolioDetails === 'object' && !Array.isArray(existing.portfolioDetails)
      ? existing.portfolioDetails
      : {}) as Record<string, unknown>),
    posts: nextPosts,
  };

  const updated = await prisma.appPortfolioProfile.update({
    where: { id: existing.id },
    data: { portfolioDetails: nextDetails as unknown as Prisma.InputJsonValue },
  });
  clearHomeCache();
  return { post: updatedPost, portfolioProfile: updated };
}

export async function deletePortfolioPost(
  userId: string,
  profileId: string,
  postId: string,
  userRole?: string
) {
  const existing = await prisma.appPortfolioProfile.findUnique({ where: { id: profileId } });
  if (!existing) {
    throw new AppError(404, 'Portfolio Profile not found.', 'NOT_FOUND');
  }
  if (existing.userId !== userId && userRole !== 'ADMIN') {
    throw new AppError(403, 'You can only delete posts from your own profile.', 'FORBIDDEN');
  }

  const currentPosts = getProfilePosts(existing.portfolioDetails);
  const nextPosts = currentPosts.filter((p) => p.id !== postId);
  if (nextPosts.length === currentPosts.length) {
    throw new AppError(404, 'Post not found.', 'POST_NOT_FOUND');
  }

  const nextDetails = {
    ...((existing.portfolioDetails && typeof existing.portfolioDetails === 'object' && !Array.isArray(existing.portfolioDetails)
      ? existing.portfolioDetails
      : {}) as Record<string, unknown>),
    posts: nextPosts,
  };

  const updated = await prisma.appPortfolioProfile.update({
    where: { id: existing.id },
    data: { portfolioDetails: nextDetails as unknown as Prisma.InputJsonValue },
  });
  clearHomeCache();
  return { deletedPostId: postId, portfolioProfile: updated };
}
