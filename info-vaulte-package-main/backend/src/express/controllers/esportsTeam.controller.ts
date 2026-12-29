import { Request, Response } from 'express';
import { z } from 'zod';
import {
  addEsportsTeamMember,
  createEsportsTeam,
  getEsportsTeamById,
  listEsportsTeams,
  removeEsportsTeamMember,
  updateEsportsTeamMember,
} from '../services/esportsTeam.service';

const teamSchema = z.object({
  teamName: z.string().trim().min(2, 'Team name is required').max(120),
  teamLogo: z.string().trim().max(2000).optional().nullable(),
  gameName: z.string().trim().min(2, 'Game name is required').max(80),
  description: z.string().trim().min(10, 'Description must be at least 10 characters').max(2000),
  teamLeader: z.string().trim().min(2, 'Team leader is required').max(100),
  socialLinks: z.record(z.string(), z.string()).optional(),
  location: z.string().trim().min(2, 'Location is required').max(120),
  district: z.string().trim().min(2, 'District is required').max(80),
  contactNumber: z.string().trim().min(8, 'Contact number is required').max(20),
  whatsappNumber: z.string().trim().max(20).optional().nullable(),
  email: z.string().trim().email('Invalid email').optional().or(z.literal('')).nullable(),
  publicationStatus: z.enum(['DRAFT', 'PENDING', 'PUBLISHED']).optional(),
});

const memberSchema = z.object({
  playerName: z.string().trim().min(2, 'Player name is required').max(100),
  playerImage: z.string().trim().max(2000).optional().nullable(),
  gamingUsername: z.string().trim().min(2, 'Gaming username is required').max(80),
  gameName: z.string().trim().min(2, 'Game name is required').max(80),
  playerRole: z.string().trim().min(2, 'Player role is required').max(80),
  experience: z.string().trim().max(200).optional().nullable(),
  achievements: z.string().trim().max(500).optional().nullable(),
  description: z.string().trim().max(1000).optional().nullable(),
  slotIndex: z.coerce.number().int().min(1).max(5).optional(),
});

export async function listEsportsTeamsController(req: Request, res: Response) {
  const district = typeof req.query.district === 'string' ? req.query.district : undefined;
  const search = typeof req.query.search === 'string' ? req.query.search : undefined;
  const teams = await listEsportsTeams({ district, search });
  res.status(200).json({ teams });
}

export async function getEsportsTeamController(req: Request, res: Response) {
  const team = await getEsportsTeamById(String(req.params.id));
  res.status(200).json({ team });
}

export async function createEsportsTeamController(req: Request, res: Response) {
  const data = teamSchema.parse(req.body);
  const team = await createEsportsTeam(req.authUser!.id, {
    ...data,
    email: data.email || null,
  });
  res.status(201).json({ team });
}

export async function addEsportsTeamMemberController(req: Request, res: Response) {
  const data = memberSchema.parse(req.body);
  const team = await addEsportsTeamMember(
    req.authUser!.id,
    String(req.params.id),
    data,
    (req.authUser as { accountRole?: string })?.accountRole
  );
  res.status(201).json({ team });
}

export async function updateEsportsTeamMemberController(req: Request, res: Response) {
  const data = memberSchema.partial().parse(req.body);
  const team = await updateEsportsTeamMember(
    req.authUser!.id,
    String(req.params.id),
    String(req.params.memberId),
    data,
    (req.authUser as { accountRole?: string })?.accountRole
  );
  res.status(200).json({ team });
}

export async function removeEsportsTeamMemberController(req: Request, res: Response) {
  const team = await removeEsportsTeamMember(
    req.authUser!.id,
    String(req.params.id),
    String(req.params.memberId),
    (req.authUser as { accountRole?: string })?.accountRole
  );
  res.status(200).json({ team });
}
