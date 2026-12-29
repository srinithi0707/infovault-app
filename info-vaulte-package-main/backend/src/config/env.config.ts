import { z } from 'zod';

export const StorageProviderEnum = z.enum(['local', 's3']);
export type StorageProviderType = z.infer<typeof StorageProviderEnum>;

export const PaymentProviderEnum = z.enum(['dummy', 'razorpay']);
export type PaymentProviderType = z.infer<typeof PaymentProviderEnum>;

export const envSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    API_PORT: z.coerce.number().int().positive().optional(),
    PORT: z.coerce.number().int().positive().default(5000),
    STORAGE_PROVIDER: StorageProviderEnum.default('local'),
    LOCAL_UPLOAD_DIR: z.string().trim().min(1).default('uploads'),
    AWS_REGION: z.string().trim().default('ap-south-1'),
    AWS_ACCESS_KEY_ID: z.string().trim().optional().default(''),
    AWS_SECRET_ACCESS_KEY: z.string().trim().optional().default(''),
    AWS_S3_BUCKET_NAME: z.string().trim().optional().default(''),
    DATABASE_URL: z.string().trim().min(1, 'DATABASE_URL is required'),
    MAX_FILE_SIZE_MB: z.coerce.number().positive().max(500).default(50),
    PUBLIC_BASE_URL: z.string().trim().optional().default(''),
    JWT_ACCESS_SECRET: z.string().trim().optional().default('dev-access-secret'),
    PAYMENT_PROVIDER: PaymentProviderEnum.default('dummy'),
    RAZORPAY_KEY_ID: z.string().trim().optional().default(''),
    RAZORPAY_KEY_SECRET: z.string().trim().optional().default(''),
    RAZORPAY_WEBHOOK_SECRET: z.string().trim().optional().default(''),
  })
  .superRefine((data, ctx) => {
    if (data.STORAGE_PROVIDER === 's3') {
      const missing: string[] = [];
      if (!data.AWS_REGION) missing.push('AWS_REGION');
      if (!data.AWS_ACCESS_KEY_ID) missing.push('AWS_ACCESS_KEY_ID');
      if (!data.AWS_SECRET_ACCESS_KEY) missing.push('AWS_SECRET_ACCESS_KEY');
      if (!data.AWS_S3_BUCKET_NAME) missing.push('AWS_S3_BUCKET_NAME');

      if (missing.length > 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['STORAGE_PROVIDER'],
          message: `STORAGE_PROVIDER=s3 requires missing AWS environment variables: ${missing.join(', ')}. Refusing to start or fall back to local storage.`,
        });
      }
    }

    if (data.PAYMENT_PROVIDER === 'razorpay') {
      const missing: string[] = [];
      if (!data.RAZORPAY_KEY_ID) missing.push('RAZORPAY_KEY_ID');
      if (!data.RAZORPAY_KEY_SECRET) missing.push('RAZORPAY_KEY_SECRET');
      if (data.NODE_ENV === 'production' && !data.RAZORPAY_WEBHOOK_SECRET) {
        missing.push('RAZORPAY_WEBHOOK_SECRET');
      }
      if (missing.length > 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['PAYMENT_PROVIDER'],
          message: `PAYMENT_PROVIDER=razorpay requires missing Razorpay environment variables: ${missing.join(', ')}.`,
        });
      }
    }
  });

export type ValidatedEnv = z.infer<typeof envSchema>;

export function validateEnv(rawEnv: Record<string, unknown>): ValidatedEnv {
  const parsed = envSchema.safeParse(rawEnv);
  if (!parsed.success) {
    const formatted = parsed.error.issues
      .map((i) => `${i.path.join('.') || 'env'}: ${i.message}`)
      .join('; ');
    throw new Error(`Environment validation failed: ${formatted}`);
  }
  return parsed.data;
}

export interface AppStorageConfig {
  nodeEnv: 'development' | 'test' | 'production';
  port: number;
  storageProvider: StorageProviderType;
  localUploadDir: string;
  maxFileSizeMb: number;
  maxFileSizeBytes: number;
  publicBaseUrl: string;
  aws: {
    region: string;
    accessKeyId: string;
    secretAccessKey: string;
    bucketName: string;
  };
  payment: {
    provider: PaymentProviderType;
    razorpayKeyId: string;
    razorpayKeySecret: string;
    razorpayWebhookSecret: string;
  };
}

export function buildStorageConfig(env: ValidatedEnv): AppStorageConfig {
  const baseUrl =
    env.PUBLIC_BASE_URL || `http://localhost:${env.PORT}`;
  return {
    nodeEnv: env.NODE_ENV,
    port: env.PORT,
    storageProvider: env.STORAGE_PROVIDER,
    localUploadDir: env.LOCAL_UPLOAD_DIR,
    maxFileSizeMb: env.MAX_FILE_SIZE_MB,
    maxFileSizeBytes: Math.floor(env.MAX_FILE_SIZE_MB * 1024 * 1024),
    publicBaseUrl: baseUrl.replace(/\/+$/, ''),
    aws: {
      region: env.AWS_REGION,
      accessKeyId: env.AWS_ACCESS_KEY_ID,
      secretAccessKey: env.AWS_SECRET_ACCESS_KEY,
      bucketName: env.AWS_S3_BUCKET_NAME,
    },
    payment: {
      provider: env.PAYMENT_PROVIDER,
      razorpayKeyId: env.RAZORPAY_KEY_ID,
      razorpayKeySecret: env.RAZORPAY_KEY_SECRET,
      razorpayWebhookSecret: env.RAZORPAY_WEBHOOK_SECRET,
    },
  };
}
