import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { AdminModule } from './admin/admin.module';
import { AuthModule } from './auth/auth.module';
import { validateEnv } from './config/env.config';
import { HealthController } from './health/health.controller';
import { MediaModule } from './media/media.module';
import { MembershipsModule } from './memberships/memberships.module';
import { NearbyModule } from './nearby/nearby.module';
import { PaymentsModule } from './payments/payments.module';
import { PostersModule } from './posters/posters.module';
import { PrismaModule } from './prisma/prisma.module';
import { ProfilesModule } from './profiles/profiles.module';
import { StorageModule } from './storage/storage.module';
import { UploadsModule } from './uploads/uploads.module';
import { UsersModule } from './users/users.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validate: validateEnv }),
    ThrottlerModule.forRoot([
      {
        ttl: 60000,
        limit: 60,
      },
    ]),
    PrismaModule,
    StorageModule,
    UploadsModule,
    MediaModule,
    PaymentsModule,
    PostersModule,
    MembershipsModule,
    NearbyModule,
    ProfilesModule,
    AdminModule,
    AuthModule,
    UsersModule,
  ],
  controllers: [HealthController],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
