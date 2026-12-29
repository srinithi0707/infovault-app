import { createAuthClient } from '@neon/auth';
import assert from 'node:assert/strict';

const NEON_AUTH_URL =
  process.env.NEON_AUTH_BASE_URL ||
  'https://ep-empty-hat-be8u7b2w.neonauth.c-9.us-east-2.aws.neon.tech/neondb/auth';

// Intercept globalThis.fetch in Node to persist Set-Cookie and Origin like a browser
const origFetch = globalThis.fetch;
const cookieJar = new Map();

globalThis.fetch = async (input, init = {}) => {
  const headers = new Headers(init.headers || {});
  if (!headers.has('Origin')) {
    headers.set('Origin', 'http://localhost:8081');
  }
  if (cookieJar.size > 0) {
    const cookieHeader = Array.from(cookieJar.entries())
      .map(([k, v]) => `${k}=${v}`)
      .join('; ');
    headers.set('Cookie', cookieHeader);
  }
  const res = await origFetch(input, { ...init, headers });
  const setCookies =
    typeof res.headers.getSetCookie === 'function'
      ? res.headers.getSetCookie()
      : [];
  for (const raw of setCookies) {
    const [pair] = raw.split(';');
    const eqIdx = pair.indexOf('=');
    if (eqIdx > 0) {
      cookieJar.set(pair.slice(0, eqIdx).trim(), pair.slice(eqIdx + 1).trim());
    }
  }
  return res;
};

const authClient = createAuthClient(NEON_AUTH_URL);

async function main() {
  const suffix = Date.now();
  const testEmail = `storemate.test.${suffix}@example.com`;
  const testName = `StoreMate Test ${suffix}`;
  const testPassword = `TestPass!${suffix}`;

  console.log('1. Signing up test user via @neon/auth:', testEmail);
  const signUpRes = await authClient.signUp.email({
    email: testEmail,
    password: testPassword,
    name: testName,
  });

  if (signUpRes.error) {
    throw new Error(
      `Sign-up failed: ${signUpRes.error.message || JSON.stringify(signUpRes.error)}`
    );
  }
  assert.ok(signUpRes.data?.user?.id, 'Expected created user ID');
  console.log('✓ Signed up user ID:', signUpRes.data.user.id);

  console.log('2. Reading current user back via authClient.getSession()...');
  const sessionRes = await authClient.getSession();
  if (sessionRes.error) {
    throw new Error(`getSession failed: ${sessionRes.error.message}`);
  }
  assert.equal(sessionRes.data?.user?.email, testEmail);
  assert.equal(sessionRes.data?.user?.name, testName);
  console.log('✓ Current user verified from Neon Auth session:', {
    id: sessionRes.data.user.id,
    email: sessionRes.data.user.email,
    name: sessionRes.data.user.name,
  });
}

main().catch((err) => {
  console.error('Neon Auth test failed:', err.message);
  process.exit(1);
});
