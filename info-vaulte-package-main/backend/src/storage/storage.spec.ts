import { BadRequestException, NotFoundException, PayloadTooLargeException } from '@nestjs/common';
import * as fs from 'node:fs/promises';
import * as os from 'node:os';
import * as path from 'node:path';
import { AppStorageConfig, buildStorageConfig, validateEnv } from '../config/env.config';
import { LocalStorageProvider } from './local-storage.provider';
import { S3StorageProvider } from './s3-storage.provider';
import { createStorageProvider } from './storage.module';
import { UploadsService } from '../uploads/uploads.service';

jest.mock('@aws-sdk/s3-request-presigner', () => ({
  getSignedUrl: jest.fn(async (_client, command) => {
    const key = command?.input?.Key || 'mock-key';
    return `https://mock-bucket.s3.ap-south-1.amazonaws.com/${key}?X-Amz-Signature=mock`;
  }),
}));

describe('StoreMate Storage Architecture & Upload Service', () => {
  let tempDir: string;
  let localConfig: AppStorageConfig;

  beforeEach(async () => {
    tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'storemate-uploads-'));
    const env = validateEnv({
      NODE_ENV: 'test',
      PORT: '5000',
      STORAGE_PROVIDER: 'local',
      LOCAL_UPLOAD_DIR: tempDir,
      AWS_REGION: 'ap-south-1',
      DATABASE_URL: 'postgresql://postgres:postgres@localhost:5432/storemate',
      MAX_FILE_SIZE_MB: '1', // 1 MB for size limit test
    });
    localConfig = buildStorageConfig(env);
  });

  afterEach(async () => {
    await fs.rm(tempDir, { recursive: true, force: true });
  });

  describe('Environment Validation & Automatic Provider Switching', () => {
    it('selects LocalStorageProvider when STORAGE_PROVIDER=local', () => {
      const provider = createStorageProvider(localConfig);
      expect(provider).toBeInstanceOf(LocalStorageProvider);
      expect(provider.providerName).toBe('local');
    });

    it('throws a clear startup configuration error when STORAGE_PROVIDER=s3 and AWS credentials are missing', () => {
      expect(() =>
        validateEnv({
          NODE_ENV: 'production',
          PORT: '5000',
          STORAGE_PROVIDER: 's3',
          AWS_REGION: 'ap-south-1',
          AWS_ACCESS_KEY_ID: '',
          AWS_SECRET_ACCESS_KEY: '',
          AWS_S3_BUCKET_NAME: '',
          DATABASE_URL: 'postgresql://postgres:postgres@localhost:5432/storemate',
          MAX_FILE_SIZE_MB: '50',
        })
      ).toThrow(/STORAGE_PROVIDER=s3 requires missing AWS environment variables/);
    });

    it('selects S3StorageProvider when STORAGE_PROVIDER=s3 and valid AWS config is provided', () => {
      const env = validateEnv({
        NODE_ENV: 'production',
        PORT: '5000',
        STORAGE_PROVIDER: 's3',
        AWS_REGION: 'ap-south-1',
        AWS_ACCESS_KEY_ID: 'AKIA_TEST_KEY',
        AWS_SECRET_ACCESS_KEY: 'TEST_SECRET_KEY',
        AWS_S3_BUCKET_NAME: 'storemate-media-mumbai',
        DATABASE_URL: 'postgresql://postgres:postgres@localhost:5432/storemate',
        MAX_FILE_SIZE_MB: '50',
      });
      const cfg = buildStorageConfig(env);
      const provider = createStorageProvider(cfg);
      expect(provider).toBeInstanceOf(S3StorageProvider);
      expect(provider.providerName).toBe('s3');
    });
  });

  describe('LocalStorageProvider', () => {
    it('uploads, retrieves, and deletes files safely while blocking path traversal', async () => {
      const provider = new LocalStorageProvider(localConfig);
      const buf = Buffer.from('fake-jpeg-bytes');

      const stored = await provider.upload({
        buffer: buf,
        originalName: '../../evil photo.jpg',
        mimeType: 'image/jpeg',
        sizeBytes: buf.length,
        folder: 'images',
      });

      expect(stored.provider).toBe('local');
      expect(stored.key).toMatch(/^images\/[0-9a-f-]+\.jpg$/);
      expect(stored.url).toContain('/api/uploads/file/images/');

      const fetched = await provider.getFile(stored.key);
      expect(fetched.buffer?.equals(buf)).toBe(true);

      await expect(provider.getFile('../../etc/passwd')).rejects.toThrow(
        BadRequestException
      );

      await provider.delete(stored.key);
      await expect(provider.getFile(stored.key)).rejects.toThrow(NotFoundException);
    });
  });

  describe('UploadsService (Local & S3 Consistent API Format)', () => {
    const createMockPrisma = () => {
      const rows = new Map<string, any>();
      return {
        rows,
        uploadedMedia: {
          create: jest.fn(async ({ data }) => {
            const id = `file-${rows.size + 1}`;
            const rec = { id, ...data, createdAt: new Date(), updatedAt: new Date() };
            rows.set(id, rec);
            return rec;
          }),
          findUnique: jest.fn(async ({ where }) => rows.get(where.id) || null),
          delete: jest.fn(async ({ where }) => {
            rows.delete(where.id);
            return { id: where.id };
          }),
        },
      };
    };

    it('handles local image upload, local video upload, and file deletion', async () => {
      const prisma = createMockPrisma();
      const provider = new LocalStorageProvider(localConfig);
      const service = new UploadsService(prisma as any, provider, localConfig);

      const imgRes = await service.uploadMedia(
        'user-1',
        {
          originalname: 'shop.png',
          mimetype: 'image/png',
          size: 128,
          buffer: Buffer.alloc(128, 1),
        },
        'image'
      );

      expect(imgRes.success).toBe(true);
      expect(imgRes.file).toMatchObject({
        provider: 'local',
        mediaType: 'image',
        mimeType: 'image/png',
        sizeBytes: 128,
        originalName: 'shop.png',
      });

      const vidRes = await service.uploadMedia(
        'user-1',
        {
          originalname: 'promo.mp4',
          mimetype: 'video/mp4',
          size: 512,
          buffer: Buffer.alloc(512, 2),
        },
        'video'
      );

      expect(vidRes.success).toBe(true);
      expect(vidRes.file.mediaType).toBe('video');
      expect(vidRes.file.key).toMatch(/^videos\//);

      const delRes = await service.deleteMedia('user-1', imgRes.file.id);
      expect(delRes).toEqual({ success: true, deletedId: imgRes.file.id });
    });

    it('rejects invalid file MIME types and oversized files', async () => {
      const prisma = createMockPrisma();
      const provider = new LocalStorageProvider(localConfig);
      const service = new UploadsService(prisma as any, provider, localConfig);

      await expect(
        service.uploadMedia(
          'user-1',
          {
            originalname: 'script.exe',
            mimetype: 'application/x-msdownload',
            size: 100,
            buffer: Buffer.alloc(100),
          },
          'image'
        )
      ).rejects.toThrow(BadRequestException);

      await expect(
        service.uploadMedia(
          'user-1',
          {
            originalname: 'huge.jpg',
            mimetype: 'image/jpeg',
            size: 2 * 1024 * 1024, // 2MB > 1MB limit
            buffer: Buffer.alloc(100),
          },
          'image'
        )
      ).rejects.toThrow(PayloadTooLargeException);
    });

    it('returns identical API response structure when switched to S3StorageProvider', async () => {
      const prisma = createMockPrisma();
      const s3Env = validateEnv({
        NODE_ENV: 'production',
        PORT: '5000',
        STORAGE_PROVIDER: 's3',
        AWS_REGION: 'ap-south-1',
        AWS_ACCESS_KEY_ID: 'AKIA_MOCK',
        AWS_SECRET_ACCESS_KEY: 'SECRET_MOCK',
        AWS_S3_BUCKET_NAME: 'storemate-bucket',
        DATABASE_URL: 'postgresql://postgres:postgres@localhost:5432/storemate',
        MAX_FILE_SIZE_MB: '50',
      });
      const s3Config = buildStorageConfig(s3Env);
      const mockS3Client = { send: jest.fn(async () => ({})) } as any;
      const s3Provider = new S3StorageProvider(s3Config, mockS3Client);
      const service = new UploadsService(prisma as any, s3Provider, s3Config);

      const res = await service.uploadMedia(
        'user-1',
        {
          originalname: 'banner.webp',
          mimetype: 'image/webp',
          size: 256,
          buffer: Buffer.alloc(256, 3),
        },
        'image'
      );

      expect(mockS3Client.send).toHaveBeenCalledTimes(1);
      expect(res.success).toBe(true);
      expect(res.file).toMatchObject({
        provider: 's3',
        mediaType: 'image',
        mimeType: 'image/webp',
        sizeBytes: 256,
        originalName: 'banner.webp',
      });
      expect(res.file.url).toContain('https://mock-bucket.s3.ap-south-1.amazonaws.com/');

      await service.deleteMedia('user-1', res.file.id);
      expect(mockS3Client.send).toHaveBeenCalledTimes(2);
    });
  });
});
