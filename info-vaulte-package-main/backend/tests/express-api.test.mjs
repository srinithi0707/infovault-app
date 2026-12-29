import assert from 'node:assert/strict';
import http from 'node:http';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { createApp } = require('../dist/express/server.js');
const { prisma } = require('../dist/express/config/prisma.js');

const app = createApp();
const server = http.createServer(app);

let baseUrl = '';
const uniqueSuffix = Date.now().toString().slice(-6);
const testPhone = `+919876${uniqueSuffix}`;
const testUsername = `sm_test_${uniqueSuffix}`;
const testPassword = 'Password123!';

async function api(path, options = {}) {
  const res = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });
  const body = await res.json().catch(() => ({}));
  return { status: res.status, body };
}

async function runTests() {
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const addr = server.address();
  baseUrl = `http://127.0.0.1:${addr.port}/api`;

  let createdUserId = null;
  let accessToken = '';
  let refreshToken = '';

  try {
    // 1. Health check
    const health = await api('/health');
    assert.equal(health.status, 200);
    assert.equal(health.body.status, 'ok');
    assert.equal(health.body.database, 'connected');
    console.log('✓ Health & PostgreSQL connected');

    // 2. Register user
    const reg = await api('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        fullName: 'Aravind Test User',
        phoneNumber: testPhone,
        username: testUsername,
        password: testPassword,
        confirmPassword: testPassword,
      }),
    });
    assert.equal(reg.status, 201);
    assert.ok(reg.body.user?.id);
    assert.ok(reg.body.accessToken);
    assert.ok(reg.body.refreshToken);
    assert.equal(reg.body.user.passwordHash, undefined);
    createdUserId = reg.body.user.id;
    accessToken = reg.body.accessToken;
    refreshToken = reg.body.refreshToken;
    console.log('✓ User registration & passwordHash omitted');

    // 3. Duplicate phone prevention
    const dupPhone = await api('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        fullName: 'Another User',
        phoneNumber: testPhone,
        username: `${testUsername}_other`,
        password: testPassword,
        confirmPassword: testPassword,
      }),
    });
    assert.equal(dupPhone.status, 409);
    console.log('✓ Duplicate phone prevented (409)');

    // 4. Duplicate username prevention
    const dupUser = await api('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        fullName: 'Another User',
        phoneNumber: `+919877${uniqueSuffix}`,
        username: testUsername,
        password: testPassword,
        confirmPassword: testPassword,
      }),
    });
    assert.equal(dupUser.status, 409);
    console.log('✓ Duplicate username prevented (409)');

    // 5. Login & /me & refresh
    const login = await api('/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        identifier: testUsername,
        password: testPassword,
      }),
    });
    assert.equal(login.status, 200);
    accessToken = login.body.accessToken;
    refreshToken = login.body.refreshToken;

    const me = await api('/auth/me', {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    assert.equal(me.status, 200);
    assert.equal(me.body.user.username, testUsername);

    const ref = await api('/auth/refresh', {
      method: 'POST',
      body: JSON.stringify({ refreshToken }),
    });
    assert.equal(ref.status, 200);
    accessToken = ref.body.accessToken;
    refreshToken = ref.body.refreshToken;
    console.log('✓ Login, /me, and refresh token rotation');

    // 6. Create Business Profile (1 per user)
    const createBiz = await api('/business-profile', {
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken}` },
      body: JSON.stringify({
        businessName: `Sri Test Shop ${uniqueSuffix}`,
        businessCategory: 'Shop',
        subCategory: 'Electronics',
        description: 'Quality electronics and accessories in Coimbatore.',
        contactNumber: testPhone,
        address: '100 Cross Cut Road',
        district: 'Coimbatore',
        locality: 'Gandhipuram',
      }),
    });
    assert.equal(createBiz.status, 201);
    assert.equal(createBiz.body.businessProfile.category, 'shops');
    assert.equal(createBiz.body.businessProfile.publicationStatus, 'PUBLISHED');

    // 7. Duplicate Business Profile prevented (1 per account)
    const dupBiz = await api('/business-profile', {
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken}` },
      body: JSON.stringify({
        businessName: `Second Shop ${uniqueSuffix}`,
        businessCategory: 'Services',
        category: 'services',
        subCategory: 'DJ Services',
        description: 'Second business profile should be rejected.',
        contactNumber: testPhone,
        district: 'Coimbatore',
      }),
    });
    assert.equal(dupBiz.status, 409);
    const myBizList = await api('/business-profile/my-list', {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    assert.equal(myBizList.status, 200);
    assert.equal(myBizList.body.businessProfiles.length, 1);
    console.log('✓ Business profile 1-per-account enforced (409) & listed via /my-list');

    // 8. Create Portfolio Profile for same user (allowed!)
    const createPort = await api('/portfolio-profile', {
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken}` },
      body: JSON.stringify({
        fullName: `Karthik Dev ${uniqueSuffix}`,
        profession: 'Software Developer',
        description: 'Full stack React Native & Node.js engineer.',
        contactNumber: testPhone,
        location: 'RS Puram, Coimbatore',
        district: 'Coimbatore',
        locality: 'RS Puram',
        portfolioDetails: {
          skills: ['TypeScript', 'React Native', 'PostgreSQL'],
          experience: '5 years',
        },
      }),
    });
    assert.equal(createPort.status, 201);
    assert.equal(createPort.body.portfolioProfile.category, 'IT Professionals');

    // 9. Student Portfolio allowed (1 Professional + 1 Student), duplicate Student rejected (409)
    const stuPort = await api('/portfolio-profile', {
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken}` },
      body: JSON.stringify({
        portfolioType: 'student',
        fullName: `Student Portfolio ${uniqueSuffix}`,
        profession: 'Computer Science Student',
        description: 'Final year engineering student portfolio.',
        contactNumber: testPhone,
        location: 'Chennai',
        district: 'Chennai',
      }),
    });
    assert.equal(stuPort.status, 201);
    const dupStuPort = await api('/portfolio-profile', {
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken}` },
      body: JSON.stringify({
        portfolioType: 'student',
        fullName: 'Duplicate Student',
        profession: 'Student',
        description: 'Second student portfolio should be rejected.',
        contactNumber: testPhone,
        location: 'Chennai',
        district: 'Chennai',
      }),
    });
    assert.equal(dupStuPort.status, 409);
    const myPortList = await api('/portfolio-profile/my-list', {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    assert.equal(myPortList.status, 200);
    assert.equal(myPortList.body.portfolioProfiles.length, 2);
    console.log('✓ 1 Professional + 1 Student portfolio enforced (409 on duplicate)');

    // 10. Home dynamic endpoints & category filtering
    const homeShops = await api('/home/categories/shops?district=Coimbatore');
    assert.equal(homeShops.status, 200);
    assert.ok(
      homeShops.body.businesses.some(
        (b) => b.id === createBiz.body.businessProfile.id
      )
    );

    const homePorts = await api('/home/portfolios?district=Coimbatore');
    assert.equal(homePorts.status, 200);
    assert.ok(
      homePorts.body.portfolios.some(
        (p) => p.id === createPort.body.portfolioProfile.id
      )
    );

    // 11. Edit Business Profile & verify unpublished hides from public Home
    const unpub = await api(`/business-profile/${createBiz.body.businessProfile.id}`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${accessToken}` },
      body: JSON.stringify({ publicationStatus: 'DRAFT' }),
    });
    assert.equal(unpub.status, 200);

    const homeShopsAfterUnpub = await api('/home/categories/shops?district=Coimbatore');
    assert.equal(
      homeShopsAfterUnpub.body.businesses.some(
        (b) => b.id === createBiz.body.businessProfile.id
      ),
      false
    );
    console.log('✓ Home dynamic endpoints & unpublished profile filtering');

    // 12. Account History
    const hist = await api('/account-history', {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    assert.equal(hist.status, 200);
    assert.ok(hist.body.history.length >= 4);
    console.log('✓ Account history recorded');

    // 13. Logout
    const logout = await api('/auth/logout', {
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken}` },
      body: JSON.stringify({ refreshToken }),
    });
    assert.equal(logout.status, 200);
    console.log('✓ Logout cleared session');

    console.log('\nALL BACKEND INTEGRATION TESTS PASSED!');
  } finally {
    if (createdUserId) {
      await prisma.appUser.delete({ where: { id: createdUserId } }).catch(() => {});
    }
    await prisma.$disconnect();
    server.close();
  }
}

runTests().catch((err) => {
  console.error('TEST FAILED:', err);
  process.exit(1);
});
