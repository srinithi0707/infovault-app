import { Request, Response } from 'express';
import {
  addPortfolioPost,
  createPortfolioProfile,
  deleteMyPortfolioProfile,
  deletePortfolioPost,
  getMyPortfolioProfile,
  getMyPortfolioProfiles,
  getPortfolioProfileByIdPublic,
  updateMyPortfolioProfile,
  updatePortfolioPost,
} from '../services/portfolioProfile.service';
import { careerProfilePostSchema, portfolioProfileSchema } from '../validation/schemas';

export async function createPortfolioProfileController(req: Request, res: Response) {
  const data = portfolioProfileSchema.parse(req.body);
  const profile = await createPortfolioProfile(req.authUser!.id, data);
  res.status(201).json({ portfolioProfile: profile });
}

export async function getMyPortfolioProfileController(req: Request, res: Response) {
  const profile = await getMyPortfolioProfile(req.authUser!.id);
  res.status(200).json({ portfolioProfile: profile });
}

export async function getMyPortfolioProfilesController(req: Request, res: Response) {
  const profiles = await getMyPortfolioProfiles(req.authUser!.id);
  res.status(200).json({ portfolioProfiles: profiles });
}

export async function updateMyPortfolioProfileController(req: Request, res: Response) {
  const data = portfolioProfileSchema.partial().parse(req.body);
  const profileId = req.params.id ? String(req.params.id) : undefined;
  const profile = await updateMyPortfolioProfile(req.authUser!.id, data, profileId);
  res.status(200).json({ portfolioProfile: profile });
}

export async function deleteMyPortfolioProfileController(req: Request, res: Response) {
  const profileId = req.params.id ? String(req.params.id) : undefined;
  const result = await deleteMyPortfolioProfile(req.authUser!.id, profileId);
  res.status(200).json(result);
}

export async function getPublicPortfolioProfileByIdController(req: Request, res: Response) {
  const profile = await getPortfolioProfileByIdPublic(String(req.params.id));
  res.status(200).json({ portfolioProfile: profile });
}

export async function addPortfolioPostController(req: Request, res: Response) {
  const data = careerProfilePostSchema.parse(req.body);
  const result = await addPortfolioPost(
    req.authUser!.id,
    String(req.params.id),
    {
      imageUrl: data.imageUrl,
      caption: data.caption,
      width: data.width,
      height: data.height,
    },
    (req.authUser as { accountRole?: string })?.accountRole
  );
  res.status(201).json(result);
}

export async function updatePortfolioPostController(req: Request, res: Response) {
  const data = careerProfilePostSchema.partial().parse(req.body);
  const result = await updatePortfolioPost(
    req.authUser!.id,
    String(req.params.id),
    String(req.params.postId),
    {
      imageUrl: data.imageUrl,
      caption: data.caption,
      width: data.width,
      height: data.height,
    },
    (req.authUser as { accountRole?: string })?.accountRole
  );
  res.status(200).json(result);
}

export async function deletePortfolioPostController(req: Request, res: Response) {
  const result = await deletePortfolioPost(
    req.authUser!.id,
    String(req.params.id),
    String(req.params.postId),
    (req.authUser as { accountRole?: string })?.accountRole
  );
  res.status(200).json(result);
}
