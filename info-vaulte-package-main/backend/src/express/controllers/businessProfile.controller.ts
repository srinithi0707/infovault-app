import { Request, Response } from 'express';
import {
  createBusinessProfile,
  deleteMyBusinessProfile,
  getBusinessProfileByIdPublic,
  getMyBusinessProfile,
  getMyBusinessProfiles,
  updateMyBusinessProfile,
} from '../services/businessProfile.service';
import { businessProfileSchema } from '../validation/schemas';

export async function createBusinessProfileController(req: Request, res: Response) {
  const data = businessProfileSchema.parse(req.body);
  const profile = await createBusinessProfile(req.authUser!.id, data);
  res.status(201).json({ businessProfile: profile });
}

export async function getMyBusinessProfileController(req: Request, res: Response) {
  const profile = await getMyBusinessProfile(req.authUser!.id);
  res.status(200).json({ businessProfile: profile });
}

export async function getMyBusinessProfilesController(req: Request, res: Response) {
  const profiles = await getMyBusinessProfiles(req.authUser!.id);
  res.status(200).json({ businessProfiles: profiles });
}

export async function updateMyBusinessProfileController(req: Request, res: Response) {
  const data = businessProfileSchema.partial().parse(req.body);
  const profileId = req.params.id ? String(req.params.id) : undefined;
  const profile = await updateMyBusinessProfile(req.authUser!.id, data, profileId);
  res.status(200).json({ businessProfile: profile });
}

export async function deleteMyBusinessProfileController(req: Request, res: Response) {
  const profileId = req.params.id ? String(req.params.id) : undefined;
  const result = await deleteMyBusinessProfile(req.authUser!.id, profileId);
  res.status(200).json(result);
}

export async function getPublicBusinessProfileByIdController(req: Request, res: Response) {
  const profile = await getBusinessProfileByIdPublic(String(req.params.id));
  res.status(200).json({ businessProfile: profile });
}
