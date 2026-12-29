import { Request, Response } from 'express';
import { z } from 'zod';
import {
  getTouristPlaceById,
  listTouristLocations,
  listTouristPlaces,
  updateTouristLocationCover,
  updateTouristPlaceMedia,
  upsertTouristPlace,
} from '../services/tourist.service';
import {
  adminDeleteGalleryPhoto,
  adminListAllGalleryPhotos,
  adminModerateGalleryPhoto,
  createTouristPhotoOrder,
  failTouristPhotoPurchase,
  listMyPhotoPurchases,
  listMyUploadedPhotos,
  listPlaceGalleryPhotos,
  uploadTouristGalleryPhoto,
  verifyTouristPhotoPurchase,
} from '../services/touristGallery.service';

const upsertSchema = z.object({
  id: z.string().trim().min(2).max(120),
  name: z.string().trim().min(2).max(160),
  district: z.string().trim().min(2).max(80),
  imageUrl: z.string().trim().min(5).max(1000),
  galleryImages: z.array(z.string().trim().min(5).max(1000)).optional(),
  shortDescription: z.string().trim().min(5).max(500),
  fullDescription: z.string().trim().max(3000).nullable().optional(),
  address: z.string().trim().min(3).max(400),
  latitude: z.number(),
  longitude: z.number(),
  visitorInfo: z.string().trim().max(1000).nullable().optional(),
  nearbyAttractions: z.array(z.string().trim().min(1).max(120)).optional(),
  isActive: z.boolean().optional(),
});

export async function listTouristLocationsController(_req: Request, res: Response) {
  const locations = await listTouristLocations();
  res.status(200).json({ locations });
}

export async function updateTouristLocationCoverController(req: Request, res: Response) {
  const body = z.object({ coverImage: z.string().trim().min(5).max(2000) }).parse(req.body);
  const location = await updateTouristLocationCover(
    String(req.params.id),
    body.coverImage,
    req.authUser?.id
  );
  res.status(200).json({ location });
}

export async function listTouristPlacesController(req: Request, res: Response) {
  const district = typeof req.query.district === 'string' ? req.query.district : undefined;
  const places = await listTouristPlaces(district);
  res.status(200).json({ places });
}

export async function getTouristPlaceController(req: Request, res: Response) {
  const place = await getTouristPlaceById(String(req.params.id));
  res.status(200).json({ place });
}

export async function updateTouristPlaceMediaController(req: Request, res: Response) {
  const body = z
    .object({
      imageUrl: z.string().trim().min(5).max(2000).optional(),
      profileImage: z.string().trim().min(5).max(2000).optional(),
      galleryImages: z.array(z.string().trim().min(5).max(2000)).max(20).optional(),
    })
    .parse(req.body);
  const place = await updateTouristPlaceMedia(String(req.params.id), body);
  res.status(200).json({ place });
}

export async function upsertTouristPlaceController(req: Request, res: Response) {
  const payload = upsertSchema.parse(req.body);
  const place = await upsertTouristPlace(payload);
  res.status(200).json({ place });
}

export async function listPlaceGalleryPhotosController(req: Request, res: Response) {
  const photos = await listPlaceGalleryPhotos(
    String(req.params.placeId),
    req.authUser?.id
  );
  res.status(200).json({ photos });
}

export async function uploadPlaceGalleryPhotoController(req: Request, res: Response) {
  const body = z
    .object({
      placeName: z.string().trim().min(2).max(160),
      locationName: z.string().trim().min(2).max(80),
      description: z.string().trim().max(500).optional().nullable(),
      previewUrl: z.string().trim().min(5).max(2000),
      fullImageUrl: z.string().trim().min(5).max(2000),
    })
    .parse(req.body);
  const photo = await uploadTouristGalleryPhoto(
    req.authUser!.id,
    req.authUser!.fullName,
    { placeId: String(req.params.placeId), ...body }
  );
  res.status(201).json({ photo });
}

export async function createPhotoOrderController(req: Request, res: Response) {
  const order = await createTouristPhotoOrder(
    String(req.params.photoId),
    req.authUser!.id
  );
  res.status(201).json({ order });
}

export async function verifyPhotoOrderController(req: Request, res: Response) {
  const body = z
    .object({
      orderId: z.string().trim().min(3),
      paymentId: z.string().trim().min(3),
      signature: z.string().trim().optional(),
    })
    .parse(req.body);
  const result = await verifyTouristPhotoPurchase(
    String(req.params.photoId),
    req.authUser!.id,
    body
  );
  res.status(200).json(result);
}

export async function failPhotoOrderController(req: Request, res: Response) {
  const body = z
    .object({
      orderId: z.string().trim().min(3),
      status: z.enum(['FAILED', 'CANCELLED']).optional(),
    })
    .parse(req.body);
  const result = await failTouristPhotoPurchase(
    String(req.params.photoId),
    req.authUser!.id,
    body
  );
  res.status(200).json(result);
}

export async function listMyPhotoPurchasesController(req: Request, res: Response) {
  const purchases = await listMyPhotoPurchases(req.authUser!.id);
  res.status(200).json({ purchases });
}

export async function listMyUploadedPhotosController(req: Request, res: Response) {
  const data = await listMyUploadedPhotos(req.authUser!.id);
  res.status(200).json(data);
}

export async function adminListGalleryPhotosController(_req: Request, res: Response) {
  const photos = await adminListAllGalleryPhotos();
  res.status(200).json({ photos });
}

export async function adminModerateGalleryPhotoController(req: Request, res: Response) {
  const body = z
    .object({
      approvalStatus: z.enum(['APPROVED', 'REJECTED']).optional(),
      priceInr: z.coerce.number().int().min(1).max(10000).optional(),
    })
    .parse(req.body);
  const result = await adminModerateGalleryPhoto(String(req.params.photoId), body);
  res.status(200).json(result);
}

export async function adminDeleteGalleryPhotoController(req: Request, res: Response) {
  const result = await adminDeleteGalleryPhoto(String(req.params.photoId));
  res.status(200).json(result);
}
