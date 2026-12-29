import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Inject,
  NotFoundException,
  Param,
  PayloadTooLargeException,
  Post,
  Req,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AppStorageConfig } from '../config/env.config';
import { PrismaService } from '../prisma/prisma.service';
import { buildSafeStorageKey, STORAGE_SERVICE, StorageService } from '../storage/storage.interface';
import { APP_STORAGE_CONFIG } from '../storage/storage.module';
import { ALLOWED_IMAGE_MIMES, ALLOWED_VIDEO_MIMES } from '../uploads/uploads.service';

@ApiTags('Media')
@Controller('media')
export class MediaController {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(STORAGE_SERVICE) private readonly storage: StorageService,
    @Inject(APP_STORAGE_CONFIG) private readonly config: AppStorageConfig
  ) {}

  @Post('upload-url')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Throttle({ default: { limit: 30, ttl: 60000 } })
  async getUploadUrl(
    @Req() req: any,
    @Body()
    body: {
      fileName: string;
      mimeType: string;
      sizeBytes: number;
      mediaType?: 'image' | 'video';
    }
  ) {
    const uid = req.user?.sub || req.user?.id;
    if (!uid) throw new UnauthorizedException('Authentication required.');

    const mediaType = body.mediaType === 'video' ? 'video' : 'image';
    const mime = String(body.mimeType || '').toLowerCase();
    const allowed = mediaType === 'image' ? ALLOWED_IMAGE_MIMES : ALLOWED_VIDEO_MIMES;
    if (!allowed.has(mime)) {
      throw new BadRequestException(`Unsupported MIME type "${mime}".`);
    }
    if (Number(body.sizeBytes || 0) > this.config.maxFileSizeBytes) {
      throw new PayloadTooLargeException(
        `File size exceeds limit of ${this.config.maxFileSizeMb} MB.`
      );
    }

    const folder = mediaType === 'video' ? 'videos' : 'images';
    const key = buildSafeStorageKey(folder, body.fileName || 'upload', mime);

    if (this.config.storageProvider === 's3') {
      const client = new S3Client({
        region: this.config.aws.region,
        credentials: {
          accessKeyId: this.config.aws.accessKeyId,
          secretAccessKey: this.config.aws.secretAccessKey,
        },
      });
      const cmd = new PutObjectCommand({
        Bucket: this.config.aws.bucketName,
        Key: key,
        ContentType: mime,
        ServerSideEncryption: 'AES256',
      });
      const uploadUrl = await getSignedUrl(client, cmd, { expiresIn: 300 });
      return {
        provider: 's3',
        method: 'PUT',
        uploadUrl,
        key,
        expiresInSeconds: 300,
      };
    }

    return {
      provider: 'local',
      method: 'POST',
      uploadUrl: `${this.config.publicBaseUrl}/api/uploads/${mediaType}`,
      key,
      expiresInSeconds: 300,
    };
  }

  @Post('confirm-upload')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  async confirmUpload(
    @Req() req: any,
    @Body()
    body: {
      key: string;
      mimeType: string;
      sizeBytes: number;
      mediaType?: 'image' | 'video';
      originalName?: string;
    }
  ) {
    const uid = req.user?.sub || req.user?.id;
    if (!uid) throw new UnauthorizedException('Authentication required.');
    if (!body.key) throw new BadRequestException('Storage key is required.');

    const retrieved = await this.storage.getFile(body.key);
    const media = await this.prisma.uploadedMedia.create({
      data: {
        userId: String(uid),
        url: retrieved.url,
        publicId: body.key,
        provider: this.storage.providerName,
        mediaType: body.mediaType === 'video' ? 'video' : 'image',
        originalName: body.originalName || body.key.split('/').pop() || 'file',
        mimeType: body.mimeType || 'application/octet-stream',
        sizeBytes: Number(body.sizeBytes || 0),
      },
    });
    return { media };
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  async deleteMedia(@Req() req: any, @Param('id') id: string) {
    const uid = req.user?.sub || req.user?.id;
    if (!uid) throw new UnauthorizedException('Authentication required.');

    const existing = await this.prisma.uploadedMedia.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Media not found.');
    if (existing.userId !== String(uid)) {
      throw new ForbiddenException('You can only delete your own media.');
    }
    if (existing.publicId) {
      await this.storage.delete(existing.publicId);
    }
    await this.prisma.uploadedMedia.delete({ where: { id } });
    return { deleted: true, id };
  }
}
