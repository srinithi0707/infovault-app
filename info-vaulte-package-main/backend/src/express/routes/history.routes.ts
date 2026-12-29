import { Router } from 'express';
import { getAccountHistoryController } from '../controllers/history.controller';
import { requireAuth } from '../middleware/auth.middleware';
import { asyncHandler } from '../middleware/error.middleware';

export const historyRouter = Router();

historyRouter.get('/', requireAuth, asyncHandler(getAccountHistoryController));
