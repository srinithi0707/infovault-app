import { Request, Response } from 'express';
import { createPoster, deletePoster, listPosters, updatePoster } from '../services/poster.service';
import { careerPosterSchema } from '../validation/schemas';

export async function listPostersController(req: Request, res: Response) {
  const district = typeof req.query.district === 'string' ? req.query.district : undefined;
  const posters = await listPosters(district);
  res.status(200).json({ posters });
}

export async function createPosterController(req: Request, res: Response) {
  const data = careerPosterSchema.parse(req.body);
  const poster = await createPoster(req.authUser!.id, data);
  res.status(201).json({ poster });
}

export async function updatePosterController(req: Request, res: Response) {
  const data = careerPosterSchema.partial().parse(req.body);
  const poster = await updatePoster(req.authUser!.id, String(req.params.id), data);
  res.status(200).json({ poster });
}

export async function deletePosterController(req: Request, res: Response) {
  const result = await deletePoster(req.authUser!.id, String(req.params.id));
  res.status(200).json(result);
}
