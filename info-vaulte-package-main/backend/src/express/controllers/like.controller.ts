import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { ENV } from '../config/env';
import { getCardLikeCounts, registerCardLike, toggleCardLike } from '../services/like.service';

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

const batchCountsSchema = z.object({
  cardIds: z.array(z.string().trim().min(1).max(150)).max(120),
});

export async function getCardLikeCountsController(req: Request, res: Response) {
  const { cardIds } = batchCountsSchema.parse(req.body);
  const userId = extractOptionalUserId(req);
  const data = await getCardLikeCounts(cardIds, userId);
  res.status(200).json(data);
}

const registerLikeSchema = z.object({
  cardType: z.string().trim().min(1).max(60).optional(),
});

export async function registerCardLikeController(req: Request, res: Response) {
  const { cardType } = registerLikeSchema.parse(req.body || {});
  const result = await registerCardLike(
    req.authUser!.id,
    String(req.params.cardId),
    cardType
  );
  res.status(200).json(result);
}

export async function toggleCardLikeController(req: Request, res: Response) {
  const { cardType } = registerLikeSchema.parse(req.body || {});
  const result = await toggleCardLike(
    req.authUser!.id,
    String(req.params.cardId),
    cardType
  );
  res.status(200).json(result);
}
