import { Global, Logger, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  AppStorageConfig,
  buildStorageConfig,
  validateEnv,
} from '../config/env.config';
import { LocalStorageProvider } from './local-storage.provider';
import { S3StorageProvider } from './s3-storage.provider';
import { STORAGE_SERVICE, StorageService } from './storage.interface';

export const APP_STORAGE_CONFIG = Symbol('APP_STORAGE_CONFIG');

export function createStorageProvider(config: AppStorageConfig): StorageService {
  if (config.storageProvider === 's3') {
    return new S3StorageProvider(config);
  }
  return new LocalStorageProvider(config);
}

@Global()
@Module({
  providers: [
    {
      provide: APP_STORAGE_CONFIG,
      inject: [ConfigService],
      useFactory: (configService: ConfigService): AppStorageConfig => {
        const validated = validateEnv({
          NODE_ENV: configService.get('NODE_ENV') ?? process.env.NODE_ENV,
          PORT: configService.get('PORT') ?? process.env.PORT,
          STORAGE_PROVIDER:
            configService.get('STORAGE_PROVIDER') ?? process.env.STORAGE_PROVIDER,
          LOCAL_UPLOAD_DIR:
            configService.get('LOCAL_UPLOAD_DIR') ?? process.env.LOCAL_UPLOAD_DIR,
          AWS_REGION: configService.get('AWS_REGION') ?? process.env.AWS_REGION,
          AWS_ACCESS_KEY_ID:
            configService.get('AWS_ACCESS_KEY_ID') ?? process.env.AWS_ACCESS_KEY_ID,
          AWS_SECRET_ACCESS_KEY:
            configService.get('AWS_SECRET_ACCESS_KEY') ??
            process.env.AWS_SECRET_ACCESS_KEY,
          AWS_S3_BUCKET_NAME:
            configService.get('AWS_S3_BUCKET_NAME') ?? process.env.AWS_S3_BUCKET_NAME,
          DATABASE_URL:
            configService.get('DATABASE_URL') ?? process.env.DATABASE_URL,
          MAX_FILE_SIZE_MB:
            configService.get('MAX_FILE_SIZE_MB') ?? process.env.MAX_FILE_SIZE_MB,
          PUBLIC_BASE_URL:
            configService.get('PUBLIC_BASE_URL') ?? process.env.PUBLIC_BASE_URL,
          JWT_ACCESS_SECRET:
            configService.get('JWT_ACCESS_SECRET') ?? process.env.JWT_ACCESS_SECRET,
        });
        return buildStorageConfig(validated);
      },
    },
    {
      provide: STORAGE_SERVICE,
      inject: [APP_STORAGE_CONFIG],
      useFactory: (config: AppStorageConfig): StorageService => {
        const logger = new Logger('StorageModule');
        const provider = createStorageProvider(config);
        logger.log(
          `Initialized storage provider: ${provider.providerName} (max ${config.maxFileSizeMb}MB)`
        );
        return provider;
      },
    },
  ],
  exports: [APP_STORAGE_CONFIG, STORAGE_SERVICE],
})
export class StorageModule {}
