import { Logger, Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { AppStorageConfig } from '../config/env.config';
import { PrismaModule } from '../prisma/prisma.module';
import { APP_STORAGE_CONFIG, StorageModule } from '../storage/storage.module';
import { DummyPaymentProvider } from './dummy-payment.provider';
import {
  PAYMENT_PROVIDER,
  PaymentProvider,
} from './payment-provider.interface';
import { PaymentsController } from './payments.controller';
import { PaymentsService } from './payments.service';
import { RazorpayPaymentProvider } from './razorpay-payment.provider';

export function createPaymentProvider(config: AppStorageConfig): PaymentProvider {
  if (config.payment.provider === 'razorpay') {
    return new RazorpayPaymentProvider(config);
  }
  return new DummyPaymentProvider();
}

@Module({
  imports: [PrismaModule, StorageModule, JwtModule.register({})],
  controllers: [PaymentsController],
  providers: [
    {
      provide: PAYMENT_PROVIDER,
      inject: [APP_STORAGE_CONFIG],
      useFactory: (config: AppStorageConfig): PaymentProvider => {
        const logger = new Logger('PaymentsModule');
        const provider = createPaymentProvider(config);
        logger.log(`Initialized payment provider: ${provider.providerName}`);
        return provider;
      },
    },
    PaymentsService,
  ],
  exports: [PAYMENT_PROVIDER, PaymentsService],
})
export class PaymentsModule {}
