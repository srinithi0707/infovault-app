import { randomUUID } from 'node:crypto';
import * as path from 'node:path';

export const STORAGE_SERVICE = Symbol('STORAGE_SERVICE');

export type MediaFolder = 'images' | 'videos';

export interface UploadFileInput {
  buffer: Buffer;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  folder: MediaFolder;
}

export interface StoredFileResult {
  key: string;
  url: string;
  provider: 'local' | 's3';
  mimeType: string;
  sizeBytes: number;
}

export interface RetrievedFileResult {
  key: string;
  url: string;
  buffer?: Buffer;
  mimeType?: string;
}

export interface StorageService {
  readonly providerName: 'local' | 's3';
  upload(input: UploadFileInput): Promise<StoredFileResult>;
  delete(key: string): Promise<void>;
  getFile(
    key: string,
    options?: { presignedExpiresSec?: number }
  ): Promise<RetrievedFileResult>;
}

const MIME_TO_EXT: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
  'video/mp4': '.mp4',
  'video/webm': '.webm',
  'video/quicktime': '.mov',
};

export function sanitizeOriginalFileName(rawName: string): string {
  const base = path.basename(String(rawName || 'file'));
  const cleaned = base.replace(/[^a-zA-Z0-9._-]/g, '_').replace(/\.{2,}/g, '.');
  return cleaned || 'file';
}

export function buildSafeStorageKey(
  folder: MediaFolder,
  originalName: string,
  mimeType: string
): string {
  const sanitized = sanitizeOriginalFileName(originalName);
  const rawExt = path.extname(sanitized).toLowerCase();
  const ext = rawExt && /^\.[a-z0-9]{1,8}$/.test(rawExt)
    ? rawExt
    : MIME_TO_EXT[mimeType.toLowerCase()] || '';
  const uniqueId = randomUUID();
  return `${folder}/${uniqueId}${ext}`;
}
