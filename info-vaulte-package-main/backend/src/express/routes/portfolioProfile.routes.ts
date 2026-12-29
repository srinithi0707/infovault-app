import { Router } from 'express';
import {
  addPortfolioPostController,
  createPortfolioProfileController,
  deleteMyPortfolioProfileController,
  deletePortfolioPostController,
  getMyPortfolioProfileController,
  getMyPortfolioProfilesController,
  getPublicPortfolioProfileByIdController,
  updateMyPortfolioProfileController,
  updatePortfolioPostController,
} from '../controllers/portfolioProfile.controller';
import {
  createAchievementController,
  deleteAchievementController,
  listAchievementsController,
  updateAchievementController,
} from '../controllers/catalogItems.controller';
import { requireAuth } from '../middleware/auth.middleware';
import { asyncHandler } from '../middleware/error.middleware';

export const portfolioProfileRouter = Router();

portfolioProfileRouter.post('/', requireAuth, asyncHandler(createPortfolioProfileController));
portfolioProfileRouter.get('/me', requireAuth, asyncHandler(getMyPortfolioProfileController));
portfolioProfileRouter.get('/my-list', requireAuth, asyncHandler(getMyPortfolioProfilesController));
portfolioProfileRouter.put('/me', requireAuth, asyncHandler(updateMyPortfolioProfileController));
portfolioProfileRouter.put('/:id', requireAuth, asyncHandler(updateMyPortfolioProfileController));
portfolioProfileRouter.delete('/me', requireAuth, asyncHandler(deleteMyPortfolioProfileController));
portfolioProfileRouter.delete('/:id', requireAuth, asyncHandler(deleteMyPortfolioProfileController));
portfolioProfileRouter.post('/:id/posts', requireAuth, asyncHandler(addPortfolioPostController));
portfolioProfileRouter.patch('/:id/posts/:postId', requireAuth, asyncHandler(updatePortfolioPostController));
portfolioProfileRouter.delete('/:id/posts/:postId', requireAuth, asyncHandler(deletePortfolioPostController));
portfolioProfileRouter.get('/:portfolioId/achievements', asyncHandler(listAchievementsController));
portfolioProfileRouter.post('/:portfolioId/achievements', requireAuth, asyncHandler(createAchievementController));
portfolioProfileRouter.put('/:portfolioId/achievements/:itemId', requireAuth, asyncHandler(updateAchievementController));
portfolioProfileRouter.delete('/:portfolioId/achievements/:itemId', requireAuth, asyncHandler(deleteAchievementController));
portfolioProfileRouter.get('/:id', asyncHandler(getPublicPortfolioProfileByIdController));
