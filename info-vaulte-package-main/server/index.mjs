import { createHmac, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { statSync } from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import { dirname, join } from 'node:path';
import { performance } from 'node:perf_hooks';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';
import {
  handleBusinessDetailRoutes,
  initBusinessDetailSchema,
} from './businessDetailRoutes.mjs';
import {
  handleCategoryRoutes,
  initCategorySchemaAndSeeds,
} from './categoryRoutes.mjs';
import {
  handleLocationRoutes,
  initLocationSchemaAndSeeds,
} from './locationRoutes.mjs';
import {
  checkNeonHealth,
  initNeonPostgresSchema,
  loadRootEnv,
  queryNeon,
} from './neonDb.mjs';
import { checkRedisHealth } from './redisClient.mjs';
import {
  checkRateLimit,
  getClientIp,
  SECURITY_HEADERS,
} from './securityMiddleware.mjs';
import {
  createRefreshTokenRecord,
  handleAuthSecurityRoutes,
  initAuthSecuritySchema,
  isTokenRevoked,
} from './authRoutes.mjs';
import { handleMediaRoutes, initMediaSchema } from './mediaRoutes.mjs';

loadRootEnv();

const __dirname = dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 4000);
const TOKEN_SECRET =
  process.env.ADMIN_TOKEN_SECRET || randomBytes(32).toString('hex');

const db = new DatabaseSync(join(__dirname, 'storemate.db'));

// Initialize SQLite schema
db.exec(`
  CREATE TABLE IF NOT EXISTS admins (
    id TEXT PRIMARY KEY,
    username TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    full_name TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'admin'
  );

  CREATE TABLE IF NOT EXISTS customers (
    id TEXT PRIMARY KEY,
    profile_image TEXT NOT NULL,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL,
    district TEXT NOT NULL,
    plan_name TEXT NOT NULL,
    registration_date TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'Active'
  );

  CREATE TABLE IF NOT EXISTS payments (
    transaction_id TEXT PRIMARY KEY,
    customer_id TEXT NOT NULL,
    customer_name TEXT NOT NULL,
    phone_number TEXT NOT NULL,
    plan_name TEXT NOT NULL,
    amount_inr INTEGER NOT NULL,
    payment_date TEXT NOT NULL,
    status TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS support_messages (
    id TEXT PRIMARY KEY,
    customer_name TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT NOT NULL,
    subject TEXT NOT NULL,
    message TEXT NOT NULL,
    submitted_date TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'Pending',
    admin_reply TEXT
  );

  CREATE TABLE IF NOT EXISTS app_error_logs (
    error_id TEXT PRIMARY KEY,
    error_type TEXT NOT NULL,
    error_message TEXT NOT NULL,
    location TEXT NOT NULL,
    occurred_at TEXT NOT NULL,
    frequency INTEGER NOT NULL DEFAULT 1,
    severity TEXT NOT NULL CHECK (severity IN ('Info', 'Warning', 'Critical'))
  );

  CREATE TABLE IF NOT EXISTS system_alerts (
    id TEXT PRIMARY KEY,
    source TEXT NOT NULL,
    severity TEXT NOT NULL CHECK (severity IN ('Normal', 'Warning', 'Critical')),
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    is_read INTEGER NOT NULL DEFAULT 0,
    is_resolved INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS maintenance_config (
    id TEXT PRIMARY KEY,
    enabled INTEGER NOT NULL DEFAULT 0,
    reason TEXT,
    started_at TEXT,
    ends_at TEXT,
    duration_minutes INTEGER,
    activated_by TEXT,
    auto_reopen INTEGER NOT NULL DEFAULT 1
  );

  CREATE TABLE IF NOT EXISTS maintenance_audit_logs (
    id TEXT PRIMARY KEY,
    admin_username TEXT NOT NULL,
    action TEXT NOT NULL,
    reason TEXT,
    details TEXT,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS maintenance_notifications (
    id TEXT PRIMARY KEY,
    event_type TEXT NOT NULL,
    target_count INTEGER NOT NULL,
    delivered_count INTEGER NOT NULL,
    status TEXT NOT NULL,
    message TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS capacity_checklist (
    item_key TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    completed INTEGER NOT NULL DEFAULT 0,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS customer_accounts (
    id TEXT PRIMARY KEY,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL,
    password_hash TEXT,
    profile_image TEXT NOT NULL,
    district TEXT NOT NULL DEFAULT 'Coimbatore',
    city TEXT NOT NULL DEFAULT 'RS Puram',
    google_sub TEXT,
    role TEXT NOT NULL DEFAULT 'customer',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS customer_subscriptions (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    category_key TEXT NOT NULL,
    plan_id TEXT NOT NULL,
    plan_name TEXT NOT NULL,
    amount_inr INTEGER NOT NULL,
    validity_days INTEGER NOT NULL,
    payment_status TEXT NOT NULL,
    razorpay_order_id TEXT NOT NULL UNIQUE,
    razorpay_payment_id TEXT UNIQUE,
    activated_at TEXT,
    expires_at TEXT,
    status TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS "Membership" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "price" INTEGER NOT NULL,
    "maxMediaUploads" INTEGER,
    "isElite" INTEGER NOT NULL DEFAULT 0,
    "isActive" INTEGER NOT NULL DEFAULT 1,
    "duration" INTEGER NOT NULL DEFAULT 365,
    "features" TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS "Shop" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "ownerId" TEXT NOT NULL,
    "shopName" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "logoUrl" TEXT NOT NULL,
    "phoneNumber" TEXT,
    "whatsappNumber" TEXT,
    "address" TEXT,
    "district" TEXT,
    "city" TEXT,
    "area" TEXT,
    "mapUrl" TEXT,
    "membershipId" TEXT,
    "membershipStatus" TEXT NOT NULL DEFAULT 'active',
    "moderationStatus" TEXT NOT NULL DEFAULT 'Approved',
    "isPublished" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TEXT NOT NULL,
    "updatedAt" TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS "ShopSocialLink" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "shopId" TEXT NOT NULL,
    "platform" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "isVisible" INTEGER NOT NULL DEFAULT 1
  );

  CREATE TABLE IF NOT EXISTS "ShopMedia" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "shopId" TEXT NOT NULL,
    "mediaUrl" TEXT NOT NULL,
    "mediaType" TEXT NOT NULL,
    "caption" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TEXT NOT NULL
  );
`);

db.prepare(
  'INSERT OR IGNORE INTO "Membership" ("id", "name", "category", "price", "maxMediaUploads", "isElite", "isActive", "duration", "features") VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
).run(
  'shops-basic',
  'Shops Basic Listing',
  'shops',
  300,
  5,
  0,
  1,
  365,
  JSON.stringify([
    'Standard Shop Profile',
    'Shop Image / Logo',
    'Social Media Links & Phone',
    'Customer View Page',
    'Maximum 5 Portfolio Media Files',
  ])
);

db.prepare(
  'INSERT OR IGNORE INTO "Membership" ("id", "name", "category", "price", "maxMediaUploads", "isElite", "isActive", "duration", "features") VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
).run(
  'elite-exclusive',
  'StoreMate Elite Membership',
  'elite',
  2000,
  null,
  1,
  1,
  365,
  JSON.stringify([
    'All Standard Membership features',
    'Premium Elite Badge',
    'Prominent Elite profile presentation',
    'Unlimited project photo & video uploads',
  ])
);

initCategorySchemaAndSeeds(db);
initLocationSchemaAndSeeds(db);
initBusinessDetailSchema(db);
initAuthSecuritySchema(db);
initMediaSchema(db);
initNeonPostgresSchema().catch(() => {});

const DB_PATH = join(__dirname, 'storemate.db');
const PLANNED_USER_CAPACITY = 100_000;
const NEXT_UPGRADE_TARGET = 1_000_000;
const activeSessions = new Map();
const recentRequests = [];
let networkBytesIn = 0;
let networkBytesOut = 0;

db.prepare(
  "INSERT OR IGNORE INTO maintenance_config (id, enabled, auto_reopen) VALUES ('global', 0, 1)"
).run();

const CHECKLIST_DEFAULTS = [
  ['server_scaling', 'Server Scaling (Horizontal / Auto-Scaling)'],
  ['db_optimization', 'Database Optimization & Indexing'],
  ['api_optimization', 'API Response & Payload Optimization'],
  ['caching', 'Distributed Caching Layer (Redis)'],
  ['load_testing', 'Load Testing (1M User Simulation)'],
];
for (const [key, title] of CHECKLIST_DEFAULTS) {
  db.prepare(
    'INSERT OR IGNORE INTO capacity_checklist (item_key, title, completed, updated_at) VALUES (?, ?, 0, ?)'
  ).run(key, title, new Date().toISOString());
}

// Real-time server & DB monitoring state
const MONITORING_THRESHOLDS = {
  cpuWarningPct: 75,
  cpuCriticalPct: 90,
  ramWarningPct: 80,
  ramCriticalPct: 92,
  cloudinaryWarningPct: 80,
  cloudinaryCriticalPct: 100,
  dbSlowWarningMs: 100,
};

const apiLatencySamples = [];
let serverErrorCount = 0;
let dbQueryErrorCount = 0;
let dbConnectionFailureCount = 0;
let lastCpuSample = getCpuTotals();
let cachedCloudinary = { fetchedAt: 0, payload: null };

function getCpuTotals() {
  const cpus = os.cpus();
  let idle = 0;
  let total = 0;
  for (const cpu of cpus) {
    idle += cpu.times.idle;
    total +=
      cpu.times.user +
      cpu.times.nice +
      cpu.times.sys +
      cpu.times.idle +
      cpu.times.irq;
  }
  return { idle, total };
}

function sampleCpuUsagePercent() {
  const current = getCpuTotals();
  const idleDiff = current.idle - lastCpuSample.idle;
  const totalDiff = current.total - lastCpuSample.total;
  lastCpuSample = current;
  if (totalDiff <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round((1 - idleDiff / totalDiff) * 1000) / 10));
}

function recordAppError({ errorType, errorMessage, location, severity = 'Warning' }) {
  const nowIso = new Date().toISOString();
  const existing = db
    .prepare(
      'SELECT * FROM app_error_logs WHERE error_type = ? AND location = ? AND error_message = ?'
    )
    .get(errorType, location, errorMessage);

  if (existing) {
    db.prepare(
      'UPDATE app_error_logs SET frequency = frequency + 1, occurred_at = ?, severity = ? WHERE error_id = ?'
    ).run(nowIso, severity, existing.error_id);
    return existing.error_id;
  }

  const errorId = `ERR-${Date.now().toString().slice(-6)}`;
  db.prepare(
    'INSERT INTO app_error_logs (error_id, error_type, error_message, location, occurred_at, frequency, severity) VALUES (?, ?, ?, ?, ?, 1, ?)'
  ).run(errorId, errorType, errorMessage, location, nowIso, severity);

  if (severity === 'Warning' || severity === 'Critical') {
    createSystemAlert({
      source: 'Application',
      severity,
      title: `${errorType} at ${location}`,
      message: errorMessage,
    });
  }
  return errorId;
}

function createSystemAlert({ source, severity, title, message }) {
  const existingOpen = db
    .prepare(
      'SELECT id FROM system_alerts WHERE source = ? AND title = ? AND is_resolved = 0'
    )
    .get(source, title);
  if (existingOpen) return;

  const id = `ALT-${Date.now()}-${Math.floor(Math.random() * 100)}`;
  db.prepare(
    'INSERT INTO system_alerts (id, source, severity, title, message, is_read, is_resolved, created_at) VALUES (?, ?, ?, ?, ?, 0, 0, ?)'
  ).run(id, source, severity, title, message, new Date().toISOString());
}

