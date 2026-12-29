import { Injectable } from '@nestjs/common';
import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { AppStorageConfig } from '../config/env.config';
import {
  buildSafeStorageKey,
  RetrievedFileResult,
  StorageService,
  StoredFileResult,
  UploadFileInput,
} from './storage.interface';

@Injectable()
export class S3StorageProvider implements StorageService {
  readonly providerName = 's3' as const;
  private readonly client: S3Client;
  private readonly bucketName: string;

  constructor(config: AppStorageConfig, customClient?: S3Client) {
    const { region, accessKeyId, secretAccessKey, bucketName } = config.aws;
    if (!region || !accessKeyId || !secretAccessKey || !bucketName) {
      throw new Error(
        'S3StorageProvider initialization failed: AWS_REGION, AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, and AWS_S3_BUCKET_NAME must all be configured.'
      );
    }
    this.bucketName = bucketName;
    this.client =
      customClient ||
      new S3Client({
        region,
        credentials: {
          accessKeyId,
          secretAccessKey,
        },
      });
  }

  async upload(input: UploadFileInput): Promise<StoredFileResult> {
    const key = buildSafeStorageKey(input.folder, input.originalName, input.mimeType);

    await this.client.send(
      new PutObjectCommand({
        Bucket: this.bucketName,
        Key: key,
        Body: input.buffer,
        ContentType: input.mimeType,
        ContentLength: input.sizeBytes,
        ServerSideEncryption: 'AES256',
      })
    );

    const presigned = await this.getFile(key, { presignedExpiresSec: 3600 });

    return {
      key,
      url: presigned.url,
      provider: 's3',
      mimeType: input.mimeType,
      sizeBytes: input.sizeBytes,
    };
  }

  async delete(key: string): Promise<void> {
    if (!key || key.includes('..') || key.includes('\0')) {
      throw new Error('Invalid S3 object key.');
    }
    await this.client.send(
      new DeleteObjectCommand({
        Bucket: this.bucketName,
        Key: key,
      })
    );
  }

  async getFile(
    key: string,
    options?: { presignedExpiresSec?: number }
  ): Promise<RetrievedFileResult> {
    const expiresIn = options?.presignedExpiresSec ?? 3600;
    const command = new GetObjectCommand({
      Bucket: this.bucketName,
      Key: key,
    });
    const url = await getSignedUrl(this.client, command, { expiresIn });
    return {
      key,
      url,
    };
  }
}
