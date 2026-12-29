import { Request, Response } from 'express';
import { z } from 'zod';
import {
  adminListEmergencyProviders,
  adminModerateEmergencyProvider,
  adminUpdateEmergencyProvider,
  createEmergencyProvider,
  deleteMyEmergencyProvider,
  getEmergencyCategories,
  getEmergencyLocations,
  getEmergencyProviderById,
  getMyEmergencyProviders,
  reportEmergencyProvider,
  searchEmergencyProviders,
  updateMyEmergencyProvider,
} from '../services/emergency.service';

const emergencyProviderSchema = z.object({
  categoryId: z.string().uuid().optional(),
  subCategoryKey: z.string().trim().optional().nullable(),
  name: z.string().trim().min(2, 'Service name is required').max(150),
  description: z.string().trim().max(2000).optional().nullable(),
  imageUrl: z.string().trim().max(2000).optional().nullable(),
  galleryImages: z.array(z.string().trim().max(2000)).max(5).optional(),
  phone: z.string().trim().min(5, 'Primary emergency contact number is required').max(25),
  altPhone: z.string().trim().max(25).optional().nullable(),
  whatsapp: z.string().trim().max(25).optional().nullable(),
  contactPerson: z.string().trim().max(120).optional().nullable(),
  address: z.string().trim().min(3, 'Address is required').max(400),
  landmark: z.string().trim().max(200).optional().nullable(),
  pincode: z.string().trim().max(12).optional().nullable(),
  districtId: z.string().uuid().optional(),
  districtName: z.string().trim().max(80).optional(),
  townId: z.string().uuid().optional().nullable(),
  townName: z.string().trim().max(120).optional().nullable(),
  latitude: z.number().optional().nullable(),
  longitude: z.number().optional().nullable(),
  operatingHours: z.string().trim().max(120).optional().nullable(),
  detailsJson: z.record(z.string(), z.any()).optional().nullable(),
  availabilityJson: z.record(z.string(), z.any()).optional().nullable(),
  verificationDocsJson: z.record(z.string(), z.any()).optional().nullable(),
});

export async function emergencyLocationsController(_req: Request, res: Response) {
  const data = await getEmergencyLocations();
  res.status(200).json(data);
}

export async function emergencyCategoriesController(_req: Request, res: Response) {
  const categories = await getEmergencyCategories();
  res.status(200).json({ categories });
}

export async function emergencySearchController(req: Request, res: Response) {
  const districtId =
    typeof req.query.districtId === 'string' ? req.query.districtId : undefined;
  const townId = typeof req.query.townId === 'string' ? req.query.townId : undefined;
  const categoryId =
    typeof req.query.categoryId === 'string' ? req.query.categoryId : undefined;
  const location =
    typeof req.query.location === 'string' ? req.query.location : undefined;
  const includeDistrictFallback = req.query.includeDistrictFallback === 'true';

  const result = await searchEmergencyProviders({
    districtId,
    townId,
    categoryId,
    location,
    includeDistrictFallback,
  });
  res.status(200).json(result);
}

export async function emergencyProviderDetailController(req: Request, res: Response) {
  const provider = await getEmergencyProviderById(
    String(req.params.id),
    req.authUser?.id
  );
  res.status(200).json({ provider });
}

export async function createEmergencyProviderController(req: Request, res: Response) {
  const data = emergencyProviderSchema.parse(req.body);
  const provider = await createEmergencyProvider(req.authUser!.id, data);
  res.status(201).json({ provider });
}

export async function getMyEmergencyProvidersController(req: Request, res: Response) {
  const providers = await getMyEmergencyProviders(req.authUser!.id);
  res.status(200).json({ providers });
}

export async function updateMyEmergencyProviderController(req: Request, res: Response) {
  const data = emergencyProviderSchema.partial().parse(req.body);
  const provider = await updateMyEmergencyProvider(
    req.authUser!.id,
    String(req.params.id),
    data
  );
  res.status(200).json({ provider });
}

export async function deleteMyEmergencyProviderController(req: Request, res: Response) {
  const result = await deleteMyEmergencyProvider(
    req.authUser!.id,
    String(req.params.id)
  );
  res.status(200).json(result);
}

export async function reportEmergencyProviderController(req: Request, res: Response) {
  const result = await reportEmergencyProvider(String(req.params.id));
  res.status(200).json(result);
}

export async function adminListEmergencyController(req: Request, res: Response) {
  const status = typeof req.query.status === 'string' ? req.query.status : 'ALL';
  const providers = await adminListEmergencyProviders(status);
  res.status(200).json({ providers });
}

export async function adminModerateEmergencyController(req: Request, res: Response) {
  const body = z
    .object({
      action: z.enum(['APPROVE', 'REJECT', 'SUSPEND']),
      isVerified: z.boolean().optional(),
    })
    .parse(req.body);
  const provider = await adminModerateEmergencyProvider(
    String(req.params.id),
    body.action,
    body.isVerified
  );
  res.status(200).json({ provider });
}

export async function adminUpdateEmergencyController(req: Request, res: Response) {
  const data = emergencyProviderSchema.partial().parse(req.body);
  const provider = await adminUpdateEmergencyProvider(String(req.params.id), data);
  res.status(200).json({ provider });
}