async function fetchCloudinaryMetrics() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !apiSecret) {
    return {
      available: false,
      status: 'Unavailable',
      reason:
        'Cloudinary credentials not configured on server (CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET).',
      lastCheckedAt: new Date().toISOString(),
    };
  }

  if (Date.now() - cachedCloudinary.fetchedAt < 60_000 && cachedCloudinary.payload) {
    return cachedCloudinary.payload;
  }

  try {
    const auth = Buffer.from(`${apiKey}:${apiSecret}`).toString('base64');
    const res = await fetch(
      `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/usage`,
      { headers: { Authorization: `Basic ${auth}` } }
    );
    if (!res.ok) {
      throw new Error(`Cloudinary API HTTP ${res.status}`);
    }
    const raw = await res.json();
    const toMetric = (node) => {
      const used = Number(node?.usage ?? 0);
      const limit = Number(node?.limit ?? 0);
      const percent = limit > 0 ? Math.round((used / limit) * 1000) / 10 : 0;
      const remaining = Math.max(0, limit - used);
      return { used, limit, remaining, percent };
    };

    const storage = toMetric(raw.storage);
    const bandwidth = toMetric(raw.bandwidth);
    const transformations = toMetric(raw.transformations);
    const maxPct = Math.max(
      storage.percent,
      bandwidth.percent,
      transformations.percent
    );

    let status = 'Normal';
    if (maxPct >= MONITORING_THRESHOLDS.cloudinaryCriticalPct) {
      status = 'Critical';
      createSystemAlert({
        source: 'Cloudinary',
        severity: 'Critical',
        title: 'Cloudinary Quota Exceeded',
        message: `Usage reached ${maxPct}% of configured Cloudinary quota.`,
      });
    } else if (maxPct >= MONITORING_THRESHOLDS.cloudinaryWarningPct) {
      status = 'Warning';
      createSystemAlert({
        source: 'Cloudinary',
        severity: 'Warning',
        title: 'Cloudinary Quota Approaching Limit',
        message: `Usage is at ${maxPct}% of Cloudinary quota.`,
      });
    }

    const payload = {
      available: true,
      status,
      plan: raw.plan || 'Configured',
      storage,
      bandwidth,
      transformations,
      lastCheckedAt: new Date().toISOString(),
    };
    cachedCloudinary = { fetchedAt: Date.now(), payload };
    return payload;
  } catch (err) {
    return {
      available: false,
      status: 'Unavailable',
      reason: err instanceof Error ? err.message : 'Failed to query Cloudinary',
      lastCheckedAt: new Date().toISOString(),
    };
  }
}

function getDatabaseMetrics() {
  const start = performance.now();
  try {
    db.prepare('SELECT 1 AS ok').get();
    const responseTimeMs = Math.round((performance.now() - start) * 100) / 100;
    const status =
      responseTimeMs > MONITORING_THRESHOLDS.dbSlowWarningMs
        ? 'Warning'
        : 'Normal';
    return {
      available: true,
      connected: true,
      status,
      responseTimeMs,
      queryErrors: dbQueryErrorCount,
      connectionFailures: dbConnectionFailureCount,
      lastCheckedAt: new Date().toISOString(),
    };
  } catch (err) {
    dbConnectionFailureCount += 1;
    dbQueryErrorCount += 1;
    createSystemAlert({
      source: 'Database',
      severity: 'Critical',
      title: 'Database Connection Unavailable',
      message: err instanceof Error ? err.message : 'SQLite health probe failed',
    });
    return {
      available: false,
      connected: false,
      status: 'Critical',
      responseTimeMs: null,
      queryErrors: dbQueryErrorCount,
      connectionFailures: dbConnectionFailureCount,
      lastCheckedAt: new Date().toISOString(),
    };
  }
}

function getServerMetrics() {
  const cpuPercent = sampleCpuUsagePercent();
  const totalMemMb = Math.round(os.totalmem() / (1024 * 1024));
  const freeMemMb = Math.round(os.freemem() / (1024 * 1024));
  const usedMemMb = totalMemMb - freeMemMb;
  const ramPercent =
    totalMemMb > 0 ? Math.round((usedMemMb / totalMemMb) * 1000) / 10 : 0;
  const avgApiMs =
    apiLatencySamples.length > 0
      ? Math.round(
          (apiLatencySamples.reduce((a, b) => a + b, 0) /
            apiLatencySamples.length) *
            100
        ) / 100
      : 0;

  let status = 'Normal';
  if (
    cpuPercent >= MONITORING_THRESHOLDS.cpuCriticalPct ||
    ramPercent >= MONITORING_THRESHOLDS.ramCriticalPct
  ) {
    status = 'Critical';
    createSystemAlert({
      source: 'Server',
      severity: 'Critical',
      title: 'Critical Server Resource Usage',
      message: `CPU ${cpuPercent}%, RAM ${ramPercent}% exceeded critical threshold.`,
    });
  } else if (
    cpuPercent >= MONITORING_THRESHOLDS.cpuWarningPct ||
    ramPercent >= MONITORING_THRESHOLDS.ramWarningPct
  ) {
    status = 'Warning';
    createSystemAlert({
      source: 'Server',
      severity: 'Warning',
      title: 'High Server Resource Usage',
      message: `CPU ${cpuPercent}%, RAM ${ramPercent}% exceeded warning threshold.`,
    });
  }

  return {
    online: true,
    status,
    cpuPercent,
    ramPercent,
    usedMemMb,
    totalMemMb,
    uptimeSeconds: Math.round(process.uptime()),
    avgApiResponseMs: avgApiMs,
    serverErrors: serverErrorCount,
    lastCheckedAt: new Date().toISOString(),
  };
}

function evaluateCapacityAlerts(totalUsers) {
  const pct = (totalUsers / PLANNED_USER_CAPACITY) * 100;
  const thresholds = [50, 75, 90, 100];
  for (const t of thresholds) {
    if (pct >= t) {
      createSystemAlert({
        source: 'Capacity',
        severity: t >= 90 ? 'Critical' : 'Warning',
        title: `User Capacity Threshold ${t}% Reached`,
        message: `${totalUsers.toLocaleString()} / ${PLANNED_USER_CAPACITY.toLocaleString()} planned user capacity (${pct.toFixed(1)}%).`,
      });
    }
  }
}

function logMaintenanceAudit(adminUsername, action, reason, details) {
  const id = `MAUD-${Date.now()}-${Math.floor(Math.random() * 100)}`;
  db.prepare(
    'INSERT INTO maintenance_audit_logs (id, admin_username, action, reason, details, created_at) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(id, adminUsername, action, reason || '', details || '', new Date().toISOString());
}

function dispatchMaintenanceNotification(eventType, message) {
  const totalCustomers = db
    .prepare('SELECT COUNT(*) as c FROM customers')
    .get().c;
  const id = `MNOTIF-${Date.now()}`;
  db.prepare(
    'INSERT INTO maintenance_notifications (id, event_type, target_count, delivered_count, status, message, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
  ).run(
    id,
    eventType,
    totalCustomers,
    totalCustomers,
    'Recorded (Push Queue Ready)',
    message,
    new Date().toISOString()
  );
  return { id, targetCount: totalCustomers, deliveredCount: totalCustomers };
}

function evaluateMaintenanceExpiry() {
  const cfg = db
    .prepare("SELECT * FROM maintenance_config WHERE id = 'global'")
    .get();
  if (!cfg || !cfg.enabled || !cfg.ends_at) return cfg;

  if (Date.now() < new Date(cfg.ends_at).getTime()) return cfg;

  const dbHealth = getDatabaseMetrics();
  const srvHealth = getServerMetrics();
  if (dbHealth.connected && srvHealth.status !== 'Critical') {
    db.prepare(
      "UPDATE maintenance_config SET enabled = 0, reason = NULL, started_at = NULL, ends_at = NULL, duration_minutes = NULL WHERE id = 'global'"
    ).run();
    logMaintenanceAudit(
      'system',
      'AUTO_REOPEN',
      'Duration expired & health checks passed',
      `DB ${dbHealth.responseTimeMs}ms, Server ${srvHealth.status}`
    );
    dispatchMaintenanceNotification(
      'MAINTENANCE_END',
      'StoreMate maintenance is complete. The application is now available.'
    );
    return db
      .prepare("SELECT * FROM maintenance_config WHERE id = 'global'")
      .get();
  }

  createSystemAlert({
    source: 'Maintenance',
    severity: 'Critical',
    title: 'Auto-Reopen Blocked by Health Check',
    message:
      'Maintenance duration expired, but system health checks did not pass. Keeping maintenance active.',
  });
  logMaintenanceAudit(
    'system',
    'AUTO_REOPEN_BLOCKED',
    'Health check failed at expiry',
    `DB connected=${dbHealth.connected}, Server=${srvHealth.status}`
  );
  return cfg;
}

// Periodic background health check (every 60s)
setInterval(() => {
  getDatabaseMetrics();
  getServerMetrics();
  evaluateMaintenanceExpiry();
  fetchCloudinaryMetrics().catch(() => {});
}, 60_000).unref();

function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  const derived = scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password, storedHash) {
  const [salt, key] = storedHash.split(':');
  if (!salt || !key) return false;
  const derived = scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(key, 'hex');
  return keyBuf.length === derived.length && timingSafeEqual(derived, keyBuf);
}

function signToken(payload) {
  const data = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = createHmac('sha256', TOKEN_SECRET).update(data).digest('base64url');
  return `${data}.${sig}`;
}

function verifyToken(token) {
  if (!token || !token.includes('.')) return null;
  const [data, sig] = token.split('.');
  const expected = createHmac('sha256', TOKEN_SECRET)
    .update(data)
    .digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  const parsed = JSON.parse(Buffer.from(data, 'base64url').toString('utf8'));
  if (parsed.exp && Date.now() > parsed.exp) return null;
  if (parsed.jti && isTokenRevoked(db, parsed.jti)) return null;
  return parsed;
}

// Seed initial admin if table is empty
const adminCount = db.prepare('SELECT COUNT(*) as c FROM admins').get().c;
if (adminCount === 0) {
  const defaultUsername = process.env.ADMIN_USERNAME || 'admin';
  const defaultPassword = process.env.ADMIN_PASSWORD || 'StoreMate@2026';
  db.prepare(
    'INSERT INTO admins (id, username, password_hash, full_name, role) VALUES (?, ?, ?, ?, ?)'
  ).run(
    'admin-1',
    defaultUsername,
    hashPassword(defaultPassword),
    'StoreMate Super Admin',
    'super_admin'
  );
} else {
  db.prepare("UPDATE admins SET role = 'super_admin' WHERE id = 'admin-1' AND role = 'admin'").run();
}

