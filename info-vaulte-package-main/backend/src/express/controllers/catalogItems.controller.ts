import { Request, Response } from 'express';
import { z } from 'zod';
import {
  createBusinessProduct,
  createBusinessServiceItem,
  createCareerAchievement,
  deleteBusinessProduct,
  deleteBusinessServiceItem,
  deleteCareerAchievement,
  listBusinessProducts,
  listBusinessServices,
  listCareerAchievements,
  updateBusinessProduct,
  updateBusinessServiceItem,
  updateCareerAchievement,
} from '../services/catalogItems.service';

const productSchema = z.object({
  name: z.string().trim().min(1, 'Product name is required').max(120),
  priceInr: z.coerce.number().min(0, 'Price must be 0 or higher').max(10000000),
  description: z.string().trim().max(500).optional().nullable(),
  imageUrl: z.string().trim().max(2000).optional().nullable(),
});

const serviceItemSchema = z.object({
  name: z.string().trim().min(1, 'Service name is required').max(120),
  priceInr: z.coerce.number().min(0, 'Price must be 0 or higher').max(10000000),
  isStartingPrice: z.boolean().optional(),
  imageUrl: z.string().trim().max(2000).optional().nullable(),
});

const achievementSchema = z.object({
  title: z.string().trim().min(1, 'Achievement title is required').max(140),
  description: z.string().trim().max(1000).optional().nullable(),
  imageUrl: z.string().trim().max(2000).optional().nullable(),
  achievedDate: z.string().trim().max(60).optional().nullable(),
});

export async function listProductsController(req: Request, res: Response) {
  const products = await listBusinessProducts(String(req.params.businessId));
  res.status(200).json({ products });
}

export async function createProductController(req: Request, res: Response) {
  const body = productSchema.parse(req.body);
  const product = await createBusinessProduct(
    String(req.params.businessId),
    req.authUser!.id,
    body
  );
  res.status(201).json({ product });
}

export async function updateProductController(req: Request, res: Response) {
  const body = productSchema.partial().parse(req.body);
  const product = await updateBusinessProduct(
    String(req.params.businessId),
    String(req.params.itemId),
    req.authUser!.id,
    body
  );
  res.status(200).json({ product });
}

export async function deleteProductController(req: Request, res: Response) {
  const result = await deleteBusinessProduct(
    String(req.params.businessId),
    String(req.params.itemId),
    req.authUser!.id
  );
  res.status(200).json(result);
}

export async function listServicesController(req: Request, res: Response) {
  const services = await listBusinessServices(String(req.params.businessId));
  res.status(200).json({ services });
}

export async function createServiceController(req: Request, res: Response) {
  const body = serviceItemSchema.parse(req.body);
  const service = await createBusinessServiceItem(
    String(req.params.businessId),
    req.authUser!.id,
    body
  );
  res.status(201).json({ service });
}

export async function updateServiceController(req: Request, res: Response) {
  const body = serviceItemSchema.partial().parse(req.body);
  const service = await updateBusinessServiceItem(
    String(req.params.businessId),
    String(req.params.itemId),
    req.authUser!.id,
    body
  );
  res.status(200).json({ service });
}

export async function deleteServiceController(req: Request, res: Response) {
  const result = await deleteBusinessServiceItem(
    String(req.params.businessId),
    String(req.params.itemId),
    req.authUser!.id
  );
  res.status(200).json(result);
}

export async function listAchievementsController(req: Request, res: Response) {
  const achievements = await listCareerAchievements(String(req.params.portfolioId));
  res.status(200).json({ achievements });
}

export async function createAchievementController(req: Request, res: Response) {
  const body = achievementSchema.parse(req.body);
  const achievement = await createCareerAchievement(
    String(req.params.portfolioId),
    req.authUser!.id,
    body
  );
  res.status(201).json({ achievement });
}

export async function updateAchievementController(req: Request, res: Response) {
  const body = achievementSchema.partial().parse(req.body);
  const achievement = await updateCareerAchievement(
    String(req.params.portfolioId),
    String(req.params.itemId),
    req.authUser!.id,
    body
  );
  res.status(200).json({ achievement });
}

export async function deleteAchievementController(req: Request, res: Response) {
  const result = await deleteCareerAchievement(
    String(req.params.portfolioId),
    String(req.params.itemId),
    req.authUser!.id
  );
  res.status(200).json(result);
}
