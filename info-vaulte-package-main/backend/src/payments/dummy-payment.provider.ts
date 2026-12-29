import { Injectable } from '@nestjs/common';
import { randomBytes } from 'node:crypto';
import {
  CreateOrderInput,
  CreateOrderResult,
  PaymentProvider,
} from './payment-provider.interface';

@Injectable()
export class DummyPaymentProvider implements PaymentProvider {
  readonly providerName = 'dummy' as const;

  async createOrder(input: CreateOrderInput): Promise<CreateOrderResult> {
    const suffix = randomBytes(4).toString('hex').toUpperCase();
    const stamp = Date.now().toString(36).toUpperCase();
    return {
      orderId: `order_dummy_${stamp}_${suffix}`,
      transactionId: `TXN_DUMMY_${stamp}_${suffix}`,
      provider: 'dummy',
      isTestData: true,
    };
  }
}
