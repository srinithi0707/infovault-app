import crypto from 'node:crypto';

function genId(prefix) {
  return `${prefix}_${Date.now().toString(36)}_${crypto.randomBytes(4).toString('hex')}`;
}

function safeJsonParse(raw, fallback) {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function getActor(req, verifyToken) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  if (!token) return null;
  try {
    return verifyToken(token);
  } catch {
    return null;
  }
}

function haversineKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * 100) / 100;
}

export function ensureMembershipSystemTables(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS "MembershipPlanConfig" (
      "id" TEXT PRIMARY KEY,
      "module" TEXT NOT NULL,
      "tier" TEXT NOT NULL,
      "name" TEXT NOT NULL,
      "priceInr" INTEGER NOT NULL,
      "upgradePriceInr" INTEGER,
      "totalValueInr" INTEGER,
      "maxPosts" INTEGER,
      "validityDays" INTEGER NOT NULL DEFAULT 365,
      "allowsReviews" INTEGER NOT NULL DEFAULT 0,
      "allowsEPage" INTEGER NOT NULL DEFAULT 1,
      "isActive" INTEGER NOT NULL DEFAULT 1,
      "updatedAt" TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS "MembershipSubscription" (
      "id" TEXT PRIMARY KEY,
      "userId" TEXT NOT NULL,
      "module" TEXT NOT NULL,
      "planId" TEXT NOT NULL REFERENCES "MembershipPlanConfig"("id"),
      "tier" TEXT NOT NULL,
      "status" TEXT NOT NULL DEFAULT 'PENDING',
      "amountPaidInr" INTEGER NOT NULL DEFAULT 0,
      "startsAt" TEXT,
      "expiresAt" TEXT,
      "ePageSlug" TEXT,
      "createdAt" TEXT NOT NULL,
      "updatedAt" TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS "PaymentRecord" (
      "id" TEXT PRIMARY KEY,
      "userId" TEXT NOT NULL,
      "subscriptionId" TEXT,
      "membershipType" TEXT NOT NULL,
      "planId" TEXT NOT NULL,
      "planType" TEXT NOT NULL,
      "amountInr" INTEGER NOT NULL,
      "paymentDate" TEXT NOT NULL,
      "expiryDate" TEXT,
      "paymentStatus" TEXT NOT NULL DEFAULT 'Pending',
      "razorpayOrderId" TEXT UNIQUE,
      "razorpayPaymentId" TEXT UNIQUE,
      "createdAt" TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS "PortfolioProfile" (
      "id" TEXT PRIMARY KEY,
      "userId" TEXT NOT NULL UNIQUE,
      "fullName" TEXT NOT NULL,
      "professionalTitle" TEXT NOT NULL,
      "profileImage" TEXT,
      "aboutMe" TEXT NOT NULL,
      "skillsJson" TEXT,
      "education" TEXT,
      "experience" TEXT,
      "phone" TEXT NOT NULL,
      "email" TEXT NOT NULL,
      "socialLinksJson" TEXT,
      "district" TEXT NOT NULL,
      "locality" TEXT,
      "latitude" REAL DEFAULT 11.0168,
      "longitude" REAL DEFAULT 76.9558,
      "createdAt" TEXT NOT NULL,
      "updatedAt" TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS "PortfolioProject" (
      "id" TEXT PRIMARY KEY,
      "portfolioId" TEXT NOT NULL REFERENCES "PortfolioProfile"("id"),
      "userId" TEXT NOT NULL,
      "title" TEXT NOT NULL,
      "description" TEXT NOT NULL,
      "imagesJson" TEXT,
      "technologiesJson" TEXT,
      "projectLink" TEXT,
      "createdAt" TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS "CareerPost" (
      "id" TEXT PRIMARY KEY,
      "userId" TEXT NOT NULL,
      "title" TEXT NOT NULL,
      "companyOrOrg" TEXT,
      "category" TEXT NOT NULL,
      "description" TEXT NOT NULL,
      "district" TEXT NOT NULL,
      "locality" TEXT,
      "salaryOrBudget" TEXT,
      "contactPhone" TEXT,
      "contactEmail" TEXT,
      "paymentRecordId" TEXT,
      "subscriptionId" TEXT,
      "status" TEXT NOT NULL DEFAULT 'ACTIVE',
      "createdAt" TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS "BusinessProfile" (
      "id" TEXT PRIMARY KEY,
      "userId" TEXT NOT NULL,
      "businessName" TEXT NOT NULL,
      "ownerName" TEXT NOT NULL,
      "logoImage" TEXT,
      "description" TEXT NOT NULL,
      "phone" TEXT NOT NULL,
      "whatsapp" TEXT,
      "email" TEXT NOT NULL,
      "address" TEXT NOT NULL,
      "district" TEXT NOT NULL,
      "locality" TEXT,
      "category" TEXT NOT NULL,
      "productsServices" TEXT,
      "socialLinksJson" TEXT,
      "latitude" REAL DEFAULT 11.0168,
      "longitude" REAL DEFAULT 76.9558,
      "createdAt" TEXT NOT NULL,
      "updatedAt" TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS "BusinessPost" (
      "id" TEXT PRIMARY KEY,
      "businessId" TEXT NOT NULL REFERENCES "BusinessProfile"("id"),
      "userId" TEXT NOT NULL,
      "title" TEXT NOT NULL,
      "description" TEXT NOT NULL,
      "priceText" TEXT,
      "imageUrl" TEXT,
      "createdAt" TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS "GovernmentParticipation" (
      "id" TEXT PRIMARY KEY,
      "userId" TEXT NOT NULL,
      "departmentName" TEXT NOT NULL,
      "officeName" TEXT NOT NULL,
      "departmentCategory" TEXT NOT NULL,
      "contactPerson" TEXT NOT NULL,
      "officialPhone" TEXT NOT NULL,
      "officialEmail" TEXT NOT NULL,
      "officeAddress" TEXT NOT NULL,
      "district" TEXT NOT NULL,
      "officialWebsite" TEXT,
      "verificationDocsJson" TEXT,
      "isVerified" INTEGER NOT NULL DEFAULT 0,
      "verificationStatus" TEXT NOT NULL DEFAULT 'PENDING_VERIFICATION',
      "subscriptionId" TEXT,
      "createdAt" TEXT NOT NULL,
      "updatedAt" TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS "EPage" (
      "id" TEXT PRIMARY KEY,
      "slug" TEXT NOT NULL UNIQUE,
      "ownerUserId" TEXT NOT NULL,
      "entityType" TEXT NOT NULL,
      "entityId" TEXT NOT NULL,
      "tier" TEXT NOT NULL DEFAULT 'BASIC',
      "coverImage" TEXT,
      "logoImage" TEXT,
      "title" TEXT NOT NULL,
      "category" TEXT NOT NULL,
      "description" TEXT NOT NULL,
      "about" TEXT,
      "itemsJson" TEXT,
      "galleryJson" TEXT,
      "phone" TEXT,
      "whatsapp" TEXT,
      "email" TEXT,
      "socialLinksJson" TEXT,
      "district" TEXT NOT NULL,
      "locality" TEXT,
      "latitude" REAL DEFAULT 11.0168,
      "longitude" REAL DEFAULT 76.9558,
      "approvalStatus" TEXT NOT NULL DEFAULT 'APPROVED',
      "isActive" INTEGER NOT NULL DEFAULT 1,
      "createdAt" TEXT NOT NULL,
      "updatedAt" TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS "EPageReview" (
      "id" TEXT PRIMARY KEY,
      "ePageId" TEXT NOT NULL REFERENCES "EPage"("id"),
      "reviewerUserId" TEXT NOT NULL,
      "reviewerName" TEXT NOT NULL,
      "rating" INTEGER NOT NULL,
      "comment" TEXT NOT NULL,
      "createdAt" TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS "MembershipAuditLog" (
      "id" TEXT PRIMARY KEY,
      "subscriptionId" TEXT,
      "adminId" TEXT NOT NULL,
      "action" TEXT NOT NULL,
      "details" TEXT,
      "createdAt" TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS "idx_msub_user_mod" ON "MembershipSubscription"("userId", "module", "status");
    CREATE INDEX IF NOT EXISTS "idx_epage_cat_dist" ON "EPage"("category", "district", "tier", "isActive");
    CREATE INDEX IF NOT EXISTS "idx_pay_user_status" ON "PaymentRecord"("userId", "paymentStatus");
    CREATE INDEX IF NOT EXISTS "idx_bpost_biz" ON "BusinessPost"("businessId");
    CREATE INDEX IF NOT EXISTS "idx_pproj_port" ON "PortfolioProject"("portfolioId");
  `);

  const now = new Date().toISOString();
  const defaultPlans = [
    ['career-basic', 'career_portfolio', 'BASIC', 'Career Hub Basic Portfolio', 200, null, 200, 5, 365, 0, 1],
    ['career-premium-upgrade', 'career_portfolio', 'PREMIUM', 'Career Hub Premium Portfolio Upgrade', 2000, 1800, 2000, null, 365, 1, 1],
    ['career-post-single', 'career_posting', 'PAY_PER_POST', 'Career Hub Pay-Per-Post', 5, null, 5, 1, 30, 0, 0],
    ['career-post-yearly', 'career_posting', 'YEARLY', 'Career Hub Yearly Unlimited Posting', 2000, null, 2000, null, 365, 0, 0],
    ['government-participation', 'government', 'GOVERNMENT', 'Government Participation Membership', 500, null, 500, null, 365, 0, 1],
    ['shops-services-basic', 'shops_services', 'BASIC', 'Shops & Services Basic Plan', 300, null, 300, 5, 365, 0, 1],
    ['shops-services-premium-upgrade', 'shops_services', 'PREMIUM', 'Shops & Services Premium Upgrade', 2000, 1700, 2000, null, 365, 1, 1],
  ];

  const insertPlan = db.prepare(`
    INSERT OR IGNORE INTO "MembershipPlanConfig"
    ("id", "module", "tier", "name", "priceInr", "upgradePriceInr", "totalValueInr", "maxPosts", "validityDays", "allowsReviews", "allowsEPage", "isActive", "updatedAt")
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)
  `);
  for (const p of defaultPlans) {
    insertPlan.run(...p, now);
  }

  const extraCols = [
    'ALTER TABLE "MembershipPlanConfig" ADD COLUMN "maxImages" INTEGER',
    'ALTER TABLE "MembershipPlanConfig" ADD COLUMN "featuresJson" TEXT',
    'ALTER TABLE "BusinessProfile" ADD COLUMN "subcategory" TEXT',
    'ALTER TABLE "BusinessProfile" ADD COLUMN "pinCode" TEXT',
    'ALTER TABLE "BusinessProfile" ADD COLUMN "websiteUrl" TEXT',
    'ALTER TABLE "BusinessProfile" ADD COLUMN "imagesJson" TEXT',
    'ALTER TABLE "BusinessProfile" ADD COLUMN "businessProfileCode" TEXT',
    'ALTER TABLE "BusinessProfile" ADD COLUMN "subscriptionId" TEXT',
    'ALTER TABLE "BusinessProfile" ADD COLUMN "tier" TEXT NOT NULL DEFAULT \'DRAFT\'',
    'ALTER TABLE "BusinessProfile" ADD COLUMN "approvalStatus" TEXT NOT NULL DEFAULT \'PENDING\'',
    'ALTER TABLE "BusinessProfile" ADD COLUMN "isPublished" INTEGER NOT NULL DEFAULT 0',
    'ALTER TABLE "BusinessProfile" ADD COLUMN "ePageSlug" TEXT',
    'ALTER TABLE "PortfolioProfile" ADD COLUMN "portfolioCode" TEXT',
    'ALTER TABLE "PortfolioProfile" ADD COLUMN "workImagesJson" TEXT',
    'ALTER TABLE "PortfolioProfile" ADD COLUMN "subscriptionId" TEXT',
    'ALTER TABLE "PortfolioProfile" ADD COLUMN "tier" TEXT NOT NULL DEFAULT \'DRAFT\'',
    'ALTER TABLE "PortfolioProfile" ADD COLUMN "approvalStatus" TEXT NOT NULL DEFAULT \'APPROVED\'',
    'ALTER TABLE "PortfolioProfile" ADD COLUMN "isPublished" INTEGER NOT NULL DEFAULT 0',
    'ALTER TABLE "PortfolioProfile" ADD COLUMN "ePageSlug" TEXT',
  ];
  for (const sql of extraCols) {
    try {
      db.exec(sql);
    } catch {
      // Column already exists
    }
  }
  try {
    db.exec('UPDATE "MembershipPlanConfig" SET "maxImages" = 5 WHERE "id" IN (\'shops-services-basic\', \'career-basic\') AND "maxImages" IS NULL');
  } catch {
    // ignore
  }
}

function getEffectiveSubscription(db, userId, moduleName) {
  const nowIso = new Date().toISOString();
  const rows = db
    .prepare(
      `SELECT * FROM "MembershipSubscription"
       WHERE "userId" = ? AND "module" = ? AND "status" = 'ACTIVE'
       ORDER BY "createdAt" DESC`
    )
    .all(userId, moduleName);

  for (const r of rows) {
    if (r.expiresAt && r.expiresAt < nowIso) {
      db.prepare(`UPDATE "MembershipSubscription" SET "status" = 'EXPIRED', "updatedAt" = ? WHERE "id" = ?`).run(
        nowIso,
        r.id
      );
      continue;
    }
    return r;
  }
  return null;
}

function computePayableAmount(db, userId, plan) {
  if (plan.id === 'career-premium-upgrade') {
    const existingBasic = getEffectiveSubscription(db, userId, 'career_portfolio');
    if (existingBasic && existingBasic.tier === 'BASIC') {
      return Number(plan.upgradePriceInr ?? 1800);
    }
    return Number(plan.totalValueInr ?? 2000);
  }
  if (plan.id === 'shops-services-premium-upgrade') {
    const existingBasic = getEffectiveSubscription(db, userId, 'shops_services');
    if (existingBasic && existingBasic.tier === 'BASIC') {
      return Number(plan.upgradePriceInr ?? 1700);
    }
    return Number(plan.totalValueInr ?? 2000);
  }
  return Number(plan.priceInr);
}

export async function handleMembershipSystemRoutes(ctx) {
  const { req, res, path, url, db, sendJson, readBody, verifyToken, requireAdmin } = ctx;

  if (
    !path.startsWith('/api/membership-system') &&
    !path.startsWith('/api/epages') &&
    !path.startsWith('/api/nearby/ranked') &&
    !path.startsWith('/api/admin/membership-system')
  ) {
    return false;
  }

  ensureMembershipSystemTables(db);

  // 1. Public: Get configurable membership plans (plus user-specific upgrade price if signed in)
  if (req.method === 'GET' && path === '/api/membership-system/plans') {
    const actor = getActor(req, verifyToken);
    const userId = actor ? String(actor.userId || actor.id || actor.sub || '') : '';
    const plans = db
      .prepare('SELECT * FROM "MembershipPlanConfig" WHERE "isActive" = 1 ORDER BY "module" ASC, "priceInr" ASC')
      .all()
      .map((p) => ({
        ...p,
        allowsReviews: Boolean(p.allowsReviews),
        allowsEPage: Boolean(p.allowsEPage),
        isActive: Boolean(p.isActive),
        payableInr: userId ? computePayableAmount(db, userId, p) : Number(p.priceInr),
      }));
    sendJson(res, 200, { plans });
    return true;
  }

  // 2. Authenticated: Get user's active & expired subscriptions, usage counts, and payment history
  if (req.method === 'GET' && path === '/api/membership-system/my-status') {
    const actor = getActor(req, verifyToken);
    if (!actor) {
      sendJson(res, 401, { error: 'Authentication required' });
      return true;
    }
    const userId = String(actor.userId || actor.id || actor.sub || '');
    const portfolioSub = getEffectiveSubscription(db, userId, 'career_portfolio');
    const postingSub = getEffectiveSubscription(db, userId, 'career_posting');
    const shopSub = getEffectiveSubscription(db, userId, 'shops_services');
    const govSub = getEffectiveSubscription(db, userId, 'government');

    const projectCount = db
      .prepare('SELECT COUNT(*) AS cnt FROM "PortfolioProject" WHERE "userId" = ?')
      .get(userId).cnt;
    const businessPostCount = db
      .prepare('SELECT COUNT(*) AS cnt FROM "BusinessPost" WHERE "userId" = ?')
      .get(userId).cnt;
    const careerPostCount = db
      .prepare('SELECT COUNT(*) AS cnt FROM "CareerPost" WHERE "userId" = ?')
      .get(userId).cnt;

    const payments = db
      .prepare('SELECT * FROM "PaymentRecord" WHERE "userId" = ? ORDER BY "createdAt" DESC')
      .all(userId);
    const ePages = db
      .prepare('SELECT * FROM "EPage" WHERE "ownerUserId" = ? ORDER BY "createdAt" DESC')
      .all(userId);

    const basicPortPlan = db.prepare('SELECT "maxPosts" FROM "MembershipPlanConfig" WHERE "id" = ?').get('career-basic');
    const basicShopPlan = db.prepare('SELECT "maxPosts" FROM "MembershipPlanConfig" WHERE "id" = ?').get('shops-services-basic');

    sendJson(res, 200, {
      subscriptions: {
        careerPortfolio: portfolioSub,
        careerPosting: postingSub,
        shopsServices: shopSub,
        government: govSub,
      },
      usage: {
        portfolioProjects: projectCount,
        portfolioMaxProjects:
          portfolioSub?.tier === 'PREMIUM' ? null : Number(basicPortPlan?.maxPosts ?? 5),
        businessPosts: businessPostCount,
        businessMaxPosts:
          shopSub?.tier === 'PREMIUM' ? null : Number(basicShopPlan?.maxPosts ?? 5),
        careerPosts: careerPostCount,
      },
      payments,
      ePages,
    });
    return true;
  }

  // 3. Authenticated: Checkout for any MembershipPlanConfig (calculates ₹1800 / ₹1700 upgrade automatically)
  if (req.method === 'POST' && path === '/api/membership-system/checkout') {
    const actor = getActor(req, verifyToken);
    if (!actor) {
      sendJson(res, 401, { error: 'Authentication required' });
      return true;
    }
    const userId = String(actor.userId || actor.id || actor.sub || '');
    const body = await readBody(req);
    const planId = String(body.planId || '').trim();
    const plan = db
      .prepare('SELECT * FROM "MembershipPlanConfig" WHERE "id" = ? AND "isActive" = 1')
      .get(planId);
    if (!plan) {
      sendJson(res, 404, { error: 'Membership plan not found or disabled by admin' });
      return true;
    }

    const amountInr = computePayableAmount(db, userId, plan);
    const rzpKeyId = process.env.RAZORPAY_KEY_ID;
    const rzpKeySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!rzpKeyId || !rzpKeySecret) {
      sendJson(res, 503, {
        error: 'Payment gateway is not configured on the server (RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET).',
        razorpayConfigured: false,
        amountInr,
        planName: plan.name,
      });
      return true;
    }

    const auth = Buffer.from(`${rzpKeyId}:${rzpKeySecret}`).toString('base64');
    const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${auth}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: amountInr * 100,
        currency: 'INR',
        receipt: `ms_${planId.slice(0, 18)}_${Date.now().toString(36)}`,
        notes: { planId, userId, module: plan.module },
      }),
    });

    if (!rzpRes.ok) {
      sendJson(res, 502, { error: 'Failed to create Razorpay payment order' });
      return true;
    }
    const rzpOrder = await rzpRes.json();
    const now = new Date().toISOString();
    const payId = genId('pay');
    db.prepare(
      `INSERT INTO "PaymentRecord"
       ("id", "userId", "subscriptionId", "membershipType", "planId", "planType", "amountInr", "paymentDate", "expiryDate", "paymentStatus", "razorpayOrderId", "createdAt")
       VALUES (?, ?, NULL, ?, ?, ?, ?, ?, NULL, 'Pending', ?, ?)`
    ).run(payId, userId, plan.module, plan.id, plan.tier, amountInr, now, rzpOrder.id, now);

    sendJson(res, 200, {
      razorpayConfigured: true,
      razorpayKeyId: rzpKeyId,
      razorpayOrderId: rzpOrder.id,
      paymentRecordId: payId,
      amountInr,
      planName: plan.name,
    });
    return true;
  }

  // 4b. Authenticated: Test Mode Dummy Payment (Success / Pending / Failed simulation)
  if (req.method === 'POST' && path === '/api/membership-system/demo-payment') {
    const actor = getActor(req, verifyToken);
    if (!actor) {
      sendJson(res, 401, { error: 'Authentication required' });
      return true;
    }
    const userId = String(actor.userId || actor.id || actor.sub || '');
    const body = await readBody(req);
    const planId = String(body.planId || '').trim();
    const simulatedStatus = ['Success', 'Pending', 'Failed'].includes(body.simulatedStatus)
      ? body.simulatedStatus
      : 'Success';

    const plan = planId
      ? db.prepare('SELECT * FROM "MembershipPlanConfig" WHERE "id" = ?').get(planId)
      : null;

    const resolvedPlanId = plan?.id || planId || 'custom_demo_plan';
    const resolvedName = String(body.planName || plan?.name || 'Membership Plan').trim();
    const resolvedModule = String(body.category || plan?.module || 'GENERAL').trim();
    const resolvedTier = String(body.tier || plan?.tier || 'PREMIUM').trim().toUpperCase();
    const validityDays = Number(body.validityDays || plan?.validityDays || 365);
    const amountInr = plan
      ? computePayableAmount(db, userId, plan)
      : Math.max(0, Number(body.amountInr ?? 0));

    const now = new Date();
    const nowIso = now.toISOString();
    const expiresIso = new Date(
      now.getTime() + validityDays * 24 * 60 * 60 * 1000
    ).toISOString();
    const txnId = `TXN_TEST_${Date.now().toString(36).toUpperCase()}_${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    const payId = genId('pay_test');

    db.prepare(
      `INSERT INTO "PaymentRecord"
       ("id", "userId", "subscriptionId", "membershipType", "planId", "planType", "amountInr", "paymentDate", "expiryDate", "paymentStatus", "razorpayOrderId", "razorpayPaymentId", "createdAt")
       VALUES (?, ?, NULL, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      payId,
      userId,
      resolvedModule,
      resolvedPlanId,
      resolvedTier,
      amountInr,
      nowIso,
      simulatedStatus === 'Success' ? expiresIso : null,
      simulatedStatus,
      `order_test_${txnId}`,
      txnId,
      nowIso
    );

    // Mirror into Admin payments table if present
    try {
      const cust = db
        .prepare('SELECT "full_name", "phone" FROM "customers" WHERE "id" = ?')
        .get(userId);
      db.prepare(
        `INSERT OR IGNORE INTO "payments" ("transaction_id", "customer_id", "customer_name", "phone_number", "plan_name", "amount_inr", "payment_date", "status")
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(
        txnId,
        userId,
        cust?.full_name || String(actor.fullName || 'StoreMate User'),
        cust?.phone || String(actor.phone || '0000000000'),
        `${resolvedName} (TEST MODE)`,
        amountInr,
        nowIso,
        simulatedStatus
      );
    } catch {
      // Ignore if customers/payments schema differs
    }

    let subscription = null;
    if (simulatedStatus === 'Success') {
      const subId = genId('sub');
      const ePageSlug =
        resolvedTier === 'PREMIUM' || resolvedTier === 'ELITE' || resolvedTier === 'VIP'
          ? `vip-${userId.slice(-6)}-${Date.now().toString(36)}`
          : null;

      if (plan) {
        db.prepare(
          `INSERT INTO "MembershipSubscription"
           ("id", "userId", "module", "planId", "tier", "status", "amountPaidInr", "startsAt", "expiresAt", "ePageSlug", "createdAt", "updatedAt")
           VALUES (?, ?, ?, ?, ?, 'ACTIVE', ?, ?, ?, ?, ?, ?)`
        ).run(
          subId,
          userId,
          resolvedModule,
          resolvedPlanId,
          resolvedTier,
          amountInr,
          nowIso,
          expiresIso,
          ePageSlug,
          nowIso,
          nowIso
        );
        db.prepare(
          'UPDATE "PaymentRecord" SET "subscriptionId" = ? WHERE "id" = ?'
        ).run(subId, payId);
        subscription = db
          .prepare('SELECT * FROM "MembershipSubscription" WHERE "id" = ?')
          .get(subId);
      }

      // Also update customer plan_name if present
      try {
        db.prepare('UPDATE "customers" SET "plan_name" = ? WHERE "id" = ?').run(
          resolvedName,
          userId
        );
      } catch {
        // ignore
      }
    }

    sendJson(res, 200, {
      isTestMode: true,
      simulatedStatus,
      payment: {
        id: payId,
        transactionId: txnId,
        planId: resolvedPlanId,
        planName: resolvedName,
        category: resolvedModule,
        tier: resolvedTier,
        amountInr,
        validityDays,
        paymentStatus: simulatedStatus,
        paymentDate: nowIso,
        expiryDate: simulatedStatus === 'Success' ? expiresIso : null,
      },
      subscription,
    });
    return true;
  }

  if (req.method === 'GET' && path === '/api/membership-system/my-payments') {
    const actor = getActor(req, verifyToken);
    if (!actor) {
      sendJson(res, 401, { error: 'Authentication required' });
      return true;
    }
    const userId = String(actor.userId || actor.id || actor.sub || '');
    const payments = db
      .prepare(
        'SELECT * FROM "PaymentRecord" WHERE "userId" = ? ORDER BY "createdAt" DESC LIMIT 50'
      )
      .all(userId);
    sendJson(res, 200, { payments });
    return true;
  }

  // 4. Authenticated: Verify Razorpay payment & activate subscription (prevents duplicate activation)
  if (req.method === 'POST' && path === '/api/membership-system/verify-payment') {
    const actor = getActor(req, verifyToken);
    if (!actor) {
      sendJson(res, 401, { error: 'Authentication required' });
      return true;
    }
    const userId = String(actor.userId || actor.id || actor.sub || '');
    const body = await readBody(req);
    const orderId = String(body.razorpayOrderId || '').trim();
    const paymentId = String(body.razorpayPaymentId || '').trim();
    const signature = String(body.razorpaySignature || '').trim();
    const rzpKeySecret = process.env.RAZORPAY_KEY_SECRET;

    if (!rzpKeySecret) {
      sendJson(res, 400, { error: 'Payment Failed: RAZORPAY_KEY_SECRET not configured on server.' });
      return true;
    }

    const payRec = db
      .prepare('SELECT * FROM "PaymentRecord" WHERE "razorpayOrderId" = ? AND "userId" = ?')
      .get(orderId, userId);
    if (!payRec) {
      sendJson(res, 404, { error: 'Payment order not found' });
      return true;
    }

    if (payRec.paymentStatus === 'Successful') {
      sendJson(res, 200, { verified: true, alreadyProcessed: true, payment: payRec });
      return true;
    }

    const expectedSig = crypto
      .createHmac('sha256', rzpKeySecret)
      .update(`${orderId}|${paymentId}`)
      .digest('hex');

    const now = new Date();
    const nowIso = now.toISOString();
    if (!paymentId || !signature || expectedSig !== signature) {
      db.prepare('UPDATE "PaymentRecord" SET "paymentStatus" = ? WHERE "id" = ?').run('Failed', payRec.id);
      sendJson(res, 400, { error: 'Payment Failed: Invalid Razorpay signature.' });
      return true;
    }

    const plan = db.prepare('SELECT * FROM "MembershipPlanConfig" WHERE "id" = ?').get(payRec.planId);
    const validityDays = Number(plan?.validityDays || 365);
    const expiresAt = new Date(now.getTime() + validityDays * 86400000).toISOString();

    let subId = null;
    if (plan.tier !== 'PAY_PER_POST') {
      const existing = getEffectiveSubscription(db, userId, plan.module);
      if (existing) {
        subId = existing.id;
        db.prepare(
          `UPDATE "MembershipSubscription"
           SET "planId" = ?, "tier" = ?, "status" = 'ACTIVE', "amountPaidInr" = "amountPaidInr" + ?, "expiresAt" = ?, "updatedAt" = ?
           WHERE "id" = ?`
        ).run(plan.id, plan.tier, payRec.amountInr, expiresAt, nowIso, existing.id);
      } else {
        subId = genId('msub');
        db.prepare(
          `INSERT INTO "MembershipSubscription"
           ("id", "userId", "module", "planId", "tier", "status", "amountPaidInr", "startsAt", "expiresAt", "createdAt", "updatedAt")
           VALUES (?, ?, ?, ?, ?, 'ACTIVE', ?, ?, ?, ?, ?)`
        ).run(subId, userId, plan.module, plan.id, plan.tier, payRec.amountInr, nowIso, expiresAt, nowIso, nowIso);
      }

      // Upgrade any existing E-Page owned by this user in the same module
      const entityType =
        plan.module === 'career_portfolio'
          ? 'PORTFOLIO'
          : plan.module === 'government'
            ? 'GOVERNMENT'
            : 'BUSINESS';
      db.prepare(
        `UPDATE "EPage" SET "tier" = ?, "updatedAt" = ? WHERE "ownerUserId" = ? AND "entityType" = ?`
      ).run(plan.tier, nowIso, userId, entityType);
    }

    db.prepare(
      `UPDATE "PaymentRecord"
       SET "paymentStatus" = 'Successful', "razorpayPaymentId" = ?, "subscriptionId" = ?, "expiryDate" = ?
       WHERE "id" = ?`
    ).run(paymentId, subId, expiresAt, payRec.id);

    sendJson(res, 200, {
      verified: true,
      subscriptionId: subId,
      paymentRecordId: payRec.id,
      expiresAt,
    });
    return true;
  }

  // 5. Career Hub Portfolio Profile + Projects (enforces Basic max 5 projects vs Premium unlimited)
  if (req.method === 'POST' && path === '/api/membership-system/portfolio') {
    const actor = getActor(req, verifyToken);
    if (!actor) {
      sendJson(res, 401, { error: 'Authentication required' });
      return true;
    }
    const userId = String(actor.userId || actor.id || actor.sub || '');
    const sub = getEffectiveSubscription(db, userId, 'career_portfolio');
    if (!sub) {
      sendJson(res, 403, { error: 'Active Basic (₹200) or Premium Portfolio membership required.' });
      return true;
    }

    const body = await readBody(req);
    const now = new Date().toISOString();
    const existing = db.prepare('SELECT * FROM "PortfolioProfile" WHERE "userId" = ?').get(userId);
    const id = existing ? existing.id : genId('port');

    if (existing) {
      db.prepare(
        `UPDATE "PortfolioProfile" SET
          "fullName" = ?, "professionalTitle" = ?, "profileImage" = ?, "aboutMe" = ?,
          "skillsJson" = ?, "education" = ?, "experience" = ?, "phone" = ?, "email" = ?,
          "socialLinksJson" = ?, "district" = ?, "locality" = ?, "updatedAt" = ?
         WHERE "id" = ?`
      ).run(
        String(body.fullName || existing.fullName).trim(),
        String(body.professionalTitle || existing.professionalTitle).trim(),
        body.profileImage ?? existing.profileImage,
        String(body.aboutMe || existing.aboutMe).trim(),
        JSON.stringify(Array.isArray(body.skills) ? body.skills : safeJsonParse(existing.skillsJson, [])),
        String(body.education ?? existing.education ?? '').trim(),
        String(body.experience ?? existing.experience ?? '').trim(),
        String(body.phone || existing.phone).trim(),
        String(body.email || existing.email).trim(),
        JSON.stringify(body.socialLinks || safeJsonParse(existing.socialLinksJson, {})),
        String(body.district || existing.district).trim(),
        String(body.locality ?? existing.locality ?? '').trim(),
        now,
        id
      );
    } else {
      db.prepare(
        `INSERT INTO "PortfolioProfile"
         ("id", "userId", "fullName", "professionalTitle", "profileImage", "aboutMe", "skillsJson", "education", "experience", "phone", "email", "socialLinksJson", "district", "locality", "createdAt", "updatedAt")
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(
        id,
        userId,
        String(body.fullName || '').trim(),
        String(body.professionalTitle || '').trim(),
        body.profileImage || null,
        String(body.aboutMe || '').trim(),
        JSON.stringify(Array.isArray(body.skills) ? body.skills : []),
        String(body.education || '').trim(),
        String(body.experience || '').trim(),
        String(body.phone || '').trim(),
        String(body.email || '').trim(),
        JSON.stringify(body.socialLinks || {}),
        String(body.district || 'Coimbatore').trim(),
        String(body.locality || '').trim(),
        now,
        now
      );
    }

    // Create/Update public E-Page for Portfolio
    const slug = `portfolio-${String(body.fullName || id).toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 32)}-${id.slice(-4)}`;
    const existingEPage = db
      .prepare('SELECT * FROM "EPage" WHERE "ownerUserId" = ? AND "entityType" = ?')
      .get(userId, 'PORTFOLIO');
    if (existingEPage) {
      db.prepare(
        `UPDATE "EPage" SET "title" = ?, "category" = ?, "description" = ?, "about" = ?, "logoImage" = ?, "phone" = ?, "email" = ?, "district" = ?, "locality" = ?, "tier" = ?, "updatedAt" = ? WHERE "id" = ?`
      ).run(
        String(body.fullName || existingEPage.title).trim(),
        String(body.professionalTitle || existingEPage.category).trim(),
        String(body.aboutMe || existingEPage.description).trim(),
        String(body.experience || '').trim(),
        body.profileImage ?? existingEPage.logoImage,
        String(body.phone || '').trim(),
        String(body.email || '').trim(),
        String(body.district || 'Coimbatore').trim(),
        String(body.locality || '').trim(),
        sub.tier,
        now,
        existingEPage.id
      );
    } else {
      const epId = genId('ep');
      db.prepare(
        `INSERT INTO "EPage"
         ("id", "slug", "ownerUserId", "entityType", "entityId", "tier", "logoImage", "title", "category", "description", "about", "phone", "email", "district", "locality", "approvalStatus", "isActive", "createdAt", "updatedAt")
         VALUES (?, ?, ?, 'PORTFOLIO', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'APPROVED', 1, ?, ?)`
      ).run(
        epId,
        slug,
        userId,
        id,
        sub.tier,
        body.profileImage || null,
        String(body.fullName || '').trim(),
        String(body.professionalTitle || '').trim(),
        String(body.aboutMe || '').trim(),
        String(body.experience || '').trim(),
        String(body.phone || '').trim(),
        String(body.email || '').trim(),
        String(body.district || 'Coimbatore').trim(),
        String(body.locality || '').trim(),
        now,
        now
      );
    }

    sendJson(res, 200, { portfolioId: id, tier: sub.tier });
    return true;
  }

  // 6. Portfolio Project upload (enforces Basic max 5 projects on backend!)
  if (req.method === 'POST' && path === '/api/membership-system/portfolio/projects') {
    const actor = getActor(req, verifyToken);
    if (!actor) {
      sendJson(res, 401, { error: 'Authentication required' });
      return true;
    }
    const userId = String(actor.userId || actor.id || actor.sub || '');
    const sub = getEffectiveSubscription(db, userId, 'career_portfolio');
    if (!sub) {
      sendJson(res, 403, { error: 'Active Portfolio membership required to upload projects.' });
      return true;
    }

    const portfolio = db.prepare('SELECT * FROM "PortfolioProfile" WHERE "userId" = ?').get(userId);
    if (!portfolio) {
      sendJson(res, 400, { error: 'Create your Portfolio profile first before adding projects.' });
      return true;
    }

    const currentCount = db
      .prepare('SELECT COUNT(*) AS cnt FROM "PortfolioProject" WHERE "userId" = ?')
      .get(userId).cnt;
    const basicPlan = db.prepare('SELECT "maxPosts" FROM "MembershipPlanConfig" WHERE "id" = ?').get('career-basic');
    const maxAllowed = Number(basicPlan?.maxPosts ?? 5);

    if (sub.tier === 'BASIC' && currentCount >= maxAllowed) {
      sendJson(res, 403, {
        error: `Basic Portfolio limit reached (${currentCount}/${maxAllowed} projects). Upgrade to Premium (₹1800) for unlimited projects.`,
        limitReached: true,
        currentCount,
        maxAllowed,
      });
      return true;
    }

    const body = await readBody(req);
    if (!body.title || !body.description) {
      sendJson(res, 400, { error: 'Project title and description are required' });
      return true;
    }
    const id = genId('proj');
    const now = new Date().toISOString();
    db.prepare(
      `INSERT INTO "PortfolioProject"
       ("id", "portfolioId", "userId", "title", "description", "imagesJson", "technologiesJson", "projectLink", "createdAt")
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      id,
      portfolio.id,
      userId,
      String(body.title).trim(),
      String(body.description).trim(),
      JSON.stringify(Array.isArray(body.images) ? body.images : []),
      JSON.stringify(Array.isArray(body.technologies) ? body.technologies : []),
      String(body.projectLink || '').trim(),
      now
    );

    sendJson(res, 201, {
      id,
      currentCount: currentCount + 1,
      maxAllowed: sub.tier === 'PREMIUM' ? null : maxAllowed,
    });
    return true;
  }

  // 7. Career Hub Job Post (separate module: requires Yearly Posting Plan ₹2000 OR verified ₹5 Pay-Per-Post)
  if (req.method === 'POST' && path === '/api/membership-system/career-posts') {
    const actor = getActor(req, verifyToken);
    if (!actor) {
      sendJson(res, 401, { error: 'Authentication required' });
      return true;
    }
    const userId = String(actor.userId || actor.id || actor.sub || '');
    const yearlySub = getEffectiveSubscription(db, userId, 'career_posting');
    const body = await readBody(req);

    let paymentRecordId = null;
    if (!yearlySub) {
      const payId = String(body.paymentRecordId || '').trim();
      const payRec = payId
        ? db
            .prepare(
              `SELECT * FROM "PaymentRecord"
               WHERE "id" = ? AND "userId" = ? AND "planId" = 'career-post-single' AND "paymentStatus" = 'Successful'`
            )
            .get(payId, userId)
        : null;
      if (!payRec) {
        sendJson(res, 402, {
          error: 'Payment required: Pay ₹5 per post or subscribe to the Yearly Posting Plan (₹2000/year).',
          paymentRequired: true,
        });
        return true;
      }
      const alreadyUsed = db
        .prepare('SELECT "id" FROM "CareerPost" WHERE "paymentRecordId" = ?')
        .get(payRec.id);
      if (alreadyUsed) {
        sendJson(res, 400, { error: 'This ₹5 post payment has already been used for another post.' });
        return true;
      }
      paymentRecordId = payRec.id;
    }

    if (!body.title || !body.description || !body.district) {
      sendJson(res, 400, { error: 'Post title, description, and district are required' });
      return true;
    }

    const id = genId('cpost');
    const now = new Date().toISOString();
    db.prepare(
      `INSERT INTO "CareerPost"
       ("id", "userId", "title", "companyOrOrg", "category", "description", "district", "locality", "salaryOrBudget", "contactPhone", "contactEmail", "paymentRecordId", "subscriptionId", "status", "createdAt")
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'ACTIVE', ?)`
    ).run(
      id,
      userId,
      String(body.title).trim(),
      String(body.companyOrOrg || '').trim(),
      String(body.category || 'Job Opportunity').trim(),
      String(body.description).trim(),
      String(body.district).trim(),
      String(body.locality || '').trim(),
      String(body.salaryOrBudget || '').trim(),
      String(body.contactPhone || '').trim(),
      String(body.contactEmail || '').trim(),
      paymentRecordId,
      yearlySub ? yearlySub.id : null,
      now
    );

    sendJson(res, 201, { id });
    return true;
  }

  // 8. Shops & Services Business Posts (enforces Basic max 5 posts vs Premium unlimited)
  if (req.method === 'POST' && path === '/api/membership-system/business-posts') {
    const actor = getActor(req, verifyToken);
    if (!actor) {
      sendJson(res, 401, { error: 'Authentication required' });
      return true;
    }
    const userId = String(actor.userId || actor.id || actor.sub || '');
    const sub = getEffectiveSubscription(db, userId, 'shops_services');
    if (!sub) {
      sendJson(res, 403, { error: 'Active Shops & Services Basic (₹300) or Premium membership required.' });
      return true;
    }

    const currentCount = db
      .prepare('SELECT COUNT(*) AS cnt FROM "BusinessPost" WHERE "userId" = ?')
      .get(userId).cnt;
    const basicPlan = db.prepare('SELECT "maxPosts" FROM "MembershipPlanConfig" WHERE "id" = ?').get('shops-services-basic');
    const maxAllowed = Number(basicPlan?.maxPosts ?? 5);

    if (sub.tier === 'BASIC' && currentCount >= maxAllowed) {
      sendJson(res, 403, {
        error: `Basic Plan post limit reached (${currentCount}/${maxAllowed} posts). Upgrade to Premium (₹1700) for unlimited posts.`,
        limitReached: true,
        currentCount,
        maxAllowed,
      });
      return true;
    }

    const body = await readBody(req);
    if (!body.title || !body.description) {
      sendJson(res, 400, { error: 'Post title and description are required' });
      return true;
    }

    let biz = db.prepare('SELECT * FROM "BusinessProfile" WHERE "userId" = ?').get(userId);
    const now = new Date().toISOString();
    if (!biz) {
      const bizId = genId('biz');
      db.prepare(
        `INSERT INTO "BusinessProfile"
         ("id", "userId", "businessName", "ownerName", "description", "phone", "email", "address", "district", "category", "createdAt", "updatedAt")
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(
        bizId,
        userId,
        String(body.businessName || 'My Business').trim(),
        String(actor.name || 'Owner').trim(),
        String(body.description).trim(),
        String(body.phone || '').trim(),
        String(actor.email || '').trim(),
        String(body.address || '').trim(),
        String(body.district || 'Coimbatore').trim(),
        String(body.category || 'Shops').trim(),
        now,
        now
      );
      biz = db.prepare('SELECT * FROM "BusinessProfile" WHERE "id" = ?').get(bizId);
    }

    const id = genId('bpost');
    db.prepare(
      `INSERT INTO "BusinessPost" ("id", "businessId", "userId", "title", "description", "priceText", "imageUrl", "createdAt")
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      id,
      biz.id,
      userId,
      String(body.title).trim(),
      String(body.description).trim(),
      String(body.priceText || '').trim(),
      String(body.imageUrl || '').trim(),
      now
    );

    sendJson(res, 201, {
      id,
      currentCount: currentCount + 1,
      maxAllowed: sub.tier === 'PREMIUM' ? null : maxAllowed,
    });
    return true;
  }

  // 9. Government Participation Registration (₹500 membership + Admin verification required)
  if (req.method === 'POST' && path === '/api/membership-system/government-participation') {
    const actor = getActor(req, verifyToken);
    if (!actor) {
      sendJson(res, 401, { error: 'Authentication required' });
      return true;
    }
    const userId = String(actor.userId || actor.id || actor.sub || '');
    const sub = getEffectiveSubscription(db, userId, 'government');
    if (!sub) {
      sendJson(res, 403, { error: 'Active Government Participation membership (₹500) is required.' });
      return true;
    }

    const body = await readBody(req);
    if (!body.departmentName || !body.officeName || !body.district || !body.officialPhone) {
      sendJson(res, 400, { error: 'Department name, office name, district, and official phone are required.' });
      return true;
    }

    const id = genId('govp');
    const now = new Date().toISOString();
    db.prepare(
      `INSERT INTO "GovernmentParticipation"
       ("id", "userId", "departmentName", "officeName", "departmentCategory", "contactPerson", "officialPhone", "officialEmail", "officeAddress", "district", "officialWebsite", "verificationDocsJson", "isVerified", "verificationStatus", "subscriptionId", "createdAt", "updatedAt")
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 'PENDING_VERIFICATION', ?, ?, ?)`
    ).run(
      id,
      userId,
      String(body.departmentName).trim(),
      String(body.officeName).trim(),
      String(body.departmentCategory || 'Public Service').trim(),
      String(body.contactPerson || '').trim(),
      String(body.officialPhone).trim(),
      String(body.officialEmail || '').trim(),
      String(body.officeAddress || '').trim(),
      String(body.district).trim(),
      String(body.officialWebsite || '').trim(),
      JSON.stringify(Array.isArray(body.verificationDocs) ? body.verificationDocs : []),
      sub.id,
      now,
      now
    );

    sendJson(res, 201, { id, verificationStatus: 'PENDING_VERIFICATION' });
    return true;
  }

  // 10. Public E-Page & Reviews
  if (req.method === 'GET' && path.match(/^\/api\/epages\/[^/]+$/)) {
    const slug = decodeURIComponent(path.split('/')[3]);
    const ePage = db
      .prepare('SELECT * FROM "EPage" WHERE "slug" = ? AND "isActive" = 1')
      .get(slug);
    if (!ePage) {
      sendJson(res, 404, { error: 'E-Page not found' });
      return true;
    }

    // Check active subscription so expired memberships are not shown as active Premium
    const moduleName =
      ePage.entityType === 'PORTFOLIO'
        ? 'career_portfolio'
        : ePage.entityType === 'GOVERNMENT'
          ? 'government'
          : 'shops_services';
    const activeSub = getEffectiveSubscription(db, ePage.ownerUserId, moduleName);
    const effectiveTier = activeSub ? activeSub.tier : 'EXPIRED';

    let items = safeJsonParse(ePage.itemsJson, []);
    if (ePage.entityType === 'PORTFOLIO') {
      items = db
        .prepare('SELECT * FROM "PortfolioProject" WHERE "userId" = ? ORDER BY "createdAt" DESC')
        .all(ePage.ownerUserId);
    } else if (ePage.entityType === 'BUSINESS') {
      items = db
        .prepare('SELECT * FROM "BusinessPost" WHERE "userId" = ? ORDER BY "createdAt" DESC')
        .all(ePage.ownerUserId);
    }

    const reviews =
      effectiveTier === 'PREMIUM'
        ? db
            .prepare('SELECT * FROM "EPageReview" WHERE "ePageId" = ? ORDER BY "createdAt" DESC')
            .all(ePage.id)
        : [];

    const avgRating =
      reviews.length > 0
        ? Math.round((reviews.reduce((s, r) => s + Number(r.rating), 0) / reviews.length) * 10) / 10
        : null;

    sendJson(res, 200, {
      ePage: {
        ...ePage,
        tier: effectiveTier,
        allowsReviews: effectiveTier === 'PREMIUM',
        socialLinks: safeJsonParse(ePage.socialLinksJson, {}),
        gallery: safeJsonParse(ePage.galleryJson, []),
        items,
        reviews,
        avgRating,
      },
    });
    return true;
  }

  if (req.method === 'POST' && path.match(/^\/api\/epages\/[^/]+\/reviews$/)) {
    const actor = getActor(req, verifyToken);
    if (!actor) {
      sendJson(res, 401, { error: 'Sign in to leave a review' });
      return true;
    }
    const slug = decodeURIComponent(path.split('/')[3]);
    const ePage = db.prepare('SELECT * FROM "EPage" WHERE "slug" = ? AND "isActive" = 1').get(slug);
    if (!ePage) {
      sendJson(res, 404, { error: 'E-Page not found' });
      return true;
    }
    const moduleName = ePage.entityType === 'PORTFOLIO' ? 'career_portfolio' : 'shops_services';
    const activeSub = getEffectiveSubscription(db, ePage.ownerUserId, moduleName);
    if (!activeSub || activeSub.tier !== 'PREMIUM') {
      sendJson(res, 403, { error: 'Customer reviews & ratings are enabled only on active Premium E-Pages.' });
      return true;
    }

    const body = await readBody(req);
    const rating = Math.min(5, Math.max(1, Number(body.rating || 5)));
    const comment = String(body.comment || '').trim();
    if (!comment) {
      sendJson(res, 400, { error: 'Review comment is required' });
      return true;
    }

    const id = genId('rev');
    const now = new Date().toISOString();
    db.prepare(
      `INSERT INTO "EPageReview" ("id", "ePageId", "reviewerUserId", "reviewerName", "rating", "comment", "createdAt")
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    ).run(id, ePage.id, String(actor.userId || actor.id || ''), String(actor.name || 'StoreMate User'), rating, comment, now);

    sendJson(res, 201, { id, rating, comment });
    return true;
  }

  // 11. Nearby Priority Ranking Endpoint (Priority 1: Premium E-Page -> Priority 2: Basic E-Page -> Priority 3: Other, sorted by distance)
  if (req.method === 'GET' && path === '/api/nearby/ranked') {
    const category = (url.searchParams.get('category') || '').trim().toLowerCase();
    const district = (url.searchParams.get('district') || '').trim().toLowerCase();
    const search = (url.searchParams.get('search') || '').trim().toLowerCase();
    const lat = Number(url.searchParams.get('lat') || 11.0168);
    const lng = Number(url.searchParams.get('lng') || 76.9558);
    const radiusKm = Number(url.searchParams.get('radiusKm') || 20);
    const eliteOnly = url.searchParams.get('eliteOnly') === 'true';
    const page = Math.max(1, Number(url.searchParams.get('page') || 1));
    const pageSize = Math.min(50, Math.max(1, Number(url.searchParams.get('pageSize') || 20)));

    const nowIso = new Date().toISOString();
    const activeSubMap = new Map();
    for (const s of db
      .prepare(`SELECT * FROM "MembershipSubscription" WHERE "status" = 'ACTIVE'`)
      .all()) {
      if (!s.expiresAt || s.expiresAt >= nowIso) {
        activeSubMap.set(`${s.userId}:${s.module}`, s);
      }
    }

    const results = [];

    // E-Pages (Premium = Priority 1, Basic = Priority 2)
    for (const ep of db
      .prepare(`SELECT * FROM "EPage" WHERE "isActive" = 1 AND "approvalStatus" = 'APPROVED'`)
      .all()) {
      const moduleName =
        ep.entityType === 'PORTFOLIO'
          ? 'career_portfolio'
          : ep.entityType === 'GOVERNMENT'
            ? 'government'
            : 'shops_services';
      const activeSub = activeSubMap.get(`${ep.ownerUserId}:${moduleName}`);
      if (!activeSub) continue; // Expired memberships do not get Priority 1 or 2

      if (ep.entityType === 'GOVERNMENT') {
        const gov = db
          .prepare('SELECT "isVerified" FROM "GovernmentParticipation" WHERE "userId" = ?')
          .get(ep.ownerUserId);
        if (!gov || !gov.isVerified) continue;
      }

      const distKm = haversineKm(lat, lng, Number(ep.latitude || lat), Number(ep.longitude || lng));
      if (radiusKm > 0 && distKm > radiusKm) continue;

      if (district && district !== 'all' && district !== 'all tamil nadu' && ep.district.toLowerCase() !== district) {
        continue;
      }
      if (category && !ep.category.toLowerCase().includes(category) && !ep.entityType.toLowerCase().includes(category)) {
        continue;
      }
      if (search && !`${ep.title} ${ep.category} ${ep.description} ${ep.district}`.toLowerCase().includes(search)) {
        continue;
      }

      results.push({
        id: ep.id,
        ePageSlug: ep.slug,
        title: ep.title,
        category: ep.category,
        description: ep.description,
        district: ep.district,
        locality: ep.locality || '',
        phone: ep.phone || '',
        distanceKm: distKm,
        membershipTier: activeSub.tier === 'PREMIUM' ? 'PREMIUM' : 'BASIC',
        priorityRank: activeSub.tier === 'PREMIUM' ? 1 : 2,
      });
    }

    // Priority 3: Other registered Shop listings without active E-Pages
    for (const shop of db.prepare(`SELECT * FROM "Shop" WHERE "isActive" = 1`).all()) {
      const distKm = haversineKm(lat, lng, Number(shop.latitude || lat), Number(shop.longitude || lng));
      if (radiusKm > 0 && distKm > radiusKm) continue;
      if (district && district !== 'all' && district !== 'all tamil nadu' && String(shop.district || '').toLowerCase() !== district) {
        continue;
      }
      if (category && !String(shop.category || '').toLowerCase().includes(category)) {
        continue;
      }
      if (search && !`${shop.shopName} ${shop.category} ${shop.description || ''} ${shop.district || ''}`.toLowerCase().includes(search)) {
        continue;
      }
      if (results.some((r) => r.title.toLowerCase() === String(shop.shopName).toLowerCase())) continue;

      results.push({
        id: shop.id,
        ePageSlug: null,
        title: shop.shopName,
        category: shop.category || 'Shops',
        description: shop.description || '',
        district: shop.district || '',
        locality: shop.city || '',
        phone: shop.phone || '',
        distanceKm: distKm,
        membershipTier: 'STANDARD',
        priorityRank: 3,
      });
    }

    const finalResults = eliteOnly
      ? results.filter((r) => r.membershipTier === 'PREMIUM')
      : results;

    finalResults.sort((a, b) => {
      if (a.priorityRank !== b.priorityRank) return a.priorityRank - b.priorityRank;
      return a.distanceKm - b.distanceKm;
    });

    const total = finalResults.length;
    const paged = finalResults.slice((page - 1) * pageSize, page * pageSize);
    sendJson(res, 200, { results: paged, total, page, pageSize });
    return true;
  }

  // ==================== ADMIN MEMBERSHIP MANAGEMENT ====================
  if (req.method === 'GET' && path === '/api/admin/membership-system/overview') {
    const admin = requireAdmin(req, res);
    if (!admin) return true;

    const plans = db.prepare('SELECT * FROM "MembershipPlanConfig" ORDER BY "module" ASC, "priceInr" ASC').all();
    const subscriptions = db.prepare('SELECT * FROM "MembershipSubscription" ORDER BY "createdAt" DESC').all();
    const payments = db.prepare('SELECT * FROM "PaymentRecord" ORDER BY "createdAt" DESC').all();
    const ePages = db.prepare('SELECT * FROM "EPage" ORDER BY "createdAt" DESC').all();
    const govParticipants = db.prepare('SELECT * FROM "GovernmentParticipation" ORDER BY "createdAt" DESC').all();
    const businessProfiles = db.prepare('SELECT * FROM "BusinessProfile" ORDER BY "updatedAt" DESC').all().map((b) => {
      const sub = b.subscriptionId
        ? db.prepare('SELECT * FROM "MembershipSubscription" WHERE "id" = ?').get(b.subscriptionId)
        : getEffectiveSubscription(db, b.userId, 'shops_services');
      const pay = sub
        ? db.prepare('SELECT * FROM "PaymentRecord" WHERE "subscriptionId" = ? ORDER BY "createdAt" DESC LIMIT 1').get(sub.id)
        : null;
      return {
        ...b,
        isPublished: Boolean(b.isPublished),
        socialLinks: safeJsonParse(b.socialLinksJson, {}),
        images: safeJsonParse(b.imagesJson, []),
        subscription: sub || null,
        paymentStatus: pay?.paymentStatus || (sub ? 'Successful' : 'Pending'),
      };
    });
    const portfolios = db.prepare('SELECT * FROM "PortfolioProfile" ORDER BY "updatedAt" DESC').all().map((p) => {
      const sub = p.subscriptionId
        ? db.prepare('SELECT * FROM "MembershipSubscription" WHERE "id" = ?').get(p.subscriptionId)
        : getEffectiveSubscription(db, p.userId, 'career_portfolio');
      const pay = sub
        ? db.prepare('SELECT * FROM "PaymentRecord" WHERE "subscriptionId" = ? ORDER BY "createdAt" DESC LIMIT 1').get(sub.id)
        : null;
      return {
        ...p,
        isPublished: Boolean(p.isPublished),
        skills: safeJsonParse(p.skillsJson, []),
        workImages: safeJsonParse(p.workImagesJson, []),
        socialLinks: safeJsonParse(p.socialLinksJson, {}),
        subscription: sub || null,
        paymentStatus: pay?.paymentStatus || (sub ? 'Successful' : 'Pending'),
      };
    });

    const totalRevenue = payments
      .filter((p) => p.paymentStatus === 'Successful')
      .reduce((sum, p) => sum + Number(p.amountInr || 0), 0);

    const nowIso = new Date().toISOString();
    const activeSubs = subscriptions.filter((s) => s.status === 'ACTIVE' && (!s.expiresAt || s.expiresAt >= nowIso));
    const expiredSubs = subscriptions.filter((s) => s.status === 'EXPIRED' || (s.expiresAt && s.expiresAt < nowIso));

    const stats = {
      totalRevenue,
      basicCount: activeSubs.filter((s) => s.tier === 'BASIC').length,
      premiumCount: activeSubs.filter((s) => s.tier === 'PREMIUM').length,
      governmentCount: activeSubs.filter((s) => s.module === 'government').length,
      shopServiceCount: activeSubs.filter((s) => s.module === 'shops_services').length,
      careerHubCount: activeSubs.filter((s) => s.module.startsWith('career')).length,
      activeSubscriptions: activeSubs.length,
      expiredSubscriptions: expiredSubs.length,
      totalPostsAndProjects:
        db.prepare('SELECT COUNT(*) AS c FROM "PortfolioProject"').get().c +
        db.prepare('SELECT COUNT(*) AS c FROM "BusinessPost"').get().c +
        db.prepare('SELECT COUNT(*) AS c FROM "CareerPost"').get().c,
    };

    sendJson(res, 200, {
      stats,
      plans,
      subscriptions,
      payments,
      ePages,
      govParticipants,
      businessProfiles,
      portfolios,
    });
    return true;
  }

  if (req.method === 'PATCH' && path.match(/^\/api\/admin\/membership-system\/plans\/[^/]+$/)) {
    const admin = requireAdmin(req, res);
    if (!admin) return true;
    const id = decodeURIComponent(path.split('/')[5]);
    const plan = db.prepare('SELECT * FROM "MembershipPlanConfig" WHERE "id" = ?').get(id);
    if (!plan) {
      sendJson(res, 404, { error: 'Plan not found' });
      return true;
    }
    const body = await readBody(req);
    const now = new Date().toISOString();
    db.prepare(
      `UPDATE "MembershipPlanConfig" SET
        "name" = ?, "priceInr" = ?, "upgradePriceInr" = ?, "maxPosts" = ?, "maxImages" = ?, "validityDays" = ?, "allowsReviews" = ?, "isActive" = ?, "updatedAt" = ?
       WHERE "id" = ?`
    ).run(
      body.name !== undefined ? String(body.name).trim() : plan.name,
      body.priceInr !== undefined ? Number(body.priceInr) : plan.priceInr,
      body.upgradePriceInr !== undefined ? (body.upgradePriceInr === null ? null : Number(body.upgradePriceInr)) : plan.upgradePriceInr,
      body.maxPosts !== undefined ? (body.maxPosts === null ? null : Number(body.maxPosts)) : plan.maxPosts,
      body.maxImages !== undefined ? (body.maxImages === null ? null : Number(body.maxImages)) : plan.maxImages,
      body.validityDays !== undefined ? Number(body.validityDays) : plan.validityDays,
      body.allowsReviews !== undefined ? (body.allowsReviews ? 1 : 0) : plan.allowsReviews,
      body.isActive !== undefined ? (body.isActive ? 1 : 0) : plan.isActive,
      now,
      id
    );
    sendJson(res, 200, { updated: true });
    return true;
  }

  if (req.method === 'PATCH' && path.match(/^\/api\/admin\/membership-system\/subscriptions\/[^/]+$/)) {
    const admin = requireAdmin(req, res);
    if (!admin) return true;
    const id = decodeURIComponent(path.split('/')[5]);
    const sub = db.prepare('SELECT * FROM "MembershipSubscription" WHERE "id" = ?').get(id);
    if (!sub) {
      sendJson(res, 404, { error: 'Subscription not found' });
      return true;
    }
    const body = await readBody(req);
    const now = new Date().toISOString();
    const nextTier = String(body.tier ?? sub.tier);
    const nextStatus = String(body.status ?? sub.status);
    db.prepare(
      `UPDATE "MembershipSubscription" SET "tier" = ?, "status" = ?, "updatedAt" = ? WHERE "id" = ?`
    ).run(nextTier, nextStatus, now, id);

    db.prepare(
      `INSERT INTO "MembershipAuditLog" ("id", "subscriptionId", "adminId", "action", "details", "createdAt")
       VALUES (?, ?, ?, ?, ?, ?)`
    ).run(
      genId('maud'),
      id,
      String(admin.id || admin.username || 'admin'),
      `TIER:${sub.tier}->${nextTier}|STATUS:${sub.status}->${nextStatus}`,
      String(body.notes || ''),
      now
    );

    sendJson(res, 200, { updated: true });
    return true;
  }

  if (req.method === 'PATCH' && path.match(/^\/api\/admin\/membership-system\/epages\/[^/]+\/approval$/)) {
    const admin = requireAdmin(req, res);
    if (!admin) return true;
    const id = decodeURIComponent(path.split('/')[5]);
    const body = await readBody(req);
    const status = String(body.approvalStatus || 'APPROVED');
    const now = new Date().toISOString();
    db.prepare(`UPDATE "EPage" SET "approvalStatus" = ?, "updatedAt" = ? WHERE "id" = ?`).run(status, now, id);
    sendJson(res, 200, { updated: true, approvalStatus: status });
    return true;
  }

  if (req.method === 'PATCH' && path.match(/^\/api\/admin\/membership-system\/government\/[^/]+\/verify$/)) {
    const admin = requireAdmin(req, res);
    if (!admin) return true;
    const id = decodeURIComponent(path.split('/')[5]);
    const body = await readBody(req);
    const verified = Boolean(body.isVerified);
    const now = new Date().toISOString();
    db.prepare(
      `UPDATE "GovernmentParticipation" SET "isVerified" = ?, "verificationStatus" = ?, "updatedAt" = ? WHERE "id" = ?`
    ).run(verified ? 1 : 0, verified ? 'VERIFIED' : 'REJECTED', now, id);
    sendJson(res, 200, { updated: true, isVerified: verified });
    return true;
  }

  // Admin: Approve/Reject Business Profile
  if (req.method === 'PATCH' && path.match(/^\/api\/admin\/membership-system\/business-profiles\/[^/]+$/)) {
    const admin = requireAdmin(req, res);
    if (!admin) return true;
    const id = decodeURIComponent(path.split('/')[5]);
    const biz = db.prepare('SELECT * FROM "BusinessProfile" WHERE "id" = ?').get(id);
    if (!biz) {
      sendJson(res, 404, { error: 'Business profile not found' });
      return true;
    }
    const body = await readBody(req);
    const now = new Date().toISOString();
    const nextApproval = String(body.approvalStatus || biz.approvalStatus || 'APPROVED');
    const nextPublished = body.isPublished !== undefined ? (body.isPublished ? 1 : 0) : (nextApproval === 'APPROVED' ? 1 : 0);
    db.prepare(
      'UPDATE "BusinessProfile" SET "approvalStatus" = ?, "isPublished" = ?, "updatedAt" = ? WHERE "id" = ?'
    ).run(nextApproval, nextPublished, now, id);
    if (biz.ePageSlug) {
      db.prepare('UPDATE "EPage" SET "approvalStatus" = ?, "isActive" = ?, "updatedAt" = ? WHERE "slug" = ?').run(
        nextApproval,
        nextPublished,
        now,
        biz.ePageSlug
      );
    }
    sendJson(res, 200, { updated: true, approvalStatus: nextApproval, isPublished: Boolean(nextPublished) });
    return true;
  }

  // Admin: Approve/Reject Career Hub Portfolio
  if (req.method === 'PATCH' && path.match(/^\/api\/admin\/membership-system\/portfolios\/[^/]+$/)) {
    const admin = requireAdmin(req, res);
    if (!admin) return true;
    const id = decodeURIComponent(path.split('/')[5]);
    const port = db.prepare('SELECT * FROM "PortfolioProfile" WHERE "id" = ?').get(id);
    if (!port) {
      sendJson(res, 404, { error: 'Portfolio not found' });
      return true;
    }
    const body = await readBody(req);
    const now = new Date().toISOString();
    const nextApproval = String(body.approvalStatus || port.approvalStatus || 'APPROVED');
    const nextPublished = body.isPublished !== undefined ? (body.isPublished ? 1 : 0) : (nextApproval === 'APPROVED' ? 1 : 0);
    db.prepare(
      'UPDATE "PortfolioProfile" SET "approvalStatus" = ?, "isPublished" = ?, "updatedAt" = ? WHERE "id" = ?'
    ).run(nextApproval, nextPublished, now, id);
    sendJson(res, 200, { updated: true, approvalStatus: nextApproval, isPublished: Boolean(nextPublished) });
    return true;
  }

  // ==================== BUSINESS PROFILE WORKFLOW (PHASE 1 -> 4) ====================
  if (req.method === 'GET' && path === '/api/membership-system/business-profile/mine') {
    const actor = getActor(req, verifyToken);
    if (!actor) {
      sendJson(res, 401, { error: 'Authentication required' });
      return true;
    }
    const userId = String(actor.userId || actor.id || actor.sub || '');
    const profile = db
      .prepare('SELECT * FROM "BusinessProfile" WHERE "userId" = ? ORDER BY "updatedAt" DESC LIMIT 1')
      .get(userId);
    const sub = getEffectiveSubscription(db, userId, 'shops_services');
    const latestSub = sub || db
      .prepare('SELECT * FROM "MembershipSubscription" WHERE "userId" = ? AND "module" = \'shops_services\' ORDER BY "createdAt" DESC LIMIT 1')
      .get(userId);
    const posts = profile
      ? db.prepare('SELECT * FROM "BusinessPost" WHERE "businessId" = ? ORDER BY "createdAt" DESC').all(profile.id)
      : [];
    const basicPlan = db.prepare('SELECT "maxPosts", "maxImages" FROM "MembershipPlanConfig" WHERE "id" = ?').get('shops-services-basic');

    sendJson(res, 200, {
      businessProfile: profile
        ? {
            ...profile,
            isPublished: Boolean(profile.isPublished),
            socialLinks: safeJsonParse(profile.socialLinksJson, {}),
            images: safeJsonParse(profile.imagesJson, []),
          }
        : null,
      subscription: latestSub || null,
      posts,
      limits: {
        maxPosts: sub?.tier === 'PREMIUM' ? null : Number(basicPlan?.maxPosts ?? 5),
        maxImages: sub?.tier === 'PREMIUM' ? null : Number(basicPlan?.maxImages ?? 5),
      },
    });
    return true;
  }

  if (req.method === 'POST' && path === '/api/membership-system/business-profile/draft') {
    const actor = getActor(req, verifyToken);
    if (!actor) {
      sendJson(res, 401, { error: 'Authentication required' });
      return true;
    }
    const userId = String(actor.userId || actor.id || actor.sub || '');
    const body = await readBody(req);

    const businessName = String(body.businessName || '').trim();
    const ownerName = String(body.contactPersonName || body.ownerName || '').trim();
    const category = String(body.category || '').trim();
    const subcategory = String(body.subcategory || '').trim();
    const description = String(body.description || '').trim();
    const productsServices = String(body.productsServices || '').trim();
    const phone = String(body.phone || '').trim();
    const whatsapp = String(body.whatsapp || '').trim();
    const email = String(body.email || '').trim();
    const address = String(body.address || '').trim();
    const district = String(body.district || '').trim();
    const locality = String(body.locality || '').trim();
    const pinCode = String(body.pinCode || '').trim();
    const websiteUrl = String(body.websiteUrl || '').trim();
    const logoImage = body.logoImage ? String(body.logoImage).trim() : null;
    const socialLinks = body.socialLinks && typeof body.socialLinks === 'object' ? body.socialLinks : {};
    const images = Array.isArray(body.images) ? body.images.filter((u) => typeof u === 'string' && u.trim()) : [];

    if (!businessName || businessName.length < 2) {
      sendJson(res, 400, { error: 'Business / Store Name is required.' });
      return true;
    }
    if (!category || !description || !ownerName || !phone || !address || !district) {
      sendJson(res, 400, { error: 'Please complete all required Business Information fields.' });
      return true;
    }
    if (websiteUrl && !/^https?:\/\/[^\s/$.?#].[^\s]*$/i.test(websiteUrl)) {
      sendJson(res, 400, { error: 'Official Website must be a valid URL starting with http:// or https://.' });
      return true;
    }

    const now = new Date().toISOString();
    const existing = db
      .prepare('SELECT * FROM "BusinessProfile" WHERE "userId" = ? ORDER BY "updatedAt" DESC LIMIT 1')
      .get(userId);
    const id = existing ? existing.id : genId('biz');

    if (existing) {
      db.prepare(
        `UPDATE "BusinessProfile" SET
          "businessName" = ?, "ownerName" = ?, "logoImage" = ?, "description" = ?,
          "phone" = ?, "whatsapp" = ?, "email" = ?, "address" = ?, "district" = ?,
          "locality" = ?, "pinCode" = ?, "category" = ?, "subcategory" = ?,
          "productsServices" = ?, "socialLinksJson" = ?, "websiteUrl" = ?, "imagesJson" = ?, "updatedAt" = ?
         WHERE "id" = ? AND "userId" = ?`
      ).run(
        businessName, ownerName, logoImage ?? existing.logoImage, description,
        phone, whatsapp, email, address, district,
        locality, pinCode, category, subcategory,
        productsServices, JSON.stringify(socialLinks), websiteUrl, JSON.stringify(images), now,
        id, userId
      );
    } else {
      db.prepare(
        `INSERT INTO "BusinessProfile"
         ("id", "userId", "businessName", "ownerName", "logoImage", "description", "phone", "whatsapp", "email", "address", "district", "locality", "pinCode", "category", "subcategory", "productsServices", "socialLinksJson", "websiteUrl", "imagesJson", "tier", "approvalStatus", "isPublished", "createdAt", "updatedAt")
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'DRAFT', 'PENDING', 0, ?, ?)`
      ).run(
        id, userId, businessName, ownerName, logoImage, description,
        phone, whatsapp, email, address, district, locality, pinCode,
        category, subcategory, productsServices, JSON.stringify(socialLinks), websiteUrl, JSON.stringify(images),
        now, now
      );
    }

    const saved = db.prepare('SELECT * FROM "BusinessProfile" WHERE "id" = ?').get(id);
    sendJson(res, 200, {
      businessProfile: {
        ...saved,
        isPublished: Boolean(saved.isPublished),
        socialLinks: safeJsonParse(saved.socialLinksJson, {}),
        images: safeJsonParse(saved.imagesJson, []),
      },
    });
    return true;
  }

  if (req.method === 'POST' && path === '/api/membership-system/business-profile/activate') {
    const actor = getActor(req, verifyToken);
    if (!actor) {
      sendJson(res, 401, { error: 'Authentication required' });
      return true;
    }
    const userId = String(actor.userId || actor.id || actor.sub || '');
    const sub = getEffectiveSubscription(db, userId, 'shops_services');
    if (!sub) {
      sendJson(res, 403, { error: 'Verified active Business Subscription is required before activation.' });
      return true;
    }

    const body = await readBody(req);
    const biz = body.businessId
      ? db.prepare('SELECT * FROM "BusinessProfile" WHERE "id" = ? AND "userId" = ?').get(String(body.businessId), userId)
      : db.prepare('SELECT * FROM "BusinessProfile" WHERE "userId" = ? ORDER BY "updatedAt" DESC LIMIT 1').get(userId);
    if (!biz) {
      sendJson(res, 404, { error: 'Business profile draft not found.' });
      return true;
    }

    const now = new Date().toISOString();
    const businessProfileCode =
      biz.businessProfileCode ||
      `SM-BIZ-${Date.now().toString(36).toUpperCase().slice(-4)}${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    const ePageSlug =
      biz.ePageSlug ||
      `${biz.businessName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 28) || 'biz'}-${biz.id.slice(-5)}`;

    db.prepare(
      `UPDATE "BusinessProfile"
       SET "businessProfileCode" = ?, "subscriptionId" = ?, "tier" = ?, "approvalStatus" = 'APPROVED', "isPublished" = 1, "ePageSlug" = ?, "updatedAt" = ?
       WHERE "id" = ? AND "userId" = ?`
    ).run(businessProfileCode, sub.id, sub.tier, ePageSlug, now, biz.id, userId);

    const images = safeJsonParse(biz.imagesJson, []);
    const existingEPage = db
      .prepare('SELECT * FROM "EPage" WHERE "ownerUserId" = ? AND "entityType" = \'BUSINESS\' AND "entityId" = ?')
      .get(userId, biz.id);
    if (existingEPage) {
      db.prepare(
        `UPDATE "EPage" SET "tier" = ?, "title" = ?, "category" = ?, "description" = ?, "coverImage" = ?, "logoImage" = ?, "phone" = ?, "whatsapp" = ?, "email" = ?, "socialLinksJson" = ?, "district" = ?, "locality" = ?, "galleryJson" = ?, "approvalStatus" = 'APPROVED', "isActive" = 1, "updatedAt" = ? WHERE "id" = ?`
      ).run(
        sub.tier, biz.businessName, biz.category, biz.description,
        images[0] || biz.logoImage, biz.logoImage,
        biz.phone, biz.whatsapp, biz.email, biz.socialLinksJson,
        biz.district, biz.locality, biz.imagesJson || '[]', now, existingEPage.id
      );
    } else {
      db.prepare(
        `INSERT INTO "EPage" ("id", "slug", "ownerUserId", "entityType", "entityId", "tier", "coverImage", "logoImage", "title", "category", "description", "about", "phone", "whatsapp", "email", "socialLinksJson", "district", "locality", "galleryJson", "approvalStatus", "isActive", "createdAt", "updatedAt")
         VALUES (?, ?, ?, 'BUSINESS', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'APPROVED', 1, ?, ?)`
      ).run(
        genId('epg'), ePageSlug, userId, biz.id, sub.tier,
        images[0] || biz.logoImage, biz.logoImage,
        biz.businessName, biz.category, biz.description, biz.productsServices || '',
        biz.phone, biz.whatsapp, biz.email, biz.socialLinksJson || '{}',
        biz.district, biz.locality, biz.imagesJson || '[]', now, now
      );
    }

    const updated = db.prepare('SELECT * FROM "BusinessProfile" WHERE "id" = ?').get(biz.id);
    sendJson(res, 200, {
      activated: true,
      businessProfileCode,
      ePageSlug,
      businessProfile: {
        ...updated,
        isPublished: Boolean(updated.isPublished),
        socialLinks: safeJsonParse(updated.socialLinksJson, {}),
        images: safeJsonParse(updated.imagesJson, []),
      },
      subscription: sub,
    });
    return true;
  }

  if (req.method === 'GET' && path.match(/^\/api\/membership-system\/business-profile\/public\/[^/]+$/)) {
    const idOrSlug = decodeURIComponent(path.split('/')[5]);
    const biz = db
      .prepare('SELECT * FROM "BusinessProfile" WHERE ("id" = ? OR "ePageSlug" = ? OR "businessProfileCode" = ?) AND "isPublished" = 1')
      .get(idOrSlug, idOrSlug, idOrSlug);
    if (!biz) {
      sendJson(res, 404, { error: 'Business profile not found' });
      return true;
    }
    const posts = db
      .prepare('SELECT * FROM "BusinessPost" WHERE "businessId" = ? ORDER BY "createdAt" DESC')
      .all(biz.id);
    const reviews = biz.ePageSlug
      ? db.prepare('SELECT * FROM "EPageReview" WHERE "ePageId" = (SELECT "id" FROM "EPage" WHERE "slug" = ?) ORDER BY "createdAt" DESC').all(biz.ePageSlug)
      : [];
    const sub = getEffectiveSubscription(db, biz.userId, 'shops_services');
    const tier = sub?.tier || biz.tier || 'BASIC';
    sendJson(res, 200, {
      businessProfile: {
        id: biz.id,
        businessProfileCode: biz.businessProfileCode,
        businessName: biz.businessName,
        ownerName: biz.ownerName,
        logoImage: biz.logoImage,
        description: biz.description,
        productsServices: biz.productsServices,
        phone: biz.phone,
        whatsapp: biz.whatsapp,
        email: biz.email,
        address: biz.address,
        district: biz.district,
        locality: biz.locality,
        pinCode: biz.pinCode,
        category: biz.category,
        subcategory: biz.subcategory,
        websiteUrl: biz.websiteUrl || '',
        socialLinks: safeJsonParse(biz.socialLinksJson, {}),
        images: safeJsonParse(biz.imagesJson, []),
        ePageSlug: biz.ePageSlug,
        tier,
        isPremium: tier === 'PREMIUM',
      },
      posts,
      reviews,
    });
    return true;
  }

  if (req.method === 'POST' && path.match(/^\/api\/membership-system\/business-profile\/[^/]+\/posts$/)) {
    const actor = getActor(req, verifyToken);
    if (!actor) {
      sendJson(res, 401, { error: 'Authentication required' });
      return true;
    }
    const userId = String(actor.userId || actor.id || actor.sub || '');
    const businessId = decodeURIComponent(path.split('/')[4]);
    const biz = db.prepare('SELECT * FROM "BusinessProfile" WHERE "id" = ? AND "userId" = ?').get(businessId, userId);
    if (!biz) {
      sendJson(res, 404, { error: 'Business profile not found or unauthorized.' });
      return true;
    }
    const sub = getEffectiveSubscription(db, userId, 'shops_services');
    if (!sub) {
      sendJson(res, 403, { error: 'Active Business subscription required to publish posts.' });
      return true;
    }
    const basicPlan = db.prepare('SELECT "maxPosts" FROM "MembershipPlanConfig" WHERE "id" = ?').get('shops-services-basic');
    const maxPosts = sub.tier === 'PREMIUM' ? null : Number(basicPlan?.maxPosts ?? 5);
    const currentCount = db.prepare('SELECT COUNT(*) AS cnt FROM "BusinessPost" WHERE "businessId" = ?').get(businessId).cnt;
    if (maxPosts !== null && currentCount >= maxPosts) {
      sendJson(res, 403, {
        error: `Standard plan allows up to ${maxPosts} posts. Upgrade to Premium Business Profile for unlimited posts.`,
        upgradeRequired: true,
      });
      return true;
    }
    const body = await readBody(req);
    const title = String(body.title || '').trim();
    const description = String(body.description || '').trim();
    if (!title || !description) {
      sendJson(res, 400, { error: 'Post title and description are required.' });
      return true;
    }
    const postId = genId('bpost');
    const now = new Date().toISOString();
    db.prepare(
      'INSERT INTO "BusinessPost" ("id", "businessId", "userId", "title", "description", "priceText", "imageUrl", "createdAt") VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
    ).run(postId, businessId, userId, title, description, String(body.priceText || '').trim(), body.imageUrl || null, now);
    const created = db.prepare('SELECT * FROM "BusinessPost" WHERE "id" = ?').get(postId);
    sendJson(res, 201, { post: created });
    return true;
  }

  if (req.method === 'PATCH' && path.match(/^\/api\/membership-system\/business-posts\/[^/]+$/)) {
    const actor = getActor(req, verifyToken);
    if (!actor) {
      sendJson(res, 401, { error: 'Authentication required' });
      return true;
    }
    const userId = String(actor.userId || actor.id || actor.sub || '');
    const postId = decodeURIComponent(path.split('/')[4]);
    const post = db.prepare('SELECT * FROM "BusinessPost" WHERE "id" = ? AND "userId" = ?').get(postId, userId);
    if (!post) {
      sendJson(res, 404, { error: 'Post not found or unauthorized.' });
      return true;
    }
    const body = await readBody(req);
    db.prepare(
      'UPDATE "BusinessPost" SET "title" = ?, "description" = ?, "priceText" = ?, "imageUrl" = ? WHERE "id" = ? AND "userId" = ?'
    ).run(
      String(body.title ?? post.title).trim(),
      String(body.description ?? post.description).trim(),
      String(body.priceText ?? post.priceText ?? '').trim(),
      body.imageUrl !== undefined ? body.imageUrl : post.imageUrl,
      postId,
      userId
    );
    const updated = db.prepare('SELECT * FROM "BusinessPost" WHERE "id" = ?').get(postId);
    sendJson(res, 200, { post: updated });
    return true;
  }

  if (req.method === 'DELETE' && path.match(/^\/api\/membership-system\/business-posts\/[^/]+$/)) {
    const actor = getActor(req, verifyToken);
    if (!actor) {
      sendJson(res, 401, { error: 'Authentication required' });
      return true;
    }
    const userId = String(actor.userId || actor.id || actor.sub || '');
    const postId = decodeURIComponent(path.split('/')[4]);
    const resDel = db.prepare('DELETE FROM "BusinessPost" WHERE "id" = ? AND "userId" = ?').run(postId, userId);
    if (resDel.changes === 0) {
      sendJson(res, 404, { error: 'Post not found or unauthorized.' });
      return true;
    }
    sendJson(res, 200, { deleted: true });
    return true;
  }

  // ==================== CAREER HUB SEPARATE PORTFOLIO WORKFLOW ====================
  if (req.method === 'GET' && path === '/api/membership-system/portfolio/mine') {
    const actor = getActor(req, verifyToken);
    if (!actor) {
      sendJson(res, 401, { error: 'Authentication required' });
      return true;
    }
    const userId = String(actor.userId || actor.id || actor.sub || '');
    const portfolio = db.prepare('SELECT * FROM "PortfolioProfile" WHERE "userId" = ?').get(userId);
    const sub = getEffectiveSubscription(db, userId, 'career_portfolio');
    sendJson(res, 200, {
      portfolio: portfolio
        ? {
            ...portfolio,
            isPublished: Boolean(portfolio.isPublished),
            skills: safeJsonParse(portfolio.skillsJson, []),
            workImages: safeJsonParse(portfolio.workImagesJson, []),
            socialLinks: safeJsonParse(portfolio.socialLinksJson, {}),
          }
        : null,
      subscription: sub || null,
    });
    return true;
  }

  if (req.method === 'POST' && path === '/api/membership-system/portfolio/draft') {
    const actor = getActor(req, verifyToken);
    if (!actor) {
      sendJson(res, 401, { error: 'Authentication required' });
      return true;
    }
    const userId = String(actor.userId || actor.id || actor.sub || '');
    const body = await readBody(req);
    const fullName = String(body.fullName || '').trim();
    const professionalTitle = String(body.professionalTitle || '').trim();
    const aboutMe = String(body.aboutMe || '').trim();
    const phone = String(body.phone || '').trim();
    const email = String(body.email || '').trim();
    const district = String(body.district || 'Coimbatore').trim();
    const locality = String(body.locality || '').trim();
    const skills = Array.isArray(body.skills) ? body.skills : [];
    const workImages = Array.isArray(body.workImages) ? body.workImages : [];
    const socialLinks = body.socialLinks && typeof body.socialLinks === 'object' ? body.socialLinks : {};
    const showPhone = Boolean(body.showPhone === true);
    const showWhatsapp = Boolean(body.showWhatsapp === true);
    const sanitizedSocialLinks = {
      ...socialLinks,
      showPhone,
      showWhatsapp,
      whatsapp: showWhatsapp ? String(body.whatsapp || socialLinks.whatsapp || '').trim() : '',
    };

    if (!fullName || !professionalTitle || !aboutMe) {
      sendJson(res, 400, { error: 'Name, Profession, and Short Description are required.' });
      return true;
    }
    if (showPhone && phone.replace(/\D/g, '').length < 10) {
      sendJson(res, 400, { error: 'Valid 10-digit Call / Phone Number is required when Show Call / Phone Number is enabled.' });
      return true;
    }
    if (showWhatsapp && sanitizedSocialLinks.whatsapp.replace(/\D/g, '').length < 10) {
      sendJson(res, 400, { error: 'Valid 10-digit WhatsApp Number is required when Show WhatsApp Number is enabled.' });
      return true;
    }

    const now = new Date().toISOString();
    const existing = db.prepare('SELECT * FROM "PortfolioProfile" WHERE "userId" = ?').get(userId);
    const id = existing ? existing.id : genId('port');
    if (existing) {
      db.prepare(
        `UPDATE "PortfolioProfile" SET
          "fullName" = ?, "professionalTitle" = ?, "profileImage" = ?, "aboutMe" = ?,
          "skillsJson" = ?, "education" = ?, "experience" = ?, "phone" = ?, "email" = ?,
          "socialLinksJson" = ?, "workImagesJson" = ?, "district" = ?, "locality" = ?, "updatedAt" = ?
         WHERE "id" = ?`
      ).run(
        fullName, professionalTitle, body.profileImage ?? existing.profileImage, aboutMe,
        JSON.stringify(skills), String(body.education || '').trim(), String(body.experience || '').trim(),
        showPhone ? phone : '', email, JSON.stringify(sanitizedSocialLinks), JSON.stringify(workImages),
        district, locality, now, id
      );
    } else {
      db.prepare(
        `INSERT INTO "PortfolioProfile"
         ("id", "userId", "fullName", "professionalTitle", "profileImage", "aboutMe", "skillsJson", "education", "experience", "phone", "email", "socialLinksJson", "workImagesJson", "district", "locality", "tier", "approvalStatus", "isPublished", "createdAt", "updatedAt")
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'DRAFT', 'APPROVED', 0, ?, ?)`
      ).run(
        id, userId, fullName, professionalTitle, body.profileImage || null, aboutMe,
        JSON.stringify(skills), String(body.education || '').trim(), String(body.experience || '').trim(),
        showPhone ? phone : '', email, JSON.stringify(sanitizedSocialLinks), JSON.stringify(workImages),
        district, locality, now, now
      );
    }
    const saved = db.prepare('SELECT * FROM "PortfolioProfile" WHERE "id" = ?').get(id);
    sendJson(res, 200, {
      portfolio: {
        ...saved,
        isPublished: Boolean(saved.isPublished),
        skills: safeJsonParse(saved.skillsJson, []),
        workImages: safeJsonParse(saved.workImagesJson, []),
        socialLinks: safeJsonParse(saved.socialLinksJson, {}),
      },
    });
    return true;
  }

  if (req.method === 'POST' && path === '/api/membership-system/portfolio/activate') {
    const actor = getActor(req, verifyToken);
    if (!actor) {
      sendJson(res, 401, { error: 'Authentication required' });
      return true;
    }
    const userId = String(actor.userId || actor.id || actor.sub || '');
    const sub = getEffectiveSubscription(db, userId, 'career_portfolio');
    if (!sub) {
      sendJson(res, 403, { error: 'Verified Career Hub Portfolio subscription (₹200) is required.' });
      return true;
    }
    const port = db.prepare('SELECT * FROM "PortfolioProfile" WHERE "userId" = ?').get(userId);
    if (!port) {
      sendJson(res, 404, { error: 'Portfolio draft not found.' });
      return true;
    }
    const now = new Date().toISOString();
    const portfolioCode =
      port.portfolioCode ||
      `SM-PRT-${Date.now().toString(36).toUpperCase().slice(-4)}${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    const ePageSlug =
      port.ePageSlug ||
      `${port.fullName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 28) || 'pro'}-${port.id.slice(-5)}`;

    db.prepare(
      `UPDATE "PortfolioProfile" SET "portfolioCode" = ?, "subscriptionId" = ?, "tier" = ?, "approvalStatus" = 'APPROVED', "isPublished" = 1, "ePageSlug" = ?, "updatedAt" = ? WHERE "id" = ?`
    ).run(portfolioCode, sub.id, sub.tier, ePageSlug, now, port.id);

    const updated = db.prepare('SELECT * FROM "PortfolioProfile" WHERE "id" = ?').get(port.id);
    sendJson(res, 200, {
      activated: true,
      portfolioCode,
      ePageSlug,
      portfolio: {
        ...updated,
        isPublished: Boolean(updated.isPublished),
        skills: safeJsonParse(updated.skillsJson, []),
        workImages: safeJsonParse(updated.workImagesJson, []),
        socialLinks: safeJsonParse(updated.socialLinksJson, {}),
      },
      subscription: sub,
    });
    return true;
  }

  if (req.method === 'GET' && path === '/api/membership-system/portfolios/public') {
    const rows = db
      .prepare('SELECT * FROM "PortfolioProfile" WHERE "isPublished" = 1 AND "approvalStatus" = \'APPROVED\' ORDER BY "updatedAt" DESC')
      .all()
      .map((p) => {
        const links = safeJsonParse(p.socialLinksJson, {});
        const showPhone = Boolean(links.showPhone === true);
        const showWhatsapp = Boolean(links.showWhatsapp === true);
        const { whatsapp: _wa, ...restLinks } = links;
        return {
          ...p,
          phone: showPhone ? p.phone : '',
          whatsapp: showWhatsapp ? (links.whatsapp || '') : '',
          showPhone,
          showWhatsapp,
          isPublished: true,
          skills: safeJsonParse(p.skillsJson, []),
          workImages: safeJsonParse(p.workImagesJson, []),
          socialLinks: restLinks,
        };
      });
    sendJson(res, 200, { portfolios: rows });
    return true;
  }

  return false;
}
