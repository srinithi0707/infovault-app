import { Prisma } from '@prisma/client';
import { prisma } from '../config/prisma';

export async function recordAccountHistory(
  userId: string,
  activityType: string,
  activityDescription: string,
  tx?: Prisma.TransactionClient
): Promise<void> {
  const client = tx || prisma;
  await client.accountHistory.create({
    data: {
      userId,
      activityType,
      activityDescription,
    },
  });
}

export async function getAccountHistory(userId: string, limit = 50) {
  return prisma.accountHistory.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    take: limit,
    select: {
      id: true,
      activityType: true,
      activityDescription: true,
      createdAt: true,
    },
  });
}
