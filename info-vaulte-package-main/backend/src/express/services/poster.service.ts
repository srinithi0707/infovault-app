import { prisma } from '../config/prisma';
import { AppError } from '../middleware/error.middleware';
import { recordAccountHistory } from './history.service';
import { consumePosterCredit, refundPosterCredit } from './pricing.service';

const VIDEO_EXT_REGEX = /\.(mp4|mov|avi|mkv|webm|flv|m4v)(\?|#|$)/i;

function assertImageOnlyUrl(url: string) {
  const lower = url.trim().toLowerCase();
  if (lower.startsWith('data:video/') || VIDEO_EXT_REGEX.test(lower)) {
    throw new AppError(
      400,
      'Video uploads are not allowed. InfoVault supports JPG, JPEG, PNG, and WebP images only.',
      'VIDEO_NOT_ALLOWED'
    );
  }
}

export interface CreatePosterInput {
  title: string;
  description: string;
  district: string;
  imageUrl: string;
}

export async function listPosters(district?: string) {
  const where =
    district && district.trim() && district.trim().toLowerCase() !== 'all' && district.trim().toLowerCase() !== 'all tamil nadu'
      ? { district: { equals: district.trim(), mode: 'insensitive' as const } }
      : {};

  return prisma.careerHubPoster.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    take: 100,
    include: {
      user: {
        select: {
          id: true,
          fullName: true,
          username: true,
        },
      },
    },
  });
}

export async function createPoster(userId: string, input: CreatePosterInput) {
  assertImageOnlyUrl(input.imageUrl);
  const remainingCredits = await consumePosterCredit(userId);

  try {
    const created = await prisma.$transaction(
      async (tx) => {
        const poster = await tx.careerHubPoster.create({
          data: {
            userId,
            title: input.title.trim(),
            description: input.description.trim(),
            district: input.district.trim(),
            imageUrl: input.imageUrl.trim(),
          },
          include: {
            user: {
              select: {
                id: true,
                fullName: true,
                username: true,
              },
            },
          },
        });

        await recordAccountHistory(
          userId,
          'CAREER_POSTER_CREATED',
          `Published Career Hub Poster "${poster.title}" (1 credit used, ${remainingCredits} left)`,
          tx
        );

        return poster;
      },
      { timeout: 15000, maxWait: 10000 }
    );
    return { ...created, remainingCredits };
  } catch (err) {
    await refundPosterCredit(userId).catch(() => {});
    throw err;
  }
}

export async function updatePoster(
  userId: string,
  posterId: string,
  input: Partial<CreatePosterInput>
) {
  const existing = await prisma.careerHubPoster.findUnique({ where: { id: posterId } });
  if (!existing) {
    throw new AppError(404, 'Poster not found', 'POSTER_NOT_FOUND');
  }
  if (existing.userId !== userId) {
    throw new AppError(403, 'You can only edit your own posters', 'POSTER_FORBIDDEN');
  }
  return prisma.careerHubPoster.update({
    where: { id: posterId },
    data: {
      ...(input.title ? { title: input.title.trim() } : {}),
      ...(input.description ? { description: input.description.trim() } : {}),
      ...(input.district ? { district: input.district.trim() } : {}),
      ...(input.imageUrl ? { imageUrl: input.imageUrl.trim() } : {}),
    },
    include: {
      user: { select: { id: true, fullName: true, username: true } },
    },
  });
}

export async function deletePoster(userId: string, posterId: string) {
  const existing = await prisma.careerHubPoster.findUnique({
    where: { id: posterId },
  });

  if (!existing) {
    throw new AppError(404, 'Poster not found', 'POSTER_NOT_FOUND');
  }

  if (existing.userId !== userId) {
    throw new AppError(403, 'You can only delete your own posters', 'POSTER_FORBIDDEN');
  }

  await prisma.$transaction(
    async (tx) => {
      await tx.careerHubPoster.delete({
        where: { id: posterId },
      });
      await recordAccountHistory(
        userId,
        'CAREER_POSTER_DELETED',
        `Deleted Career Hub Poster "${existing.title}"`,
        tx
      );
    },
    { timeout: 15000, maxWait: 10000 }
  );

  return { deletedId: posterId };
}
