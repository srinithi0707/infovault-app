import { Router } from 'express';
import {
  createBusinessProfileController,
  deleteMyBusinessProfileController,
  getMyBusinessProfileController,
  getMyBusinessProfilesController,
  getPublicBusinessProfileByIdController,
  updateMyBusinessProfileController,
} from '../controllers/businessProfile.controller';
import {
  createProductController,
  createServiceController,
  deleteProductController,
  deleteServiceController,
  listProductsController,
  listServicesController,
  updateProductController,
  updateServiceController,
} from '../controllers/catalogItems.controller';
import { requireAuth } from '../middleware/auth.middleware';
import { asyncHandler } from '../middleware/error.middleware';

export const businessProfileRouter = Router();

businessProfileRouter.post('/', requireAuth, asyncHandler(createBusinessProfileController));
businessProfileRouter.get('/me', requireAuth, asyncHandler(getMyBusinessProfileController));
businessProfileRouter.get('/my-list', requireAuth, asyncHandler(getMyBusinessProfilesController));
businessProfileRouter.put('/me', requireAuth, asyncHandler(updateMyBusinessProfileController));
businessProfileRouter.put('/:id', requireAuth, asyncHandler(updateMyBusinessProfileController));
businessProfileRouter.delete('/me', requireAuth, asyncHandler(deleteMyBusinessProfileController));
businessProfileRouter.delete('/:id', requireAuth, asyncHandler(deleteMyBusinessProfileController));
businessProfileRouter.get('/:businessId/products', asyncHandler(listProductsController));
businessProfileRouter.post('/:businessId/products', requireAuth, asyncHandler(createProductController));
businessProfileRouter.put('/:businessId/products/:itemId', requireAuth, asyncHandler(updateProductController));
businessProfileRouter.delete('/:businessId/products/:itemId', requireAuth, asyncHandler(deleteProductController));
businessProfileRouter.get('/:businessId/services', asyncHandler(listServicesController));
businessProfileRouter.post('/:businessId/services', requireAuth, asyncHandler(createServiceController));
businessProfileRouter.put('/:businessId/services/:itemId', requireAuth, asyncHandler(updateServiceController));
businessProfileRouter.delete('/:businessId/services/:itemId', requireAuth, asyncHandler(deleteServiceController));
businessProfileRouter.get('/:id', asyncHandler(getPublicBusinessProfileByIdController));
