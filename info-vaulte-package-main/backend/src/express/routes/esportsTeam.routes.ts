import { Router } from 'express';
import {
  addEsportsTeamMemberController,
  createEsportsTeamController,
  getEsportsTeamController,
  listEsportsTeamsController,
  removeEsportsTeamMemberController,
  updateEsportsTeamMemberController,
} from '../controllers/esportsTeam.controller';
import { requireAuth } from '../middleware/auth.middleware';
import { asyncHandler } from '../middleware/error.middleware';

export const esportsTeamRouter = Router();

esportsTeamRouter.get('/', asyncHandler(listEsportsTeamsController));
esportsTeamRouter.get('/:id', asyncHandler(getEsportsTeamController));
esportsTeamRouter.post('/', requireAuth, asyncHandler(createEsportsTeamController));
esportsTeamRouter.post('/:id/members', requireAuth, asyncHandler(addEsportsTeamMemberController));
esportsTeamRouter.put('/:id/members/:memberId', requireAuth, asyncHandler(updateEsportsTeamMemberController));
esportsTeamRouter.delete('/:id/members/:memberId', requireAuth, asyncHandler(removeEsportsTeamMemberController));
