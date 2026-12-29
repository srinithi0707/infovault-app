import { Platform } from 'react-native';
import type { createAuthClient as CreateAuthClientFn } from '@neon/auth';

const NEON_AUTH_URL = (
  process.env.EXPO_PUBLIC_NEON_AUTH_URL ||
  'https://ep-empty-hat-be8u7b2w.neonauth.c-9.us-east-2.aws.neon.tech/neondb/auth'
).replace(/\/+$/, '');

interface BetterAuthWebClient {
  signUp: {
    email: (input: {
      name: string;
      email: string;
      password: string;
    }) => Promise<{ data?: any; error?: { message?: string } | null }>;
  };
  signIn: {
    email: (input: {
      email: string;
      password: string;
    }) => Promise<{ data?: any; error?: { message?: string } | null }>;
  };
  getSession: () => Promise<{ data?: any; error?: { message?: string } | null }>;
  signOut: () => Promise<unknown>;
}

let webClient: BetterAuthWebClient | null = null;
let nativeSessionToken = '';

function getWebAuthClient(): BetterAuthWebClient | null {
  if (Platform.OS !== 'web') return null;
  if (!webClient) {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { createAuthClient } = require('@neon/auth') as {
      createAuthClient: typeof CreateAuthClientFn;
    };
    webClient = createAuthClient(NEON_AUTH_URL) as unknown as BetterAuthWebClient;
  }
  return webClient;
}

export async function signUpWithNeonEmail(input: {
  name: string;
  email: string;
  password: string;
}) {
  const client = getWebAuthClient();
  if (client) {
    const result = await client.signUp.email({
      name: input.name.trim(),
      email: input.email.trim().toLowerCase(),
      password: input.password,
    });
    if (result.error) {
      throw new Error(result.error.message || 'Email sign-up failed.');
    }
    return result.data;
  }

  const res = await fetch(`${NEON_AUTH_URL}/sign-up/email`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Origin: 'http://localhost:8081',
    },
    body: JSON.stringify({
      name: input.name.trim(),
      email: input.email.trim().toLowerCase(),
      password: input.password,
    }),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(body?.message || body?.error || 'Email sign-up failed.');
  }
  if (body?.token) {
    nativeSessionToken = body.token;
  }
  return body;
}

export async function signInWithNeonEmail(input: {
  email: string;
  password: string;
}) {
  const client = getWebAuthClient();
  if (client) {
    const result = await client.signIn.email({
      email: input.email.trim().toLowerCase(),
      password: input.password,
    });
    if (result.error) {
      throw new Error(result.error.message || 'Email sign-in failed.');
    }
    return result.data;
  }

  const res = await fetch(`${NEON_AUTH_URL}/sign-in/email`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Origin: 'http://localhost:8081',
    },
    body: JSON.stringify({
      email: input.email.trim().toLowerCase(),
      password: input.password,
    }),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(body?.message || body?.error || 'Email sign-in failed.');
  }
  if (body?.token) {
    nativeSessionToken = body.token;
  }
  return body;
}

export async function getNeonSession() {
  const client = getWebAuthClient();
  if (client) {
    const result = await client.getSession();
    if (result.error) {
      throw new Error(result.error.message || 'Unable to fetch session.');
    }
    return result.data;
  }

  const res = await fetch(`${NEON_AUTH_URL}/get-session`, {
    headers: {
      Origin: 'http://localhost:8081',
      ...(nativeSessionToken
        ? { Authorization: `Bearer ${nativeSessionToken}` }
        : {}),
    },
  });
  if (!res.ok) return null;
  return res.json().catch(() => null);
}

export async function signOutNeon() {
  const client = getWebAuthClient();
  if (client) {
    await client.signOut();
    return;
  }
  nativeSessionToken = '';
}
