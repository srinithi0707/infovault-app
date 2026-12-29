import assert from 'node:assert/strict';
import test from 'node:test';

const BASE = process.env.TEST_BASE_URL || 'http://localhost:4000';

async function api(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });
  const body = await res.json().catch(() => ({}));
  return { res, body };
}

test('Health check & HTTP security headers', async () => {
  const { res, body } = await api('/api/health');
  assert.equal(res.status, 200);
  assert.equal(body.ok, true);
  assert.equal(body.sqlite, true);
  assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(res.headers.get('x-frame-options'), 'DENY');
});

test('Auth: register, duplicate rejection, validation, login, profile update, OTP, refresh rotation & logout revocation', async () => {
  const suffix = `${Date.now()}${Math.floor(Math.random() * 1000)}`;
  const phone = `98${suffix.slice(-8)}`;
  const email = `test_${suffix}@storemate.in`;
  const password = 'TestPass@2026';

  // Invalid email
  const badEmail = await api('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      fullName: 'Bad Email User',
      phone: `97${suffix.slice(-8)}`,
      email: 'not-an-email',
      password,
    }),
  });
  assert.equal(badEmail.res.status, 400);

  // Invalid phone
  const badPhone = await api('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      fullName: 'Bad Phone User',
      phone: '12345',
      email: `p_${email}`,
      password,
    }),
  });
  assert.equal(badPhone.res.status, 400);

  // Successful registration
  const reg = await api('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      fullName: 'Test StoreMate User',
      phone,
      email,
      password,
      district: 'Tiruppur',
      city: 'Udumalpet',
    }),
  });
  assert.equal(reg.res.status, 201);
  assert.ok(reg.body.token);
  assert.ok(reg.body.refreshToken);

  // Duplicate registration prevented
  const dup = await api('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      fullName: 'Duplicate User',
      phone,
      email,
      password,
    }),
  });
  assert.equal(dup.res.status, 409);

  // Incorrect password login
  const wrongLogin = await api('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ identifier: phone, password: 'WrongPassword!' }),
  });
  assert.equal(wrongLogin.res.status, 401);

  // Valid login
  const login = await api('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ identifier: phone, password }),
  });
  assert.equal(login.res.status, 200);
  const accessToken = login.body.token;
  const refreshToken = login.body.refreshToken;
  assert.ok(accessToken);
  assert.ok(refreshToken);

  // Profile update
  const prof = await api('/api/auth/profile', {
    method: 'PUT',
    headers: { Authorization: `Bearer ${accessToken}` },
    body: JSON.stringify({
      fullName: 'Updated StoreMate User',
      city: 'Palladam',
    }),
  });
  assert.equal(prof.res.status, 200);
  assert.equal(prof.body.user.fullName, 'Updated StoreMate User');

  // OTP send, cooldown, wrong OTP, verify OTP
  const otpSend = await api('/api/auth/send-otp', {
    method: 'POST',
    body: JSON.stringify({ identifier: phone, purpose: 'verify' }),
  });
  assert.equal(otpSend.res.status, 200);
  assert.ok(otpSend.body.testOtp);

  const otpCooldown = await api('/api/auth/send-otp', {
    method: 'POST',
    body: JSON.stringify({ identifier: phone, purpose: 'verify' }),
  });
  assert.equal(otpCooldown.res.status, 429);

  const otpWrong = await api('/api/auth/verify-otp', {
    method: 'POST',
    body: JSON.stringify({ identifier: phone, otp: '000000', purpose: 'verify' }),
  });
  assert.equal(otpWrong.res.status, 400);

  const otpOk = await api('/api/auth/verify-otp', {
    method: 'POST',
    body: JSON.stringify({ identifier: phone, otp: otpSend.body.testOtp, purpose: 'verify' }),
  });
  assert.equal(otpOk.res.status, 200);
  assert.equal(otpOk.body.verified, true);

  // Refresh token rotation
  const refreshed = await api('/api/auth/refresh', {
    method: 'POST',
    body: JSON.stringify({ refreshToken }),
  });
  assert.equal(refreshed.res.status, 200);
  assert.ok(refreshed.body.token);
  assert.ok(refreshed.body.refreshToken);
  assert.notEqual(refreshed.body.refreshToken, refreshToken);

  // Old refresh token rejected
  const reuseOldRt = await api('/api/auth/refresh', {
    method: 'POST',
    body: JSON.stringify({ refreshToken }),
  });
  assert.equal(reuseOldRt.res.status, 401);

  // Logout & token revocation
  const logout = await api('/api/auth/logout', {
    method: 'POST',
    headers: { Authorization: `Bearer ${refreshed.body.token}` },
    body: JSON.stringify({ refreshToken: refreshed.body.refreshToken }),
  });
  assert.equal(logout.res.status, 200);

  const revokedMe = await api('/api/auth/me', {
    headers: { Authorization: `Bearer ${refreshed.body.token}` },
  });
  assert.equal(revokedMe.res.status, 401);

  // Customer cannot access Admin APIs
  const unauthAdmin = await api('/api/admin/overview', {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  assert.equal(unauthAdmin.res.status, 401);
});

test('Locations & City-Wide Nearby APIs', async () => {
  const states = await api('/api/locations/states');
  assert.equal(states.res.status, 200);
  assert.equal(states.body.states[0].name, 'Tamil Nadu');

  const districts = await api('/api/locations/districts?stateId=tn');
  assert.equal(districts.res.status, 200);
  assert.ok(districts.body.districts.length >= 38);

  const cities = await api('/api/locations/cities?districtName=Tiruppur');
  assert.equal(cities.res.status, 200);
  assert.ok(cities.body.cities.some((c) => c.name === 'Udumalpet'));

  const nearby = await api('/api/nearby/providers?categoryId=ambulance&city=Udumalpet');
  assert.equal(nearby.res.status, 200);
  assert.ok(Array.isArray(nearby.body.providers));
});

test('Test Mode Payment & Cloudinary Signature Validation', async () => {
  const suffix = `${Date.now()}${Math.floor(Math.random() * 1000)}`;
  const reg = await api('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      fullName: 'Payment Tester',
      phone: `96${suffix.slice(-8)}`,
      email: `pay_${suffix}@storemate.in`,
      password: 'PayUser@123',
    }),
  });
  assert.equal(reg.res.status, 201);
  const token = reg.body.token;

  const paySuccess = await api('/api/membership-system/demo-payment', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({
      planId: 'vip_test',
      planName: 'VIP Test Plan',
      category: 'VIP',
      amountInr: 2000,
      validityDays: 365,
      simulatedStatus: 'Success',
    }),
  });
  assert.equal(paySuccess.res.status, 200);
  assert.equal(paySuccess.body.isTestMode, true);
  assert.equal(paySuccess.body.payment.paymentStatus, 'Success');

  const badMime = await api('/api/media/cloudinary-signature', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({ folder: 'profiles', mimeType: 'application/pdf', fileSizeBytes: 1024 }),
  });
  assert.equal(badMime.res.status, 400);

  const sig = await api('/api/media/cloudinary-signature', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({ folder: 'profiles', mimeType: 'image/jpeg', fileSizeBytes: 102400 }),
  });
  assert.equal(sig.res.status, 200);
  assert.ok(sig.body.signature);
  assert.equal(sig.body.apiSecret, undefined);
});
