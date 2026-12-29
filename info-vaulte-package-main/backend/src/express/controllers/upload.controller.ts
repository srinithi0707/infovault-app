import { Request, Response } from 'express';
import { AppError } from '../middleware/error.middleware';
import { uploadFileToS3 } from '../services/s3Upload.service';

export async function uploadImageController(req: Request, res: Response) {
  let buffer: Buffer | null = null;
  let mimeType = 'image/jpeg';
  let originalName = `upload_${Date.now()}.jpg`;

  if (req.file) {
    buffer = req.file.buffer;
    mimeType = req.file.mimetype;
    originalName = req.file.originalname;
  } else if (typeof req.body?.dataUri === 'string' && req.body.dataUri.trim()) {
    const raw = req.body.dataUri.trim();
    const match = raw.match(/^data:([^;]+);base64,(.+)$/i);
    if (match) {
      mimeType = match[1].toLowerCase();
      buffer = Buffer.from(match[2], 'base64');
    } else {
      mimeType = typeof req.body?.mimeType === 'string' ? req.body.mimeType : 'image/jpeg';
      buffer = Buffer.from(raw, 'base64');
    }
    if (typeof req.body?.fileName === 'string' && req.body.fileName.trim()) {
      originalName = req.body.fileName.trim();
    }
  }

  if (!buffer || buffer.length === 0) {
    throw new AppError(400, 'Image file is required.', 'FILE_REQUIRED');
  }
  if (buffer.length > 10 * 1024 * 1024) {
    throw new AppError(400, 'File size exceeds 10MB limit.', 'FILE_TOO_LARGE');
  }

  const allowed = [
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/webp',
    'image/heic',
    'image/heif',
    'application/pdf',
  ];
  if (mimeType === 'image' || mimeType === 'image/*') {
    mimeType = 'image/jpeg';
  }
  if (!allowed.includes(mimeType)) {
    throw new AppError(
      400,
      'Unsupported file type. Allowed: JPEG, PNG, WEBP, PDF.',
      'INVALID_FILE_TYPE'
    );
  }

  // Verify magic bytes so executable/spoofed files cannot bypass MIME check
  const isJpeg = buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  const isPng =
    buffer.length >= 4 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47;
  const isWebp =
    buffer.length >= 12 &&
    buffer.slice(0, 4).toString('ascii') === 'RIFF' &&
    buffer.slice(8, 12).toString('ascii') === 'WEBP';
  const isPdf = buffer.length >= 4 && buffer.slice(0, 4).toString('ascii') === '%PDF';
  const isHeif =
    buffer.length >= 12 && buffer.slice(4, 8).toString('ascii') === 'ftyp';

  if (!(isJpeg || isPng || isWebp || isPdf || isHeif)) {
    throw new AppError(
      400,
      'Uploaded file content does not match an allowed image or PDF format.',
      'INVALID_FILE_SIGNATURE'
    );
  }

  const folderParam = String(req.body?.folder || 'business-profiles');
  const folder =
    folderParam === 'portfolio-profiles' || folderParam === 'documents'
      ? folderParam
      : 'business-profiles';

  const result = await uploadFileToS3({
    buffer,
    originalName,
    mimeType: mimeType === 'image/jpg' ? 'image/jpeg' : mimeType,
    folder,
  });

  res.status(201).json(result);
}
