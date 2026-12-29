import {
  BadRequestException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
  PayloadTooLargeException,
} from '@nestjs/common';
import { AppStorageConfig } from '../config/env.config';
import { PrismaService } from '../prisma/prisma.service';
import { APP_STORAGE_CONFIG } from '../storage/storage.module';
import {
  MediaFolder,
  sanitizeOriginalFileName,
  STORAGE_SERVICE,
  StorageService,
} from '../storage/storage.interface';

export const ALLOWED_IMAGE_MIMES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
]);

export const ALLOWED_VIDEO_MIMES = new Set([
  'video/mp4',
  'video/webm',
  'video/quicktime',
]);

export interface UploadedFilePayload {
  originalname: string;
  mimetype: string;
  size: number;
  buffer: Buffer;
}

export interface UploadResponseDto {
  success: true;
  file: {
    id: string;
    key: string;
    url: string;
    provider: string;
    mediaType: 'image' | 'video';
    mimeType: string;
    sizeBytes: number;
    originalName: string;
    createdAt: string;
  };
}

@Injectable()
export class UploadsService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(STORAGE_SERVICE) private readonly storage: StorageService,
    @Inject(APP_STORAGE_CONFIG) private readonly config: AppStorageConfig
  ) {}

  async uploadMedia(
    userId: string,
    file: UploadedFilePayload | undefined,
    mediaType: 'image' | 'video'
  ): Promise<UploadResponseDto> {
    if (!file || !file.buffer || file.buffer.length === 0) {
      throw new BadRequestException('No file uploaded.');
    }

    const mime = String(file.mimetype || '').toLowerCase();
    const allowed =
      mediaType === 'image' ? ALLOWED_IMAGE_MIMES : ALLOWED_VIDEO_MIMES;
    if (!allowed.has(mime)) {
      throw new BadRequestException(
        `Invalid ${mediaType} MIME type "${mime}". Allowed types: ${Array.from(allowed).join(', ')}`
      );
    }

    const sizeBytes = file.size ?? file.buffer.length;
    if (sizeBytes > this.config.maxFileSizeBytes) {
      throw new PayloadTooLargeException(
        `File size exceeds maximum limit of ${this.config.maxFileSizeMb} MB.`
      );
    }

    const folder: MediaFolder = mediaType === 'image' ? 'images' : 'videos';
    const sanitizedName = sanitizeOriginalFileName(file.originalname);

    const stored = await this.storage.upload({
      buffer: file.buffer,
      originalName: sanitizedName,
      mimeType: mime,
      sizeBytes,
      folder,
    });

    const record = await this.prisma.uploadedMedia.create({
      data: {
        userId,
        url: stored.url,
        publicId: stored.key,
        provider: stored.provider,
        mediaType,
        originalName: sanitizedName,
        mimeType: stored.mimeType,
        sizeBytes: stored.sizeBytes,
      },
    });

    return {
      success: true,
      file: {
        id: record.id,
        key: stored.key,
        url: record.url,
        provider: record.provider,
        mediaType,
        mimeType: record.mimeType,
        sizeBytes: record.sizeBytes,
        originalName: sanitizedName,
        createdAt: record.createdAt.toISOString(),
      },
    };
  }

  async deleteMedia(
    userId: string,
    fileId: string
  ): Promise<{ success: true; deletedId: string }> {
    const record = await this.prisma.uploadedMedia.findUnique({
      where: { id: fileId },
    });
    if (!record) {
      throw new NotFoundException('File not found.');
    }
    if (record.userId !== userId) {
      throw new ForbiddenException('You do not have permission to delete this file.');
    }

    if (record.publicId) {
      await this.storage.delete(record.publicId);
    }

    await this.prisma.uploadedMedia.delete({ where: { id: fileId } });

    return {
      success: true,
      deletedId: fileId,
    };
  }

  async getStoredFile(key: string) {
    return this.storage.getFile(key);
  }
}
