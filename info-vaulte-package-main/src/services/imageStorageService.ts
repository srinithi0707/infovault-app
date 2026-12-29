import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';

const DB_NAME = 'storemate_images_db';
const DB_VERSION = 1;
const STORE_NAME = 'images';
const IDB_PREFIX = 'idb://';
const NATIVE_IMAGE_PREFIX = 'storemate_img_';

const memoryCache = new Map<string, string>();

const hasIndexedDB = (): boolean => {
  try {
    return typeof window !== 'undefined' && typeof window.indexedDB !== 'undefined';
  } catch {
    return false;
  }
};

function openImageDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = window.indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error || new Error('Unable to open IndexedDB'));
  });
}

function generateImageId(): string {
  return `img_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

export function isImageRef(uri?: string | null): boolean {
  return Boolean(uri && uri.startsWith(IDB_PREFIX));
}

async function blobUriToDataUrl(uri: string): Promise<string> {
  const response = await fetch(uri);
  const blob = await response.blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Failed to convert image blob to data URL'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read image blob'));
    reader.readAsDataURL(blob);
  });
}

/**
 * Persists an uploaded image in IndexedDB (on web) and returns a compact `idb://<id>` reference
 * so large Base64 payloads are never written to localStorage.
 */
export async function saveImage(uri: string | null | undefined): Promise<string | null> {
  if (!uri) return null;
  const trimmed = uri.trim();
  if (!trimmed) return null;

  // Already an IndexedDB reference or remote URL
  if (trimmed.startsWith(IDB_PREFIX) || /^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }

  let dataToStore = trimmed;
  if (hasIndexedDB() && trimmed.startsWith('blob:')) {
    try {
      dataToStore = await blobUriToDataUrl(trimmed);
    } catch {
      dataToStore = trimmed;
    }
  }

  const id = generateImageId();
  const ref = `${IDB_PREFIX}${id}`;
  memoryCache.set(ref, dataToStore);

  if (hasIndexedDB()) {
    const db = await openImageDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.put({ id, dataUrl: dataToStore, createdAt: Date.now() });
      tx.oncomplete = () => resolve();
      tx.onerror = () =>
        reject(tx.error || new Error('Failed to store image in IndexedDB'));
    });
    return ref;
  }

  // Native fallback: keep file:// URI directly, or store data URI in AsyncStorage
  if (trimmed.startsWith('file://') || trimmed.startsWith('content://')) {
    return trimmed;
  }

  await AsyncStorage.setItem(`${NATIVE_IMAGE_PREFIX}${id}`, dataToStore);
  return ref;
}

/**
 * Resolves an `idb://<id>` reference back to a displayable image URI.
 */
export async function loadImage(ref: string | null | undefined): Promise<string | null> {
  if (!ref) return null;
  if (!ref.startsWith(IDB_PREFIX)) return ref;

  const cached = memoryCache.get(ref);
  if (cached) return cached;

  const id = ref.slice(IDB_PREFIX.length);

  if (hasIndexedDB()) {
    try {
      const db = await openImageDb();
      const record = await new Promise<{ dataUrl?: string } | undefined>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const store = tx.objectStore(STORE_NAME);
        const req = store.get(id);
        req.onsuccess = () => resolve(req.result as { dataUrl?: string } | undefined);
        req.onerror = () => reject(req.error);
      });
      if (record?.dataUrl) {
        memoryCache.set(ref, record.dataUrl);
        return record.dataUrl;
      }
      return null;
    } catch {
      return null;
    }
  }

  try {
    const stored = await AsyncStorage.getItem(`${NATIVE_IMAGE_PREFIX}${id}`);
    if (stored) {
      memoryCache.set(ref, stored);
      return stored;
    }
  } catch {
    // ignore
  }
  return null;
}

/**
 * Deletes a stored image from IndexedDB / AsyncStorage when replaced or profile is deleted.
 */
export async function deleteImage(ref: string | null | undefined): Promise<void> {
  if (!ref || !ref.startsWith(IDB_PREFIX)) return;
  memoryCache.delete(ref);
  const id = ref.slice(IDB_PREFIX.length);

  if (hasIndexedDB()) {
    try {
      const db = await openImageDb();
      await new Promise<void>((resolve) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).delete(id);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      });
    } catch {
      // ignore
    }
    return;
  }

  try {
    await AsyncStorage.removeItem(`${NATIVE_IMAGE_PREFIX}${id}`);
  } catch {
    // ignore
  }
}

/**
 * React hook that resolves `idb://` image refs from IndexedDB for display in `<Image />`.
 */
export function useResolvedImage(ref: string | null | undefined): string | null {
  const syncValue = !ref
    ? null
    : !ref.startsWith(IDB_PREFIX)
      ? ref
      : memoryCache.get(ref) || null;

  const [asyncResult, setAsyncResult] = useState<{
    ref: string;
    uri: string | null;
  } | null>(null);

  useEffect(() => {
    let active = true;
    if (!ref || !ref.startsWith(IDB_PREFIX) || memoryCache.get(ref)) {
      return;
    }
    loadImage(ref).then((uri) => {
      if (active) setAsyncResult({ ref, uri });
    });
    return () => {
      active = false;
    };
  }, [ref]);

  if (syncValue !== null) return syncValue;
  if (ref && asyncResult?.ref === ref) return asyncResult.uri;
  return null;
}
