import { Router } from 'express';
import {
  createPaymentOrderController,
  failPaymentOrderController,
  getMyOrderStatusController,
  getMyPaymentDetailController,
  getMyPaymentHistoryController,
  getMyPosterCreditsController,
  getMyProfileEntitlementController,
  getMyRankingsController,
  getPaymentBreakdownController,
  listPricingController,
  razorpayWebhookController,
  renderRazorpayCheckoutController,
  verifyPaymentOrderController,
} from '../controllers/pricing.controller';
import { requireAuth } from '../middleware/auth.middleware';
import { asyncHandler } from '../middleware/error.middleware';

export const pricingRouter = Router();

pricingRouter.get('/', asyncHandler(listPricingController));
pricingRouter.get('/breakdown/:pricingKey', asyncHandler(getPaymentBreakdownController));
pricingRouter.get('/checkout/:orderId', asyncHandler(renderRazorpayCheckoutController));
pricingRouter.post('/webhook', asyncHandler(razorpayWebhookController));

pricingRouter.get('/my-credits', requireAuth, asyncHandler(getMyPosterCreditsController));
pricingRouter.get('/my-entitlement', requireAuth, asyncHandler(getMyProfileEntitlementController));
pricingRouter.get('/my-rankings', requireAuth, asyncHandler(getMyRankingsController));
pricingRouter.get('/history', requireAuth, asyncHandler(getMyPaymentHistoryController));
pricingRouter.get('/transactions/:id', requireAuth, asyncHandler(getMyPaymentDetailController));
pricingRouter.get('/orders/:orderId/status', requireAuth, asyncHandler(getMyOrderStatusController));
pricingRouter.post('/orders', requireAuth, asyncHandler(createPaymentOrderController));
pricingRouter.post('/verify', requireAuth, asyncHandler(verifyPaymentOrderController));
pricingRouter.post('/fail', requireAuth, asyncHandler(failPaymentOrderController));
