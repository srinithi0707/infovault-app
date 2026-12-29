import { Router } from 'express';
import {
  adminListEmergencyController,
  adminModerateEmergencyController,
  adminUpdateEmergencyController,
  createEmergencyProviderController,
  deleteMyEmergencyProviderController,
  emergencyCategoriesController,
  emergencyLocationsController,
  emergencyProviderDetailController,
  emergencySearchController,
  getMyEmergencyProvidersController,
  reportEmergencyProviderController,
  updateMyEmergencyProviderController,
} from '../controllers/emergency.controller';
import { requireAdminAuth } from '../middleware/adminAuth.middleware';
import { requireAuth } from '../middleware/auth.middleware';
import { asyncHandler } from '../middleware/error.middleware';

export const emergencyRouter = Router();

// Public Search & Locations
emergencyRouter.get('/locations', asyncHandler(emergencyLocationsController));
emergencyRouter.get('/categories', asyncHandler(emergencyCategoriesController));
emergencyRouter.get('/search', asyncHandler(emergencySearchController));
emergencyRouter.get('/my-providers', requireAuth, asyncHandler(getMyEmergencyProvidersController));
emergencyRouter.get('/providers/:id', asyncHandler(emergencyProviderDetailController));

// Provider Creation & Updates
emergencyRouter.post('/providers', requireAuth, asyncHandler(createEmergencyProviderController));
emergencyRouter.put('/providers/:id', requireAuth, asyncHandler(updateMyEmergencyProviderController));
emergencyRouter.delete('/providers/:id', requireAuth, asyncHandler(deleteMyEmergencyProviderController));
emergencyRouter.post('/providers/:id/report', requireAuth, asyncHandler(reportEmergencyProviderController));

// Admin Verification & Moderation
emergencyRouter.get('/admin/providers', requireAdminAuth, asyncHandler(adminListEmergencyController));
emergencyRouter.patch('/admin/providers/:id/moderate', requireAdminAuth, asyncHandler(adminModerateEmergencyController));
emergencyRouter.put('/admin/providers/:id', requireAdminAuth, asyncHandler(adminUpdateEmergencyController));
