import { Router } from 'express';
import { optionalAuth } from '../middleware/auth.middleware';
import { asyncHandler } from '../middleware/error.middleware';
import { getProfileRank, getTop10Rankings, recordGenuineView } from '../services/ranking.service';

export const rankingRouter = Router();

rankingRouter.get(
  '/top10',
  asyncHandler(async (req, res) => {
    const rankings = await getTop10Rankings({
      category: typeof req.query.category === 'string' ? req.query.category : undefined,
      subcategory: typeof req.query.subcategory === 'string' ? req.query.subcategory : undefined,
      district: typeof req.query.district === 'string' ? req.query.district : undefined,
    });
    res.json({ rankings });
  })
);

rankingRouter.get(
  '/profile/:targetId',
  asyncHandler(async (req, res) => {
    const result = await getProfileRank(String(req.params.targetId || ''));
    res.json(result);
  })
);

rankingRouter.post(
  '/view',
  optionalAuth,
  asyncHandler(async (req, res) => {
    const targetType = String(req.body?.targetType || 'business');
    const targetId = String(req.body?.targetId || '').trim();
    if (!targetId) {
      res.status(400).json({ error: 'targetId is required.' });
      return;
    }
    const viewerKey =
      req.authUser?.id ||
      String(req.headers['x-forwarded-for'] || req.ip || 'anonymous');
    const result = await recordGenuineView(targetType, targetId, viewerKey);
    res.json(result);
  })
);
