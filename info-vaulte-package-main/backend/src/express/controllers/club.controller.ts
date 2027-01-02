import { Request, Response } from 'express';
import {
  createClubRecord,
  getClubById,
  listClubCategories,
  listClubs,
  listMyClubs,
  updateClubRecord,
} from '../services/club.service';

export async function getClubPricingHandler(_req: Request, res: Response) {
  res.json({
    pricing: {
      planId: 'clubs',
      planName: 'Club Registration',
      amountInr: 155,
      validityDays: 365,
    },
  });
}

export async function getClubCategoriesHandler(_req: Request, res: Response) {
  const categories = await listClubCategories();
  res.json({ categories });
}

export async function getClubsHandler(req: Request, res: Response) {
  const clubs = await listClubs({
    clubTypeId: typeof req.query.clubTypeId === 'string' ? req.query.clubTypeId : undefined,
    district: typeof req.query.district === 'string' ? req.query.district : undefined,
    search: typeof req.query.search === 'string' ? req.query.search : undefined,
  });
  res.json({ clubs });
}

export async function getClubByIdHandler(req: Request, res: Response) {
  const club = await getClubById(String(req.params.id || ''));
  res.json({ club });
}

export async function getMyClubsHandler(req: Request, res: Response) {
  const clubs = await listMyClubs(req.authUser!.id);
  res.json({ clubs });
}

export async function createClubHandler(req: Request, res: Response) {
  const club = await createClubRecord(req.authUser!.id, req.body || {});
  res.status(201).json({
    club,
    pricing: {
      planId: 'clubs',
      planName: 'Club Registration',
      amountInr: 155,
      validityDays: 365,
    },
  });
}

export async function updateClubHandler(req: Request, res: Response) {
  const club = await updateClubRecord(
    String(req.params.id || ''),
    req.authUser!.id,
    req.body || {},
    false
  );
  res.json({ club });
}
