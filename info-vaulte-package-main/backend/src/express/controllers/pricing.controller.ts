import { Request, Response } from 'express';
import { z } from 'zod';
import {
  createPaymentOrder,
  failPaymentOrder,
  getCheckoutOrderForRender,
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

function escapeHtmlAttr(val: string): string {
  return val
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function isAllowedCheckoutRedirect(raw: string): boolean {
  return (
    raw.startsWith('infovault://') ||
    raw.startsWith('exp://') ||
    raw.startsWith('https://') ||
    raw.startsWith('http://localhost') ||
    raw.startsWith('http://127.0.0.1')
  );
}

export async function renderRazorpayCheckoutController(req: Request, res: Response) {
  const orderId = String(req.params.orderId || '').trim();
  const redirectRaw = String(req.query.redirect_uri || 'infovault://payment-callback').trim();
  const redirectUri = isAllowedCheckoutRedirect(redirectRaw)
    ? redirectRaw
    : 'infovault://payment-callback';

  const order = await getCheckoutOrderForRender(orderId);
  if (!order.razorpayKeyId) {
    res.status(503).send('Razorpay is not configured on the server.');
    return;
  }

  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self' https://checkout.razorpay.com https://api.razorpay.com https://lumberjack.razorpay.com; script-src 'self' 'unsafe-inline' https://checkout.razorpay.com; style-src 'self' 'unsafe-inline'; frame-src https://api.razorpay.com https://checkout.razorpay.com; img-src * data:;"
  );
  res.setHeader('Content-Type', 'text/html; charset=utf-8');

  const safePayload = JSON.stringify({
    key: order.razorpayKeyId,
    amount: order.amountPaise,
    currency: order.currency,
    order_id: order.orderId,
    name: 'UPM App',
    description: order.categoryLabel,
    prefill: {
      name: order.customerName,
      contact: order.customerPhone,
    },
    redirectUri,
  });

  res.status(200).send(`<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>UPM App Secure Checkout</title>
  <script src="https://checkout.razorpay.com/v1/checkout.js"></script>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; background: #FFF7ED; margin: 0; display: flex; align-items: center; justify-content: center; min-height: 100vh; color: #111827; }
    .box { background: #FFFFFF; border-radius: 16px; padding: 24px; max-width: 380px; width: 90%; text-align: center; box-shadow: 0 10px 30px rgba(0,0,0,0.08); border: 1px solid #FED7AA; }
    .btn { background: #FF6900; color: #FFFFFF; border: 0; border-radius: 999px; padding: 12px 22px; font-weight: 800; font-size: 14px; cursor: pointer; margin-top: 12px; }
  </style>
</head>
<body>
  <div class="box">
    <h2 style="margin:0 0 8px;color:#FF6900;">UPM App Payment</h2>
    <p id="msg" style="margin:0;color:#4B5563;font-size:14px;">Opening Razorpay Checkout for ${escapeHtmlAttr(order.categoryLabel)}...</p>
    <button id="retryBtn" class="btn" style="display:none;" onclick="openCheckout()">Open Razorpay Checkout</button>
  </div>
  <script>
    var cfg = ${safePayload};
    function buildUrl(params) {
      var sep = cfg.redirectUri.indexOf('?') >= 0 ? '&' : '?';
      var q = Object.keys(params).map(function(k){ return encodeURIComponent(k) + '=' + encodeURIComponent(params[k] || ''); }).join('&');
      return cfg.redirectUri + sep + q;
    }
    function openCheckout() {
      if (typeof Razorpay === 'undefined') {
        document.getElementById('msg').textContent = 'Unable to load Razorpay SDK. Please check your internet connection.';
        document.getElementById('retryBtn').style.display = 'inline-block';
        return;
      }
      var rzp = new Razorpay({
        key: cfg.key,
        amount: cfg.amount,
        currency: cfg.currency,
        name: cfg.name,
        description: cfg.description,
        order_id: cfg.order_id,
        prefill: cfg.prefill,
        theme: { color: '#FF6900' },
        handler: function(response) {
          window.location.href = buildUrl({
            status: 'success',
            razorpay_order_id: response.razorpay_order_id || cfg.order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature
          });
        },
        modal: {
          ondismiss: function() {
            window.location.href = buildUrl({ status: 'cancelled', razorpay_order_id: cfg.order_id });
          }
        }
      });
      rzp.on('payment.failed', function(resp) {
        var reason = (resp && resp.error && (resp.error.description || resp.error.reason)) || 'Payment failed';
        window.location.href = buildUrl({ status: 'failed', razorpay_order_id: cfg.order_id, reason: reason });
      });
      rzp.open();
    }
    window.addEventListener('load', openCheckout);
  </script>
</body>
</html>`);
}