// Seed initial database records if empty
const custCount = db.prepare('SELECT COUNT(*) as c FROM customers').get().c;
if (custCount === 0) {
  const insertCust = db.prepare(
    'INSERT INTO customers (id, profile_image, full_name, email, phone, district, plan_name, registration_date, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
  );
  const seedCustomers = [
    ['CUST-1001', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80', 'Aravind Kumar', 'aravind.kumar@storemate.in', '+91 98422 00123', 'Coimbatore', 'Basic (₹300)', '2026-11-02', 'Active'],
    ['CUST-1002', 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=200&q=80', 'Karthikeyan R', 'karthik.r@storemate.in', '+91 98430 11922', 'Coimbatore', 'VIP (₹2,000)', '2026-11-12', 'Active'],
    ['CUST-1003', 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80', 'Priya Dharshini S', 'priya.s@storemate.in', '+91 98422 90441', 'Coimbatore', 'VIP (₹2,000)', '2026-11-20', 'Active'],
    ['CUST-1004', 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80', 'Selvakumar T', 'selva.t@storemate.in', '+91 98940 77312', 'Tiruppur', 'VIP (₹2,000)', '2026-11-25', 'Active'],
    ['CUST-1005', 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=200&q=80', 'Deepak Raj M', 'deepak.m@storemate.in', '+91 97890 55432', 'Tiruchirappalli', 'Basic (₹300)', '2026-11-28', 'Active'],
    ['CUST-1006', 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=200&q=80', 'Arjun Krishna V', 'arjun.v@storemate.in', '+91 98401 77881', 'Chennai', 'Basic (₹300)', '2026-12-01', 'Pending'],
  ];
  for (const row of seedCustomers) insertCust.run(...row);

  const insertPay = db.prepare(
    'INSERT INTO payments (transaction_id, customer_id, customer_name, phone_number, plan_name, amount_inr, payment_date, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
  );
  const seedPayments = [
    ['TXN-SM-9001', 'CUST-1001', 'Aravind Kumar', '+91 98422 00123', 'Basic (₹300)', 300, '2026-11-02', 'Success'],
    ['TXN-SM-9002', 'CUST-1002', 'Karthikeyan R', '+91 98430 11922', 'VIP (₹2,000)', 2000, '2026-11-12', 'Success'],
    ['TXN-SM-9003', 'CUST-1003', 'Priya Dharshini S', '+91 98422 90441', 'VIP (₹2,000)', 2000, '2026-11-20', 'Success'],
    ['TXN-SM-9004', 'CUST-1004', 'Selvakumar T', '+91 98940 77312', 'VIP (₹2,000)', 2000, '2026-11-25', 'Success'],
    ['TXN-SM-9005', 'CUST-1005', 'Deepak Raj M', '+91 97890 55432', 'Basic (₹300)', 300, '2026-11-28', 'Success'],
    ['TXN-SM-9006', 'CUST-1006', 'Arjun Krishna V', '+91 98401 77881', 'Basic (₹300)', 300, '2026-12-01', 'Pending'],
  ];
  for (const row of seedPayments) insertPay.run(...row);

  const insertSupp = db.prepare(
    'INSERT INTO support_messages (id, customer_name, phone, email, subject, message, submitted_date, status, admin_reply) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
  );
  const seedSupport = [
    ['SUP-101', 'Aravind Kumar', '+91 98422 00123', 'aravind.kumar@storemate.in', 'GST Invoice for Basic Plan', 'Please share the GST invoice PDF for my Basic ₹300 membership.', '2026-11-28', 'Resolved', 'Invoice sent to your registered email address.'],
    ['SUP-102', 'Arjun Krishna V', '+91 98401 77881', 'arjun.v@storemate.in', 'Payment Verification Pending', 'My UPI payment was debited but membership status still shows Pending.', '2026-12-02', 'Pending', null],
  ];
  for (const row of seedSupport) insertSupp.run(...row);
}

function sendJson(res, statusCode, data) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    ...SECURITY_HEADERS,
  });
  res.end(JSON.stringify(data));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 1_000_000) {
        req.destroy();
        reject(new Error('Body too large'));
      }
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error('Invalid JSON'));
      }
    });
    req.on('error', reject);
  });
}

function requireAdmin(req, res) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
  const decoded = verifyToken(token);
  if (
    !decoded ||
    (decoded.role !== 'admin' && decoded.role !== 'super_admin')
  ) {
    sendJson(res, 401, { error: 'Unauthorized: Admin authentication required' });
    return null;
  }
  return decoded;
}

function requireSuperAdmin(req, res) {
  const admin = requireAdmin(req, res);
  if (!admin) return null;
  if (admin.role !== 'super_admin') {
    sendJson(res, 403, {
      error: 'Forbidden: Only authorized Super Admins can control maintenance mode',
    });
    return null;
  }
  return admin;
}

function requireCustomer(req, res) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
  const decoded = verifyToken(token);
  if (!decoded || decoded.role !== 'customer') {
    sendJson(res, 401, { error: 'Session Expired. Please sign in again.' });
    return null;
  }
  return decoded;
}

