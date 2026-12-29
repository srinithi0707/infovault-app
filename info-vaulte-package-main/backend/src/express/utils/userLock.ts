const locks = new Map<string, Promise<void>>();

/**
 * Serializes async operations sharing the same key within this Node process
 * to prevent concurrent double-submit race conditions.
 */
export async function withUserLock<T>(key: string, fn: () => Promise<T>): Promise<T> {
  const prev = locks.get(key) || Promise.resolve();
  let release!: () => void;
  const next = new Promise<void>((resolve) => {
    release = resolve;
  });
  locks.set(key, next);
  await prev;
  try {
    return await fn();
  } finally {
    release();
    if (locks.get(key) === next) {
      locks.delete(key);
    }
  }
}
