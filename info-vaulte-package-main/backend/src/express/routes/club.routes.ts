import { Router } from 'express';
import { requireAuth } from '../middleware/auth.middleware';
import { asyncHandler } from '../middleware/error.middleware';
import {
  createClubHandler,
  getClubByIdHandler,
  getClubCategoriesHandler,
  getClubPricingHandler,
  getClubsHandler,
  getMyClubsHandler,
  updateClubHandler,
} from '../controllers/club.controller';

export const clubRouter = Router();

clubRouter.get('/pricing', asyncHandler(getClubPricingHandler));
clubRouter.get('/categories', asyncHandler(getClubCategoriesHandler));
clubRouter.get('/', asyncHandler(getClubsHandler));
clubRouter.get('/:id', asyncHandler(getClubByIdHandler));
clubRouter.post('/', requireAuth, asyncHandler(createClubHandler));
clubRouter.put('/:id', requireAuth, asyncHandler(updateClubHandler));

export const myClubRouter = Router();
myClubRouter.get('/clubs', requireAuth, asyncHandler(getMyClubsHandler));
