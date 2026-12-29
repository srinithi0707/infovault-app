import { Router } from 'express';
import {
  homeBusinessesController,
  homeByCategoryController,
  homeFeedController,
  homePortfoliosController,
  homeSearchController,
} from '../controllers/home.controller';
import { asyncHandler } from '../middleware/error.middleware';

export const homeRouter = Router();

homeRouter.get('/feed', asyncHandler(homeFeedController));
homeRouter.get('/businesses', asyncHandler(homeBusinessesController));
homeRouter.get('/portfolios', asyncHandler(homePortfoliosController));
homeRouter.get('/categories/:categoryId', asyncHandler(homeByCategoryController));
homeRouter.get('/search', asyncHandler(homeSearchController));
