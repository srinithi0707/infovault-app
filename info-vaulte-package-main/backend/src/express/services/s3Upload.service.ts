import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import crypto from 'crypto';
import { ENV } from '../config/env';
import { AppError } from '../middleware/error.middleware';
import { fetchWithRetry } from '../utils/resilientFetch';

let s3Client: S3Client | null = null;

function hasS3Config(): boolean {
  return Boolean(
    ENV.AWS_REGION &&
      ENV.AWS_ACCESS_KEY_ID &&
      ENV.AWS_SECRET_ACCESS_KEY &&
      ENV.AWS_S3_BUCKET_NAME
  );
}

function hasCloudinaryConfig(): boolean {
  return Boolean(
    ENV.CLOUDINARY_CLOUD_NAME &&
      ENV.CLOUDINARY_API_KEY &&
      ENV.CLOUDINARY_API_SECRET
  );
}

function getS3Client(): S3Client {
  if (!s3Client) {
    s3Client = new S3Client({
      region: ENV.AWS_REGION,
      credentials: {
        accessKeyId: ENV.AWS_ACCESS_KEY_ID,
        secretAccessKey: ENV.AWS_SECRET_ACCESS_KEY,
      },
    });
  }
  return s3Client;
}

async function uploadToCloudinary(input: {
  buffer: Buffer;
  originalName: string;
  mimeType: string;
  folder: string;
}): Promise<{ key: string; url: string }> {
  const timestamp = Math.floor(Date.now() / 1000);
  const folder = `storemate/${input.folder}`;
  const signatureBase = `folder=${folder}&timestamp=${timestamp}${ENV.CLOUDINARY_API_SECRET}`;
  const signature = crypto
    .createHash('sha1')
    .update(signatureBase)
    .digest('hex');

  const buildForm = () => {
    const formData = new FormData();
    const blob = new Blob([new Uint8Array(input.buffer)], {
      type: input.mimeType,
    });
    formData.append('file', blob, input.originalName || `upload_${timestamp}.jpg`);
    formData.append('api_key', ENV.CLOUDINARY_API_KEY);
    formData.append('timestamp', String(timestamp));
    formData.append('folder', folder);
    formData.append('signature', signature);
    return {
      method: 'POST',
      body: formData,
    };
  };

  let res: Response;
  try {
    res = await fetchWithRetry(
      `https://api.cloudinary.com/v1_1/${ENV.CLOUDINARY_CLOUD_NAME}/auto/upload`,
      buildForm,
      { retries: 3, timeoutMs: 30000 }
    );
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Network connection reset';
    throw new AppError(
      502,
      `Image upload failed due to a temporary network error (${msg}). Please try again.`,
      'UPLOAD_NETWORK_ERROR'
    );
  }
  const body = (await res.json().catch(() => ({}))) as {
    public_id?: string;
    secure_url?: string;
    error?: { message?: string };
  };

  if (!res.ok || !body.secure_url) {
    throw new AppError(
      502,
      body?.error?.message || 'Cloudinary upload failed.',
      'UPLOAD_FAILED'
    );
  }

  return {
    key: body.public_id || `${folder}/${timestamp}`,
    url: body.secure_url,
  };
}

export async function uploadFileToS3(input: {
  buffer: Buffer;
  originalName: string;
  mimeType: string;
  folder: 'business-profiles' | 'portfolio-profiles' | 'documents';
}): Promise<{ key: string; url: string }> {
  if (hasS3Config()) {
    const client = getS3Client();
    const ext = (input.originalName.split('.').pop() || 'jpg')
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '');
    const key = `${input.folder}/${Date.now()}-${crypto.randomUUID()}.${ext || 'jpg'}`;

    await client.send(
      new PutObjectCommand({
        Bucket: ENV.AWS_S3_BUCKET_NAME,
        Key: key,
        Body: input.buffer,
        ContentType: input.mimeType,
        ServerSideEncryption: 'AES256',
      })
    );

    const url = `https://${ENV.AWS_S3_BUCKET_NAME}.s3.${ENV.AWS_REGION}.amazonaws.com/${key}`;
    return { key, url };
  }

  if (hasCloudinaryConfig()) {
    return uploadToCloudinary(input);
  }

  throw new AppError(
    503,
    'No media storage configured. Set AWS S3 or Cloudinary credentials.',
    'STORAGE_NOT_CONFIGURED'
  );
}
