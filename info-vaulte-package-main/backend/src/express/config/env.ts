import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';

const backendRoot = path.resolve(__dirname, '../../..');
const repoRoot = path.resolve(backendRoot, '..');
if (process.env.NODE_ENV !== 'production') {
  for (const envPath of [
    path.join(backendRoot, '.env'),
    path.join(repoRoot, '.env.local'),
    path.resolve(process.cwd(), '.env'),
    path.resolve(process.cwd(), '../.env.local'),
  ]) {
    if (fs.existsSync(envPath)) {
      dotenv.config({ path: envPath });
    }
  }
}

const DEV_JWT_FALLBACK = 'storemate-dev-access-secret-change-in-prod';
const DEV_REFRESH_FALLBACK = 'storemate-dev-refresh-secret-change-in-prod';

export const ENV = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: Number(process.env.PORT || process.env.API_PORT || 5000),
  DATABASE_URL: process.env.DATABASE_URL || '',
  REDIS_URL: process.env.REDIS_URL || '',
  JWT_SECRET:
    process.env.JWT_SECRET ||
    process.env.JWT_ACCESS_SECRET ||
    DEV_JWT_FALLBACK,
  JWT_REFRESH_SECRET:
    process.env.JWT_REFRESH_SECRET || DEV_REFRESH_FALLBACK,
  ACCESS_TOKEN_TTL: '15m',
  REFRESH_TOKEN_DAYS: 365,
  CORS_ORIGINS: (process.env.CORS_ORIGIN || process.env.CORS_ORIGINS || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean),
  AWS_REGION: process.env.AWS_REGION || '',
  AWS_ACCESS_KEY_ID: process.env.AWS_ACCESS_KEY_ID || '',
  AWS_SECRET_ACCESS_KEY: process.env.AWS_SECRET_ACCESS_KEY || '',
  AWS_S3_BUCKET_NAME:
    process.env.S3_BUCKET_NAME || process.env.AWS_S3_BUCKET_NAME || '',
  CLOUDINARY_CLOUD_NAME: process.env.CLOUDINARY_CLOUD_NAME || '',
  CLOUDINARY_API_KEY: process.env.CLOUDINARY_API_KEY || '',
  CLOUDINARY_API_SECRET: process.env.CLOUDINARY_API_SECRET || '',
  RAZORPAY_KEY_ID: process.env.RAZORPAY_KEY_ID || '',
  RAZORPAY_KEY_SECRET: process.env.RAZORPAY_KEY_SECRET || '',
  RAZORPAY_WEBHOOK_SECRET: process.env.RAZORPAY_WEBHOOK_SECRET || '',
};

export function validateProductionEnv(): void {
  if (ENV.NODE_ENV !== 'production') return;

  const missing: string[] = [];
  if (!ENV.DATABASE_URL.trim()) {
    missing.push('DATABASE_URL');
  }
  if (!ENV.JWT_SECRET || ENV.JWT_SECRET === DEV_JWT_FALLBACK) {
    missing.push('JWT_SECRET (or JWT_ACCESS_SECRET)');
  }
  if (!ENV.JWT_REFRESH_SECRET || ENV.JWT_REFRESH_SECRET === DEV_REFRESH_FALLBACK) {
    missing.push('JWT_REFRESH_SECRET');
  }
  if (missing.length > 0) {
    throw new Error(
      `Missing required production environment variables: ${missing.join(', ')}`
    );
  }
}
