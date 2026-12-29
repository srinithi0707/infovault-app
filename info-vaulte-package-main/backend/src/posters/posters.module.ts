import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { AdminModule } from '../admin/admin.module';
import { PaymentsModule } from '../payments/payments.module';
import { PrismaModule } from '../prisma/prisma.module';
import { StorageModule } from '../storage/storage.module';
import { PostersController } from './posters.controller';
import { PostersService } from './posters.service';

@Module({
  imports: [
    PrismaModule,
    StorageModule,
    PaymentsModule,
    AdminModule,
    JwtModule.register({}),
  ],
  controllers: [PostersController],
  providers: [PostersService],
  exports: [PostersService],
})
export class PostersModule {}
