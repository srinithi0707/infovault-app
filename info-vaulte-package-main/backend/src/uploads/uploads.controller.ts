import {
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Req,
  Res,
  UnauthorizedException,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiConsumes, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { Request, Response } from 'express';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { UploadedFilePayload, UploadsService } from './uploads.service';

interface AuthedRequest extends Request {
  user?: { sub?: string; id?: string; userId?: string };
}

function getAuthUserId(req: AuthedRequest): string {
  const uid = req.user?.sub || req.user?.id || req.user?.userId;
  if (!uid) {
    throw new UnauthorizedException('Authenticated user ID not found.');
  }
  return String(uid);
}

@ApiTags('Uploads')
@Controller('uploads')
export class UploadsController {
  constructor(private readonly uploadsService: UploadsService) {}

  @Post('image')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiConsumes('multipart/form-data')
  @Throttle({ default: { limit: 30, ttl: 60000 } })
  @UseInterceptors(FileInterceptor('file'))
  uploadImage(
    @Req() req: AuthedRequest,
    @UploadedFile() file?: UploadedFilePayload
  ) {
    const userId = getAuthUserId(req);
    return this.uploadsService.uploadMedia(userId, file, 'image');
  }

  @Post('video')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiConsumes('multipart/form-data')
  @Throttle({ default: { limit: 15, ttl: 60000 } })
  @UseInterceptors(FileInterceptor('file'))
  uploadVideo(
    @Req() req: AuthedRequest,
    @UploadedFile() file?: UploadedFilePayload
  ) {
    const userId = getAuthUserId(req);
    return this.uploadsService.uploadMedia(userId, file, 'video');
  }

  @Delete(':fileId')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Throttle({ default: { limit: 30, ttl: 60000 } })
  deleteFile(@Req() req: AuthedRequest, @Param('fileId') fileId: string) {
    const userId = getAuthUserId(req);
    return this.uploadsService.deleteMedia(userId, fileId);
  }

  @Get('file/*key')
  async serveFile(@Param('key') rawKey: string | string[], @Res() res: Response) {
    const key = Array.isArray(rawKey) ? rawKey.join('/') : rawKey;
    const retrieved = await this.uploadsService.getStoredFile(key);
    if (retrieved.buffer) {
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      res.send(retrieved.buffer);
      return;
    }
    res.redirect(retrieved.url);
  }
}
