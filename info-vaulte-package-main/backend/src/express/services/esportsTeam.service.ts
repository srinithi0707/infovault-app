import crypto from 'crypto';
import { prisma } from '../config/prisma';
import { AppError } from '../middleware/error.middleware';
import { recordAccountHistory } from './history.service';
import { clearHomeCache } from './home.service';

export const MAX_ESPORTS_TEAM_PLAYERS = 5;

export interface EsportsTeamMemberRecord {
  id: string;
  teamId: string;
  slotIndex: number;
  playerName: string;
  playerImage: string | null;
  gamingUsername: string;
  gameName: string;
  playerRole: string;
  experience: string | null;
  achievements: string | null;
  description: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface EsportsTeamRecord {
  id: string;
  userId: string;
  teamName: string;
  teamLogo: string | null;
  gameName: string;
  description: string;
  teamLeader: string;
  socialLinks: Record<string, string>;
  location: string;
  district: string;
  contactNumber: string;
  whatsappNumber: string | null;
  email: string | null;
  publicationStatus: string;
  paymentStatus: string;
  paymentTransactionId: string | null;
  createdAt: string;
  updatedAt: string;
  members: EsportsTeamMemberRecord[];
}

let esportsTablesPromise: Promise<void> | null = null;
let esportsTablesReady = false;

export async function ensureEsportsTeamTables(): Promise<void> {
  if (esportsTablesReady) return;
  if (esportsTablesPromise) return esportsTablesPromise;

  esportsTablesPromise = (async () => {
    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "AppEsportsTeam" (
        "id" UUID PRIMARY KEY,
        "userId" UUID NOT NULL,
        "teamName" TEXT NOT NULL,
        "teamLogo" TEXT,
        "gameName" TEXT NOT NULL,
        "description" TEXT NOT NULL,
        "teamLeader" TEXT NOT NULL,
        "socialLinksJson" JSONB NOT NULL DEFAULT '{}'::jsonb,
        "location" TEXT NOT NULL,
        "district" TEXT NOT NULL,
        "contactNumber" TEXT NOT NULL,
        "whatsappNumber" TEXT,
        "email" TEXT,
        "publicationStatus" TEXT NOT NULL DEFAULT 'PUBLISHED',
        "paymentStatus" TEXT NOT NULL DEFAULT 'PAID',
        "paymentTransactionId" TEXT,
        "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "AppEsportsTeamMember" (
        "id" UUID PRIMARY KEY,
        "teamId" UUID NOT NULL REFERENCES "AppEsportsTeam"("id") ON DELETE CASCADE,
        "slotIndex" INTEGER NOT NULL DEFAULT 1,
        "playerName" TEXT NOT NULL,
        "playerImage" TEXT,
        "gamingUsername" TEXT NOT NULL,
        "gameName" TEXT NOT NULL,
        "playerRole" TEXT NOT NULL,
        "experience" TEXT,
        "achievements" TEXT,
        "description" TEXT,
        "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    esportsTablesReady = true;
  })().finally(() => {
    esportsTablesPromise = null;
  });

  return esportsTablesPromise;
}

export async function listEsportsTeams(params?: { district?: string; search?: string }): Promise<EsportsTeamRecord[]> {
  await ensureEsportsTeamTables();
  const d = params?.district?.trim();
  const hasDistrict = d && d.toLowerCase() !== 'all' && d.toLowerCase() !== 'all tamil nadu';

  const teams = await prisma.$queryRawUnsafe<
    (Omit<EsportsTeamRecord, 'socialLinks' | 'members'> & { socialLinksJson: Record<string, string> | null })[]
  >(
    hasDistrict
      ? `SELECT "id"::text, "userId"::text, "teamName", "teamLogo", "gameName", "description", "teamLeader",
                "socialLinksJson", "location", "district", "contactNumber", "whatsappNumber", "email",
                "publicationStatus", "paymentStatus", "paymentTransactionId", "createdAt", "updatedAt"
         FROM "AppEsportsTeam"
         WHERE "publicationStatus" = 'PUBLISHED' AND LOWER("district") = LOWER($1)
         ORDER BY "updatedAt" DESC LIMIT 50`
      : `SELECT "id"::text, "userId"::text, "teamName", "teamLogo", "gameName", "description", "teamLeader",
                "socialLinksJson", "location", "district", "contactNumber", "whatsappNumber", "email",
                "publicationStatus", "paymentStatus", "paymentTransactionId", "createdAt", "updatedAt"
         FROM "AppEsportsTeam"
         WHERE "publicationStatus" = 'PUBLISHED'
         ORDER BY "updatedAt" DESC LIMIT 50`,
    ...(hasDistrict ? [d] : [])
  );

  if (teams.length === 0) return [];

  const members = await prisma.$queryRawUnsafe<EsportsTeamMemberRecord[]>(
    `SELECT "id"::text, "teamId"::text, "slotIndex", "playerName", "playerImage", "gamingUsername",
            "gameName", "playerRole", "experience", "achievements", "description", "createdAt", "updatedAt"
     FROM "AppEsportsTeamMember"
     ORDER BY "slotIndex" ASC, "createdAt" ASC`
  );

  const byTeam = new Map<string, EsportsTeamMemberRecord[]>();
  for (const m of members) {
    const arr = byTeam.get(m.teamId) || [];
    arr.push(m);
    byTeam.set(m.teamId, arr);
  }

  const q = params?.search?.trim().toLowerCase();
  const mapped = teams.map((t) => ({
    ...t,
    socialLinks: (t.socialLinksJson && typeof t.socialLinksJson === 'object' ? t.socialLinksJson : {}) as Record<string, string>,
    members: byTeam.get(t.id) || [],
  }));

  if (!q) return mapped;
  return mapped.filter(
    (t) =>
      t.teamName.toLowerCase().includes(q) ||
      t.gameName.toLowerCase().includes(q) ||
      t.teamLeader.toLowerCase().includes(q) ||
      t.district.toLowerCase().includes(q)
  );
}

export async function getEsportsTeamById(teamId: string): Promise<EsportsTeamRecord> {
  await ensureEsportsTeamTables();
  const teams = await prisma.$queryRawUnsafe<
    (Omit<EsportsTeamRecord, 'socialLinks' | 'members'> & { socialLinksJson: Record<string, string> | null })[]
  >(
    `SELECT "id"::text, "userId"::text, "teamName", "teamLogo", "gameName", "description", "teamLeader",
            "socialLinksJson", "location", "district", "contactNumber", "whatsappNumber", "email",
            "publicationStatus", "paymentStatus", "paymentTransactionId", "createdAt", "updatedAt"
     FROM "AppEsportsTeam" WHERE "id" = $1::uuid LIMIT 1`,
    teamId
  );

  const team = teams[0];
  if (!team) {
    throw new AppError(404, 'E-sports team not found.', 'TEAM_NOT_FOUND');
  }

  const members = await prisma.$queryRawUnsafe<EsportsTeamMemberRecord[]>(
    `SELECT "id"::text, "teamId"::text, "slotIndex", "playerName", "playerImage", "gamingUsername",
            "gameName", "playerRole", "experience", "achievements", "description", "createdAt", "updatedAt"
     FROM "AppEsportsTeamMember"
     WHERE "teamId" = $1::uuid
     ORDER BY "slotIndex" ASC, "createdAt" ASC`,
    teamId
  );

  return {
    ...team,
    socialLinks: (team.socialLinksJson && typeof team.socialLinksJson === 'object' ? team.socialLinksJson : {}) as Record<string, string>,
    members,
  };
}

export async function createEsportsTeam(
  userId: string,
  input: {
    teamName: string;
    teamLogo?: string | null;
    gameName: string;
    description: string;
    teamLeader: string;
    socialLinks?: Record<string, string>;
    location: string;
    district: string;
    contactNumber: string;
    whatsappNumber?: string | null;
    email?: string | null;
    publicationStatus?: 'DRAFT' | 'PENDING' | 'PUBLISHED';
  }
) {
  await ensureEsportsTeamTables();
  const teamId = crypto.randomUUID();
  const pubStatus = input.publicationStatus || 'PUBLISHED';

  await prisma.$executeRawUnsafe(
    `INSERT INTO "AppEsportsTeam" (
      "id", "userId", "teamName", "teamLogo", "gameName", "description", "teamLeader",
      "socialLinksJson", "location", "district", "contactNumber", "whatsappNumber", "email",
      "publicationStatus", "paymentStatus"
    ) VALUES (
      $1::uuid, $2::uuid, $3, $4, $5, $6, $7,
      $8::jsonb, $9, $10, $11, $12, $13,
      $14, $15
    )`,
    teamId,
    userId,
    input.teamName.trim(),
    input.teamLogo?.trim() || null,
    input.gameName.trim(),
    input.description.trim(),
    input.teamLeader.trim(),
    JSON.stringify(input.socialLinks || {}),
    input.location.trim(),
    input.district.trim(),
    input.contactNumber.trim(),
    input.whatsappNumber?.trim() || input.contactNumber.trim(),
    input.email?.trim() || null,
    pubStatus,
    pubStatus === 'PUBLISHED' ? 'PAID' : 'PENDING'
  );

  await recordAccountHistory(
    userId,
    'ESPORTS_TEAM_CREATED',
    `Created E-sports Team "${input.teamName.trim()}" (${input.gameName.trim()})`
  ).catch(() => {});

  clearHomeCache();
  return getEsportsTeamById(teamId);
}

export async function addEsportsTeamMember(
  userId: string,
  teamId: string,
  input: {
    playerName: string;
    playerImage?: string | null;
    gamingUsername: string;
    gameName: string;
    playerRole: string;
    experience?: string | null;
    achievements?: string | null;
    description?: string | null;
    slotIndex?: number;
  },
  userRole?: string
) {
  await ensureEsportsTeamTables();
  const team = await getEsportsTeamById(teamId);
  if (team.userId !== userId && userRole !== 'ADMIN' && userRole !== 'SUPER_ADMIN') {
    throw new AppError(403, 'Only the team owner or admin can manage team members.', 'FORBIDDEN');
  }

  if (team.members.length >= MAX_ESPORTS_TEAM_PLAYERS) {
    throw new AppError(
      400,
      `Maximum ${MAX_ESPORTS_TEAM_PLAYERS} players allowed per E-sports team. Remove or replace an existing player first.`,
      'TEAM_PLAYER_LIMIT_REACHED'
    );
  }

  const usedSlots = new Set(team.members.map((m) => m.slotIndex));
  let nextSlot = input.slotIndex && input.slotIndex >= 1 && input.slotIndex <= 5 ? input.slotIndex : 1;
  while (usedSlots.has(nextSlot) && nextSlot <= 5) {
    nextSlot += 1;
  }
  if (nextSlot > MAX_ESPORTS_TEAM_PLAYERS) {
    nextSlot = team.members.length + 1;
  }

  const memberId = crypto.randomUUID();
  await prisma.$executeRawUnsafe(
    `INSERT INTO "AppEsportsTeamMember" (
      "id", "teamId", "slotIndex", "playerName", "playerImage", "gamingUsername",
      "gameName", "playerRole", "experience", "achievements", "description"
    ) VALUES (
      $1::uuid, $2::uuid, $3, $4, $5, $6,
      $7, $8, $9, $10, $11
    )`,
    memberId,
    teamId,
    nextSlot,
    input.playerName.trim(),
    input.playerImage?.trim() || null,
    input.gamingUsername.trim(),
    input.gameName.trim(),
    input.playerRole.trim(),
    input.experience?.trim() || null,
    input.achievements?.trim() || null,
    input.description?.trim() || null
  );

  return getEsportsTeamById(teamId);
}

export async function updateEsportsTeamMember(
  userId: string,
  teamId: string,
  memberId: string,
  input: Partial<{
    playerName: string;
    playerImage: string | null;
    gamingUsername: string;
    gameName: string;
    playerRole: string;
    experience: string | null;
    achievements: string | null;
    description: string | null;
  }>,
  userRole?: string
) {
  await ensureEsportsTeamTables();
  const team = await getEsportsTeamById(teamId);
  if (team.userId !== userId && userRole !== 'ADMIN' && userRole !== 'SUPER_ADMIN') {
    throw new AppError(403, 'Only the team owner or admin can edit team members.', 'FORBIDDEN');
  }
  const existing = team.members.find((m) => m.id === memberId);
  if (!existing) {
    throw new AppError(404, 'Team member not found.', 'MEMBER_NOT_FOUND');
  }

  await prisma.$executeRawUnsafe(
    `UPDATE "AppEsportsTeamMember"
     SET "playerName" = $3, "playerImage" = $4, "gamingUsername" = $5,
         "gameName" = $6, "playerRole" = $7, "experience" = $8,
         "achievements" = $9, "description" = $10, "updatedAt" = NOW()
     WHERE "id" = $1::uuid AND "teamId" = $2::uuid`,
    memberId,
    teamId,
    input.playerName?.trim() ?? existing.playerName,
    input.playerImage !== undefined ? input.playerImage?.trim() || null : existing.playerImage,
    input.gamingUsername?.trim() ?? existing.gamingUsername,
    input.gameName?.trim() ?? existing.gameName,
    input.playerRole?.trim() ?? existing.playerRole,
    input.experience !== undefined ? input.experience?.trim() || null : existing.experience,
    input.achievements !== undefined ? input.achievements?.trim() || null : existing.achievements,
    input.description !== undefined ? input.description?.trim() || null : existing.description
  );

  return getEsportsTeamById(teamId);
}

export async function removeEsportsTeamMember(
  userId: string,
  teamId: string,
  memberId: string,
  userRole?: string
) {
  await ensureEsportsTeamTables();
  const team = await getEsportsTeamById(teamId);
  if (team.userId !== userId && userRole !== 'ADMIN' && userRole !== 'SUPER_ADMIN') {
    throw new AppError(403, 'Only the team owner or admin can remove team members.', 'FORBIDDEN');
  }
  await prisma.$executeRawUnsafe(
    `DELETE FROM "AppEsportsTeamMember" WHERE "id" = $1::uuid AND "teamId" = $2::uuid`,
    memberId,
    teamId
  );
  return getEsportsTeamById(teamId);
}
