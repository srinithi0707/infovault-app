const TRANSIENT_CODES = new Set([
  'ECONNRESET',
  'ETIMEDOUT',
  'ECONNREFUSED',
  'EPIPE',
  'EAI_AGAIN',
  'ENOTFOUND',
  'UND_ERR_SOCKET',
  'UND_ERR_CONNECT_TIMEOUT',
]);

function isTransientFetchError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const e = err as { message?: string; code?: string; cause?: { code?: string; message?: string } };
  const code = e.code || e.cause?.code || '';
  if (TRANSIENT_CODES.has(code)) return true;
  const msg = `${e.message || ''} ${e.cause?.message || ''}`.toLowerCase();
  return (
    msg.includes('fetch failed') ||
    msg.includes('econnreset') ||
    msg.includes('etimedout') ||
    msg.includes('socket hang up')
  );
}

export async function fetchWithRetry(
  url: string,
  buildInit: () => RequestInit,
  options: { retries?: number; timeoutMs?: number } = {}
): Promise<Response> {
  const retries = options.retries ?? 3;
  const timeoutMs = options.timeoutMs ?? 25000;

  let lastError: unknown;
  for (let attempt = 0; attempt < retries; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const init = buildInit();
      const headers = new Headers(init.headers);
      if (!headers.has('Connection')) {
        headers.set('Connection', 'close');
      }
      const res = await fetch(url, {
        ...init,
        headers,
        signal: controller.signal,
      });
      clearTimeout(timer);
      return res;
    } catch (err) {
      clearTimeout(timer);
      lastError = err;
      const isLast = attempt >= retries - 1;
      if (isLast || !isTransientFetchError(err)) {
        throw err;
      }
      const delayMs = 300 * Math.pow(2, attempt);
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }

  throw lastError;
}
