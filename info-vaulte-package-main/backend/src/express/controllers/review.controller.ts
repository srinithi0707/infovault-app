import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { ENV } from '../config/env';
import {
  createProfileReview,
  deleteProfileReview,
  listProfileReviews,
  updateProfileReview,
} from '../services/review.service';

function extractOptionalUserId(req: Request): string | undefined {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return undefined;
  const token = header.slice(7).trim();
  if (!token) return undefined;
  try {
    const decoded = jwt.verify(token, ENV.JWT_SECRET) as { sub?: string; type?: string };
    if (decoded?.type === 'access' && decoded.sub) return decoded.sub;
  } catch {
    return undefined;
  }
  return undefined;
}

const createReviewSchema = z.object({
  targetType: z.string().trim().min(1).max(60).optional(),
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().min(3).max(1500),
});

const updateReviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().min(3).max(1500),
});

export async function listProfileReviewsController(req: Request, res: Response) {
  const requesterId = extractOptionalUserId(req);
  const data = await listProfileReviews(String(req.params.targetId), requesterId);
  res.status(200).json(data);
}

export async function createProfileReviewController(req: Request, res: Response) {
  const { targetType, rating, comment } = createReviewSchema.parse(req.body);
  const data = await createProfileReview(
    req.authUser!.id,
    req.authUser!.fullName,
    String(req.params.targetId),
    targetType || 'listing',
    rating,
    comment
  );
  res.status(201).json(data);
}

export async function updateProfileReviewController(req: Request, res: Response) {
  const { rating, comment } = updateReviewSchema.parse(req.body);
  const data = await updateProfileReview(
    req.authUser!.id,
    String(req.params.reviewId),
    rating,
    comment
  );
  res.status(200).json(data);
}

export async function deleteProfileReviewController(req: Request, res: Response) {
  const data = await deleteProfileReview(
    req.authUser!.id,
    String(req.params.reviewId)
  );
  res.status(200).json(data);
}
