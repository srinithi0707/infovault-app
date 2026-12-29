import { Injectable } from '@nestjs/common';
import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import Razorpay from 'razorpay';
import { AppStorageConfig } from '../config/env.config';
import {
  CreateOrderInput,
  CreateOrderResult,
  PaymentProvider,
} from './payment-provider.interface';

@Injectable()
export class RazorpayPaymentProvider implements PaymentProvider {
  readonly providerName = 'razorpay' as const;
  private readonly client: Razorpay;
  private readonly keyId: string;
  private readonly keySecret: string;
  private readonly webhookSecret: string;

  constructor(config: AppStorageConfig, customClient?: Razorpay) {
    const { razorpayKeyId, razorpayKeySecret, razorpayWebhookSecret } =
      config.payment;
    if (!razorpayKeyId || !razorpayKeySecret) {
      throw new Error(
        'RazorpayPaymentProvider initialization failed: RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET must be configured.'
      );
    }
    this.keyId = razorpayKeyId;
    this.keySecret = razorpayKeySecret;
    this.webhookSecret = razorpayWebhookSecret;
    this.client =
      customClient ||
      new Razorpay({
        key_id: razorpayKeyId,
        key_secret: razorpayKeySecret,
      });
  }

  async createOrder(input: CreateOrderInput): Promise<CreateOrderResult> {
    const order = await this.client.orders.create({
      amount: input.amountPaise,
      currency: input.currency,
      receipt: input.receipt,
      notes: input.notes,
    });
    const suffix = randomBytes(3).toString('hex').toUpperCase();
    return {
      orderId: order.id,
      transactionId: `TXN_RZP_${Date.now().toString(36).toUpperCase()}_${suffix}`,
      provider: 'razorpay',
      isTestData: false,
      publicKey: this.keyId,
    };
  }

  verifyPaymentSignature(input: {
    orderId: string;
    paymentId: string;
    signature: string;
  }): boolean {
    if (!input.orderId || !input.paymentId || !input.signature) return false;
    const expected = createHmac('sha256', this.keySecret)
      .update(`${input.orderId}|${input.paymentId}`)
      .digest('hex');
    const a = Buffer.from(expected, 'utf8');
    const b = Buffer.from(input.signature, 'utf8');
    return a.length === b.length && timingSafeEqual(a, b);
  }

  verifyWebhookSignature(rawBody: string, signature: string): boolean {
    if (!this.webhookSecret || !signature) return false;
    const expected = createHmac('sha256', this.webhookSecret)
      .update(rawBody)
      .digest('hex');
    const a = Buffer.from(expected, 'utf8');
    const b = Buffer.from(signature, 'utf8');
    return a.length === b.length && timingSafeEqual(a, b);
  }
}
