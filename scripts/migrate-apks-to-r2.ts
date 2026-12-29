import 'dotenv/config';
import fs from 'node:fs';
import { APK_UPLOAD_DIR, closeDatabase, dbClient, initDatabase } from '../server/db.ts';
import { computeFileSha256, resolveSafeChildPath } from '../server/security.ts';
import { isR2Configured, uploadApkObject } from '../server/storage.ts';

async function main() {
  if (!isR2Configured()) {
    throw new Error(
      'Cloudflare R2 credentials (R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET_NAME) are required.'
    );
  }

  await initDatabase();

  const localApks = await dbClient.queryAll<{
    id: number;
    stored_filename: string;
    sha256_hash: string;
    storage_provider: string;
  }>("SELECT id, stored_filename, sha256_hash, storage_provider FROM apk_files WHERE storage_provider = 'local'");

  console.log(`Found ${localApks.length} local APK record(s) to migrate to Cloudflare R2.`);

  for (const row of localApks) {
    const localPath = resolveSafeChildPath(APK_UPLOAD_DIR, row.stored_filename);
    if (!fs.existsSync(localPath)) {
      throw new Error(`Local APK missing for id=${row.id}: ${localPath}`);
    }

    const actualSha = await computeFileSha256(localPath);
    if (actualSha !== row.sha256_hash) {
      throw new Error(`SHA-256 mismatch for ${row.stored_filename}: expected ${row.sha256_hash}, got ${actualSha}`);
    }

    const uploaded = await uploadApkObject(localPath, row.stored_filename, actualSha);
    await dbClient.execute(
      'UPDATE apk_files SET storage_provider = ?, r2_key = ? WHERE id = ?',
      [uploaded.storageProvider, uploaded.r2Key, Number(row.id)]
    );
    console.log(`Migrated ${row.stored_filename} -> ${uploaded.r2Key} (SHA-256 verified)`);
  }

  console.log('APK migration to Cloudflare R2 complete. Local files preserved as backup.');
  await closeDatabase();
}

main().catch((err) => {
  console.error('R2 APK migration failed:', err);
  process.exit(1);
});
