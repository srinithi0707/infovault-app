import { Router } from 'express';
import {
  getCardLikeCountsController,
  registerCardLikeController,
  toggleCardLikeController,
} from '../controllers/like.controller';
import { requireAuth } from '../middleware/auth.middleware';
import { asyncHandler } from '../middleware/error.middleware';

export const likeRouter = Router();

likeRouter.post('/counts', asyncHandler(getCardLikeCountsController));
likeRouter.post('/:cardId/toggle', requireAuth, asyncHandler(toggleCardLikeController));
likeRouter.post('/:cardId', requireAuth, asyncHandler(registerCardLikeController));
