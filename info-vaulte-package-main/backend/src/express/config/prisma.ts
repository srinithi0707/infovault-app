import { promises as dnsPromises } from 'dns';
import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as {
  storematePrisma?: PrismaClient;
};

const TRANSIENT_CODES = new Set(['P1001', 'P1002', 'P1008', 'P1017', 'P2024']);

function isTransientDbError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const code = (err as { code?: string }).code;
  if (code && TRANSIENT_CODES.has(code)) return true;
  const msg = String((err as { message?: string }).message || '');
  return (
    msg.includes("Can't reach database server") ||
    msg.includes('ConnectionReset') ||
    msg.includes('10054') ||
    msg.includes('Server has closed the connection') ||
    msg.includes('Timed out fetching a new connection') ||
    msg.includes('Response from the Engine was empty') ||
    msg.includes('Engine is not yet connected') ||
    msg.includes('Engine has already exited')
  );
}

let connectPromise: Promise<void> | null = null;
let rawBaseClient: PrismaClient | null = null;

async function ensureConnected(): Promise<void> {
  if (!rawBaseClient) return;
  if (!connectPromise) {
    connectPromise = rawBaseClient.$connect().finally(() => {
      connectPromise = null;
    });
  }
  await connectPromise;
}

function createResilientPrisma(datasourceUrl?: string) {
  const base = new PrismaClient({
    ...(datasourceUrl ? { datasources: { db: { url: datasourceUrl } } } : {}),
    log: [
      { emit: 'event', level: 'error' },
      ...(process.env.NODE_ENV === 'development'
        ? [{ emit: 'stdout' as const, level: 'warn' as const }]
        : []),
    ],
  });
  rawBaseClient = base;

  base.$on('error', (e) => {
    const msg = String(e?.message || '');
    if (
      msg.includes('ConnectionReset') ||
      msg.includes('10054') ||
      msg.includes('Server has closed the connection') ||
      msg.includes("Can't reach database server") ||
      msg.includes('Timed out fetching a new connection') ||
      msg.includes('Response from the Engine was empty') ||
      msg.includes('Engine is not yet connected')
    ) {
      return;
    }
    console.error('[Prisma Error]', msg);
  });

  return base.$extends({
    query: {
      $allModels: {
        async $allOperations({ args, query }) {
          const delays = [400, 1000, 2000];
          let lastErr: unknown;
          for (let attempt = 0; attempt <= delays.length; attempt++) {
            try {
              return await query(args);
            } catch (err) {
              lastErr = err;
              if (!isTransientDbError(err) || attempt === delays.length) {
                throw err;
              }
              await new Promise((r) => setTimeout(r, delays[attempt]));
              await ensureConnected().catch(() => {});
            }
          }
          throw lastErr;
        },
      },
    },
  }) as unknown as PrismaClient;
}

let activePrisma: PrismaClient =
  globalForPrisma.storematePrisma || createResilientPrisma();

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.storematePrisma = activePrisma;
}

export const prisma = new Proxy({} as PrismaClient, {
  get(_target, prop) {
    const val = (activePrisma as unknown as Record<PropertyKey, unknown>)[prop];
    return typeof val === 'function' ? val.bind(activePrisma) : val;
  },
});

let dnsFallbackPromise: Promise<boolean> | null = null;
let dnsFallbackApplied = false;

async function tryApplyDnsFallback(force = false): Promise<boolean> {
  if (dnsFallbackApplied) return false;
  if (dnsFallbackPromise) return dnsFallbackPromise;

  dnsFallbackPromise = (async () => {
    const rawUrl = process.env.DATABASE_URL;
    if (!rawUrl) return false;
    try {
      const parsed = new URL(rawUrl);
      const originalHost = parsed.hostname;
      if (!originalHost || /^\d+\.\d+\.\d+\.\d+$/.test(originalHost)) {
        return false;
      }

      if (!force) {
        try {
          await dnsPromises.lookup(originalHost);
          return false;
        } catch {
          // Local OS DNS failed; resolve via public DNS (8.8.8.8 / 1.1.1.1)
        }
      }

      const resolver = new dnsPromises.Resolver();
      resolver.setServers(['8.8.8.8', '1.1.1.1']);
      const ips = await resolver.resolve4(originalHost);
      if (!ips || ips.length === 0) return false;

      parsed.hostname = ips[0];
      if (originalHost.endsWith('.neon.tech')) {
        const endpointId = originalHost.split('.')[0];
        const existingOpts = parsed.searchParams.get('options') || '';
        if (endpointId && !existingOpts.includes('endpoint=')) {
          parsed.searchParams.set(
            'options',
            existingOpts
              ? `${existingOpts} endpoint=${endpointId}`
              : `endpoint=${endpointId}`
          );
        }
      }

      const oldBase = rawBaseClient;
      const nextClient = createResilientPrisma(parsed.toString());
      activePrisma = nextClient;
      if (process.env.NODE_ENV !== 'production') {
        globalForPrisma.storematePrisma = nextClient;
      }
      dnsFallbackApplied = true;
      if (oldBase) {
        void oldBase.$disconnect().catch(() => {});
      }
      console.log(
        `[Prisma] Applied public DNS fallback for ${originalHost} -> ${ips[0]}`
      );
      return true;
    } catch {
      return false;
    } finally {
      dnsFallbackPromise = null;
    }
  })();

  return dnsFallbackPromise;
}

export async function warmDatabaseConnection(): Promise<void> {
  await tryApplyDnsFallback(false);
  const delays = [1000, 1500, 2500, 4000];
  for (let i = 0; i <= delays.length; i++) {
    try {
      await ensureConnected();
      await activePrisma.$queryRaw`SELECT 1`;
      return;
    } catch (err) {
      await tryApplyDnsFallback(true);
      if (i === delays.length) {
        console.warn(
          '[Prisma] Database warm-up failed after retries:',
          err instanceof Error ? err.message : String(err),
        );
        return;
      }
      await new Promise((r) => setTimeout(r, delays[i]));
    }
  }
}