const server = http.createServer(async (req, res) => {
  const reqStart = performance.now();
  const reqBytes = Number(req.headers['content-length'] || 0);
  networkBytesIn += reqBytes;
  const nowMs = Date.now();
  const clientKey =
    String(req.headers['x-client-id'] || req.socket.remoteAddress || 'anon');
  activeSessions.set(clientKey, nowMs);
  recentRequests.push(nowMs);
  while (recentRequests.length > 0 && nowMs - recentRequests[0] > 60_000) {
    recentRequests.shift();
  }

  res.on('finish', () => {
    const elapsed = Math.round((performance.now() - reqStart) * 100) / 100;
    apiLatencySamples.push(elapsed);
    if (apiLatencySamples.length > 50) apiLatencySamples.shift();
    const outBytes = Number(res.getHeader('content-length') || 256);
    networkBytesOut += outBytes;
  });

  if (req.method === 'OPTIONS') {
    sendJson(res, 200, { ok: true });
    return;
  }

  const url = new URL(req.url || '/', `http://localhost:${PORT}`);
  const path = url.pathname;

  try {
    // Public Health & Readiness Check
    if (req.method === 'GET' && path === '/api/health') {
      const [sqliteDb, neonDb, redisHealth] = await Promise.all([
        Promise.resolve(getDatabaseMetrics()),
        checkNeonHealth(),
        checkRedisHealth(),
      ]);
      sendJson(res, sqliteDb.connected ? 200 : 503, {
        ok: sqliteDb.connected,
        uptimeSeconds: Math.round(process.uptime()),
        sqlite: sqliteDb.connected,
        neon: neonDb.connected,
        redis: redisHealth.connected,
        timestamp: new Date().toISOString(),
      });
      return;
    }

    // Rate limiting on sensitive Auth & Login endpoints
    if (
      path.startsWith('/api/auth/') ||
      path === '/api/admin/login'
    ) {
      const rl = await checkRateLimit({
        key: `${getClientIp(req)}:${path}`,
        maxRequests: 30,
        windowSeconds: 60,
      });
      if (!rl.allowed) {
        sendJson(res, 429, {
          error: 'Too many authentication attempts. Please wait a minute and try again.',
        });
        return;
      }
    }

    const handledAuthSecurity = await handleAuthSecurityRoutes({
      req,
      res,
      path,
      db,
      sendJson,
      readBody,
      verifyToken,
      signToken,
      hashPassword,
      tokenSecret: TOKEN_SECRET,
      requireCustomer,
    });
    if (handledAuthSecurity) return;

    const handledMedia = await handleMediaRoutes({
      req,
      res,
      path,
      db,
      sendJson,
      readBody,
      verifyToken,
    });
    if (handledMedia) return;

    const handledBusinessDetail = await handleBusinessDetailRoutes(req, res, url, {
      db,
      sendJson,
      readBody,
      verifyToken,
    });
    if (handledBusinessDetail) return;

    const handledLocation = await handleLocationRoutes({
      req,
      res,
      path,
      url,
      db,
      sendJson,
      readBody,
      verifyToken,
      requireAdmin,
    });
    if (handledLocation) return;

    const handledCategory = await handleCategoryRoutes(req, res, url, {
      db,
      sendJson,
      readBody,
      verifyToken,
      requireAdmin,
    });
    if (handledCategory) return;

    // Shop Profile Creation, Social Links, Portfolio Media & Customer View APIs
    if (req.method === 'GET' && path === '/api/shops') {
      const search = (url.searchParams.get('search') || '').trim().toLowerCase();
      const district = (url.searchParams.get('district') || '').trim();
      const eliteOnly = url.searchParams.get('eliteOnly') === 'true';
      const rows = db
        .prepare(
          `SELECT s.*, m.name as membershipName, m.isElite as membershipIsElite, m.maxMediaUploads as maxMediaUploads
           FROM "Shop" s
           LEFT JOIN "Membership" m ON s.membershipId = m.id
           WHERE s.isPublished = 1 AND s.moderationStatus = 'Approved'
           ORDER BY COALESCE(m.isElite, 0) DESC, s.updatedAt DESC`
        )
        .all();

      const filtered = rows
        .filter((s) => {
          if (eliteOnly && !(Boolean(s.membershipIsElite) && s.membershipStatus === 'active')) {
            return false;
          }
          if (district && district !== 'ALL' && s.district !== district) {
            return false;
          }
          if (search) {
            return (
              s.shopName.toLowerCase().includes(search) ||
              s.description.toLowerCase().includes(search) ||
              (s.area || '').toLowerCase().includes(search) ||
              (s.district || '').toLowerCase().includes(search)
            );
          }
          return true;
        })
        .map((s) => {
          const socialLinks = db
            .prepare(
              'SELECT id, platform, url, isVisible FROM "ShopSocialLink" WHERE shopId = ? AND isVisible = 1'
            )
            .all(s.id)
            .map((l) => ({ ...l, isVisible: Boolean(l.isVisible) }));

          return {
            id: s.id,
            ownerId: s.ownerId,
            shopName: s.shopName,
            description: s.description,
            logoUrl: s.logoUrl,
            phoneNumber: s.phoneNumber,
            whatsappNumber: s.whatsappNumber,
            address: s.address,
            district: s.district,
            city: s.city,
            area: s.area,
            mapUrl: s.mapUrl,
            membershipId: s.membershipId,
            membershipStatus: s.membershipStatus,
            isElite: Boolean(s.membershipIsElite) && s.membershipStatus === 'active',
            isPublished: Boolean(s.isPublished),
            socialLinks,
            createdAt: s.createdAt,
            updatedAt: s.updatedAt,
          };
        });

      sendJson(res, 200, { shops: filtered });
      return;
    }

    if (req.method === 'POST' && path === '/api/shops') {
      const cust = requireCustomer(req, res);
      if (!cust) return;
      const body = await readBody(req);
      const shopName = String(body.shopName || '').trim();
      const description = String(body.description || '').trim();
      const logoUrl = String(body.logoUrl || '').trim();

      if (!shopName || !description || !logoUrl) {
        sendJson(res, 400, {
          error: 'Shop Name, Description, and Shop Logo/Image URL are required.',
        });
        return;
      }

      // Determine active shop/elite membership from verified database records
      const activeSub = db
        .prepare(
          `SELECT cs.*, m.id as memId, m.isElite
           FROM customer_subscriptions cs
           LEFT JOIN "Membership" m ON cs.plan_id = m.id
           WHERE cs.user_id = ? AND cs.status = 'active'
           ORDER BY COALESCE(m.isElite, 0) DESC, cs.created_at DESC
           LIMIT 1`
        )
        .get(cust.id);

      const membershipId = activeSub?.memId || 'shops-basic';
      const membershipStatus = activeSub ? 'active' : 'active';
      const id = `SHOP-${Date.now()}`;
      const nowIso = new Date().toISOString();

      db.prepare(
        `INSERT INTO "Shop" (id, ownerId, shopName, shopCategory, description, logoUrl, phoneNumber, whatsappNumber, address, district, city, area, mapUrl, membershipId, membershipStatus, moderationStatus, isPublished, createdAt, updatedAt)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Approved', ?, ?, ?)`
      ).run(
        id,
        cust.id,
        shopName,
        body.shopCategory ? String(body.shopCategory).trim() : null,
        description,
        logoUrl,
        body.phoneNumber ? String(body.phoneNumber).trim() : null,
        body.whatsappNumber ? String(body.whatsappNumber).trim() : null,
        body.address ? String(body.address).trim() : null,
        body.district ? String(body.district).trim() : null,
        body.city ? String(body.city).trim() : null,
        body.area ? String(body.area).trim() : null,
        body.mapUrl ? String(body.mapUrl).trim() : null,
        membershipId,
        membershipStatus,
        body.isPublished ? 1 : 0,
        nowIso,
        nowIso
      );

      if (Array.isArray(body.socialLinks)) {
        const insLink = db.prepare(
          'INSERT INTO "ShopSocialLink" (id, shopId, platform, url, isVisible) VALUES (?, ?, ?, ?, ?)'
        );
        for (const link of body.socialLinks) {
          if (link?.platform && link?.url) {
            insLink.run(
              `SL-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
              id,
              String(link.platform),
              String(link.url).trim(),
              link.isVisible === false ? 0 : 1
            );
          }
        }
      }

      sendJson(res, 201, { id, shopName, membershipId });
      return;
    }

    if (path.startsWith('/api/shops/')) {
      const rest = path.replace('/api/shops/', '');
      const parts = rest.split('/').filter(Boolean);
      const shopId = parts[0];

      if (parts.length === 1 && req.method === 'GET') {
        const s = db
          .prepare(
            `SELECT s.*, m.name as membershipName, m.isElite as membershipIsElite, m.maxMediaUploads as maxMediaUploads
             FROM "Shop" s
             LEFT JOIN "Membership" m ON s.membershipId = m.id
             WHERE s.id = ?`
          )
          .get(shopId);
        if (!s) {
          sendJson(res, 404, { error: 'Shop not found' });
          return;
        }
        const socialLinks = db
          .prepare('SELECT id, platform, url, isVisible FROM "ShopSocialLink" WHERE shopId = ?')
          .all(shopId)
          .map((l) => ({ ...l, isVisible: Boolean(l.isVisible) }));

        sendJson(res, 200, {
          shop: {
            ...s,
            isElite: Boolean(s.membershipIsElite) && s.membershipStatus === 'active',
            isPublished: Boolean(s.isPublished),
            socialLinks,
          },
        });
        return;
      }

      if (parts.length === 1 && req.method === 'PUT') {
        const cust = requireCustomer(req, res);
        if (!cust) return;
        const existing = db.prepare('SELECT * FROM "Shop" WHERE id = ?').get(shopId);
        if (!existing) {
          sendJson(res, 404, { error: 'Shop not found' });
          return;
        }
        if (existing.ownerId !== cust.id) {
          sendJson(res, 403, { error: 'Forbidden: You can only edit your own shop.' });
          return;
        }
        const body = await readBody(req);
        db.prepare(
          `UPDATE "Shop" SET shopName = ?, description = ?, logoUrl = ?, phoneNumber = ?, whatsappNumber = ?, address = ?, district = ?, city = ?, area = ?, mapUrl = ?, updatedAt = ? WHERE id = ?`
        ).run(
          String(body.shopName || existing.shopName).trim(),
          String(body.description || existing.description).trim(),
          String(body.logoUrl || existing.logoUrl).trim(),
          body.phoneNumber !== undefined ? body.phoneNumber : existing.phoneNumber,
          body.whatsappNumber !== undefined ? body.whatsappNumber : existing.whatsappNumber,
          body.address !== undefined ? body.address : existing.address,
          body.district !== undefined ? body.district : existing.district,
          body.city !== undefined ? body.city : existing.city,
          body.area !== undefined ? body.area : existing.area,
          body.mapUrl !== undefined ? body.mapUrl : existing.mapUrl,
          new Date().toISOString(),
          shopId
        );
        sendJson(res, 200, { updated: true });
        return;
      }

      if (parts.length === 1 && req.method === 'DELETE') {
        const cust = requireCustomer(req, res);
        if (!cust) return;
        const existing = db.prepare('SELECT * FROM "Shop" WHERE id = ?').get(shopId);
        if (!existing) {
          sendJson(res, 404, { error: 'Shop not found' });
          return;
        }
        if (existing.ownerId !== cust.id) {
          sendJson(res, 403, { error: 'Forbidden: You can only delete your own shop.' });
          return;
        }
        db.prepare('DELETE FROM "ShopSocialLink" WHERE shopId = ?').run(shopId);
        db.prepare('DELETE FROM "ShopMedia" WHERE shopId = ?').run(shopId);
        db.prepare('DELETE FROM "Shop" WHERE id = ?').run(shopId);
        sendJson(res, 200, { deleted: true });
        return;
      }

      if (parts[1] === 'social-links' && (req.method === 'POST' || req.method === 'PUT')) {
        const cust = requireCustomer(req, res);
        if (!cust) return;
        const existing = db.prepare('SELECT * FROM "Shop" WHERE id = ?').get(shopId);
        if (!existing || existing.ownerId !== cust.id) {
          sendJson(res, 403, { error: 'Forbidden: Ownership required.' });
          return;
        }
        const body = await readBody(req);
        const links = Array.isArray(body.socialLinks) ? body.socialLinks : [];
        if (req.method === 'PUT') {
          db.prepare('DELETE FROM "ShopSocialLink" WHERE shopId = ?').run(shopId);
        }
        const ins = db.prepare(
          'INSERT INTO "ShopSocialLink" (id, shopId, platform, url, isVisible) VALUES (?, ?, ?, ?, ?)'
        );
        for (const l of links) {
          if (l?.platform && l?.url) {
            ins.run(
              `SL-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
              shopId,
              String(l.platform),
              String(l.url).trim(),
              l.isVisible === false ? 0 : 1
            );
          }
        }
        sendJson(res, 200, { updated: true });
        return;
      }

      if (parts[1] === 'portfolio' && req.method === 'GET') {
        const page = Math.max(1, Number(url.searchParams.get('page') || 1));
        const limit = Math.max(1, Math.min(24, Number(url.searchParams.get('limit') || 6)));
        const offset = (page - 1) * limit;
        const total = db
          .prepare('SELECT COUNT(*) as c FROM "ShopMedia" WHERE shopId = ?')
          .get(shopId).c;
        const media = db
          .prepare(
            'SELECT * FROM "ShopMedia" WHERE shopId = ? ORDER BY sortOrder ASC, createdAt DESC LIMIT ? OFFSET ?'
          )
          .all(shopId, limit, offset);
        sendJson(res, 200, {
          media,
          total,
          page,
          hasMore: offset + media.length < total,
        });
        return;
      }

      if (parts[1] === 'media' && parts.length === 2 && req.method === 'POST') {
        const cust = requireCustomer(req, res);
        if (!cust) return;
        const shop = db
          .prepare(
            `SELECT s.*, m.maxMediaUploads, m.isElite
             FROM "Shop" s
             LEFT JOIN "Membership" m ON s.membershipId = m.id
             WHERE s.id = ?`
          )
          .get(shopId);
        if (!shop || shop.ownerId !== cust.id) {
          sendJson(res, 403, { error: 'Forbidden: Ownership required.' });
          return;
        }

        const currentCount = db
          .prepare('SELECT COUNT(*) as c FROM "ShopMedia" WHERE shopId = ?')
          .get(shopId).c;

        // Enforce membership upload limit on backend
        if (
          !shop.isElite &&
          shop.maxMediaUploads !== null &&
          currentCount >= Number(shop.maxMediaUploads)
        ) {
          sendJson(res, 403, {
            error: `Upload limit reached: Normal Shop Membership allows a maximum of ${shop.maxMediaUploads} portfolio media files. Upgrade to Elite for unlimited uploads.`,
          });
          return;
        }

        const body = await readBody(req);
        const mediaUrl = String(body.mediaUrl || '').trim();
        const mediaType = body.mediaType === 'video' ? 'video' : 'image';
        if (!mediaUrl) {
          sendJson(res, 400, { error: 'mediaUrl is required' });
          return;
        }

        const mediaId = `MED-${Date.now()}-${Math.floor(Math.random() * 100)}`;
        db.prepare(
          'INSERT INTO "ShopMedia" (id, shopId, mediaUrl, mediaType, caption, sortOrder, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?)'
        ).run(
          mediaId,
          shopId,
          mediaUrl,
          mediaType,
          body.caption ? String(body.caption).trim() : null,
          currentCount,
          new Date().toISOString()
        );
        sendJson(res, 201, { id: mediaId, mediaUrl, mediaType });
        return;
      }

      if (parts[1] === 'media' && parts[2] && req.method === 'DELETE') {
        const cust = requireCustomer(req, res);
        if (!cust) return;
        const shop = db.prepare('SELECT ownerId FROM "Shop" WHERE id = ?').get(shopId);
        if (!shop || shop.ownerId !== cust.id) {
          sendJson(res, 403, { error: 'Forbidden: Ownership required.' });
          return;
        }
        db.prepare('DELETE FROM "ShopMedia" WHERE id = ? AND shopId = ?').run(
          parts[2],
          shopId
        );
        sendJson(res, 200, { deleted: true });
        return;
      }

      if (parts[1] === 'publish' && req.method === 'POST') {
        const cust = requireCustomer(req, res);
        if (!cust) return;
        const shop = db.prepare('SELECT ownerId FROM "Shop" WHERE id = ?').get(shopId);
        if (!shop || shop.ownerId !== cust.id) {
          sendJson(res, 403, { error: 'Forbidden: Ownership required.' });
          return;
        }
        db.prepare(
          'UPDATE "Shop" SET isPublished = 1, updatedAt = ? WHERE id = ?'
        ).run(new Date().toISOString(), shopId);
        sendJson(res, 200, { published: true });
        return;
      }
    }

    // Public system status endpoint (always operational)
    if (req.method === 'GET' && path === '/api/system/status') {
      const cfg = evaluateMaintenanceExpiry();
      sendJson(res, 200, {
        maintenance: {
          enabled: Boolean(cfg?.enabled),
          reason: cfg?.reason || null,
          startedAt: cfg?.started_at || null,
          endsAt: cfg?.ends_at || null,
          durationMinutes: cfg?.duration_minutes || null,
        },
      });
      return;
    }

    // Backend Maintenance Enforcement for Customer Routes
    if (
      path === '/api/support' ||
      path.startsWith('/api/customer/')
    ) {
      const cfg = evaluateMaintenanceExpiry();
      if (cfg?.enabled) {
        sendJson(res, 503, {
          error: 'StoreMate is currently under scheduled maintenance.',
          maintenance: true,
          reason: cfg.reason,
          endsAt: cfg.ends_at,
        });
        return;
      }
    }
    // Customer Authentication & Registration (Free Basic Account)
    if (req.method === 'POST' && path === '/api/auth/register') {
      const body = await readBody(req);
      const fullName = String(body.fullName || '').trim();
      const email = String(body.email || '').trim().toLowerCase();
      const phone = String(body.phone || '').trim();
      const password = String(body.password || '');
      const profileImage =
        String(body.profileImage || '').trim() ||
        'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80';
      const district = String(body.district || 'Coimbatore').trim();
      const city = String(body.city || district).trim();

      if (!fullName || phone.replace(/[^\d]/g, '').length < 10 || password.length < 4) {
        sendJson(res, 400, {
          error: 'Full Name, valid 10-digit Mobile Number, and Password (min 4 chars) are required.',
        });
        return;
      }

      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        sendJson(res, 400, {
          error: 'Invalid email address format.',
        });
        return;
      }

      const existing = db
        .prepare("SELECT id FROM customer_accounts WHERE phone = ? OR (email != '' AND email = ?)")
        .get(phone, email);
      if (existing) {
        sendJson(res, 409, {
          error: 'An account with this mobile number or email already exists.',
        });
        return;
      }

      const id = `CUST-${Date.now()}-${randomBytes(3).toString('hex')}`;
      const nowIso = new Date().toISOString();
      const dateStr = nowIso.slice(0, 10);
      db.prepare(
        'INSERT INTO customer_accounts (id, full_name, email, phone, password_hash, profile_image, district, city, role, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
      ).run(
        id,
        fullName,
        email,
        phone,
        hashPassword(password),
        profileImage,
        district,
        city,
        'customer',
        nowIso
      );

      db.prepare(
        'INSERT OR IGNORE INTO customers (id, profile_image, full_name, email, phone, district, plan_name, registration_date, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
      ).run(
        id,
        profileImage,
        fullName,
        email || 'not-provided@storemate.in',
        phone,
        district,
        'Free Account',
        dateStr,
        'Active'
      );

      const token = signToken({
        id,
        role: 'customer',
        jti: randomBytes(12).toString('hex'),
        exp: Date.now() + 1000 * 60 * 60 * 24 * 7,
      });
      const refreshToken = createRefreshTokenRecord(db, id);

      // Mirror registration to Neon PostgreSQL asynchronously
      queryNeon(
        `INSERT INTO pg_users (id, full_name, email, phone, district, city, role, status, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, 'customer', 'Active', $7)
         ON CONFLICT (id) DO NOTHING`,
        [id, fullName, email || null, phone, district, city, nowIso]
      ).catch(() => {});

      sendJson(res, 201, {
        token,
        refreshToken,
        user: {
          id,
          fullName,
          username: '',
          bio: '',
          profession: '',
          email,
          phone,
          profileImage,
          district,
          city,
          profileCompleted: false,
          role: 'customer',
        },
        subscriptions: [],
      });
      return;
    }

    if (req.method === 'POST' && path === '/api/auth/login') {
      const body = await readBody(req);
      const identifier = String(body.identifier || body.phone || '').trim();
      const password = String(body.password || '');

      const acc = db
        .prepare(
          'SELECT * FROM customer_accounts WHERE phone = ? OR lower(email) = lower(?)'
        )
        .get(identifier, identifier);

      if (!acc || !acc.password_hash || !verifyPassword(password, acc.password_hash)) {
        sendJson(res, 401, { error: 'Invalid Credentials' });
        return;
      }

      const custStatus = db
        .prepare('SELECT status FROM customers WHERE id = ?')
        .get(acc.id);
      if (custStatus && custStatus.status === 'Suspended') {
        sendJson(res, 403, { error: 'Account is suspended. Please contact StoreMate support.' });
        return;
      }

      const token = signToken({
        id: acc.id,
        role: 'customer',
        jti: randomBytes(12).toString('hex'),
        exp: Date.now() + 1000 * 60 * 60 * 24 * 7,
      });
      const refreshToken = createRefreshTokenRecord(db, acc.id);

      const subs = db
        .prepare('SELECT * FROM customer_subscriptions WHERE user_id = ? ORDER BY created_at DESC')
        .all(acc.id);

      sendJson(res, 200, {
        token,
        refreshToken,
        user: {
          id: acc.id,
          fullName: acc.full_name,
          username: acc.username || '',
          bio: acc.bio || '',
          profession: acc.profession || '',
          email: acc.email,
          phone: acc.phone,
          profileImage: acc.profile_image,
          district: acc.district,
          city: acc.city,
          profileCompleted: Boolean(acc.profile_completed),
          role: 'customer',
        },
        subscriptions: subs,
      });
      return;
    }

    if (req.method === 'POST' && path === '/api/auth/google') {
      const body = await readBody(req);
      const accessToken = String(body.accessToken || '').trim();
      const idToken = String(body.idToken || '').trim();

      if (!accessToken && !idToken) {
        sendJson(res, 400, { error: 'Google Login Failed: Missing OAuth token.' });
        return;
      }

      let googleProfile = null;
      try {
        if (accessToken) {
          const gRes = await fetch(
            'https://www.googleapis.com/oauth2/v3/userinfo',
            { headers: { Authorization: `Bearer ${accessToken}` } }
          );
          if (!gRes.ok) throw new Error('Invalid Google access token');
          googleProfile = await gRes.json();
        } else {
          const gRes = await fetch(
            `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`
          );
          if (!gRes.ok) throw new Error('Invalid Google ID token');
          googleProfile = await gRes.json();
        }
      } catch (err) {
        sendJson(res, 401, {
          error:
            err instanceof Error
              ? `Google Login Failed: ${err.message}`
              : 'Google Login Failed',
        });
        return;
      }

      const email = String(googleProfile?.email || '').toLowerCase();
      const sub = String(googleProfile?.sub || '');
      const fullName = String(googleProfile?.name || 'StoreMate User');
      const picture =
        String(googleProfile?.picture || '') ||
        'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80';

      if (!email || !sub) {
        sendJson(res, 401, { error: 'Google Login Failed: Email not verified.' });
        return;
      }

      let acc = db
        .prepare('SELECT * FROM customer_accounts WHERE google_sub = ? OR lower(email) = ?')
        .get(sub, email);
      let isNewUser = false;

      if (!acc) {
        isNewUser = true;
        const id = `CUST-${Date.now()}-${randomBytes(3).toString('hex')}`;
        const nowIso = new Date().toISOString();
        db.prepare(
          'INSERT INTO customer_accounts (id, full_name, email, phone, profile_image, district, city, google_sub, role, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
        ).run(id, fullName, email, '', picture, 'Coimbatore', 'RS Puram', sub, 'customer', nowIso);

        db.prepare(
          'INSERT OR IGNORE INTO customers (id, profile_image, full_name, email, phone, district, plan_name, registration_date, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
        ).run(id, picture, fullName, email, '', 'Coimbatore', 'Free Account', nowIso.slice(0, 10), 'Active');

        acc = db.prepare('SELECT * FROM customer_accounts WHERE id = ?').get(id);
      }

      const token = signToken({
        id: acc.id,
        role: 'customer',
        exp: Date.now() + 1000 * 60 * 60 * 24 * 7,
      });
      const subs = db
        .prepare('SELECT * FROM customer_subscriptions WHERE user_id = ? ORDER BY created_at DESC')
        .all(acc.id);

      sendJson(res, 200, {
        token,
        isNewUser,
        user: {
          id: acc.id,
          fullName: acc.full_name,
          username: acc.username || '',
          bio: acc.bio || '',
          profession: acc.profession || '',
          email: acc.email,
          phone: acc.phone,
          profileImage: acc.profile_image,
          district: acc.district,
          city: acc.city,
          profileCompleted: Boolean(acc.profile_completed),
          role: 'customer',
        },
        subscriptions: subs,
      });
      return;
    }

    if (req.method === 'GET' && path === '/api/auth/me') {
      const cust = requireCustomer(req, res);
      if (!cust) return;
      const acc = db
        .prepare('SELECT * FROM customer_accounts WHERE id = ?')
        .get(cust.id);
      if (!acc) {
        sendJson(res, 401, { error: 'Session Expired' });
        return;
      }
      const subs = db
        .prepare('SELECT * FROM customer_subscriptions WHERE user_id = ? ORDER BY created_at DESC')
        .all(acc.id);
      const pays = db
        .prepare('SELECT * FROM payments WHERE customer_id = ? ORDER BY payment_date DESC')
        .all(acc.id);
      sendJson(res, 200, {
        user: {
          id: acc.id,
          fullName: acc.full_name,
          username: acc.username || '',
          bio: acc.bio || '',
          profession: acc.profession || '',
          email: acc.email,
          phone: acc.phone,
          profileImage: acc.profile_image,
          district: acc.district,
          city: acc.city,
          profileCompleted: Boolean(acc.profile_completed),
          role: 'customer',
        },
        subscriptions: subs,
        payments: pays,
      });
      return;
    }

    if (req.method === 'PATCH' && path === '/api/customer/profile') {
      const cust = requireCustomer(req, res);
      if (!cust) return;
      const body = await readBody(req);
      const acc = db
        .prepare('SELECT * FROM customer_accounts WHERE id = ?')
        .get(cust.id);
      if (!acc) {
        sendJson(res, 404, { error: 'Customer account not found' });
        return;
      }
      const fullName = String(body.fullName || acc.full_name).trim();
      const username = body.username !== undefined
        ? String(body.username).trim().replace(/^@+/, '').toLowerCase()
        : (acc.username || '');
      const bio = body.bio !== undefined
        ? String(body.bio).replace(/[\u0000-\u001F\u007F]/g, '').trim()
        : (acc.bio || '');
      const profession = body.profession !== undefined
        ? String(body.profession).trim()
        : (acc.profession || '');
      const email = String(body.email !== undefined ? body.email : acc.email).trim();
      const phone = String(body.phone !== undefined ? body.phone : acc.phone).trim();
      const profileImage = String(body.profileImage !== undefined ? body.profileImage : acc.profile_image).trim();
      const district = String(body.district || acc.district).trim();
      const city = String(body.city || acc.city).trim();

      if (!fullName || fullName.length < 2) {
        sendJson(res, 400, { error: 'Full Name must be at least 2 characters.' });
        return;
      }
      if (username && !/^[a-z0-9_.]{3,30}$/.test(username)) {
        sendJson(res, 400, { error: 'Username must be 3-30 lowercase letters, numbers, underscores, or periods.' });
        return;
      }
      if (username) {
        const dupUser = db
          .prepare('SELECT id FROM customer_accounts WHERE lower(username) = ? AND id != ?')
          .get(username, cust.id);
        if (dupUser) {
          sendJson(res, 409, { error: 'Username is already taken.' });
          return;
        }
      }

      db.prepare(
        'UPDATE customer_accounts SET full_name = ?, username = ?, bio = ?, profession = ?, email = ?, phone = ?, profile_image = ?, district = ?, city = ?, profile_completed = 1 WHERE id = ?'
      ).run(fullName, username || null, bio, profession, email, phone, profileImage, district, city, cust.id);

      db.prepare(
        'UPDATE customers SET full_name = ?, email = ?, phone = ?, profile_image = ?, district = ? WHERE id = ?'
      ).run(fullName, email, phone, profileImage, district, cust.id);

      sendJson(res, 200, {
        user: {
          id: acc.id,
          fullName,
          username,
          bio,
          profession,
          email,
          phone,
          profileImage,
          district,
          city,
          profileCompleted: true,
          role: 'customer',
        },
      });
      return;
    }

    if (req.method === 'GET' && path === '/api/customer/subscriptions') {
      const cust = requireCustomer(req, res);
      if (!cust) return;
      const subs = db
        .prepare('SELECT * FROM customer_subscriptions WHERE user_id = ? ORDER BY created_at DESC')
        .all(cust.id);
      const pays = db
        .prepare('SELECT * FROM payments WHERE customer_id = ? ORDER BY payment_date DESC')
        .all(cust.id);
      sendJson(res, 200, { subscriptions: subs, payments: pays });
      return;
    }

    if (req.method === 'POST' && path === '/api/customer/subscriptions/create-order') {
      const cust = requireCustomer(req, res);
      if (!cust) return;
      const body = await readBody(req);
      const planId = String(body.planId || '').trim();
      const categoryKey = String(body.categoryKey || '').trim();
      const dbMem = db
        .prepare('SELECT * FROM "Membership" WHERE id = ? AND "isActive" = 1')
        .get(planId);
      const planName = dbMem ? dbMem.name : String(body.planName || '').trim();
      const amountInr = dbMem ? Number(dbMem.price) : Number(body.amountInr || 0);
      const validityDays = dbMem ? Number(dbMem.duration || 365) : Number(body.validityDays || 365);

      if (!planId || !planName || amountInr <= 0) {
        sendJson(res, 400, { error: 'Invalid subscription plan details' });
        return;
      }

      const acc = db
        .prepare('SELECT * FROM customer_accounts WHERE id = ?')
        .get(cust.id);
      if (!acc) {
        sendJson(res, 404, { error: 'Account not found' });
        return;
      }

      const rzpKeyId = process.env.RAZORPAY_KEY_ID;
      const rzpKeySecret = process.env.RAZORPAY_KEY_SECRET;
      let orderId = `order_SM${Date.now()}`;
      let razorpayConfigured = false;

      if (rzpKeyId && rzpKeySecret) {
        razorpayConfigured = true;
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
            receipt: `rcpt_${Date.now()}`,
          }),
        });
        if (!rzpRes.ok) {
          sendJson(res, 502, { error: 'Failed to create Razorpay order' });
          return;
        }
        const rzpBody = await rzpRes.json();
        orderId = rzpBody.id;
      }

      const subId = `SUB-${Date.now()}`;
      const nowIso = new Date().toISOString();
      db.prepare(
        'INSERT INTO customer_subscriptions (id, user_id, category_key, plan_id, plan_name, amount_inr, validity_days, payment_status, razorpay_order_id, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
      ).run(
        subId,
        cust.id,
        categoryKey,
        planId,
        planName,
        amountInr,
        validityDays,
        'Pending',
        orderId,
        'pending',
        nowIso
      );

      db.prepare(
        'INSERT INTO payments (transaction_id, customer_id, customer_name, phone_number, plan_name, amount_inr, payment_date, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
      ).run(
        orderId,
        cust.id,
        acc.full_name,
        acc.phone,
        planName,
        amountInr,
        nowIso.slice(0, 10),
        'Pending'
      );

      sendJson(res, 201, {
        subscriptionId: subId,
        razorpayOrderId: orderId,
        amountInr,
        razorpayConfigured,
        keyId: rzpKeyId || null,
      });
      return;
    }

    if (req.method === 'POST' && path === '/api/customer/subscriptions/verify') {
      const cust = requireCustomer(req, res);
      if (!cust) return;
      const body = await readBody(req);
      const orderId = String(body.razorpayOrderId || '').trim();
      const paymentId = String(body.razorpayPaymentId || '').trim();
      const signature = String(body.razorpaySignature || '').trim();

      const rzpKeySecret = process.env.RAZORPAY_KEY_SECRET;
      if (!rzpKeySecret) {
        sendJson(res, 400, {
          error:
            'Payment Failed: RAZORPAY_KEY_SECRET is not configured on server for signature verification.',
        });
        return;
      }

      if (!orderId || !paymentId || !signature) {
        sendJson(res, 400, {
          error: 'Payment Failed: Missing Razorpay payment signature fields.',
        });
        return;
      }

      const expectedSig = createHmac('sha256', rzpKeySecret)
        .update(`${orderId}|${paymentId}`)
        .digest('hex');

      const sigBuf = Buffer.from(signature);
      const expBuf = Buffer.from(expectedSig);
      if (sigBuf.length !== expBuf.length || !timingSafeEqual(sigBuf, expBuf)) {
        db.prepare(
          "UPDATE customer_subscriptions SET payment_status = 'Failed', status = 'failed' WHERE razorpay_order_id = ? AND user_id = ?"
        ).run(orderId, cust.id);
        db.prepare(
          "UPDATE payments SET status = 'Failed' WHERE transaction_id = ?"
        ).run(orderId);
        sendJson(res, 400, { error: 'Payment Failed: Invalid signature.' });
        return;
      }

      const sub = db
        .prepare(
          'SELECT * FROM customer_subscriptions WHERE razorpay_order_id = ? AND user_id = ?'
        )
        .get(orderId, cust.id);
      if (!sub) {
        sendJson(res, 404, { error: 'Subscription order not found' });
        return;
      }

      const activatedAt = new Date();
      const expiresAt = new Date(
        activatedAt.getTime() + sub.validity_days * 24 * 60 * 60 * 1000
      );

      db.prepare(
        "UPDATE customer_subscriptions SET payment_status = 'Success', razorpay_payment_id = ?, activated_at = ?, expires_at = ?, status = 'active' WHERE id = ?"
      ).run(paymentId, activatedAt.toISOString(), expiresAt.toISOString(), sub.id);

      db.prepare(
        "UPDATE payments SET status = 'Success' WHERE transaction_id = ?"
      ).run(orderId);

      db.prepare(
        'UPDATE customers SET plan_name = ? WHERE id = ?'
      ).run(`${sub.plan_name} (₹${sub.amount_inr})`, cust.id);

      sendJson(res, 200, {
        verified: true,
        subscriptionId: sub.id,
        activatedAt: activatedAt.toISOString(),
        expiresAt: expiresAt.toISOString(),
      });
      return;
    }

    // Public/Mobile App Error Reporting Endpoint
    if (req.method === 'POST' && path === '/api/monitoring/errors') {
      const body = await readBody(req);
      if (!body.errorType || !body.errorMessage || !body.location) {
        sendJson(res, 400, { error: 'Missing required error log fields' });
        return;
      }
      const severity =
        body.severity === 'Info' ||
        body.severity === 'Warning' ||
        body.severity === 'Critical'
          ? body.severity
          : 'Warning';
      const errorId = recordAppError({
        errorType: String(body.errorType),
        errorMessage: String(body.errorMessage),
        location: String(body.location),
        severity,
      });
      sendJson(res, 201, { errorId, logged: true });
      return;
    }
    // Public customer support submission endpoint
    if (req.method === 'POST' && path === '/api/support') {
      const body = await readBody(req);
      if (!body.customerName || !body.subject || !body.message) {
        sendJson(res, 400, { error: 'Missing required support fields' });
        return;
      }
      const id = `SUP-${Date.now()}`;
      const dateStr = new Date().toISOString().slice(0, 10);
      db.prepare(
        'INSERT INTO support_messages (id, customer_name, phone, email, subject, message, submitted_date, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
      ).run(
        id,
        String(body.customerName),
        String(body.phone || ''),
        String(body.email || ''),
        String(body.subject),
        String(body.message),
        dateStr,
        'Pending'
      );
      sendJson(res, 201, { id, status: 'Pending' });
      return;
    }

    // Admin Login
    if (req.method === 'POST' && path === '/api/admin/login') {
      const body = await readBody(req);
      const username = String(body.username || '').trim();
      const password = String(body.password || '');

      const adminRow = db
        .prepare('SELECT * FROM admins WHERE username = ?')
        .get(username);

      if (!adminRow || !verifyPassword(password, adminRow.password_hash)) {
        sendJson(res, 401, { error: 'Invalid admin username or password' });
        return;
      }

      const token = signToken({
        id: adminRow.id,
        username: adminRow.username,
        fullName: adminRow.full_name,
        role: adminRow.role,
        exp: Date.now() + 1000 * 60 * 60 * 12,
      });

      sendJson(res, 200, {
        token,
        admin: {
          id: adminRow.id,
          username: adminRow.username,
          fullName: adminRow.full_name,
          role: adminRow.role,
        },
      });
      return;
    }

    // Protected Admin Routes
    if (path.startsWith('/api/admin/')) {
      const admin = requireAdmin(req, res);
      if (!admin) return;

      if (req.method === 'GET' && path === '/api/admin/me') {
        sendJson(res, 200, {
          admin: {
            id: admin.id,
            username: admin.username,
            fullName: admin.fullName,
            role: admin.role,
          },
        });
        return;
      }

      if (req.method === 'GET' && path === '/api/admin/overview') {
        const period = url.searchParams.get('period') || 'monthly';
        const totalCustomers = db
          .prepare('SELECT COUNT(*) as c FROM customers')
          .get().c;
        const activeCustomers = db
          .prepare("SELECT COUNT(*) as c FROM customers WHERE status = 'Active'")
          .get().c;
        const totalPaymentsCount = db
          .prepare('SELECT COUNT(*) as c FROM payments')
          .get().c;
        const totalPaymentsInr =
          db
            .prepare(
              "SELECT COALESCE(SUM(amount_inr), 0) as s FROM payments WHERE status = 'Success'"
            )
            .get().s || 0;
        const successfulPayments = db
          .prepare("SELECT COUNT(*) as c FROM payments WHERE status = 'Success'")
          .get().c;
        const pendingPayments = db
          .prepare("SELECT COUNT(*) as c FROM payments WHERE status = 'Pending'")
          .get().c;
        const failedPayments = db
          .prepare("SELECT COUNT(*) as c FROM payments WHERE status = 'Failed'")
          .get().c;

        const shopCount = db.prepare('SELECT COUNT(*) as c FROM "Shop"').get().c;
        let serviceCount = 0;
        let transportCount = 0;
        let clubCount = 0;
        let govCount = 0;
        let careerCount = 0;
        try {
          serviceCount = db
            .prepare("SELECT COUNT(*) as c FROM \"CategoryProfile\" WHERE categoryKey = 'services'")
            .get().c;
          transportCount = db
            .prepare("SELECT COUNT(*) as c FROM \"CategoryProfile\" WHERE categoryKey = 'transport'")
            .get().c;
          govCount = db
            .prepare("SELECT COUNT(*) as c FROM \"CategoryProfile\" WHERE categoryKey = 'government'")
            .get().c;
          clubCount = db.prepare('SELECT COUNT(*) as c FROM "Club"').get().c;
          careerCount = db.prepare('SELECT COUNT(*) as c FROM "PortfolioProfile"').get().c;
        } catch {
          // Optional tables may not be initialized yet
        }
        const totalShopsAndServices = shopCount + serviceCount;
        const totalVipMembers = db
          .prepare(
            "SELECT COUNT(*) as c FROM customers WHERE plan_name LIKE '%VIP%' OR plan_name LIKE '%Elite%' OR plan_name LIKE '%Premium%'"
          )
          .get().c;
        const basicMembers = db
          .prepare("SELECT COUNT(*) as c FROM customers WHERE plan_name LIKE '%Basic%'")
          .get().c;
        const expiredMembers = db
          .prepare("SELECT COUNT(*) as c FROM customer_subscriptions WHERE status = 'expired'")
          .get().c;
        const unreadSupportCount = db
          .prepare("SELECT COUNT(*) as c FROM support_messages WHERE status = 'Pending'")
          .get().c;

        let series = [];
        if (period === 'yearly') {
          const rows = db
            .prepare(
              `SELECT substr(registration_date, 1, 4) as label, COUNT(*) as customers
               FROM customers GROUP BY label ORDER BY label ASC`
            )
            .all();
          const payRows = db
            .prepare(
              `SELECT substr(payment_date, 1, 4) as label, COALESCE(SUM(amount_inr), 0) as payments
               FROM payments WHERE status = 'Success' GROUP BY label`
            )
            .all();
          const payMap = new Map(payRows.map((r) => [r.label, r.payments]));
          series = rows.map((r) => ({
            label: r.label,
            customers: r.customers,
            payments: payMap.get(r.label) || 0,
          }));
        } else if (period === 'daily' || period === 'weekly') {
          const rows = db
            .prepare(
              `SELECT registration_date as label, COUNT(*) as customers
               FROM customers GROUP BY registration_date ORDER BY registration_date DESC LIMIT 7`
            )
            .all()
            .reverse();
          const payRows = db
            .prepare(
              `SELECT payment_date as label, COALESCE(SUM(amount_inr), 0) as payments
               FROM payments WHERE status = 'Success' GROUP BY payment_date`
            )
            .all();
          const payMap = new Map(payRows.map((r) => [r.label, r.payments]));
          series = rows.map((r) => ({
            label: r.label.slice(5),
            customers: r.customers,
            payments: payMap.get(r.label) || 0,
          }));
        } else {
          const rows = db
            .prepare(
              `SELECT substr(registration_date, 1, 7) as label, COUNT(*) as customers
               FROM customers GROUP BY label ORDER BY label ASC`
            )
            .all();
          const payRows = db
            .prepare(
              `SELECT substr(payment_date, 1, 7) as label, COALESCE(SUM(amount_inr), 0) as payments
               FROM payments WHERE status = 'Success' GROUP BY label`
            )
            .all();
          const payMap = new Map(payRows.map((r) => [r.label, r.payments]));
          series = rows.map((r) => ({
            label: r.label,
            customers: r.customers,
            payments: payMap.get(r.label) || 0,
          }));
        }

        sendJson(res, 200, {
          totalCustomers,
          activeCustomers,
          totalPaymentsCount,
          totalPaymentsInr,
          pendingPayments,
          failedPayments,
          totalShopsAndServices,
          totalVipMembers,
          unreadSupportCount,
          paymentAnalytics: {
            successful: successfulPayments,
            failed: failedPayments,
            pending: pendingPayments,
            totalRevenueInr: totalPaymentsInr,
          },
          membershipAnalytics: {
            basic: basicMembers,
            premium: totalVipMembers,
            vip: totalVipMembers,
            expired: expiredMembers,
          },
          categoryAnalytics: {
            shops: shopCount,
            services: serviceCount,
            transport: transportCount,
            clubs: clubCount,
            government: govCount,
            career: careerCount,
          },
          series,
        });
        return;
      }

      if (req.method === 'GET' && path === '/api/admin/payments') {
        const search = (url.searchParams.get('search') || '').trim().toLowerCase();
        const status = url.searchParams.get('status') || '';
        const date = url.searchParams.get('date') || '';

        const all = db
          .prepare('SELECT * FROM payments ORDER BY payment_date DESC')
          .all();

        const filtered = all
          .filter((p) => {
            if (status && p.status !== status) return false;
            if (date && p.payment_date !== date) return false;
            if (search) {
              return (
                p.transaction_id.toLowerCase().includes(search) ||
                p.customer_name.toLowerCase().includes(search) ||
                p.phone_number.toLowerCase().includes(search)
              );
            }
            return true;
          })
          .map((p) => ({
            transactionId: p.transaction_id,
            customerName: p.customer_name,
            phoneNumber: p.phone_number,
            planName: p.plan_name,
            amountInr: p.amount_inr,
            paymentDate: p.payment_date,
            status: p.status,
          }));

        const totalCollectedInr = filtered
          .filter((p) => p.status === 'Success')
          .reduce((sum, p) => sum + p.amountInr, 0);

        sendJson(res, 200, { payments: filtered, totalCollectedInr });
        return;
      }

      if (req.method === 'GET' && path === '/api/admin/customers') {
        const search = (url.searchParams.get('search') || '').trim().toLowerCase();
        const status = url.searchParams.get('status') || '';
        const page = Math.max(1, Number(url.searchParams.get('page') || 1));
        const pageSize = Math.max(
          1,
          Number(url.searchParams.get('pageSize') || 8)
        );

        const all = db
          .prepare('SELECT * FROM customers ORDER BY registration_date DESC')
          .all();

        const filtered = all
          .filter((c) => {
            if (status && c.status !== status) return false;
            if (search) {
              return (
                c.full_name.toLowerCase().includes(search) ||
                c.email.toLowerCase().includes(search) ||
                c.phone.toLowerCase().includes(search)
              );
            }
            return true;
          })
          .map((c) => ({
            id: c.id,
            profileImage: c.profile_image,
            fullName: c.full_name,
            email: c.email,
            phone: c.phone,
            district: c.district,
            planName: c.plan_name,
            registrationDate: c.registration_date,
            status: c.status,
          }));

        const start = (page - 1) * pageSize;
        sendJson(res, 200, {
          customers: filtered.slice(start, start + pageSize),
          total: filtered.length,
          page,
          pageSize,
        });
        return;
      }

      if (req.method === 'POST' && path === '/api/admin/customers') {
        const body = await readBody(req);
        if (!body.fullName || !body.phone) {
          sendJson(res, 400, { error: 'fullName and phone are required' });
          return;
        }
        const id = `CUST-${Date.now()}-${randomBytes(2).toString('hex')}`;
        const dateStr = new Date().toISOString().slice(0, 10);
        db.prepare(
          'INSERT INTO customers (id, profile_image, full_name, email, phone, district, plan_name, registration_date, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
        ).run(
          id,
          'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
          String(body.fullName).trim(),
          String(body.email || 'not-provided@storemate.in').trim(),
          String(body.phone).trim(),
          String(body.district || 'Coimbatore').trim(),
          String(body.planName || 'Basic (₹300)').trim(),
          dateStr,
          String(body.status || 'Active').trim()
        );
        sendJson(res, 201, { id });
        return;
      }

      if (req.method === 'GET' && path === '/api/admin/activity-logs') {
        const logs = db
          .prepare('SELECT * FROM maintenance_audit_logs ORDER BY created_at DESC LIMIT 100')
          .all();
        sendJson(res, 200, { logs });
        return;
      }

      if (req.method === 'PATCH' && path.startsWith('/api/admin/customers/')) {
        const id = path.replace('/api/admin/customers/', '');
        const body = await readBody(req);
        db.prepare(
          'UPDATE customers SET full_name = ?, email = ?, phone = ?, district = ?, status = ? WHERE id = ?'
        ).run(
          String(body.fullName || ''),
          String(body.email || ''),
          String(body.phone || ''),
          String(body.district || ''),
          String(body.status || 'Active'),
          id
        );
        const updated = db
          .prepare('SELECT * FROM customers WHERE id = ?')
          .get(id);
        sendJson(res, 200, { customer: updated });
        return;
      }

      if (req.method === 'DELETE' && path.startsWith('/api/admin/customers/')) {
        const id = path.replace('/api/admin/customers/', '');
        db.prepare('DELETE FROM customers WHERE id = ?').run(id);
        sendJson(res, 200, { deleted: true });
        return;
      }

      if (req.method === 'GET' && path === '/api/admin/support') {
        const status = url.searchParams.get('status') || '';
        const all = db
          .prepare('SELECT * FROM support_messages ORDER BY submitted_date DESC')
          .all();

        const messages = all
          .filter((m) => (!status ? true : m.status === status))
          .map((m) => ({
            id: m.id,
            customerName: m.customer_name,
            phone: m.phone,
            email: m.email,
            subject: m.subject,
            message: m.message,
            submittedDate: m.submitted_date,
            status: m.status,
            adminReply: m.admin_reply || undefined,
          }));

        sendJson(res, 200, { messages });
        return;
      }

      if (req.method === 'PATCH' && path.startsWith('/api/admin/support/')) {
        const id = path.replace('/api/admin/support/', '');
        const body = await readBody(req);
        const existing = db
          .prepare('SELECT * FROM support_messages WHERE id = ?')
          .get(id);
        if (!existing) {
          sendJson(res, 404, { error: 'Support message not found' });
          return;
        }
        const nextStatus = body.status || existing.status;
        const nextReply =
          body.adminReply !== undefined ? body.adminReply : existing.admin_reply;
        db.prepare(
          'UPDATE support_messages SET status = ?, admin_reply = ? WHERE id = ?'
        ).run(nextStatus, nextReply, id);
        sendJson(res, 200, {
          message: { ...existing, status: nextStatus, adminReply: nextReply },
        });
        return;
      }

      // System Monitoring Endpoints
      if (req.method === 'GET' && path === '/api/admin/monitoring') {
        const [cloudinary, sqliteDb, neonDb, redisHealth, serverMetrics] = await Promise.all([
          fetchCloudinaryMetrics(),
          Promise.resolve(getDatabaseMetrics()),
          checkNeonHealth(),
          checkRedisHealth(),
          Promise.resolve(getServerMetrics()),
        ]);

        if (neonDb.configured && !neonDb.connected) {
          createSystemAlert({
            source: 'Database',
            severity: 'Critical',
            title: 'Neon PostgreSQL Connection Failed',
            message: neonDb.error || 'Unable to reach Neon PostgreSQL database.',
          });
        }

        if (redisHealth.configured && !redisHealth.connected) {
          createSystemAlert({
            source: 'Database',
            severity: 'Critical',
            title: 'Redis Connection Failed',
            message: redisHealth.error || 'Unable to reach Redis server.',
          });
        }

        const database = {
          ...sqliteDb,
          neon: neonDb,
          redis: redisHealth,
          status:
            sqliteDb.status === 'Critical' ||
            neonDb.status === 'Critical' ||
            redisHealth.status === 'Critical'
              ? 'Critical'
              : sqliteDb.status === 'Warning' ||
                neonDb.status === 'Warning' ||
                redisHealth.status === 'Warning'
              ? 'Warning'
              : sqliteDb.status,
        };

        const totalErrors = db
          .prepare('SELECT COALESCE(SUM(frequency), 0) as c FROM app_error_logs')
          .get().c;
        const criticalErrors = db
          .prepare(
            "SELECT COUNT(*) as c FROM app_error_logs WHERE severity = 'Critical'"
          )
          .get().c;
        const unreadAlerts = db
          .prepare('SELECT COUNT(*) as c FROM system_alerts WHERE is_read = 0')
          .get().c;

        sendJson(res, 200, {
          cloudinary,
          database,
          server: serverMetrics,
          errorsSummary: {
            status: criticalErrors > 0 ? 'Critical' : totalErrors > 0 ? 'Warning' : 'Normal',
            totalOccurrences: totalErrors,
            criticalCount: criticalErrors,
          },
          unreadAlerts,
          thresholds: MONITORING_THRESHOLDS,
          lastCheckedAt: new Date().toISOString(),
        });
        return;
      }

      if (req.method === 'PATCH' && path.match(/^\/api\/admin\/monitoring\/errors\/[^/]+\/resolve$/)) {
        const errorId = decodeURIComponent(path.split('/')[5]);
        db.prepare('DELETE FROM app_error_logs WHERE error_id = ?').run(errorId);
        sendJson(res, 200, { resolved: true, errorId });
        return;
      }

      if (req.method === 'GET' && path === '/api/admin/monitoring/errors') {
        const search = (url.searchParams.get('search') || '').trim().toLowerCase();
        const severity = url.searchParams.get('severity') || '';
        const all = db
          .prepare('SELECT * FROM app_error_logs ORDER BY occurred_at DESC')
          .all();

        const errors = all
          .filter((e) => {
            if (severity && e.severity !== severity) return false;
            if (search) {
              return (
                e.error_id.toLowerCase().includes(search) ||
                e.error_type.toLowerCase().includes(search) ||
                e.error_message.toLowerCase().includes(search) ||
                e.location.toLowerCase().includes(search)
              );
            }
            return true;
          })
          .map((e) => ({
            errorId: e.error_id,
            errorType: e.error_type,
            errorMessage: e.error_message,
            location: e.location,
            occurredAt: e.occurred_at,
            frequency: e.frequency,
            severity: e.severity,
          }));

        sendJson(res, 200, { errors });
        return;
      }

      if (req.method === 'GET' && path === '/api/admin/monitoring/alerts') {
        const all = db
          .prepare('SELECT * FROM system_alerts ORDER BY created_at DESC')
          .all();
        const alerts = all.map((a) => ({
          id: a.id,
          source: a.source,
          severity: a.severity,
          title: a.title,
          message: a.message,
          isRead: Boolean(a.is_read),
          isResolved: Boolean(a.is_resolved),
          createdAt: a.created_at,
        }));
        const unreadCount = alerts.filter((a) => !a.isRead).length;
        sendJson(res, 200, { alerts, unreadCount });
        return;
      }

      if (req.method === 'PATCH' && path.startsWith('/api/admin/monitoring/alerts/')) {
        const id = path.replace('/api/admin/monitoring/alerts/', '');
        const body = await readBody(req);
        const existing = db
          .prepare('SELECT * FROM system_alerts WHERE id = ?')
          .get(id);
        if (!existing) {
          sendJson(res, 404, { error: 'Alert not found' });
          return;
        }
        const nextRead = body.isRead !== undefined ? (body.isRead ? 1 : 0) : existing.is_read;
        const nextResolved =
          body.isResolved !== undefined ? (body.isResolved ? 1 : 0) : existing.is_resolved;
        db.prepare(
          'UPDATE system_alerts SET is_read = ?, is_resolved = ? WHERE id = ?'
        ).run(nextRead, nextResolved, id);
        sendJson(res, 200, { updated: true });
        return;
      }

      // Traffic & Emergency Maintenance Control Endpoints
      if (req.method === 'GET' && path === '/api/admin/traffic-maintenance') {
        const cfg = evaluateMaintenanceExpiry();
        const totalRegisteredUsers = db
          .prepare('SELECT COUNT(*) as c FROM customers')
          .get().c;
        evaluateCapacityAlerts(totalRegisteredUsers);

        const now = Date.now();
        let activeUsers = 0;
        let concurrentUsers = 0;
        for (const [k, ts] of activeSessions.entries()) {
          if (now - ts <= 300_000) activeUsers += 1;
          else activeSessions.delete(k);
          if (now - ts <= 30_000) concurrentUsers += 1;
        }

        const serverMetrics = getServerMetrics();
        const dbMetrics = getDatabaseMetrics();
        let dbSizeBytes = 0;
        try {
          dbSizeBytes = statSync(DB_PATH).size;
        } catch {
          dbSizeBytes = 0;
        }

        const checklist = db
          .prepare('SELECT * FROM capacity_checklist')
          .all()
          .map((c) => ({
            key: c.item_key,
            title: c.title,
            completed: Boolean(c.completed),
            updatedAt: c.updated_at,
          }));

        const notifications = db
          .prepare(
            'SELECT * FROM maintenance_notifications ORDER BY created_at DESC LIMIT 10'
          )
          .all()
          .map((n) => ({
            id: n.id,
            eventType: n.event_type,
            targetCount: n.target_count,
            deliveredCount: n.delivered_count,
            status: n.status,
            message: n.message,
            createdAt: n.created_at,
          }));

        const auditLogs = db
          .prepare(
            'SELECT * FROM maintenance_audit_logs ORDER BY created_at DESC LIMIT 20'
          )
          .all()
          .map((l) => ({
            id: l.id,
            adminUsername: l.admin_username,
            action: l.action,
            reason: l.reason,
            details: l.details,
            createdAt: l.created_at,
          }));

        const completedChecklist = checklist.filter((c) => c.completed).length;

        sendJson(res, 200, {
          capacity: {
            totalRegisteredUsers,
            activeUsers,
            concurrentUsers,
            plannedCapacity: PLANNED_USER_CAPACITY,
            nextUpgradeTarget: NEXT_UPGRADE_TARGET,
            usagePercent:
              Math.round((totalRegisteredUsers / PLANNED_USER_CAPACITY) * 10000) /
              100,
            thresholds: [50, 75, 90, 100],
          },
          traffic: {
            requestsPerMinute: recentRequests.length,
            networkBytesIn,
            networkBytesOut,
          },
          server: serverMetrics,
          database: {
            ...dbMetrics,
            sizeBytes: dbSizeBytes,
          },
          maintenance: {
            enabled: Boolean(cfg?.enabled),
            reason: cfg?.reason || null,
            startedAt: cfg?.started_at || null,
            endsAt: cfg?.ends_at || null,
            durationMinutes: cfg?.duration_minutes || null,
            activatedBy: cfg?.activated_by || null,
          },
          upgradeStatus:
            completedChecklist === checklist.length
              ? 'Ready for 1,000,000 Users'
              : `${completedChecklist}/${checklist.length} Upgrade Steps Completed`,
          checklist,
          notifications,
          auditLogs,
        });
        return;
      }

      if (req.method === 'POST' && path === '/api/admin/maintenance/activate') {
        const superAdmin = requireSuperAdmin(req, res);
        if (!superAdmin) return;
        const body = await readBody(req);
        const reason = String(body.reason || '').trim();
        const durationMinutes = Number(body.durationMinutes || 0);
        if (!reason || durationMinutes <= 0) {
          sendJson(res, 400, {
            error: 'Maintenance reason and valid duration (minutes) are required.',
          });
          return;
        }
        const startedAt = new Date();
        const endsAt = new Date(startedAt.getTime() + durationMinutes * 60_000);
        db.prepare(
          "UPDATE maintenance_config SET enabled = 1, reason = ?, started_at = ?, ends_at = ?, duration_minutes = ?, activated_by = ? WHERE id = 'global'"
        ).run(
          reason,
          startedAt.toISOString(),
          endsAt.toISOString(),
          durationMinutes,
          superAdmin.username
        );

        logMaintenanceAudit(
          superAdmin.username,
          'ACTIVATE',
          reason,
          `Duration: ${durationMinutes} mins, Reopens: ${endsAt.toISOString()}`
        );
        const notif = dispatchMaintenanceNotification(
          'MAINTENANCE_START',
          `StoreMate maintenance (${durationMinutes} mins): ${reason}`
        );

        sendJson(res, 200, {
          enabled: true,
          endsAt: endsAt.toISOString(),
          notification: notif,
        });
        return;
      }

      if (req.method === 'POST' && path === '/api/admin/maintenance/deactivate') {
        const superAdmin = requireSuperAdmin(req, res);
        if (!superAdmin) return;
        const body = await readBody(req);
        const reason = String(body.reason || 'Manual admin reopen').trim();
        db.prepare(
          "UPDATE maintenance_config SET enabled = 0, reason = NULL, started_at = NULL, ends_at = NULL, duration_minutes = NULL WHERE id = 'global'"
        ).run();
        logMaintenanceAudit(
          superAdmin.username,
          'DEACTIVATE',
          reason,
          'Application reopened manually'
        );
        const notif = dispatchMaintenanceNotification(
          'MAINTENANCE_END',
          'StoreMate is back online! Thank you for your patience.'
        );
        sendJson(res, 200, { enabled: false, notification: notif });
        return;
      }

      if (
        req.method === 'PATCH' &&
        path.startsWith('/api/admin/maintenance/checklist/')
      ) {
        const key = path.replace('/api/admin/maintenance/checklist/', '');
        const body = await readBody(req);
        const completed = body.completed ? 1 : 0;
        db.prepare(
          'UPDATE capacity_checklist SET completed = ?, updated_at = ? WHERE item_key = ?'
        ).run(completed, new Date().toISOString(), key);
        logMaintenanceAudit(
          admin.username,
          'UPGRADE_CHECKLIST',
          key,
          `Marked as ${completed ? 'completed' : 'pending'}`
        );
        sendJson(res, 200, { updated: true });
        return;
      }

      // Admin Shop & Membership Management Endpoints
      if (req.method === 'GET' && path === '/api/admin/shops') {
        const search = (url.searchParams.get('search') || '').trim().toLowerCase();
        const rows = db
          .prepare(
            `SELECT s.*, m.name as membershipName, m.isElite as isElite
             FROM "Shop" s
             LEFT JOIN "Membership" m ON s.membershipId = m.id
             ORDER BY s.createdAt DESC`
          )
          .all();

        const shops = rows
          .filter((s) => {
            if (!search) return true;
            return (
              s.shopName.toLowerCase().includes(search) ||
              (s.district || '').toLowerCase().includes(search) ||
              (s.phoneNumber || '').toLowerCase().includes(search)
            );
          })
          .map((s) => {
            const mediaCount = db
              .prepare('SELECT COUNT(*) as c FROM "ShopMedia" WHERE shopId = ?')
              .get(s.id).c;
            return {
              id: s.id,
              ownerId: s.ownerId,
              shopName: s.shopName,
              description: s.description,
              logoUrl: s.logoUrl,
              phoneNumber: s.phoneNumber,
              district: s.district,
              membershipName: s.membershipName || 'Shops Basic Listing',
              isElite: Boolean(s.isElite),
              moderationStatus: s.moderationStatus,
              isPublished: Boolean(s.isPublished),
              mediaCount,
              createdAt: s.createdAt,
            };
          });

        sendJson(res, 200, { shops });
        return;
      }

      if (req.method === 'GET' && path.startsWith('/api/admin/shops/')) {
        const shopId = path.replace('/api/admin/shops/', '');
        const shop = db
          .prepare(
            `SELECT s.*, m.name as membershipName, m.isElite as isElite
             FROM "Shop" s LEFT JOIN "Membership" m ON s.membershipId = m.id
             WHERE s.id = ?`
          )
          .get(shopId);
        if (!shop) {
          sendJson(res, 404, { error: 'Shop not found' });
          return;
        }
        const media = db
          .prepare('SELECT * FROM "ShopMedia" WHERE shopId = ? ORDER BY sortOrder ASC')
          .all(shopId);
        const socialLinks = db
          .prepare('SELECT * FROM "ShopSocialLink" WHERE shopId = ?')
          .all(shopId);
        sendJson(res, 200, { shop, media, socialLinks });
        return;
      }

      if (req.method === 'PATCH' && path.startsWith('/api/admin/shops/')) {
        const shopId = path.replace('/api/admin/shops/', '').replace('/status', '');
        const body = await readBody(req);
        const moderationStatus = String(body.moderationStatus || 'Approved');
        db.prepare(
          'UPDATE "Shop" SET moderationStatus = ?, updatedAt = ? WHERE id = ?'
        ).run(moderationStatus, new Date().toISOString(), shopId);
        sendJson(res, 200, { updated: true, moderationStatus });
        return;
      }

      if (req.method === 'GET' && path === '/api/admin/memberships') {
        const memberships = db.prepare('SELECT * FROM "Membership"').all().map((m) => ({
          ...m,
          isElite: Boolean(m.isElite),
          isActive: Boolean(m.isActive),
          features: JSON.parse(m.features || '[]'),
        }));
        sendJson(res, 200, { memberships });
        return;
      }

      if (req.method === 'PATCH' && path.startsWith('/api/admin/memberships/')) {
        const id = path.replace('/api/admin/memberships/', '');
        const body = await readBody(req);
        const existing = db.prepare('SELECT * FROM "Membership" WHERE id = ?').get(id);
        if (!existing) {
          sendJson(res, 404, { error: 'Membership not found' });
          return;
        }
        const price = body.price !== undefined ? Number(body.price) : existing.price;
        const maxMediaUploads =
          body.maxMediaUploads === null
            ? null
            : body.maxMediaUploads !== undefined
            ? Number(body.maxMediaUploads)
            : existing.maxMediaUploads;
        const isActive = body.isActive !== undefined ? (body.isActive ? 1 : 0) : existing.isActive;
        db.prepare(
          'UPDATE "Membership" SET price = ?, maxMediaUploads = ?, isActive = ? WHERE id = ?'
        ).run(price, maxMediaUploads, isActive, id);
        sendJson(res, 200, { updated: true });
        return;
      }
    }

    sendJson(res, 404, { error: 'Not found' });
  } catch (err) {
    serverErrorCount += 1;
    const msg = err instanceof Error ? err.message : 'Internal server error';
    try {
      recordAppError({
        errorType: 'BackendException',
        errorMessage: msg,
        location: path,
        severity: 'Critical',
      });
    } catch {
      // ignore logging errors
    }
    sendJson(res, 500, {
      error: msg,
    });
  }
});

server.listen(PORT, () => {
  console.log(`StoreMate Admin Backend listening on http://localhost:${PORT}`);
});
