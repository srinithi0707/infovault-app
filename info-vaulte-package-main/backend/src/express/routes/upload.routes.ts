import { NextFunction, Request, Response, Router } from 'express';
import multer from 'multer';
import { uploadImageController } from '../controllers/upload.controller';
import { requireAuth } from '../middleware/auth.middleware';
import { asyncHandler } from '../middleware/error.middleware';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
});

function optionalMultipart(req: Request, res: Response, next: NextFunction) {
  const ct = String(req.headers['content-type'] || '').toLowerCase();
  if (ct.includes('multipart/form-data')) {
    return upload.single('file')(req, res, next);
  }
  return next();
}

export const uploadRouter = Router();

uploadRouter.post(
  '/image',
  requireAuth,
  optionalMultipart,
  asyncHandler(uploadImageController)
);
