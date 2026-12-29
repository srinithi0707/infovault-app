import { Request, Response } from 'express';
import {
  getHomeBusinesses,
  getHomeByCategory,
  getHomeFeed,
  getHomePortfolios,
  searchHome,
} from '../services/home.service';
import { homeQuerySchema } from '../validation/schemas';

export async function homeBusinessesController(req: Request, res: Response) {
  const query = homeQuerySchema.parse(req.query);
  const result = await getHomeBusinesses(query);
  res.status(200).json(result);
}

export async function homePortfoliosController(req: Request, res: Response) {
  const query = homeQuerySchema.parse(req.query);
  const result = await getHomePortfolios(query);
  res.status(200).json(result);
}

export async function homeByCategoryController(req: Request, res: Response) {
  const query = homeQuerySchema.parse(req.query);
  const result = await getHomeByCategory(String(req.params.categoryId), query);
  res.status(200).json(result);
}

export async function homeFeedController(req: Request, res: Response) {
  const query = homeQuerySchema.parse(req.query);
  const result = await getHomeFeed({
    district: query.district,
    search: query.search,
  });
  res.status(200).json(result);
}

export async function homeSearchController(req: Request, res: Response) {
  const query = homeQuerySchema.parse(req.query);
  const result = await searchHome(query);
  res.status(200).json(result);
}
