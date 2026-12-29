import { Request, Response } from 'express';
import { z } from 'zod';
import {
  createPaymentOrder,
  failPaymentOrder,
  getOrderStatusForUser,
  getPaymentBreakdown,
  getUserPaymentById,
  getUserPaymentHistory,
  getUserPosterCredits,
  getUserProfileEntitlement,
  getUserRankings,
  handleRazorpayWebhook,
  listCategoryPrices,
  verifyPaymentOrder,
} from '../services/pricing.service';

export async function listPricingController(_req: Request, res: Response) {
  const prices = await listCategoryPrices(false);
  res.status(200).json({ prices });
}

export async function getPaymentBreakdownController(req: Request, res: Response) {
  const pricingKey = String(req.query.pricingKey || req.params.pricingKey || '').trim();
  const modeRaw = String(req.query.mode || 'normal').trim();
  const mode =
    modeRaw === 'ranking_total' || modeRaw === 'ranking_upgrade' ? modeRaw : 'normal';
  const breakdown = await getPaymentBreakdown(pricingKey, mode);
  res.status(200).json({ breakdown });
}

export async function getMyRankingsController(req: Request, res: Response) {
  const rankings = await getUserRankings(req.authUser!.id);
  res.status(200).json({ rankings });
}

export async function getMyPosterCreditsController(req: Request, res: Response) {
  const data = await getUserPosterCredits(req.authUser!.id);
  res.status(200).json(data);
}

export async function getMyProfileEntitlementController(req: Request, res: Response) {
  const data = await getUserProfileEntitlement(req.authUser!.id);
  res.status(200).json(data);
}

export async function getMyPaymentHistoryController(req: Request, res: Response) {
  const status = typeof req.query.status === 'string' ? req.query.status : undefined;
  const fromDate = typeof req.query.fromDate === 'string' ? req.query.fromDate : undefined;
  const toDate = typeof req.query.toDate === 'string' ? req.query.toDate : undefined;
  const transactions = await getUserPaymentHistory(req.authUser!.id, {
    status,
    fromDate,
    toDate,
  });
  res.status(200).json({ transactions });
}

export async function getMyPaymentDetailController(req: Request, res: Response) {
  const transaction = await getUserPaymentById(req.authUser!.id, String(req.params.id));
  res.status(200).json({ transaction });
}

export async function getMyOrderStatusController(req: Request, res: Response) {
  const order = await getOrderStatusForUser(req.authUser!.id, String(req.params.orderId));
  res.status(200).json({ order });
}

const createOrderSchema = z.object({
  pricingKey: z.string().trim().min(2),
  pricingMode: z.enum(['normal', 'ranking_total', 'ranking_upgrade']).optional(),
  targetType: z.enum([
    'business_profile',
    'portfolio_profile',
    'esports_team',
    'poster_package',
    'emergency_provider',
  ]),
  targetId: z.string().trim().optional(),
  idempotencyKey: z.string().trim().max(120).optional(),
  paymentMethod: z.string().trim().max(60).optional(),
  metadata: z.record(z.string(), z.any()).optional(),
});

export async function createPaymentOrderController(req: Request, res: Response) {
  const data = createOrderSchema.parse(req.body);
  const order = await createPaymentOrder(req.authUser!.id, data);
  res.status(201).json({ order });
}

const verifyOrderSchema = z.object({
  orderId: z.string().trim().min(3),
  paymentId: z.string().trim().min(3),
  signature: z.string().trim().optional(),
  paymentMethod: z.string().trim().max(60).optional(),
});

export async function verifyPaymentOrderController(req: Request, res: Response) {
  const data = verifyOrderSchema.parse(req.body);
  const result = await verifyPaymentOrder(req.authUser!.id, data);
  res.status(200).json(result);
}

const failOrderSchema = z.object({
  orderId: z.string().trim().min(3),
  status: z.enum(['FAILED', 'CANCELLED']).optional(),
  reason: z.string().trim().max(300).optional(),
});

export async function failPaymentOrderController(req: Request, res: Response) {
  const data = failOrderSchema.parse(req.body);
  const result = await failPaymentOrder(req.authUser!.id, data);
  res.status(200).json(result);
}

export async function razorpayWebhookController(req: Request, res: Response) {
  const sig = req.headers['x-razorpay-signature'];
  const result = await handleRazorpayWebhook(
    req.body as Record<string, unknown>,
    typeof sig === 'string' ? sig : undefined
  );
  res.status(200).json(result);
}
