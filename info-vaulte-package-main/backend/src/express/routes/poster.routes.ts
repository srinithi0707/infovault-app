import { Router } from 'express';
import {
  createPosterController,
  deletePosterController,
  listPostersController,
  updatePosterController,
} from '../controllers/poster.controller';
import { requireAuth } from '../middleware/auth.middleware';
import { asyncHandler } from '../middleware/error.middleware';

export const posterRouter = Router();

posterRouter.get('/', asyncHandler(listPostersController));
posterRouter.post('/', requireAuth, asyncHandler(createPosterController));
posterRouter.patch('/:id', requireAuth, asyncHandler(updatePosterController));
posterRouter.delete('/:id', requireAuth, asyncHandler(deletePosterController));
