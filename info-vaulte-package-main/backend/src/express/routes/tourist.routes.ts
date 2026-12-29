import { Router } from 'express';
import {
  adminDeleteGalleryPhotoController,
  adminListGalleryPhotosController,
  adminModerateGalleryPhotoController,
  createPhotoOrderController,
  failPhotoOrderController,
  getTouristPlaceController,
  listMyPhotoPurchasesController,
  listMyUploadedPhotosController,
  listPlaceGalleryPhotosController,
  listTouristLocationsController,
  listTouristPlacesController,
  updateTouristLocationCoverController,
  updateTouristPlaceMediaController,
  uploadPlaceGalleryPhotoController,
  upsertTouristPlaceController,
  verifyPhotoOrderController,
} from '../controllers/tourist.controller';
import { requireAdminAuth } from '../middleware/adminAuth.middleware';
import { optionalAuth, requireAuth } from '../middleware/auth.middleware';
import { asyncHandler } from '../middleware/error.middleware';

export const touristRouter = Router();

touristRouter.get('/locations', asyncHandler(listTouristLocationsController));
touristRouter.patch('/locations/:id', requireAuth, asyncHandler(updateTouristLocationCoverController));

touristRouter.get('/my-photo-purchases', requireAuth, asyncHandler(listMyPhotoPurchasesController));
touristRouter.get('/my-uploaded-photos', requireAuth, asyncHandler(listMyUploadedPhotosController));

touristRouter.get('/admin/photos', requireAdminAuth, asyncHandler(adminListGalleryPhotosController));
touristRouter.patch('/admin/photos/:photoId', requireAdminAuth, asyncHandler(adminModerateGalleryPhotoController));
touristRouter.delete('/admin/photos/:photoId', requireAdminAuth, asyncHandler(adminDeleteGalleryPhotoController));

touristRouter.get('/:placeId/photos', optionalAuth, asyncHandler(listPlaceGalleryPhotosController));
touristRouter.post('/:placeId/photos', requireAuth, asyncHandler(uploadPlaceGalleryPhotoController));
touristRouter.post('/photos/:photoId/order', requireAuth, asyncHandler(createPhotoOrderController));
touristRouter.post('/photos/:photoId/verify', requireAuth, asyncHandler(verifyPhotoOrderController));
touristRouter.post('/photos/:photoId/fail', requireAuth, asyncHandler(failPhotoOrderController));

touristRouter.get('/', asyncHandler(listTouristPlacesController));
touristRouter.get('/:id', asyncHandler(getTouristPlaceController));
touristRouter.patch('/:id', requireAuth, asyncHandler(updateTouristPlaceMediaController));
touristRouter.post('/', requireAdminAuth, asyncHandler(upsertTouristPlaceController));
