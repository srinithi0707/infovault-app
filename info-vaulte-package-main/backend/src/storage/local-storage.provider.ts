import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import * as fs from 'node:fs/promises';
import * as path from 'node:path';
import { AppStorageConfig } from '../config/env.config';
import {
  buildSafeStorageKey,
  RetrievedFileResult,
  StorageService,
  StoredFileResult,
  UploadFileInput,
} from './storage.interface';

@Injectable()
export class LocalStorageProvider implements StorageService {
  readonly providerName = 'local' as const;
  private readonly baseDir: string;
  private readonly publicBaseUrl: string;

  constructor(config: AppStorageConfig) {
    this.baseDir = path.resolve(process.cwd(), config.localUploadDir);
    this.publicBaseUrl = config.publicBaseUrl;
  }

  private resolveSafePath(key: string): string {
    if (!key || key.includes('\0') || key.includes('..')) {
      throw new BadRequestException('Invalid storage key.');
    }
    const normalizedKey = key.replace(/^[/\\]+/, '');
    const target = path.resolve(this.baseDir, normalizedKey);
    if (target !== this.baseDir && !target.startsWith(this.baseDir + path.sep)) {
      throw new BadRequestException('Path traversal detected in storage key.');
    }
    return target;
  }

  async upload(input: UploadFileInput): Promise<StoredFileResult> {
    const key = buildSafeStorageKey(input.folder, input.originalName, input.mimeType);
    const fullPath = this.resolveSafePath(key);
    await fs.mkdir(path.dirname(fullPath), { recursive: true });
    await fs.writeFile(fullPath, input.buffer);

    return {
      key,
      url: `${this.publicBaseUrl}/api/uploads/file/${key}`,
      provider: 'local',
      mimeType: input.mimeType,
      sizeBytes: input.sizeBytes,
    };
  }

  async delete(key: string): Promise<void> {
    const fullPath = this.resolveSafePath(key);
    try {
      await fs.unlink(fullPath);
    } catch (err: any) {
      if (err?.code !== 'ENOENT') {
        throw err;
      }
    }
  }

  async getFile(key: string): Promise<RetrievedFileResult> {
    const fullPath = this.resolveSafePath(key);
    try {
      const buffer = await fs.readFile(fullPath);
      return {
        key,
        url: `${this.publicBaseUrl}/api/uploads/file/${key}`,
        buffer,
      };
    } catch (err: any) {
      if (err?.code === 'ENOENT') {
        throw new NotFoundException('File not found in local storage.');
      }
      throw err;
    }
  }
}
