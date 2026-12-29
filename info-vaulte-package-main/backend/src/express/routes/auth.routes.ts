import { Router } from 'express';
import {
  loginController,
  logoutController,
  meController,
  refreshController,
  registerController,
  updateLanguageController,
} from '../controllers/auth.controller';
import { requireAuth } from '../middleware/auth.middleware';
import { asyncHandler } from '../middleware/error.middleware';
import { createRateLimiter } from '../middleware/rateLimit.middleware';

export const authRouter = Router();

const strictAuthLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 25,
  message: 'Too many login or registration attempts. Please try again later.',
});

authRouter.post('/register', strictAuthLimiter, asyncHandler(registerController));
authRouter.post('/login', strictAuthLimiter, asyncHandler(loginController));
authRouter.post('/refresh', asyncHandler(refreshController));
authRouter.post('/logout', requireAuth, asyncHandler(logoutController));
authRouter.get('/me', requireAuth, asyncHandler(meController));
authRouter.patch('/language', requireAuth, asyncHandler(updateLanguageController));
