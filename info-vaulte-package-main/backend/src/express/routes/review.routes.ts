import { Router } from 'express';
import {
  createProfileReviewController,
  deleteProfileReviewController,
  listProfileReviewsController,
  updateProfileReviewController,
} from '../controllers/review.controller';
import { requireAuth } from '../middleware/auth.middleware';
import { asyncHandler } from '../middleware/error.middleware';

export const reviewRouter = Router();

reviewRouter.get('/:targetId', asyncHandler(listProfileReviewsController));
reviewRouter.post('/:targetId', requireAuth, asyncHandler(createProfileReviewController));
reviewRouter.put('/item/:reviewId', requireAuth, asyncHandler(updateProfileReviewController));
reviewRouter.delete('/item/:reviewId', requireAuth, asyncHandler(deleteProfileReviewController));
