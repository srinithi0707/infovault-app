export const PAYMENT_PROVIDER = Symbol('PAYMENT_PROVIDER');

export interface CreateOrderInput {
  amountPaise: number;
  currency: string;
  receipt: string;
  notes?: Record<string, string>;
}

export interface CreateOrderResult {
  orderId: string;
  transactionId: string;
  provider: 'dummy' | 'razorpay';
  isTestData: boolean;
  publicKey?: string;
}

export interface PaymentProvider {
  readonly providerName: 'dummy' | 'razorpay';
  createOrder(input: CreateOrderInput): Promise<CreateOrderResult>;
  verifyPaymentSignature?(input: {
    orderId: string;
    paymentId: string;
    signature: string;
  }): boolean;
  verifyWebhookSignature?(rawBody: string, signature: string): boolean;
}
