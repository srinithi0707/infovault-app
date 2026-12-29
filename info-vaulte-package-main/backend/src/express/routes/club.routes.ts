import { Router } from 'express';
import { requireAuth } from '../middleware/auth.middleware';
import {
  createClubHandler,
  getClubByIdHandler,
  getClubCategoriesHandler,
  getClubPricingHandler,
  getClubsHandler,
  getMyClubsHandler,
} from '../controllers/club.controller';

export const clubRouter = Router();

clubRouter.get('/pricing', getClubPricingHandler);
clubRouter.get('/categories', getClubCategoriesHandler);
clubRouter.get('/', getClubsHandler);
clubRouter.get('/:id', getClubByIdHandler);
clubRouter.post('/', requireAuth, createClubHandler);

export const myClubRouter = Router();
myClubRouter.get('/clubs', requireAuth, getMyClubsHandler);
