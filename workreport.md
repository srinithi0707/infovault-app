# InfoVault — Consolidated Work Report

This single report consolidates all phases of the InfoVault integration project.

---
# InfoVault â€” Phase 1 Complete Deep Project Analysis

**Date:** December 27, 2026  
**Workspace Root:** `D:\xampp\htdocs\infovalut-main`  
**Phase:** Phase 1 â€” Read-Only Technical Investigation (No code, dependencies, or configurations modified)

---

## 1. Executive Summary

The workspace contains **two separate projects** co-located in the same directory tree:

1. **InfoVault Download Website** (`D:\xampp\htdocs\infovalut-main\`): A production-oriented React 19 + Vite + Express + SQLite (`better-sqlite3`) monolith that serves the public landing page, legal pages, review/contact forms, an Admin Portal (`/admin`), and versioned Android `.apk` upload/download endpoints (`/api/download/latest`, `/api/download/:versionId`).
2. **InfoVault Mobile Application & Multi-Backend Bundle** (`D:\xampp\htdocs\infovalut-main\info-vaulte-package-main\info-vaulte-package-main\`): Pasted inside a double-nested folder (`info-vaulte-package-main\info-vaulte-package-main\`). It is an **Expo (SDK 58) / React Native (`0.88.2`)** application (internally still named `storemate` in `package.json` and storage keys) configured for Android, iOS, and Web (`react-native-web` + Metro + PWA), alongside **three distinct backend/admin sub-projects** (`backend/`, `server/`, `admin/`) and unused `supabase/` / `neon.ts` artifacts.

### Key Findings at a Glance
- **Active Mobile Backend:** `backend/src/express/server.ts` (Express 5 + Prisma + PostgreSQL on port `5000`, deployed to `https://infovalut.onrender.com`) is the active backend for the mobile app. A dormant NestJS 11 entrypoint (`backend/src/main.ts`) and a legacy SQLite server (`server/index.mjs` on port `4000`) also exist in the same repo.
- **Website â†” Mobile Integration:** Currently **zero runtime integration** exists between the download website and the mobile app/backend. The website stores APKs locally in `<DATA_DIR>/uploads/apks`, links iOS to an external App Store URL (`website_settings.app_store_url`), and has no live web-app access (its `PhoneShowcase` is a static marketing mockup).
- **Android Readiness:** Configured via Expo CNG (`app.json` + `eas.json`, package `com.infovault.app`), **NOT** via a local `android/` Gradle folder. Local Android SDK (`ANDROID_HOME`), `adb`, `JAVA_HOME`, and `node_modules` are not present on this Windows host; cloud builds via EAS (`eas build -p android --profile preview`) or local CNG (`npx expo prebuild`) are required.
- **iOS Readiness:** `app.json` is missing `expo.ios.bundleIdentifier` and `infoPlist` permission strings (`NSLocationWhenInUseUsageDescription`). Native iOS `.ipa` builds **cannot** be generated on Windowsâ€”they require **macOS + Xcode** or **EAS Build** with an Apple Developer account.
- **Web Readiness:** The mobile app already supports Web via `react-native-web`, Metro web bundler, `vercel.json`, and PWA assets (`public/manifest.json`, `public/sw.js`), with a pre-built `dist/` folder present. However, it depends on the mobile backend API (`EXPO_PUBLIC_API_URL`) and has browser-specific constraints (HTTPS required for Geolocation/Service Worker, `localStorage`/IndexedDB limits).
- **Critical Security Blockers:** Hardcoded default admin passwords (`InfoVaultAdmin@2026`, `StoreMate@2026`), hardcoded fallback JWT secrets in NestJS/legacy auth, permissive `CORS` (`origin: true` with `credentials: true`), missing rate limiting on Express `/api/admin/login`, and `X-Forwarded-For` header spoofing on the download website.

---

## 2. Complete Project Architecture

```text
D:\xampp\htdocs\infovalut-main\                  <-- Download Website Root
â”œâ”€â”€ index.html                                   <-- Website SPA HTML entry
â”œâ”€â”€ package.json                                 <-- Website deps (React 19, Vite 8, Express 4, better-sqlite3)
â”œâ”€â”€ bun.lock                                     <-- Bun lockfile for website
â”œâ”€â”€ server.ts                                    <-- Website Express server + Vite dev middleware + API
â”œâ”€â”€ server/
â”‚   â”œâ”€â”€ db.ts                                    <-- Website SQLite schema & DATA_DIR / APK_UPLOAD_DIR setup
â”‚   â””â”€â”€ security.ts                              <-- scrypt hashing, APK magic-byte check, rate limiter
â”œâ”€â”€ src/                                         <-- Website React frontend (Landing + /admin + /privacy + /terms)
â”œâ”€â”€ public/assets/aistudio/                      <-- Website logo & static assets
â”‚
â””â”€â”€ info-vaulte-package-main\
    â””â”€â”€ info-vaulte-package-main\                <-- DOUBLE-NESTED Mobile App & Backend Bundle
        â”œâ”€â”€ App.tsx, index.ts                    <-- Expo / React Native app entry & custom router
        â”œâ”€â”€ app.json, eas.json, vercel.json      <-- Expo CNG, EAS Build profiles, Vercel Web PWA config
        â”œâ”€â”€ package.json, package-lock.json      <-- Expo ~58.1.4, RN 0.88.2, React 19.3.0, @neon/*
        â”œâ”€â”€ neon.ts, scripts/test-neon-auth.mjs  <-- Unused/auxiliary Neon Auth config
        â”œâ”€â”€ public/                              <-- Web PWA shell (index.html, manifest.json, sw.js, icons/)
        â”œâ”€â”€ dist/                                <-- Pre-exported Expo Web static bundle
        â”œâ”€â”€ assets/                              <-- App icons, splash, logos, location images
        â”œâ”€â”€ src/                                 <-- Mobile App source (screens, api, context, services, etc.)
        â”œâ”€â”€ prisma/schema.prisma                 <-- Legacy root SQLite Prisma schema (../server/storemate.db)
        â”œâ”€â”€ backend/                             <-- ACTIVE Backend (Express 5 + Prisma PG) + dormant NestJS 11
        â”œâ”€â”€ server/                              <-- LEGACY Backend (Node http + node:sqlite storemate.db)
        â”œâ”€â”€ admin/                               <-- Separate React 19 + Vite 6 Admin Portal for mobile backend
        â””â”€â”€ supabase/                            <-- Unused/reference Supabase SQL + RLS + PostGIS schemas
```

---

## 3. Website Architecture (`D:\xampp\htdocs\infovalut-main`)

- **Frontend (`src/`):** React `19.0.1`, TypeScript, Tailwind CSS v4 (`@tailwindcss/vite`), `lucide-react`.
  - `src/App.tsx` implements pathname routing (`normalizeRoute`: `/`, `/admin`, `/privacy`, `/terms`) via `window.history.pushState`.
  - Landing sections: `Navbar`, Hero + `PhoneShowcase` (5-tab static UI mockup), `DownloadSection`, `FeaturesSection`, `HowItWorksSection`, `AboutStatsSection`, `ReviewsSection`, `ContactSection`, `Footer`.
  - `src/components/admin/AdminPortal.tsx` provides 5 tabs: Overview, APK Releases (`ApkUploadTab.tsx`), Reviews (`ReviewsTab.tsx`), Messages (`MessagesTab.tsx`), and Settings (`SettingsTab.tsx`). Admin Bearer token is kept in React memory (`useState`), not `localStorage`.
- **Backend (`server.ts`, `server/db.ts`, `server/security.ts`):**
  - Express `4.21.2` listening on `0.0.0.0:${PORT}` (default `3000`).
  - Dev mode (`NODE_ENV !== 'production'`): runs Vite in `middlewareMode: true`.
  - Prod mode (`NODE_ENV === 'production'`): serves `dist/` static files with SPA fallback to `dist/index.html`.
  - SQLite (`better-sqlite3`) stored at `<DATA_DIR>/infovault.db` (`INFOVAULT_DATA_DIR` or `./data`) with WAL mode and foreign keys enabled.
- **Download & Version Management:**
  - Admins upload `.apk` files (max 150 MB via `multer` to `APK_TEMP_DIR`), validated for `.apk` extension and 4-byte ZIP header (`PK\x03\x04` / `PK\x05\x06`), hashed with SHA-256, and moved to `<DATA_DIR>/uploads/apks`.
  - `app_versions` tracks `version`, `release_notes`, `compatibility`, `is_published`, `is_latest`, and `apk_file_id`.
  - `GET/HEAD /api/download/latest` and `GET /api/download/:versionId` stream the APK with HTTP `Range` (`206`), `X-InfoVault-SHA256`, and `Content-Disposition: attachment; filename="InfoVault-v<version>.apk"`.
  - **iOS Support:** External App Store URL only (`website_settings.app_store_url`). No `.ipa` hosting.
  - **Web App Access:** None. `PhoneShowcase.tsx` is purely promotional.

---

## 4. Mobile Application Architecture

- **Framework & Language:** Expo `~58.1.4` / React Native `0.88.2` / React `19.3.0` / TypeScript (`~6.0.3`, `strict: true`).
- **Entry Point (`index.ts` -> `App.tsx`):**
  - `index.ts` polyfills `globalThis.crypto` (`getRandomValues`, `randomUUID`) using `expo-crypto` and calls `registerRootComponent(App)`.
  - `App.tsx` wraps `SafeAreaProvider` â†’ `AppErrorBoundary` â†’ `NotificationModalProvider` â†’ `AuthProvider` â†’ `LikesProvider` â†’ `EliteModeProvider` â†’ `DataCacheProvider` â†’ `StoreMateRoot` (with `LanguageProvider`).
- **Navigation Architecture:**
  - Custom stack-based state router in `StoreMateRoot` (`useState<ScreenRoute[]>([{ name: 'tabs', tab: 'home' }])`, `pushRoute`, `popRoute`, `switchTab`). **Note:** `AGENTS.md` mentions Expo Router, but the actual codebase does **not** use Expo Router or React Navigation.
  - 5 main tabs: `home`, `menu`, `emergency`, `career`, `settings`, plus ~40+ screen routes in `src/screens/`.
  - Deep linking via `Linking.getInitialURL()` / `Linking.addEventListener('url')` for `infovault://portfolio/<id>` and `/portfolio/<id>`.
  - Platform-split back button hook: `src/hooks/useHardwareBack.native.ts` (`BackHandler`) and `src/hooks/useHardwareBack.ts` (`popstate`).
- **Startup & Auth Flow:**
  - Prevents splash auto-hide (`SplashScreen.preventAutoHideAsync()`), plays `AnimatedLaunchScreen`, checks `storemate_language` (`en` / `ta`) and `AuthContext` (`storemate_auth_session_v3` via `localStorage` on web / `AsyncStorage` on native).
  - `backendApi.ts` attaches `Authorization: Bearer <accessToken>`, retries transient `502/503/504` on GET/refresh, and handles `401` via single-flight token refresh (`/api/auth/refresh`).
- **Media & Location:**
  - Image/video uploads go to `/api/uploads/image` and `/api/uploads/video` (`backendApi.ts` JSON base64 `dataUri` and `uploadApi.ts` `FormData`).
  - Local image caching uses IndexedDB (`storemate_images_db`, `idb://` refs) on web and `AsyncStorage` / `file://` on native (`src/services/imageStorageService.ts`).
  - Location detection (`src/services/nearbyService.ts`) uses `expo-location` (`getCurrentPositionAsync`, `reverseGeocodeAsync`) with fallback to saved/manual district selection.

---

## 5. Important Folder & File Explanations

| Path | Purpose |
| :--- | :--- |
| `server.ts` | Download website Express server, API routes, APK streaming, Vite middleware. |
| `server/db.ts` & `server/security.ts` | Website SQLite schema, `scrypt` auth, APK magic-byte check, rate limiter. |
| `src/components/DownloadSection.tsx` | Website APK download UI (buffers full APK into JS `Blob` in memory) & App Store link. |
| `src/components/admin/AdminPortal.tsx` | Website Admin Portal (`/admin`) for APK releases, reviews, messages, settings. |
| `info-vaulte-package-main/info-vaulte-package-main/` | Double-nested root of the mobile app & its backend/admin ecosystem. |
| `.../App.tsx` & `.../index.ts` | Mobile app root providers, custom state router, deep linking, web CSS reset, splash/auth gate. |
| `.../src/config/api.ts` | Resolves `EXPO_PUBLIC_API_URL`, Metro LAN IP, or `https://infovalut.onrender.com`. |
| `.../src/api/backendApi.ts` | Primary HTTP client for Express backend (auth, profiles, home, posters, uploads, clubs). |
| `.../backend/src/express/server.ts` | **Active** Express 5 + Prisma PostgreSQL API server for mobile app & admin portal. |
| `.../backend/src/main.ts` | **Dormant** NestJS 11 entrypoint (missing many Express-only mobile routes). |
| `.../server/index.mjs` | **Legacy** Node `http` + `node:sqlite` (`storemate.db`) server on port 4000. |
| `.../admin/` | Separate Vite + React 19 Admin Dashboard for mobile app data (proxies `/api` to `:5000`). |
| `.../supabase/*.sql` | Unused reference schemas with Supabase RLS and PostGIS (`find_nearby_providers`). |

---

## 6. API and Database Integration Map

1. **Download Website (`D:\xampp\htdocs\infovalut-main`)**:
   - **DB:** SQLite (`infovault.db`) â€” `admin_users`, `admin_sessions`, `apk_files`, `app_versions`, `download_records`, `user_reviews`, `contact_messages`, `website_settings`.
   - **API:** `/api/public/*`, `/api/download/latest`, `/api/download/:versionId`, `/api/admin/*`.
2. **Mobile App (`src/api/*`) â†’ Active Backend (`backend/src/express/server.ts`)**:
   - **DB:** PostgreSQL via Prisma (`backend/prisma/schema.prisma`) + runtime `$executeRawUnsafe` self-bootstrapped tables in `catalogItems.service.ts`, `pricing.service.ts`, `touristGallery.service.ts`, `club.service.ts`.
   - **API:** `/api/auth/*`, `/api/home/*`, `/api/business-profile/*`, `/api/portfolio-profile/*`, `/api/posters/*`, `/api/dynamic-forms/*`, `/api/emergency/*`, `/api/pricing/*`, `/api/uploads/*`, `/api/account-history`, `/api/clubs/*`, `/api/esports-teams/*`, `/api/likes/*`, `/api/reviews/*`, `/api/tourist-places/*`, `/api/admin/*`.
   - **External Services:** AWS S3 (`@aws-sdk/client-s3`), Cloudinary REST API, Razorpay REST/HMAC.
3. **Mobile Admin Panel (`admin/src/api/adminApi.ts`)**:
   - Calls `backend/` `/api/admin/*` routes, **but** also contains dead methods for legacy `server/` routes (`/api/admin/monitoring`, `/api/admin/traffic-maintenance`, `/api/admin/shops`, etc.).
4. **Unused/Disconnected Layers:**
   - `src/lib/neonAuth.ts` / `@neon/auth` / `neon.ts` (not imported in active app flow).
   - `supabase/*.sql` (no Supabase client in `package.json`).
   - `server/index.mjs` + `prisma/schema.prisma` (legacy SQLite).

---

## 7. Environment Variable Requirements (Names Only)

| Scope | Variable Name | Classification | Purpose / Notes |
| :--- | :--- | :--- | :--- |
| **Website** | `PORT`, `NODE_ENV`, `APP_URL`, `INFOVAULT_DATA_DIR` | Public / Config | Server port (`3000`), mode, canonical URL, SQLite/APK storage path. |
| **Website** | `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `IP_HASH_SALT` | **Private Secret** | Optional env admin login; `IP_HASH_SALT` missing from `.env.example`. |
| **Website** | `GEMINI_API_KEY` | **Private Secret** | Listed in `.env.example` but currently **unused** in code. |
| **Mobile App** | `EXPO_PUBLIC_API_URL`, `EXPO_PUBLIC_API_BASE_URL`, `EXPO_PUBLIC_API_PORT` | **Public (Bundled)** | Embedded into client bundle; points to backend (`:5000` or Render URL). |
| **Mobile App** | `NEON_AUTH_BASE_URL` | Public / Config | Used only in `scripts/test-neon-auth.mjs` / unused `neonAuth.ts`. |
| **Active Backend** | `NODE_ENV`, `PORT`, `API_PORT`, `DATABASE_URL`, `CORS_ORIGIN`, `CORS_ORIGINS`, `PUBLIC_BASE_URL` | Config / **Secret (`DATABASE_URL`)** | Express port (`5000`), PostgreSQL connection string, CORS allowlist. |
| **Active Backend** | `JWT_SECRET`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `JWT_ACCESS_EXPIRES_IN`, `JWT_REFRESH_EXPIRES_IN` | **Private Secret** | Token signing & TTLs. |
| **Active Backend** | `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `ADMIN_EMAIL` | **Private Secret** | Default admin bootstrap credentials. |
| **Active Backend** | `STORAGE_PROVIDER`, `LOCAL_UPLOAD_DIR`, `MAX_FILE_SIZE_MB`, `AWS_REGION`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_S3_BUCKET_NAME`, `S3_BUCKET_NAME` | Config / **Private Secret** | Media storage (S3 keys are secrets). |
| **Active Backend** | `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Config / **Private Secret** | Optional Cloudinary media storage. |
| **Active Backend** | `PAYMENT_PROVIDER`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `GOOGLE_CLIENT_IDS` | Config / **Private Secret** | Payment gateway & Google OAuth client IDs. |

- **`.gitignore` Check:** Root `.gitignore` ignores `.env*` (`!.env.example`), `node_modules/`, `dist/`, `build/`. **However**, `info-vaulte-package-main/info-vaulte-package-main/` has **no `.gitignore` of its own** (only `.easignore`), and its `dist/` and `server/storemate.db` are currently present on disk. No `.env` files with live secrets were found in the workspace.

---

## 8. Android Build Readiness

- **Architecture:** Expo Continuous Native Generation (CNG) â€” no `android/` directory exists. Native project is generated on demand (`expo prebuild` or EAS Build).
- **Configured in `app.json`:**
  - `android.package`: `"com.infovault.app"`
  - `android.permissions`: `INTERNET`, `ACCESS_NETWORK_STATE`, `ACCESS_COARSE_LOCATION`, `ACCESS_FINE_LOCATION`
  - `adaptiveIcon` & `icon` assets exist under `assets/`.
  - `expo-build-properties` sets `android.usesCleartextTraffic: true` (for local HTTP dev).
- **Configured in `eas.json`:**
  - `preview` profile builds an internal `.apk` (`buildType: "apk"`) with `EXPO_PUBLIC_API_URL=https://infovalut.onrender.com`.
  - `production` profile uses `autoIncrement: true` (for `.aab` Play Store builds).
- **Missing / Blocking on This Windows Host:**
  - **No `node_modules` installed** in the mobile app directory.
  - **No Android SDK (`ANDROID_HOME` / `ANDROID_SDK_ROOT` unset)**, **no `adb`**, and **`JAVA_HOME` unset** (only `java.exe` shim found). Local Gradle/APK builds cannot run here without installing Android Studio/SDK & JDK 17.
  - **EAS Cloud Build alternative:** Requires `eas-cli`, an Expo account authenticated for `projectId: 2c948ff7-62e6-4b64-83bc-5db98cf146b3`, and Android keystore setup on EAS.
  - **Double-nested folder:** `info-vaulte-package-main\info-vaulte-package-main\` will confuse root tooling until flattened or properly targeted.

---

## 9. iOS Build Readiness

- **Project Availability:** No `ios/` directory, `.xcodeproj`, `.xcworkspace`, or `Podfile` exists (Expo CNG generates them on macOS or EAS Linux/macOS builders).
- **Inspectable Gaps in `app.json` (verified on Windows):**
  1. **Missing `expo.ios.bundleIdentifier`**: `app.json` defines `supportsTablet` and `icon`, but **omits `bundleIdentifier`** (e.g., `com.infovault.app`), which is mandatory for any iOS build, provisioning profile, or TestFlight upload.
  2. **Missing `expo.ios.infoPlist` Usage Descriptions**: The app uses `expo-location`, `expo-image-picker`, and `expo-document-picker`, but `app.json` does not configure `NSLocationWhenInUseUsageDescription`, `NSPhotoLibraryUsageDescription`, or `NSCameraUsageDescription` (required by Apple App Store review).
  3. **Empty `eas.json` `submit.production`**: No Apple ID, ASC App ID, or Team ID configured for TestFlight submission.
- **macOS / Xcode Requirement:**
  - **Native `.ipa` builds CANNOT be generated on Windows.** Compiling, signing with Apple Provisioning Profiles, and archiving an `.ipa` requires **macOS with Xcode + CocoaPods**, or **EAS Build (`eas build -p ios`)** with an active **Apple Developer Program** membership (\$99/year).

---

## 10. Web Application Readiness

- **Support Status:** **Already supported and partially built.** `package.json` includes `react-native-web` (`^0.21.4`) and `react-dom` (`19.3.0`), `app.json` sets `web.bundler: "metro"`, `vercel.json` builds via `npx expo export --platform web` into `dist/`, and `public/` contains `index.html`, `manifest.json`, and `sw.js`.
- **Browser Compatibility & Limitations:**
  - `NearbyMapView.tsx` uses a custom `View`-based coordinate grid instead of `react-native-maps` (web-safe).
  - `localStorageService.ts` uses `window.localStorage`, and `imageStorageService.ts` uses IndexedDB (`storemate_images_db`).
  - `expo-location` relies on browser `navigator.geolocation`, which **requires HTTPS** (or `localhost`)â€”will fail on plain `http://<LAN-IP>`.
  - `sw.js` service worker registration in `public/index.html` also requires HTTPS (or `localhost`).
  - **Not yet integrated with the download website:** The web build is standalone (`vercel.json`) and is not served by or linked from `D:\xampp\htdocs\infovalut-main` (`server.ts` / `Navbar.tsx` / `DownloadSection.tsx`).

---

## 11. Dependency Compatibility Audit

1. **Website `npm install` `ERESOLVE` Conflict** (`package.json`):
   - **Problem:** `vite@^8.3.0` (resolving `8.4.5`) declares `peerOptional esbuild@"^0.27.0 || ^0.28.0"`, conflicting with `devDependencies.esbuild: "^0.25.0"`. Verified live: `npm install` fails with `ERESOLVE` unless `--legacy-peer-deps` is used or `esbuild` is aligned.
   - **Impact:** Blocks clean `npm install` for the download website.
2. **TypeScript Major Version Skew Across Workspaces**:
   - **Problem:** Website uses `typescript@^7.0.2`, Mobile App uses `typescript@~6.0.3`, Mobile `backend/` uses `^5.7.3`, Mobile `admin/` uses `^5.7.2`.
   - **Impact:** Shared code or monorepo tooling may hit type-checking/compiler incompatibilities.
3. **Unused / Redundant Packages**:
   - **Website:** `@google/genai@^2.4.0` is never imported.
   - **Mobile App:** `@neon/auth`, `@neon/config`, `@neon/env`, `expo-web-browser`, `expo-auth-session` are unused in `src/`.
   - **Mobile `backend/`:** Bundles both NestJS 11 (`@nestjs/*`) and Express 5 (`express@^5.3.0`), both `argon2` and `bcryptjs`, and unused `razorpay` / `google-auth-library` (in the active Express server).
4. **Missing `redis` Package in `backend/`**:
   - `backend/src/express/config/env.ts` references `REDIS_URL`, but `redis` is only installed in legacy `server/package.json`.
5. **Windows Script Incompatibility**:
   - Website `package.json` `"clean": "rm -rf dist server.js"` fails in Windows CMD/PowerShell.

---

## 12. Security Audit

| Severity | Finding | File / Component | Recommended Solution | Blocking? |
| :--- | :--- | :--- | :--- | :--- |
| **CRITICAL** | Hardcoded default admin passwords (`InfoVaultAdmin@2026`, `StoreMate@2026`) | `backend/src/express/services/adminPortal.service.ts`, `server/index.mjs` | Require `ADMIN_PASSWORD` via env on bootstrap or one-time setup token; remove hardcoded passwords. | Blocks Prod Web/API |
| **CRITICAL** | Hardcoded fallback JWT/OTP secrets (`'dev-access-secret'`, `'storemate_rt_v1'`, etc.) | `backend/src/auth/*`, `backend/src/express/config/env.ts`, `server/authRoutes.mjs` | Fail fast at startup if secrets are missing in production; remove hardcoded fallbacks. | Blocks Prod Web/API |
| **HIGH** | Permissive CORS (`origin: true` with `credentials: true` when `CORS_ORIGIN` unset; `*` in legacy `server/`) | `backend/src/express/server.ts`, `backend/src/main.ts`, `server/index.mjs` | Enforce explicit allowlist of website, web-app, and admin origins. | Blocks Prod Web/API |
| **HIGH** | `X-Forwarded-For` header spoofing bypasses website rate limiters & IP hashing | `server.ts` (`getClientIp`), `server/security.ts` | Configure `app.set('trust proxy', 1)` and use `req.ip`; set strong `IP_HASH_SALT`. | Blocks Prod Website |
| **HIGH** | Weak APK validation (only checks 4-byte `PK` ZIP header) | `server/security.ts` (`verifyApkMagicBytes`) | Verify `AndroidManifest.xml` presence inside the ZIP archive before accepting upload. | Android Distribution |
| **HIGH** | Missing brute-force rate limiter on Express `/api/admin/login` & no access-token revocation on logout | `backend/src/express/routes/admin.routes.ts`, `auth.middleware.ts` | Apply `strictAuthLimiter` to `/api/admin/login`; check active `Session` (`sid`) on sensitive/auth checks. | Blocks Prod API |
| **MEDIUM** | Unauthenticated first-time `/api/admin/auth/setup` exposure on website if env creds unset | `server.ts` (`POST /api/admin/auth/setup`) | Require `ADMIN_PASSWORD` in production or a one-time setup secret. | Website Admin |
| **MEDIUM** | Missing `CSP`, `X-Frame-Options`, `HSTS` headers on website | `server.ts` | Add `helmet` or explicit `Content-Security-Policy`, `X-Frame-Options: DENY`, `Strict-Transport-Security`. | Website |
| **MEDIUM** | Extensive `$queryRawUnsafe` / `$executeRawUnsafe` in Express services | `backend/src/express/services/*.ts` | Migrate runtime table creation to Prisma migrations and use `$queryRaw` tagged templates. | Backend Maintainability |
| **MEDIUM** | `android:usesCleartextTraffic: true` enabled in `app.json` | `info-vaulte-package-main/.../app.json` | Restrict cleartext traffic to `development` profile/build only; enforce HTTPS in `preview`/`production`. | Play Store Review |
| **LOW** | Admin JWT stored in `localStorage` in `admin/src/api/adminApi.ts` | `admin/src/api/adminApi.ts` | Prefer `HttpOnly` cookies or in-memory state + strict CSP. | Admin Web |
| **LOW** | Unauthenticated `POST /api/monitoring/errors` & `/api/locations/cities` in legacy `server/` | `server/index.mjs`, `server/locationRoutes.mjs` | Retire legacy `server/` or add auth/rate-limiting. | Non-blocking (if retired) |

---

## 13. Performance Concerns

1. **In-Memory Full-APK Buffering in Website Browser (`src/components/DownloadSection.tsx`):** `handleDownloadApk` reads the entire up-to-150 MB APK stream into a JS `BlobPart[]` array in RAM before triggering download. On low-RAM Android browsers, this can crash the tab. *Fix:* Use direct `<a href="/api/download/latest" download>` navigation or browser-native download.
2. **Synchronous File Copy & DB Cleanup on Website (`server.ts`):** `fs.copyFileSync` during 150 MB APK upload and synchronous `cleanupExpiredSessions()` on every admin request block the Node event loop. *Fix:* Use `fs.promises.rename` / async streams and periodic session cleanup.
3. **In-Memory Rate Limiters (`server/security.ts`, `backend/src/express/middleware/rateLimit.middleware.ts`):** Do not persist across restarts or scale horizontally across multiple instances.
4. **Oversized `backend/` & `admin/` Footprint:** Bundling dormant NestJS + Express + legacy `server/` increases install size and cold-start complexity.
5. **Pre-built `dist/` & `storemate.db` Inside Mobile Folder:** Must remain excluded from EAS uploads (`.easignore` excludes `backend/`, `server/`, `admin/`, but does not explicitly exclude `dist/`).

---

## 14. Missing Configurations

1. **Mobile App `ios.bundleIdentifier`** in `app.json`.
2. **Mobile App `ios.infoPlist`** permission strings (`NSLocationWhenInUseUsageDescription`, `NSPhotoLibraryUsageDescription`, `NSCameraUsageDescription`) in `app.json`.
3. **Mobile App `.gitignore`** inside `info-vaulte-package-main\info-vaulte-package-main\`.
4. **Root/Mobile `.env` files** (only `.env.example` files exist; no live `.env` configured locally).
5. **Website `.env.example` gaps:** Missing `PORT`, `NODE_ENV`, `IP_HASH_SALT`.
6. **Local Android Build Toolchain:** `ANDROID_HOME`, `ANDROID_SDK_ROOT`, `JAVA_HOME`, `adb`, and `eas-cli` are not installed/configured on this Windows machine.
7. **Installed `node_modules`:** Neither the website nor the mobile app/backend/admin currently has `node_modules` installed.

---

## 15. Identified Technical Risks

1. **Double-Nested Mobile Directory (`info-vaulte-package-main\info-vaulte-package-main`):** Risk of running scripts/builds in the wrong folder or deploying duplicate files.
2. **Backend Fragmentation (Express vs NestJS vs Legacy SQLite vs Neon vs Supabase):** 4+ backend/DB patterns coexist; developers or CI pipelines can easily target the wrong entrypoint (`dist/main` vs `dist/express/server.js`) or wrong Prisma schema (`sqlite` vs `postgresql`).
3. **Admin Portal Drift:** `admin/src/api/adminApi.ts` mixes active Express endpoints with dead legacy `server/` endpoints, causing broken tabs in the mobile admin panel.
4. **Website `npm install` Failure:** Without resolving `esbuild` vs `vite` peer conflict, fresh CI/CD or local installs fail unless `--legacy-peer-deps` is passed.
5. **Hardcoded Render URL (`https://infovalut.onrender.com`) & LAN IP (`10.33.24.232`):** If the Render backend is sleeping/unavailable or moved, preview/production mobile builds fail.

---

## 16. Recommended Integration Architecture

Keep the **InfoVault Download Website (`D:\xampp\htdocs\infovalut-main`)** as the **central distribution and web-access hub**, without redesigning its existing UI/UX:

```text
                    â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
                    â”‚   InfoVault Central Website (:3000)      â”‚
                    â”‚   (Existing UI/UX Preserved)             â”‚
                    â”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¤
                    â”‚ â€¢ /             Landing + Download CTA   â”‚
                    â”‚ â€¢ /admin        APK & Release Manager    â”‚
                    â”‚ â€¢ /api/download/latest  â†’ Android .apk   â”‚
                    â”‚ â€¢ "Open Web App" / /app â†’ Expo Web Dist  â”‚
                    â”‚ â€¢ iOS CTA       â†’ App Store / TestFlight â”‚
                    â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¬â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¬â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜
                                â”‚                  â”‚
           Serves/Proxies Web   â”‚                  â”‚  HTTPS API Calls
           Bundle (/app or sub) â”‚                  â–¼
                                â”‚    â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
                                â””â”€â”€â”€â–ºâ”‚ Mobile App (Expo RN + Web)  â”‚
                                     â”‚ â€¢ Android (.apk / .aab)     â”‚
                                     â”‚ â€¢ iOS (TestFlight / .ipa)   â”‚
                                     â”‚ â€¢ Web (expo export web)     â”‚
                                     â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¬â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜
                                                    â”‚ HTTPS + JWT
                                                    â–¼
                                     â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
                                     â”‚ Unified Express 5 Backend   â”‚
                                     â”‚ (backend/src/express) :5000 â”‚
                                     â”‚ â€¢ PostgreSQL (Prisma)       â”‚
                                     â”‚ â€¢ S3 / Cloudinary / Razorpayâ”‚
                                     â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜
```

- **Android Distribution:** Build `.apk` (via EAS `preview` or local Android SDK) and upload it via the website's `/admin` portal (`ApkUploadTab`) so `/api/download/latest` serves the real InfoVault mobile APK with SHA-256 verification. Generate `.aab` via EAS `production` for Google Play.
- **iOS Distribution:** Add `ios.bundleIdentifier` and `infoPlist` keys to `app.json`, build `.ipa` via **EAS Build (macOS cloud)** or **Xcode on macOS**, upload to TestFlight / App Store, and configure the resulting URL in `website_settings.app_store_url` on the website.
- **Web App Access:** Export the mobile app (`npx expo export --platform web`), mount/serve it cleanly (e.g., at `/app` with base path or dedicated subdomain like `app.infovault...`) while pointing `EXPO_PUBLIC_API_URL` to the production Express backend, and link the website's existing CTA/header to it without altering the landing page design.
- **Backend Consolidation:** Standardize on `backend/src/express/server.ts` + PostgreSQL, deprecate/archive `server/index.mjs` and dormant NestJS `main.ts`, and clean up dead legacy calls in `admin/`.

---

## 17. Required Development Tools & Software

| Target | Required Tools & Software | Current Status on This Machine |
| :--- | :--- | :--- |
| **All Targets** | Node.js (LTS 20/22 recommended; `v26.5.0` installed), npm (`11.17.0`), Git (`2.50.1`) | Installed |
| **Mobile Cloud Builds** | `eas-cli` + Expo Account (for Android APK/AAB & iOS IPA without local Xcode) | Not installed |
| **Local Android Builds** | JDK 17 (`JAVA_HOME`), Android Studio + Android SDK + Platform Tools (`ANDROID_HOME`, `adb`), Gradle | **Missing** (`ANDROID_HOME` & `JAVA_HOME` unset, `adb` missing) |
| **Local iOS Builds** | **macOS machine**, Xcode, Xcode Command Line Tools, CocoaPods, Apple Developer Account | **Not possible on Windows** (requires macOS or EAS Build) |
| **Backend & DB** | PostgreSQL (Neon/RDS) or local Postgres, Prisma CLI, Cloudinary/S3 & Razorpay accounts (optional) | Env not configured |

---

## 18. Step-by-Step Phase 2 Implementation Roadmap

1. **Workspace Cleanup & Dependency Stabilization:**
   - Un-nest `info-vaulte-package-main\info-vaulte-package-main\` into a clean subfolder (e.g., `mobile-app/`).
   - Resolve `esbuild` vs `vite` peer conflict in root `package.json`; install dependencies across website, mobile app, `backend/`, and `admin/`.
2. **Security Hardening (Pre-Deployment):**
   - Remove hardcoded admin passwords and fallback JWT secrets in `backend/` and `server.ts`.
   - Configure explicit `CORS_ORIGINS`, `trust proxy` (`req.ip`), `IP_HASH_SALT`, `helmet` CSP/HSTS headers, and rate limiting on `/api/admin/login`.
   - Strengthen `verifyApkMagicBytes` to verify `AndroidManifest.xml` inside uploaded APKs.
3. **Environment & Database Setup:**
   - Provision PostgreSQL (`DATABASE_URL`), run `npx prisma migrate deploy` in `backend/`, and configure `.env` files for website, mobile app, and backend.
4. **Web App Integration:**
   - Fix `DownloadSection.tsx` in-memory `Blob` buffering to use direct streaming download.
   - Configure Expo Web build (`EXPO_PUBLIC_API_URL`) and connect it to the website (route or subdomain) while keeping website UI/UX intact.
5. **Android APK & AAB Build:**
   - Configure `usesCleartextTraffic: false` for release, build `preview` `.apk` (EAS or local Android SDK), test on device/emulator, and upload the signed `.apk` to the website's `/admin` portal.
6. **iOS TestFlight / App Store Preparation:**
   - Add `ios.bundleIdentifier` and `ios.infoPlist` usage descriptions in `app.json`; run `eas build --platform ios` (or build on macOS/Xcode) with Apple Developer credentials; set `app_store_url` in website settings.

---

## Final Summary

- **What is already working?**
  - Website codebase (`server.ts`, `src/`, `/admin`, SQLite schema, APK upload/streaming, reviews/contact) is complete and well-structured.
  - Mobile app (`Expo 58 / RN 0.88.2`) has complete UI screens, custom navigation, auth flow, API client, and Web/PWA export (`dist/`).
  - Express 5 + Prisma PostgreSQL backend (`backend/src/express/server.ts`) implements the APIs used by the mobile app.
- **What is incomplete?**
  - No `node_modules` installed anywhere; website `npm install` currently fails on `esbuild`/`vite` peer conflict.
  - Website and mobile app/web app are not integrated yet.
  - `admin/` still contains dead calls to legacy `server/index.mjs`; redundant NestJS/SQLite/Neon/Supabase layers remain uncleaned.
- **What is blocking Android deployment?**
  - Missing `node_modules`, missing local Android SDK/JDK (`ANDROID_HOME`, `JAVA_HOME`, `adb`) or `eas-cli` + Expo auth, and `usesCleartextTraffic: true` in `app.json`.
- **What is blocking iOS deployment?**
  - Windows OS (cannot run Xcode / build `.ipa` locally â€” requires macOS or EAS Build), missing `ios.bundleIdentifier` and `infoPlist` permission strings in `app.json`, and Apple Developer / TestFlight configuration.
- **What is blocking Web deployment?**
  - Missing `node_modules`, unconfigured `DATABASE_URL` / backend env vars, critical security issues (hardcoded admin/JWT defaults, open CORS), and no routing/link connecting the website to the Expo Web app.
- **What must be completed before Phase 2?**
  - User approval of this Phase 1 report, confirmation of hosting targets (e.g., Render/VPS for backend, EAS vs local Android SDK, subdomain vs `/app` path for web app), and provision of required environment secrets (`DATABASE_URL`, JWT secrets, Apple/EAS accounts if building iOS).


---

# InfoVault â€” Phase 2 Implementation & Integration Report

**Date:** December 27, 2026  
**Workspace Root:** `D:\xampp\htdocs\infovalut-main`  
**Phase:** Phase 2 â€” Environment Preparation & Complete Integration  

---

## 1. Changes Made

| File | Change Summary |
| :--- | :--- |
| `package.json` | Updated `esbuild` from `^0.25.0` to `^0.28.0` to resolve Vite 8 `peerOptional` conflict; added `"build:web-app"` script (`expo export --platform web`). |
| `tsconfig.json` | Added `"info-vaulte-package-main"` to `"exclude"` so website `tsc --noEmit` does not typecheck the nested mobile/backend workspaces. |
| `.env.example` | Documented `NODE_ENV`, `PORT`, `APP_URL`, `INFOVAULT_DATA_DIR`, `EXPO_WEB_DIST_DIR`, `IP_HASH_SALT`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GEMINI_API_KEY`. |
| `server.ts` | Integrated Expo Web static & SPA fallback serving under `/app` and `/app/*` (plus `/_expo`, `/icons`, `/assets`, `/manifest.json`, `/sw.js`, `/favicon.ico`); hardened `getClientIp()` to use `req.ip` (`trust proxy`); added `X-Frame-Options: SAMEORIGIN` and conditional `Strict-Transport-Security`; added global Express error handler. |
| `server/security.ts` | Strengthened `verifyApkMagicBytes()` to verify `AndroidManifest.xml` inside the ZIP structure in addition to the `PK` header. |
| `info-vaulte-package-main/info-vaulte-package-main/.gitignore` | Created `.gitignore` to protect `.env*`, `node_modules/`, `.expo/`, `dist/`, keystores, and upload directories. |
| `info-vaulte-package-main/info-vaulte-package-main/.env.example` | Separated public `EXPO_PUBLIC_API_URL` / `EXPO_PUBLIC_API_PORT` from backend secrets. |
| `info-vaulte-package-main/info-vaulte-package-main/app.json` | Added `ios.bundleIdentifier` (`com.infovault.app`), `ios.buildNumber` (`"1"`), `ios.infoPlist` permission descriptions + `ITSAppUsesNonExemptEncryption: false`, `android.versionCode` (`1`), and set `android.usesCleartextTraffic: false`. |
| `info-vaulte-package-main/info-vaulte-package-main/eas.json` | Configured `development`, `preview` (`android.buildType: "apk"`, `ios.simulator: false`), and `production` (`android.buildType: "app-bundle"`, `autoIncrement: true`) profiles with `EXPO_PUBLIC_API_URL=https://infovalut.onrender.com`. |
| `info-vaulte-package-main/info-vaulte-package-main/backend/.env.example` | Documented all required backend variables (`DATABASE_URL`, `JWT_*`, `ADMIN_*`, `STORAGE_PROVIDER`, `AWS_*`, `CLOUDINARY_*`, `RAZORPAY_*`, `GOOGLE_CLIENT_IDS`). |
| `info-vaulte-package-main/info-vaulte-package-main/backend/src/express/server.ts` | Replaced permissive `origin: true` CORS with strict origin allowlist (`ENV.CORS_ORIGINS`) in production while permitting native mobile requests without an `Origin` header. |
| `info-vaulte-package-main/info-vaulte-package-main/backend/src/express/routes/admin.routes.ts` | Added `adminLoginRateLimiter` (10 requests per 15 minutes) to `POST /api/admin/login`. |
| `info-vaulte-package-main/info-vaulte-package-main/backend/src/express/services/adminPortal.service.ts` | Removed hardcoded `'InfoVaultAdmin@2026'` default admin password; requires `ADMIN_USERNAME` and `ADMIN_PASSWORD` env vars when `Admin` table is empty. |

---

## 2. Updated Project Architecture

- **Download Website (`D:\xampp\htdocs\infovalut-main`, Port `3000`):**
  - Serves `/` (Landing + Download), `/admin` (APK & site management), `/privacy`, `/terms`, `/api/public/*`, `/api/download/latest`, `/api/download/:versionId`, and `/api/admin/*`.
  - **New:** Serves the exported Expo Web bundle at **`/app`** and **`/app/*`**, plus its static bundles (`/_expo/*`, `/icons/*`, `/manifest.json`, `/sw.js`, `/favicon.ico`, and fallback `/assets/*` before website `/assets/aistudio/*`).
- **Mobile App (`info-vaulte-package-main\info-vaulte-package-main`):**
  - Expo SDK `58.1.4` / React Native `0.88.2` / React `19.3.0`.
  - Targets **Android** (APK preview / AAB production via EAS), **iOS** (IPA / TestFlight via EAS), and **Web** (`expo export --platform web` served at `/app`).
- **Active Mobile Backend (`...\backend\src\express\server.ts`, Port `5000`):**
  - Express `5.3.0` + Prisma `6.12.0` + PostgreSQL.
  - Dormant NestJS (`src/main.ts`) and legacy SQLite (`server/index.mjs`) were preserved intact without deletion.

---

## 3. Dependency Repairs

- **Website (`D:\xampp\htdocs\infovalut-main`):** Resolved `ERESOLVE` between `vite@^8.3.0` (`peerOptional esbuild@"^0.27.0 || ^0.28.0"`) and `esbuild@^0.25.0` by updating `esbuild` to `^0.28.0`. Ran `npm install` cleanly with **0 vulnerabilities** and without `--force` or `--legacy-peer-deps`.
- **Mobile App (`info-vaulte-package-main\info-vaulte-package-main`):** Ran `npm install` cleanly (803 packages added).
- **Mobile Backend (`...\backend`):** Ran `npm install` (647 packages added) and `npm run prisma:generate` (Prisma Client `v6.12.0` generated).

---

## 4. Environment Variables Required

- **Website (`.env`):** `NODE_ENV`, `PORT`, `APP_URL`, `INFOVAULT_DATA_DIR`, `EXPO_WEB_DIST_DIR`, `IP_HASH_SALT`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`.
- **Mobile App (`.env` / EAS):** `EXPO_PUBLIC_API_URL`, `EXPO_PUBLIC_API_PORT` (public only; never store secrets in `EXPO_PUBLIC_*`).
- **Mobile Backend (`backend/.env`):** `NODE_ENV`, `PORT`, `CORS_ORIGIN`, `PUBLIC_BASE_URL`, `DATABASE_URL`, `JWT_SECRET`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `ADMIN_EMAIL`, `STORAGE_PROVIDER`, `LOCAL_UPLOAD_DIR`, `MAX_FILE_SIZE_MB`, plus optional `AWS_*`, `CLOUDINARY_*`, `RAZORPAY_*`, `GOOGLE_CLIENT_IDS`.

---

## 5. Backend Integration Status

- `backend/src/express/server.ts` compiles cleanly (`tsc -p tsconfig.express.json`) and enforces `validateProductionEnv()` at startup.
- Mobile app's `src/config/api.ts` and `src/api/backendApi.ts` align with Express routes (`/api/auth/*`, `/api/home/*`, `/api/business-profile/*`, `/api/portfolio-profile/*`, `/api/posters/*`, `/api/dynamic-forms/*`, `/api/emergency/*`, `/api/pricing/*`, `/api/uploads/*`, `/api/clubs/*`, `/api/esports-teams/*`, `/api/likes/*`, `/api/reviews/*`, `/api/tourist-places/*`).

---

## 6. Database Connectivity Status

- **Website SQLite (`server/db.ts`):** Verified working locally; initialized `infovault.db` and responded to `/api/public/overview` and `/api/admin/auth/status`.
- **Mobile PostgreSQL + Prisma (`backend/prisma/schema.prisma`):** Prisma Client `v6.12.0` generated and schema preserved untouched. **Live PostgreSQL connectivity (`DATABASE_URL`) requires external credentials and was NOT tested against a live Postgres instance.**

---

## 7. Expo Web Integration Status

- Exported fresh production web bundle (`npx expo export --platform web`: 2674 modules, `4.2 MB` JS bundle) to `info-vaulte-package-main\info-vaulte-package-main\dist`.
- Mounted `/app` and `/app/*` in `server.ts` with client-side refresh support and asset routing (`/_expo`, `/icons`, `/assets`, `/manifest.json`, `/sw.js`, `/favicon.ico`) while preserving `/`, `/admin`, `/privacy`, `/terms`, `/api/*`, and standalone `vercel.json` compatibility.
- **Verified live** via HTTP requests to `dist/server.mjs` (both `/app` and `/app/portfolio/123` returned `200 text/html`).

---

## 8. Android Configuration Status

- `app.json` configured with `package: "com.infovault.app"`, `version: "1.0.0"`, `versionCode: 1`, required permissions (`INTERNET`, `ACCESS_NETWORK_STATE`, `ACCESS_COARSE_LOCATION`, `ACCESS_FINE_LOCATION`), and `usesCleartextTraffic: false`.
- `eas.json` configured for `preview` (`.apk`) and `production` (`.aab` with `autoIncrement: true`).
- **Status:** Configuration completed and validated via `npx expo config --type public`; **EAS cloud build not yet executed** (requires `eas-cli` login).

---

## 9. iOS Configuration Status

- `app.json` configured with `bundleIdentifier: "com.infovault.app"`, `buildNumber: "1"`, `supportsTablet: true`, `ITSAppUsesNonExemptEncryption: false`, and `infoPlist` descriptions for Location, Photo Library, and Camera.
- `eas.json` `preview` sets `ios.simulator: false` and `production` is ready for EAS App Store/TestFlight builds.
- **Status:** Configuration completed and validated via `npx expo config --type public`; **IPA build requires macOS or EAS Build + Apple Developer Program account (\$99/yr) + Apple credentials** (cannot build `.ipa` locally on Windows).

---

## 10. Download Integration Status

- Website `/api/download/latest` and `/api/download/:versionId` stream `.apk` files with `Content-Type: application/vnd.android.package-archive`, `X-InfoVault-SHA256`, HTTP `Range` support, and admin-only upload via `/admin`.
- `DownloadSection.tsx` displays version, file size, release notes, and compatibility when an APK is published, and links iOS to `website_settings.app_store_url` (no fake IPA download).
- Currently returns `404` on `/api/download/latest` until a built `.apk` is uploaded through `/admin`.

---

## 11. Security Improvements

- Removed hardcoded `'InfoVaultAdmin@2026'` default admin password in `adminPortal.service.ts`.
- Verified `validateProductionEnv()` blocks startup if `DATABASE_URL`, `JWT_SECRET`, or `JWT_REFRESH_SECRET` are missing/default in production.
- Restricted Express backend `CORS` in production to `ENV.CORS_ORIGINS` (while allowing native mobile requests without an `Origin` header).
- Added `adminLoginRateLimiter` (10 req / 15 min) on `POST /api/admin/login`.
- Fixed `X-Forwarded-For` spoofing in website `getClientIp()` by using Express `req.ip` with `trust proxy`.
- Strengthened `verifyApkMagicBytes()` to require `AndroidManifest.xml` inside uploaded `.apk` archives.
- Added `X-Frame-Options: SAMEORIGIN`, conditional `Strict-Transport-Security`, and a global Express error handler in `server.ts`.

---

## 12. Tests Performed & Results

| Check | Status | Notes |
| :--- | :--- | :--- |
| Website `npm install` | **Verified working** | 0 vulnerabilities, no `--legacy-peer-deps`. |
| Website `npm run lint` & `npm run build` | **Verified working** | `tsc --noEmit`, `vite build`, and `esbuild server.ts` passed. |
| Mobile `npm install` & `tsc --noEmit` | **Verified working** | 803 packages installed; TypeScript check passed. |
| `npx expo config --type public` | **Verified working** | Validated Android, iOS, and Web config + plugins. |
| `npx expo export --platform web` | **Verified working** | Exported 2674 modules to `dist/`. |
| Website + `/app` live HTTP probe (`PORT=3099`) | **Verified working** | `/`, `/admin`, `/app`, `/app/portfolio/123`, `/_expo/...`, `/manifest.json`, `/sw.js`, `/api/public/overview`, `/api/admin/auth/status` all returned `200`; `/api/download/latest` returned `404` (no APK uploaded yet). |
| Backend `npm install`, `prisma:generate`, `build:express` | **Verified working** | Compiled `dist/express/server.js`. |
| Backend `NODE_ENV=production` env guard | **Verified working** | Failed fast as expected without `DATABASE_URL` / `JWT_*`. |
| Live PostgreSQL connection & mobile login/API flow | **Requires external credentials** | `DATABASE_URL` and live backend `.env` not configured locally. |
| EAS Android APK/AAB & iOS IPA builds | **Requires external credentials / macOS or EAS** | `eas-cli` login + Apple Developer account required. |

---

## 13. Remaining Blockers

1. **External Credentials Needed:** Production `DATABASE_URL`, `JWT_SECRET`, `JWT_REFRESH_SECRET`, `ADMIN_USERNAME`/`ADMIN_PASSWORD` for `backend/`, and `IP_HASH_SALT` for the website.
2. **EAS / Apple Accounts Needed:** Expo account login (`eas login`) for Android APK/AAB builds, and Apple Developer Program account + App Store Connect app record for iOS IPA & TestFlight.
3. **First APK Upload:** Once EAS `preview` generates the `.apk`, upload it via `/admin` so `/api/download/latest` serves the live package.

---

## 14. Exact Commands to Run Locally

```powershell
# 1. Start Mobile Backend (in info-vaulte-package-main\info-vaulte-package-main\backend, after creating .env)
npm run dev

# 2. Build Expo Web bundle (from D:\xampp\htdocs\infovalut-main)
npm run build:web-app

# 3. Start Download Website + /app (from D:\xampp\htdocs\infovalut-main)
npm run build
$env:NODE_ENV="production"; npm start
```

---

## 15. Exact EAS Build Commands

Run from `D:\xampp\htdocs\infovalut-main\info-vaulte-package-main\info-vaulte-package-main`:

```powershell
npx eas-cli@latest login

# Android APK (for direct download on website)
npx eas-cli@latest build --platform android --profile preview

# Android AAB (for Google Play Store)
npx eas-cli@latest build --platform android --profile production

# iOS IPA (for TestFlight / App Store â€” requires Apple Developer account)
npx eas-cli@latest build --platform ios --profile production
npx eas-cli@latest submit --platform ios --profile production
```

---

## 16. Deployment Instructions

1. **Mobile Backend:** Deploy `info-vaulte-package-main/info-vaulte-package-main/backend` (e.g., Render) with build command `npm run render:build` and start command `npm start`. Set all required `.env` variables (`DATABASE_URL`, `JWT_SECRET`, `JWT_REFRESH_SECRET`, `CORS_ORIGIN`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`).
2. **Website + `/app`:** Run `npm run build:web-app` then `npm run build` at `D:\xampp\htdocs\infovalut-main`, set `NODE_ENV=production` and `.env` variables, and run `npm start`.
3. **Android APK & iOS Link:** Upload the EAS `preview` `.apk` in `/admin` â†’ APK Releases, and set the TestFlight/App Store URL in `/admin` â†’ Settings (`app_store_url`).

---

## 17. Rollback Instructions

- To revert `/app` integration on the website, remove the `/app` block in `server.ts` and re-run `npm run build`.
- To revert `app.json` / `eas.json` / `backend` security edits, restore the previous values from your backup or diff.
- No database schemas or records were modified, so zero database rollback is required.



---

# InfoVault — Phase 2.5: Database Verification & Android Preview Build

**Date:** December 27, 2026  
**Status:** Paused at Task 4 (EAS Authentication Required)  

---

## 1. Database Readiness (Task 1)

- **Local Environment Files:** No `.env` or `.env.local` files exist in `D:\xampp\htdocs\infovalut-main\`, `info-vaulte-package-main\info-vaulte-package-main\`, or `backend\`. Shell `DATABASE_URL` and `JWT_SECRET` are unset.
- **Exact Variables Needed Locally (`backend/.env`):**
  - `DATABASE_URL` (PostgreSQL connection string)
  - `JWT_SECRET` (or `JWT_ACCESS_SECRET`)
  - `JWT_REFRESH_SECRET`
  - `ADMIN_USERNAME` and `ADMIN_PASSWORD` (for initial Admin table bootstrap)
- **Prisma Client & Schema:** Prisma Client `v6.12.0` is generated and `backend/src/express/config/prisma.ts` + `backend/dist/express/server.js` compile cleanly. No database records or schemas were modified.
- **Production Render Backend (`https://infovalut.onrender.com`):**
  - `GET /api/health` → **`200`** `{"status":"ok","service":"infovault-backend","database":"connected"}` (PostgreSQL is live and connected on Render).
  - `GET /api/auth/me` (no token) → **`401`** `{"error":"Authentication token is required.","code":"UNAUTHORIZED"}`.
  - `POST /api/auth/login` (empty payload) → **`400`** `VALIDATION_ERROR` (Zod schema validation active).

---

## 2. Web Application Testing (Task 2)

- **HTTP & Asset Serving (Verified):**
  - `GET /app` → `200 text/html` (Expo Web `index.html`)
  - `GET /app/portfolio/123` → `200 text/html` (nested route refresh serves Expo Web `index.html`)
  - `GET /_expo/static/js/web/index-*.js` → `200 application/javascript` (`4.2 MB`)
  - `GET /manifest.json`, `GET /sw.js` → `200`
  - Confirmed `https://infovalut.onrender.com` is bundled into `dist/_expo/static/js/web/index-*.js`.
- **Interactive Browser UI Testing (Not Verified):**
  - Automated browser verification could not connect to Chrome DevTools (`DevToolsActivePort` missing). Interactive login, registration, screen navigation, and mobile viewport layout in a live browser remain **Not Verified** until opened in Chrome/Safari manually or with Chrome remote debugging enabled.

---

## 3. Android Build Readiness & EAS Preview Build (Tasks 3–5)

- **Configuration (Verified via `npx expo config --type public`):**
  - `android.package`: `com.infovault.app`
  - `version`: `1.0.0`, `android.versionCode`: `1`
  - `android.permissions`: `INTERNET`, `ACCESS_NETWORK_STATE`, `ACCESS_COARSE_LOCATION`, `ACCESS_FINE_LOCATION`
  - `android.usesCleartextTraffic`: `false`
  - `extra.eas.projectId`: `2c948ff7-62e6-4b64-83bc-5db98cf146b3`
  - `eas.json` `preview` profile: `distribution: "internal"`, `android.buildType: "apk"`, `EXPO_PUBLIC_API_URL: "https://infovalut.onrender.com"`
- **EAS Authentication Check:**
  - Logged in as `itsmearavinth4` (`itsmearavinth4@gmail.com`) via `eas login --device --non-interactive`.
  - Initialized Git repository in `info-vaulte-package-main\info-vaulte-package-main` as required by EAS CLI.
- **EAS Build Attempt (`npx eas-cli@latest build --platform android --profile preview --non-interactive`):**
  - Failed with: `Entity Not Authorized: AppEntity[2c948ff7-62e6-4b64-83bc-5db98cf146b3] (action = READ)`.
  - Cause: `app.json` (`extra.eas.projectId`) points to an EAS project owned by a different Expo account than `itsmearavinth4`.
- **APK Validation Status:**
  - **Blocked on EAS project ownership/permissions.** APK was NOT generated or tested on a physical device.

---

## 4. Remaining Blockers & Next Steps

1. **Sign in to Expo EAS CLI** from `D:\xampp\htdocs\infovalut-main\info-vaulte-package-main\info-vaulte-package-main`:
   ```powershell
   npx eas-cli@latest login
   ```
2. **Confirm `whoami`**, then run the preview APK build:
   ```powershell
   npx eas-cli@latest build --platform android --profile preview
   ```
3. *(Optional for local backend testing)* Create `info-vaulte-package-main\info-vaulte-package-main\backend\.env` from `backend\.env.example` with `DATABASE_URL`, `JWT_SECRET`, `JWT_REFRESH_SECRET`, `ADMIN_USERNAME`, and `ADMIN_PASSWORD`.
4. **Physical Device Testing Instructions (after APK is built):**
   - Download the `.apk` from the EAS build URL onto an Android device (or via `/api/download/latest` once uploaded in `/admin`).
   - Enable **Install unknown apps** for the browser/file manager on Android.
   - Install the APK, test language selection, login/registration, location permission prompt, and API connectivity against `https://infovalut.onrender.com`.


---

# InfoVault — EAS Project Ownership & Configuration Investigation

**Date:** December 27, 2026  
**Status:** Read-Only Investigation Complete (`app.json` and `eas.json` untouched; no build started)  

---

## 1. Existing Project ID & Owner Verification

- **Configured `projectId` (`app.json` line 69):** `2c948ff7-62e6-4b64-83bc-5db98cf146b3`
- **Configured `owner` (`app.json`):** Not specified.
- **Currently Authenticated Account (`eas whoami`):** `itsmearavinth4` (`itsmearavinth4@gmail.com`), owner of `itsmearavinth4` and `itsmearavinth4s-team`.
- **`npx eas-cli@latest project:info` Result:**
  - `Entity Not Authorized: AppEntity[2c948ff7-62e6-4b64-83bc-5db98cf146b3] (viewer = RegularUserViewerContext[ec5a71d0-0148-4a52-ac98-097aa9d84299], action = READ, ruleIndex = -1)`
  - Because `itsmearavinth4` has no `READ` permission on `2c948ff7-62e6-4b64-83bc-5db98cf146b3`, Expo's GraphQL API hides the original owner's account name and project metadata.

---

## 2. Expo Updates, Push Notifications & Build Credentials

| Feature / Resource | Status in Codebase & Config | Notes |
| :--- | :--- | :--- |
| **Expo Updates (`expo-updates`)** | **Not connected** | Not in `package.json`; no `updates` or `runtimeVersion` in `app.json`; zero imports in `src/`. |
| **Push Notifications (`expo-notifications`)** | **Not connected** | Not in `package.json`; `NotificationsScreen.tsx` is an in-app notification list UI; `backend/src/` has no `expo-server-sdk` or `exp.host` calls. |
| **EAS Cloud Build Credentials** | **Not readable** | Stored under `2c948ff7-62e6-4b64-83bc-5db98cf146b3` on the original owner's Expo account; cannot be inspected by `itsmearavinth4`. No local `.jks` / `.p12` keystores exist in the workspace. |

---

## 3. Access Grant Options

1. **Log in as the original Expo owner:** If you know which Expo account created `2c948ff7-62e6-4b64-83bc-5db98cf146b3`, run `npx eas-cli@latest login` with that account.
2. **Grant access to `itsmearavinth4`:** If the project belongs to an Expo Organization/Team you control, open `expo.dev` under that organization → **Team / Members** → invite `itsmearavinth4@gmail.com` with **Developer** or **Admin/Owner** role. (Personal-account projects cannot be shared without transferring or using an Organization.)

---

## 4. Migration Plan (If Access Cannot Be Obtained)

- **Impact Assessment:**
  - **Expo Updates & Push Notifications:** Zero impact (neither is used).
  - **Package / Bundle IDs:** `com.infovault.app` (Android & iOS) remains unchanged.
  - **Signing Keystore:** A new EAS project will generate a new Android keystore. If **no** APK/AAB from the old EAS project was ever published to users or Google Play, there is **zero impact**. If an old APK/AAB *was* already distributed, users must uninstall the old APK before installing the new one (and Google Play would require an upload-key reset unless the old keystore is imported).
- **Migration Steps (Awaiting Approval):**
  1. Remove `extra.eas.projectId` (`2c948ff7-62e6-4b64-83bc-5db98cf146b3`) from `app.json` and set `"owner": "itsmearavinth4"`.
  2. Run `npx eas-cli@latest project:init` in `info-vaulte-package-main\info-vaulte-package-main` to create and link a new EAS project ID.
  3. Verify access with `npx eas-cli@latest project:info`.
  4. Run `npx eas-cli@latest build --platform android --profile preview` to generate the preview APK.


---

# InfoVault — Folder Structure, Env & Security Updates + EAS Build Result

**Date:** December 28, 2026  

## 1. EAS Android Preview Build Result
- **Project:** `@itsmearavinth4/InfoVault` (`30c8331f-fa63-4139-96ca-d50381ab7c8a`)
- **Build ID:** `15d00da2-b2c8-452d-ad12-0f718525bf8e`
- **Status:** `finished`
- **Application Archive URL:** `https://expo.dev/artifacts/eas/xK-43mRyyIqS_dtoS0Q9MNXKRaB5Wh_zxB5Pi6OIIiA.apk`

## 2. Issue #3 Fix — Environment & Production `/admin` Setup Security
- Created gitignored local `.env` files for the website (`D:\xampp\htdocs\infovalut-main\.env` with generated `IP_HASH_SALT`) and mobile app (`info-vaulte-package-main\.env` with `EXPO_PUBLIC_API_URL=https://infovalut.onrender.com`).
- Hardened `POST /api/admin/auth/setup` in `server.ts` with `loginLimiter` rate limiting and a production guard requiring `ADMIN_USERNAME` + `ADMIN_PASSWORD` or `ADMIN_SETUP_TOKEN` (verified returning `403` in `NODE_ENV=production` when unset).
- Documented `ADMIN_SETUP_TOKEN` in `.env.example`.

## 3. Issue #7 Fix — Flattened Folder & Cross-Platform Root Scripts
- Flattened `info-vaulte-package-main\info-vaulte-package-main\` into `info-vaulte-package-main\` (preserving `.git`, `.gitignore`, `.easignore`, `node_modules`, `dist`, `backend`, `admin`, `server`, `src`).
- Updated `server.ts` `expoDistDir` to `info-vaulte-package-main/dist`.
- Updated `package.json` with cross-platform scripts: `install:all`, `build:web-app`, `build:backend`, `build:all` (removed `cmd /c` so Linux hosting works).
- Updated `info-vaulte-package-main/README.md` to clearly document active (`backend/src/express/server.ts`) vs dormant/legacy layers.
- Verified `npm run lint`, `npm run build`, `/`, `/app`, `/app/portfolio/123` (`200`), and `POST /api/admin/auth/setup` (`403` in prod without token).


---

# InfoVault — Production Storage & Deployment Migration (Phases 0–8)

## Phase 0 – Project Audit

### Dependency & Architecture Map
1. **Main Download Website (`D:\xampp\htdocs\infovalut-main`)**:
   - **Frontend (`src/`):** React `19.0.1` + Tailwind v4 SPA (`/`, `/admin`, `/privacy`, `/terms`). Calls `/api/public/*`, `/api/download/*`, `/api/admin/*`.
   - **Backend (`server.ts`, `server/db.ts`, `server/security.ts`):** Express `4.21.2` serving website + Expo Web at `/app`. Currently uses SQLite (`data/infovault.db`) and local disk (`data/uploads/apks/`).
2. **Integrated Mobile & Web App (`info-vaulte-package-main/`)**:
   - **Frontend (`App.tsx`, `src/`):** Expo SDK `58.1.4` / React Native `0.88.2` + `react-native-web`. Built to `info-vaulte-package-main/dist` and served at `/app`. Calls active mobile backend (`EXPO_PUBLIC_API_URL=https://infovalut.onrender.com`).
   - **Active Mobile Backend (`info-vaulte-package-main/backend/src/express/server.ts`):** Express `5.3.0` + Prisma `6.12.0` + Managed PostgreSQL (live at `https://infovalut.onrender.com`).
   - **Dormant/Legacy Layers (Preserved untouched):** `backend/src/main.ts` (NestJS 11), `server/index.mjs` (legacy SQLite `storemate.db`), `admin/` (separate Vite admin portal), `supabase/*.sql`, `neon.ts`.

### Credential Audit (Names Only)
- `DATABASE_URL` (Website Managed PostgreSQL): **Not configured locally.**
- `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME`: **Not configured locally.**

---

## Phase 1 – Data Protection & Verified Backups

- **Backup Directory:** `backups/pre-migration-2026-12-28/` (excluded from Git via `.gitignore`).
- **SQLite Backup Method:** WAL-consistent online backup via `better-sqlite3` `db.backup(...)`.
- **Backup Integrity Verification:** `PRAGMA integrity_check` returned **`ok`**.
- **Source Row Counts Recorded:**
  - `admin_sessions`: `0`
  - `admin_users`: `0`
  - `apk_files`: `0`
  - `app_versions`: `0`
  - `contact_messages`: `0`
  - `download_records`: `0`
  - `user_reviews`: `0`
  - `website_settings`: `15`
- **APK Files Backed Up:** `0` files in `data/uploads/apks/`.
- **Rollback Plan:** Original `data/infovault.db` and `backups/pre-migration-2026-12-28/infovault.db` remain untouched on disk; reverting `DATABASE_URL` restores SQLite mode immediately.


## Phase 2 – Website Database Migration (SQLite → Managed PostgreSQL)
- **Completed (Code & Migration Tooling):**
  - Created `server/postgres-schema.sql` with PostgreSQL equivalents for all 8 website tables (`admin_users`, `admin_sessions`, `apk_files`, `app_versions`, `download_records`, `user_reviews`, `contact_messages`, `website_settings`) and indexes.
  - Updated `server/db.ts` to use `pg.Pool` (with SSL and connection pooling) when `DATABASE_URL` is configured, while retaining local SQLite (`data/infovault.db`) for development when `DATABASE_URL` is unset. In `NODE_ENV=production`, `DATABASE_URL` is strictly enforced at startup.
  - Updated `server.ts` to use async `dbClient` queries with double-quoted camelCase aliases and `Number(...)` normalization for PostgreSQL `COUNT`/`AVG` compatibility.
  - Created `scripts/migrate-sqlite-to-pg.ts` to migrate records, preserve IDs, reset `SERIAL` sequences, and verify source vs. destination row counts.
- **Requires Credentials (Not Executed Live):**
  - Live `DATABASE_URL` (Supabase/Render Managed PostgreSQL) is not set locally; running `npx tsx scripts/migrate-sqlite-to-pg.ts` against the target PostgreSQL database awaits your `DATABASE_URL`.

## Phase 3 – Cloudflare R2 File Storage
- **Completed (Code & Migration Tooling):**
  - Installed `@aws-sdk/client-s3` and created `server/storage.ts` implementing `uploadApkObject`, `streamApkObject` (with `GET`/`HEAD`, HTTP `Range` `206`, `X-InfoVault-SHA256`), and `deleteApkObject`.
  - Enforces Cloudflare R2 (`R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME`) in `NODE_ENV=production`; falls back to local disk only in `development`.
  - Preserves `.apk` extension, 150 MB size limit, `AndroidManifest.xml` ZIP validation, and SHA-256 verification.
  - Created `scripts/migrate-apks-to-r2.ts` to migrate any local APKs to R2 with SHA-256 verification while keeping local backups intact.
- **Requires Credentials (Not Executed Live):**
  - Cloudflare R2 credentials (`R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME`) are not set locally.

## Phase 4 – Render Deployment & Expo Web Preparation
- **Completed:**
  - Created `render.yaml` defining both Render services:
    1. `infovault-website` (Root website + `/app`, `buildCommand: npm install && npm --prefix info-vaulte-package-main install && npm run build:web-app && npm run build`, `startCommand: npm start`, `healthCheckPath: /api/health`).
    2. `infovault-mobile-api` (`rootDir: info-vaulte-package-main/backend`, `buildCommand: npm install && npm run render:build`, `startCommand: npm start`, `healthCheckPath: /api/health`).
  - Verified Linux-compatible scripts in root `package.json`.
  - Retained dormant NestJS (`backend/src/main.ts`) and legacy `server/index.mjs` untouched on disk (excluded from Render deployment).

## Phase 5 – API Integration & Security
- **Completed & Tested:**
  - Website `/api/admin/auth/setup` protected with rate limiting + `ADMIN_SETUP_TOKEN` / `ADMIN_USERNAME`+`ADMIN_PASSWORD` in production and non-localhost requests.
  - Mobile Express backend (`backend/src/express/server.ts`) restricts production `CORS` to `CORS_ORIGIN`, enforces `validateProductionEnv()`, and rate-limits `/api/admin/login`.
  - Added `/api/health` on the website (`SELECT 1`).

## Phase 6 – PWA & Download Functionality
- **Completed & Tested:**
  - Updated `info-vaulte-package-main/public/manifest.json` (`start_url: "/app/"`, `scope: "/app/"`), `public/index.html` (`scope: '/app/'`), and `public/sw.js` (`CACHE_NAME = 'infovault-pwa-static-v4'`, `SHELL_ASSETS` `/app/`).
  - Updated `server.ts` to return `Service-Worker-Allowed: /app/` on `/sw.js` and `application/manifest+json` on `/manifest.json`.
  - Re-exported Expo Web (`npm run build:web-app`) into `info-vaulte-package-main/dist`.

## Phase 7 – Testing & Validation Summary
- **Tested Successfully (Locally):**
  - `npm run lint` (`tsc --noEmit`) → **Passed**.
  - `npm run build:all` (Expo Web export + Vite + `esbuild server.ts`) → **Passed** (`dist/server.mjs 69.9kb`).
  - `NODE_ENV=production` without `DATABASE_URL` → **Passed** (failed fast with `DATABASE_URL is required in production`).
  - Live `dist/server.mjs` HTTP probe (`PORT=3099`): `/api/health`, `/api/public/overview`, `/api/public/reviews`, `/api/admin/auth/status`, `/app`, `/app/portfolio/123` all returned `200`; `/manifest.json` returned `start_url=/app/ scope=/app/`; `/sw.js` returned `Service-Worker-Allowed=/app/`; `/api/download/latest` returned `404` (no APK uploaded yet).
- **Requires Credentials / Manual Deployment:**
  - Live PostgreSQL migration (`npx tsx scripts/migrate-sqlite-to-pg.ts`) and live PostgreSQL CRUD/persistence tests (`DATABASE_URL` needed).
  - Live Cloudflare R2 APK upload, download, checksum match, and persistence after restart (`R2_*` credentials needed).
  - Live Render HTTPS deployment, browser GPS over HTTPS, and PWA Add-to-Home-Screen on a mobile device.

## Remaining Manual Deployment Steps
1. Provision a Managed PostgreSQL database (Supabase or Render Postgres) for the main website and set `DATABASE_URL` in Render + run `npx tsx scripts/migrate-sqlite-to-pg.ts`.
2. Create a Cloudflare R2 bucket + API token and set `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME` on `infovault-website` in Render.
3. Deploy via `render.yaml` (or configure both services in Render), setting `CORS_ORIGIN=https://your-website-domain.com` on `infovault-mobile-api`.
4. Download your built EAS Android APK (`https://expo.dev/artifacts/eas/xK-43mRyyIqS_dtoS0Q9MNXKRaB5Wh_zxB5Pi6OIIiA.apk`) and upload it in `/admin` → **APK Releases** so it is stored in Cloudflare R2 and served at `/api/download/latest`.


---

# InfoVault — PostgreSQL Runtime Initialization Hardening

**Date:** December 29, 2026  

## Changes Made in `server/db.ts`
- Replaced runtime `await pgPool.query(PG_SCHEMA_SQL)` (and removed the unused `PG_SCHEMA_SQL` DDL block) in `initDatabase()` with a **read-only schema validation query** against `information_schema.tables` checking that all 8 required base tables exist in `public`:
  `admin_users`, `admin_sessions`, `apk_files`, `app_versions`, `download_records`, `user_reviews`, `contact_messages`, `website_settings`.
- If any required table is missing, `initDatabase()` closes `pgPool` and throws an explicit error listing the missing table names rather than attempting DDL or silently skipping initialization.
- Preserved the non-DDL `website_settings` default seed (`INSERT ... ON CONFLICT (key) DO NOTHING`) and preserved the SQLite development fallback (`DATABASE_URL` unset) untouched.

## Verification
- `npm run lint` (`tsc --noEmit`) passed with exit code `0`.
- **Read-Only PostgreSQL Startup Operations:** Schema verification uses `SELECT table_name FROM information_schema.tables ...` (read-only); `CREATE TABLE`, `ALTER TABLE`, and `CREATE INDEX` are no longer executed at runtime.
- **Readiness for Restricted Role (`infovaulte_app`):** Code is now ready for a non-owner runtime role with `USAGE` on `public`, `SELECT`/`INSERT`/`UPDATE` on `website_settings`, and RLS policies allowing `infovaulte_app`.


---

# InfoVault — Supabase Least-Privilege Runtime Role (`infovaulte_app`) Creation & Verification

**Date:** December 29, 2026  

## 1. Role & Schema Configuration
- **Created Role:** `infovaulte_app` (`LOGIN`, `NOSUPERUSER`, `NOCREATEDB`, `NOCREATEROLE`, `NOINHERIT`, `NOBYPASSRLS`)
- **Role Memberships:** `0` (`[]` — no inherited roles)
- **Schema `public` Privileges:** `USAGE = true`, `CREATE = false`

## 2. Table Privileges & RLS Policies (All 8 Tables)
- **`admin_users`:** `SELECT, INSERT` | Policy: `infovaulte_app_policy` (`FOR ALL TO infovaulte_app USING (true) WITH CHECK (true)`)
- **`admin_sessions`:** `SELECT, INSERT, DELETE` | Policy: `infovaulte_app_policy`
- **`apk_files`:** `SELECT, INSERT, UPDATE, DELETE` | Policy: `infovaulte_app_policy`
- **`app_versions`:** `SELECT, INSERT, UPDATE, DELETE` | Policy: `infovaulte_app_policy`
- **`download_records`:** `SELECT, INSERT` | Policy: `infovaulte_app_policy`
- **`user_reviews`:** `SELECT, INSERT, UPDATE, DELETE` | Policy: `infovaulte_app_policy`
- **`contact_messages`:** `SELECT, INSERT, UPDATE, DELETE` | Policy: `infovaulte_app_policy`
- **`website_settings`:** `SELECT, INSERT, UPDATE` | Policy: `infovaulte_app_policy`
- **`anon` & `authenticated`:** `0` table privileges and `0` RLS policies (unchanged).
- **`service_role` & `postgres`:** Unchanged.

## 3. Sequence Privileges (All 6 `SERIAL` Sequences)
- `admin_users_id_seq`, `apk_files_id_seq`, `app_versions_id_seq`, `download_records_id_seq`, `user_reviews_id_seq`, `contact_messages_id_seq`: `USAGE = true`, `SELECT = true`, `UPDATE = false`.


---

# InfoVault — `infovaulte_app` Runtime Role Connection & Permission Verification

**Date:** December 29, 2026  
**Result:** **25 / 25 PASSED** (All write tests executed inside `BEGIN` / `SAVEPOINT` / `ROLLBACK`; zero permanent records modified)

| Category | Checks | Result |
| :--- | :--- | :---: |
| **Connection & RLS** | Connected as `infovaulte_app` via `certs/supabase-ca.crt` (`rejectUnauthorized: true`); `rolbypassrls = false` | **PASS (2/2)** |
| **`SELECT` Access** | Verified `SELECT` on all 8 tables (`website_settings`: 15 rows; others: 0 rows) | **PASS (8/8)** |
| **Allowed `INSERT`/`UPDATE`/`DELETE` + `SERIAL`** | Verified `INSERT` + `SERIAL` on `admin_users`, `apk_files`, `app_versions`, `download_records`, `user_reviews`, `contact_messages`; `INSERT`/`DELETE` on `admin_sessions`; `INSERT`/`UPDATE` on `website_settings` | **PASS (6/6)** |
| **Denied Operations (`42501`)** | Verified `permission denied` for `UPDATE`/`DELETE` on `admin_users`, `UPDATE` on `admin_sessions`, `UPDATE`/`DELETE` on `download_records`, `DELETE` on `website_settings`, `setval()` on sequence, `CREATE TABLE` in `public`, `TRUNCATE` | **PASS (9/9)** |


---

# InfoVault — Local Backend Runtime Testing (`infovaulte_app`)

**Date:** December 29, 2026  
**Command:** `node dist/server.mjs` (`NODE_ENV=production`, `PORT=3099`, temporary process-level `DATABASE_URL` as `infovaulte_app.<project_ref>` with `certs/supabase-ca.crt`)

## Results
- **Backend Startup:** **PASS** (`[Website DB] Connected to Managed PostgreSQL.` — all 8 tables detected via read-only `information_schema.tables` check; no DDL attempted; zero permission errors)
- **Database Connection:** **PASS** (Supabase Session Pooler + `certs/supabase-ca.crt`, `rejectUnauthorized: true`)
- **HTTP Smoke Tests:**
  - `GET /api/health` → `200` (`application/json`)
  - `GET /api/public/overview` → `200` (`application/json`)
  - `GET /api/public/reviews` → `200` (`application/json`)
  - `GET /api/admin/auth/status` → `200` (`application/json`)
  - `GET /api/download/latest` → `404` (`application/json`, expected when no APK is published)
  - `GET /robots.txt` → `200` (`text/plain`)
  - `GET /sitemap.xml` → `200` (`application/xml`)
  - `GET /` → `200` (`text/html`)
  - `GET /app` → `200` (`text/html`)
- **Safety:** Root `.env` unchanged, zero permanent database records modified, local test server stopped cleanly.


---

# InfoVault — Read-Only Audit of Database Write Operations & API Routes

**Date:** December 29, 2026  
**Scope:** All mutating routes in `server.ts`, `server/db.ts`, and `server/storage.ts` verified against `infovaulte_app` grants.

| Route | Tables Accessed | SQL Operations | `infovaulte_app` Sufficient? | Side Effects / Notes |
| :--- | :--- | :--- | :---: | :--- |
| `POST /api/public/reviews` | `user_reviews` | `SELECT`, `INSERT` (+ `SERIAL`) | **Yes** | Rate-limited (`reviewLimiter`), honeypot check |
| `POST /api/public/contact` | `contact_messages` | `INSERT` (+ `SERIAL`) | **Yes** | DB only (no outbound email) |
| `GET /api/download/latest`, `GET /api/download/:versionId` | `app_versions`, `apk_files`, `download_records` | `SELECT`, `INSERT` (`download_records` + `SERIAL`) | **Yes** | Streams APK from Cloudflare R2 (`GetObjectCommand`) or local disk |
| `POST /api/admin/auth/setup` | `admin_users`, `admin_sessions` | Tx: `SELECT`, `INSERT` (+ `SERIAL`), `INSERT` session | **Yes** | Rate-limited; requires `ADMIN_SETUP_TOKEN` in prod / non-localhost |
| `POST /api/admin/auth/login` | `admin_users`, `admin_sessions` | `SELECT`, `INSERT` | **Yes** | Rate-limited per IP+username |
| `POST /api/admin/auth/logout` | `admin_sessions` | `DELETE` | **Yes** | Invalidates token hash |
| `requireAdmin` middleware | `admin_sessions` | `DELETE` (expired), `SELECT` | **Yes** | Runs on all `/api/admin/*` protected routes |
| `POST /api/admin/versions/upload` | `website_settings`, `apk_files`, `app_versions` | `SELECT`, Tx: `INSERT` (`apk_files`), `UPDATE`/`INSERT` (`app_versions`) + `SERIAL` | **Yes** | Stages temp APK, validates `AndroidManifest.xml`, uploads to R2 (`PutObjectCommand`), rolls back R2 object if DB tx fails |
| `POST /api/admin/versions/:id/publish` | `app_versions` | `SELECT`, Tx: `UPDATE` | **Yes** | Atomically promotes latest version |
| `PATCH /api/admin/versions/:id` | `app_versions` | `SELECT`, `UPDATE` | **Yes** | Updates metadata/publish flag |
| `DELETE /api/admin/versions/:id` | `app_versions`, `apk_files`, `download_records` (FK cascade) | `SELECT`, Tx: `DELETE`, `SELECT`, conditional `DELETE`/`UPDATE` | **Yes** | Deletes APK from R2 (`DeleteObjectCommand`) after DB commit |
| `PATCH /api/admin/reviews/:id` | `user_reviews` | `UPDATE` | **Yes** | Moderates review status |
| `DELETE /api/admin/reviews/:id` | `user_reviews` | `DELETE` | **Yes** | Deletes review |
| `PATCH /api/admin/messages/:id` | `contact_messages` | `UPDATE` | **Yes** | Marks message read/unread |
| `DELETE /api/admin/messages/:id` | `contact_messages` | `DELETE` | **Yes** | Deletes message |
| `PUT /api/admin/settings` | `website_settings` | Tx: `INSERT ... ON CONFLICT DO UPDATE`, `SELECT` | **Yes** | Validates safe URLs & email |
| Startup `initDatabase()` | `website_settings` | `SELECT` (`information_schema`), Tx: `INSERT ... ON CONFLICT DO NOTHING` | **Yes** | No DDL executed |

**Result:** **0** routes have insufficient `infovaulte_app` permissions. All multi-step writes use `dbClient.transaction` with `BEGIN`/`COMMIT`/`ROLLBACK` and `asyncHandler` error forwarding.


---

# InfoVault — Controlled Write-Route Integration Test Plan

**Date:** December 29, 2026  
**Status:** Proposed (Awaiting Approval; No HTTP requests or DB writes executed)

## 1. Proposed Test Sequence & Payloads
1. **Admin Login (`POST /api/admin/auth/login`):**
   - Payload: `{ "username": "<ADMIN_USERNAME>", "password": "<ADMIN_PASSWORD>" }` (uses env-managed credentials; `admin_users` untouched).
   - Verify in PG: `SELECT username, expires_at FROM public.admin_sessions WHERE token_hash = '<sha256(token)>';` (expect 1 row).
2. **Public Review (`POST /api/public/reviews`):**
   - Payload: `{ "userName": "__ITEST_20261229_Reviewer", "rating": 5, "description": "__ITEST_20261229 synthetic review integration test." }`
   - Verify in PG: `SELECT id, status FROM public.user_reviews WHERE user_name = '__ITEST_20261229_Reviewer';` (expect 1 row, `status = 'pending'`).
3. **Public Contact (`POST /api/public/contact`):**
   - Payload: `{ "name": "__ITEST_20261229_Contact", "email": "itest-20261229@example.com", "phone": "", "subject": "__ITEST_20261229 Test Subject", "message": "__ITEST_20261229 synthetic contact integration test." }`
   - Verify in PG: `SELECT id, is_read FROM public.contact_messages WHERE email = 'itest-20261229@example.com';` (expect 1 row, `is_read = 0`).
4. **Admin Settings Update (`GET` + `PUT /api/admin/settings`):**
   - Snapshot original `website_settings` via `GET /api/admin/settings`, `PUT` `{ "support_phone": "+1-555-0199" }`, verify in PG (`SELECT value FROM public.website_settings WHERE key = 'support_phone';`), then immediately `PUT` original value back (`""`).
5. **Admin Logout (`POST /api/admin/auth/logout`):**
   - Header: `Authorization: Bearer <token>`.
   - Verify in PG: `SELECT COUNT(*) FROM public.admin_sessions WHERE token_hash = '<sha256(token)>';` (expect `0`).
6. **APK Download Recording (`GET /api/download/latest`):**
   - **Skipped:** `app_versions` currently has `0` rows (`GET /api/download/latest` returns `404`), and uploading a test APK would touch R2/public state.

## 2. Cleanup SQL (Synthetic Test Records Only)
```sql
DELETE FROM public.user_reviews WHERE user_name = '__ITEST_20261229_Reviewer';
DELETE FROM public.contact_messages WHERE email = 'itest-20261229@example.com' AND subject = '__ITEST_20261229 Test Subject';
```

## 3. Risks Requiring Approval
- `PUT /api/admin/settings` briefly modifies `website_settings` (using `support_phone`, which is blank by default) until restored milliseconds later.
- `SERIAL` sequences on `user_reviews` and `contact_messages` will advance by `+1` even after synthetic row deletion.
- `reviewLimiter` (5/hr) and `contactLimiter` (6/hr) will record 1 bucket entry for localhost `ip_hash` in memory during the test run.


---

# InfoVault — Batch 1 Write-Route Integration Test Results

**Date:** December 29, 2026  
**Target:** Local `node dist/server.mjs` (`NODE_ENV=production`, `PORT=3099`) connected to Supabase PostgreSQL as **`infovaulte_app`** via `certs/supabase-ca.crt`

| Test | HTTP Status | PostgreSQL Verification | Cleanup / Result |
| :--- | :---: | :--- | :--- |
| **1. Admin Login** (`POST /api/admin/auth/login`) | `200` | `admin_sessions` row created (`found: true`) | Cleaned up by Test 4 (**PASS**) |
| **2. Synthetic Review** (`POST /api/public/reviews`) | `201` | `user_reviews` row inserted (`status = 'pending'`) | Deleted `1` synthetic row (**PASS**) |
| **3. Synthetic Contact** (`POST /api/public/contact`) | `201` | `contact_messages` row inserted (`is_read = 0`) | Deleted `1` synthetic row (**PASS**) |
| **4. Admin Logout** (`POST /api/admin/auth/logout`) | `200` | `admin_sessions` row deleted (`remaining: 0`) | **PASS** |

- **Post-Cleanup Verification:** `user_reviews = 0`, `contact_messages = 0`, `website_settings = 15` (unchanged).
- **Skipped / Not Executed:** `PUT /api/admin/settings` and `POST /api/admin/versions/upload` (excluded per Batch 1 safety rules).
- **Failures:** None (`0`).


---

# InfoVault — Batch 2 Admin Settings Integration Test Results

**Date:** December 29, 2026  
**Target:** Local `node dist/server.mjs` (`NODE_ENV=production`, `PORT=3099`) connected to Supabase PostgreSQL as **`infovaulte_app`** via `certs/supabase-ca.crt`

- **Partial Update Verification (`server.ts`):** Confirmed `PUT /api/admin/settings` only upserts keys present in the request body.
- **Step 1 (Capture Original):** `support_phone` = `""`
- **Step 2 (`POST /api/admin/auth/login`):** `200`
- **Step 3 (`PUT /api/admin/settings` temp `+1-555-0199`):** `200` — PostgreSQL verified `support_phone = "+1-555-0199"`
- **Step 4 (`PUT /api/admin/settings` restore `""`):** `200` — PostgreSQL verified `support_phone = ""` (`matches_original = true`, `total_settings = 15`)
- **Step 5 (`POST /api/admin/auth/logout`):** `200` — PostgreSQL verified `admin_sessions` remaining = `0`
- **Failures:** None (`0`). Local server stopped cleanly.


---

# InfoVault — Phase 4: File Storage Architecture Audit

**Date:** December 29, 2026  
**Scope:** Read-only audit of APK storage, Cloudflare R2, local fallback, mobile uploads, Supabase Storage, and Render ephemeral filesystem readiness.

## 1. Current Storage Map
- **Website APK Upload/Download (`server.ts`, `server/storage.ts`):**
  - `POST /api/admin/versions/upload`: Multer stages `.apk` (max `150 MB`) in `APK_TEMP_DIR` (`<DATA_DIR>/uploads/tmp`), validates `AndroidManifest.xml` + SHA-256, uploads via `uploadApkObject()`, and deletes temp file immediately.
  - `GET/HEAD /api/download/latest` & `GET /api/download/:versionId`: Logs `download_records` on initial `GET`, streams via `streamApkObject()` (`GET`/`HEAD`, HTTP `Range` `206`, `X-InfoVault-SHA256`).
  - `DELETE /api/admin/versions/:id`: Removes DB row, then deletes object via `deleteApkObject()`.
- **Cloudflare R2 (`server/storage.ts`):** Uses `@aws-sdk/client-s3` (`S3Client` with `region: 'auto'`, `PutObjectCommand`, `GetObjectCommand`, `DeleteObjectCommand`). Configured via `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME` (plus optional `R2_ENDPOINT`, `R2_KEY_PREFIX`). **Not yet configured locally.**
- **Local Fallback (`server/db.ts`, `server/storage.ts`):** Uses `data/uploads/apks` in `development` only; `NODE_ENV=production` rejects local APK storage if `R2_*` is unset.
- **User Document / Media Uploads (Mobile Backend):** `info-vaulte-package-main/backend/src/express/routes/upload.routes.ts` + `services/s3Upload.service.ts` use `multer.memoryStorage()` (`10 MB` limit, no local disk) and upload to **AWS S3** (`AWS_*`) or **Cloudinary** (`CLOUDINARY_*`).
- **Supabase Storage:** **Not used** (`0` references in codebase).
- **Database File Metadata (`apk_files`):** `original_filename`, `stored_filename`, `storage_provider` (`'r2' | 'local'`), `r2_key`, `file_size`, `sha256_hash`, `mime_type`, `uploaded_at`, `uploaded_by`.

## 2. Render Ephemeral Filesystem & GitHub Releases Assessment
- **Render Ephemeral Filesystem:** **Compatible.** With Supabase PostgreSQL + Cloudflare R2 (website) and AWS S3/Cloudinary + `memoryStorage` (mobile API), zero permanent state is stored on Render's disk (only transient per-request Multer temp files in `APK_TEMP_DIR`, cleaned up immediately).
- **GitHub Releases Alternative:** Could serve APKs via `302` redirect/proxy from `/api/download/latest` while keeping `download_records` tracking, **but** Cloudflare R2 is already implemented, integrates with `/admin` uploads, and avoids GitHub API tokens/rate limits.

## 3. Recommended Architecture & Missing Configurations
- **APK Storage:** Cloudflare R2 (`R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME`).
- **User Documents/Media:** Keep AWS S3 or Cloudinary in `backend/src/express/services/s3Upload.service.ts` (verify `AWS_*` or `CLOUDINARY_*` are set on Render `infovault-mobile-api`).
- **Temp Files:** Keep `APK_TEMP_DIR` for staging; ensure `INFOVAULT_DATA_DIR=/tmp/infovault` (or default) on Render.
- **Missing Configuration:** `R2_*` credentials are not yet set in local `.env` or Render.


---

# InfoVault — Phase 5 Remote & Repository Readiness Update

- **Current Git Remote (Root `D:\xampp\htdocs\infovalut-main`):** **None** (not a Git repository).
- **Nested `info-vaulte-package-main/.git`:** Empty local repo (`HEAD -> refs/heads/master`), **no remote** configured in `.git/config`.
- **Intended GitHub Repository:** `https://github.com/srinithi0707/infovault-app`
- **Match:** **No** (no Git repo or remote configured at root).
- **Exact Blockers Before First Push:**
  1. Remove nested `info-vaulte-package-main/.git` (or it will become a submodule/gitlink hiding mobile/backend files).
  2. Add `data/`, `*.db`, `*.db-wal`, `*.db-shm`, `*.key`, `*.pem`, `*.p12`, `*.jks` to root `.gitignore`.
  3. Initialize Git at `D:\xampp\htdocs\infovalut-main` and add remote `https://github.com/srinithi0707/infovault-app.git`.
- **Recommended Next Action:** Approve fixing root `.gitignore`, removing nested `info-vaulte-package-main/.git`, initializing Git at root, and adding `origin` = `https://github.com/srinithi0707/infovault-app.git` (without pushing yet).


---

# InfoVault — Phase 6: Unified GitHub Repository Preparation

**Date:** December 29, 2026  
**Status:** Prepared & Verified (No commit or push executed; awaiting approval)

- **Nested `.git` Inspection:** Verified `info-vaulte-package-main/.git` had `0` commits, `0` objects, and no remotes; safely removed it to prevent creating a Git submodule.
- **Root `.gitignore` Updated:** Excludes `node_modules/`, `dist/`, `build/`, `web-build/`, `.expo/`, `coverage/`, `data/`, `backups/`, `*.db`, `*.db-wal`, `*.db-shm`, `*.sqlite`, `*.sqlite3`, `.env*` (`!.env.example`), `*.key`, `*.pem`, `*.p12`, `*.pfx`, `*.jks`, `*.p8`, `*.mobileprovision`, `*.log`, while keeping `certs/supabase-ca.crt` and `.env.example` files.
- **Git Root & Remote:**
  - **Root:** `D:\xampp\htdocs\infovalut-main`
  - **Branch:** `main`
  - **Origin:** `https://github.com/srinithi0707/infovault-app.git` (matches intended destination)
- **Pre-Commit Security Audit:**
  - **Tracked files:** `0`
  - **Untracked files ready to commit:** `396` (includes website, mobile app, mobile backend, DB schema/migrations, `render.yaml`, `certs/supabase-ca.crt`, `workreport.md`, and `.env.example` templates)
  - **Suspicious files (`.env`, `*.db`, `dist/`, `node_modules/`, `backups/`, private keys):** `0`
  - **Submodules:** None (mobile app and backend are normal files inside `info-vaulte-package-main/`).


---

# InfoVault — Phase 7: Git Staging & Final Security Review

**Date:** December 29, 2026  
**Status:** Staged & Verified (No commit or push executed; awaiting approval)

- **Git Configuration Verified:**
  - Root: `D:\xampp\htdocs\infovalut-main`
  - Branch: `main`
  - Remote: `origin` → `https://github.com/srinithi0707/infovault-app.git`
- **Secret & Sensitive File Scan:** Scanned all `396` candidate files — **`0` genuine secrets**, **`0` `.env` files**, **`0` `.db`/backup files**, **`0` `dist/` or `node_modules/` directories**, **`0` private keys**.
- **Staged Files (`git add -A`):** `396` files staged (`144,412` insertions), including website source, website backend/migration scripts, mobile app source, mobile Express backend, mobile admin portal, `render.yaml`, `certs/supabase-ca.crt`, `.env.example` templates, and `workreport.md`.
- **Remaining Blockers:** **None.** Ready for first commit and push upon user approval.


---

# InfoVault — Phase 8: First GitHub Commit & Push Attempt

**Date:** December 29, 2026  
**Commit Hash:** `7dc4dba`  
**Commit Message:** `Initial commit: Infovaulte website and mobile application`  
**Committed Files:** `396` files (`144,428` insertions)  
**GitHub Repository:** `https://github.com/srinithi0707/infovault-app.git`  
**Push Result:** **REJECTED (non-fast-forward)** — `origin/main` already contains commit `3f33848a3b816060689f1c0d5de04973819e413c` (likely an initial README/repo setup commit on GitHub). Per safety rules, no force-push or remote overwrite was attempted.


---

# InfoVault — Phase 9: Remote GitHub History Inspection

**Date:** December 29, 2026  
**Action:** `git fetch origin` only (no merge, rebase, reset, or push)

- **Remote `origin/main` (`3f33848`):** Older 43-file Firebase/Vercel version of the website (`Created from https://vercel.com/new` on Dec 23, 2026, containing `firebase-applet-config.json`, `firestore.rules`, `src/lib/firebase.ts`, etc.).
- **Local `main` (`7dc4dba`):** Complete 396-file unified project (Website + Supabase PostgreSQL + Cloudflare R2 + Expo Mobile/Web + Mobile Express 5 backend + `render.yaml`).
- **History Relationship:** Unrelated histories (`git merge-base main origin/main` returned empty).
- **Overlapping Files (`17`):** `.env.example`, `.gitignore`, `index.html`, `package-lock.json`, `package.json`, `server.ts`, `src/App.tsx`, `src/components/ContactSection.tsx`, `src/components/DownloadSection.tsx`, `src/components/FeaturesSection.tsx`, `src/components/Footer.tsx`, `src/components/Navbar.tsx`, `src/components/ReviewsSection.tsx`, `src/index.css`, `src/main.tsx`, `tsconfig.json`, `vite.config.ts`.
- **Local Work Protected:** Commit `7dc4dba` (`396` files) and `workreport.md` (`M workreport.md`) remain intact.
- **Recommended Safe Resolution:** Preserve `3f33848` on a backup branch (`legacy-vercel-firebase`) or merge `origin/main` with `-s ours` (`--allow-unrelated-histories`) so `main` fast-forwards cleanly without force-pushing and without re-introducing obsolete Firebase files.


---

# InfoVault — Phase 10: GitHub History Integration & Push Verification

**Date:** December 29, 2026  
**Repository:** `https://github.com/srinithi0707/infovault-app.git`

1. **Backup Branch:** `legacy-vercel-firebase` → `3f33848a3b816060689f1c0d5de04973819e413c`
2. **`workreport.md` Commit:** `ff2c123` (`docs: update Infovaulte deployment work report`)
3. **Merge Commit (`-s ours`):** `ccc8afff5379da78b2a28b7486d92cf316a8f4ab` (`chore: preserve legacy GitHub history`)
   - Parents verified: `ff2c12310dc05965dbd8759103463a684b903f79` and `3f33848a3b816060689f1c0d5de04973819e413c`
   - Zero tree diff vs `ff2c123`; zero legacy Firebase files added.
4. **Push Result:** **SUCCESS** (`3f33848..ccc8aff main -> main`, non-force push, `main` tracking `origin/main`).
5. **Remote Refs Verified (`git ls-remote origin`):**
   - `refs/heads/main` → `ccc8afff5379da78b2a28b7486d92cf316a8f4ab`
   - `refs/heads/legacy-vercel-firebase` → `3f33848a3b816060689f1c0d5de04973819e413c`


---

# InfoVault — Phase 11: Render Deployment Configuration Audit

**Date:** December 29, 2026  
**Status:** Read-Only Audit Complete (`render.yaml` and source code untouched)

## Findings Classification
- **BLOCKER:**
  1. **`NODE_ENV=production` in `render.yaml` skips `devDependencies` during `npm install`:** Both `esbuild` (root `package.json`) and `typescript` / `prisma` (`backend/package.json`) are in `devDependencies`. If `NODE_ENV=production` is active during Render's build step, `npm run build` and `npm run render:build` will fail unless `npm install --include=dev` (or `NPM_CONFIG_PRODUCTION=false`) is used.
  2. **Missing `AWS_*` / `CLOUDINARY_*` in `render.yaml` for `infovault-mobile-api`:** `s3Upload.service.ts` throws `503 STORAGE_NOT_CONFIGURED` on `/api/uploads/image` unless AWS S3 or Cloudinary env vars are configured on Render.
  3. **Vercel Frontend ↔ Render Website Backend CORS:** `server.ts` has no `cors` middleware. If the public download website on Vercel calls the Render website backend cross-origin (instead of proxying `/api/*` via Vercel rewrites or serving from Render), browser requests will be blocked by CORS.
- **WARNING:**
  1. Neither `package.json` nor `render.yaml` pins a Node.js version (`engines.node` / `NODE_VERSION`).
  2. `workreport.md` has 1 unstaged local commit update from Phase 10; `render.yaml` was pushed in `ccc8aff`.
- **READY:**
  1. Both services deploy from the same GitHub repo (`srinithi0707/infovault-app`) with independent root/build/start commands and `/api/health` checks.
  2. `certs/supabase-ca.crt` is tracked in Git and resolves via `path.resolve(process.cwd(), 'certs', 'supabase-ca.crt')` on Render.
  3. Ephemeral filesystem safe: Website uses Supabase PostgreSQL + Cloudflare R2 (only transient Multer staging in `APK_TEMP_DIR`); Mobile API uses Prisma PostgreSQL + `multer.memoryStorage()` + S3/Cloudinary.


---

# InfoVault — Phase 13: Deployment Architecture Validation

**Date:** December 29, 2026  
**Status:** Read-Only Validation Complete (No code, `vercel.json`, or `render.yaml` modified)

## 1. Production Architecture
- **Vercel (`https://infovault-app-lac.vercel.app/`):** Serves the Vite download website (`/`, `/admin`, `/privacy`, `/terms`) AND the merged Expo Web static bundle (`/app`, `/_expo/*`, `/icons/*`, `/manifest.json`, `/sw.js`, `/assets/*`).
- **Vercel → Render Website Backend Rewrites:** Proxies JSON API routes (`/api/public/*`, `/api/admin/auth/*`, `/api/admin/{dashboard,reviews*,messages*,settings}`, `/api/admin/versions` GET/PATCH/DELETE/publish) to `https://<infovault-website>.onrender.com`.
- **Direct Render Website Backend Calls (Bypassing Vercel Proxy Limits):**
  - `POST https://<infovault-website>.onrender.com/api/admin/versions/upload` (76.76 MiB APK upload → R2)
  - `GET/HEAD https://<infovault-website>.onrender.com/api/download/*` (76.76 MiB APK streaming from R2 with HTTP `Range` + `X-InfoVault-SHA256` + `download_records` tracking)
- **Direct Render Mobile Backend Calls (`/app` & Native Apps):**
  - `EXPO_PUBLIC_API_URL=https://<infovault-mobile-api>.onrender.com` → handles `/api/auth/*`, `/api/home/*`, `/api/uploads/*`, etc. against mobile PostgreSQL + S3/Cloudinary.

## 2. API Overlap Check
- Both backends define `/api/health` and `/api/admin/*`. No collision occurs because the Vercel website routes `/api/*` to `infovault-website`, while Expo Web (`/app`) sends requests directly to `EXPO_PUBLIC_API_URL` (`infovault-mobile-api`).

## 3. Blockers Before Production Deployment
1. Root `vercel.json` does not exist yet (needed for `/app` SPA fallback + `/api/*` rewrites).
2. `server.ts` needs `cors` middleware allowing `https://infovault-app-lac.vercel.app` for direct `76.76 MiB` APK upload/download calls (and `DownloadSection.tsx` / `ApkUploadTab.tsx` need `VITE_API_BASE_URL` or Render direct URL for binary transfers).
3. `render.yaml` needs `--include=dev` in `buildCommand`s so `NODE_ENV=production` does not skip `esbuild`, `typescript`, and `prisma`.
4. Mobile backend `CORS_ORIGIN` on Render must include `https://infovault-app-lac.vercel.app`.


---

# InfoVault — Phase 14: Deployment Preparation Implementation

**Date:** December 29, 2026  
**Status:** Local Implementation & Validation Complete (Not committed, pushed, or deployed)

## Changes Implemented
- **Backups Created:** `backups/pre-phase14-2026-12-29/` (copies of `render.yaml`, `package.json`, `server.ts`, `.env.example`, `src/lib/format.ts`, `src/components/DownloadSection.tsx`, `src/components/admin/ApkUploadTab.tsx`).
- **`render.yaml`:** Updated `buildCommand` for both `infovault-website` and `infovault-mobile-api` to use `npm install --include=dev`; added `CORS_ORIGIN` to `infovault-website`.
- **`server.ts`:** Added environment-based CORS middleware (`CORS_ORIGIN`/`CORS_ORIGINS`/`APP_URL`, plus localhost in dev; no wildcard origins), exposing `Content-Length`, `Content-Disposition`, `Content-Range`, `Accept-Ranges`, `X-InfoVault-SHA256`.
- **`src/lib/format.ts`, `DownloadSection.tsx`, `ApkUploadTab.tsx`:** Added `getWebsiteApiUrl()` using `VITE_WEBSITE_API_URL` for large APK uploads (`/api/admin/versions/upload`) and downloads (`/api/download/latest`, `/api/download/:id`), while keeping JSON APIs on relative `/api/...`.
- **`scripts/merge-expo-web.mjs` & `package.json`:** Added `build:vercel` script exporting Expo Web and merging into `dist/app/`, `dist/_expo/`, `dist/icons/`, `dist/manifest.json`, `dist/sw.js`, and `dist/assets/` without overwriting Vite assets.
- **`tsconfig.json`:** Added `"backups"` to `"exclude"`.
- **`vercel.json`:** Created root Vercel config with `buildCommand: "npm run build:vercel"`, `Service-Worker-Allowed: /app/` header, JSON API rewrites to `https://infovault-website.onrender.com`, `/app` + `/app/:path*` rewrites, and SPA fallback (excluding `/api/admin/versions/upload` and `/api/download/*`).
- **`.env.example`:** Documented `CORS_ORIGIN` and `VITE_WEBSITE_API_URL`.

## Validation Results
- `npm run lint` (`tsc --noEmit`) → **PASS**
- `npm run build:vercel` & `npm run build` → **PASS** (`dist/server.mjs` + merged `dist/app/`)
- Mobile backend `npm run typecheck` → **PASS**
- Live `dist/server.mjs` (`infovaulte_app` + `certs/supabase-ca.crt` + `CORS_ORIGIN=https://infovault-app-lac.vercel.app`):
  - `/`, `/admin`, `/app`, `/app/portfolio/123`, `/privacy`, `/terms`, `/manifest.json`, `/sw.js`, `/api/health` → all **`200`**
  - `OPTIONS /api/download/latest` (Vercel origin) → **`204`** with `Access-Control-Allow-Origin` & `Access-Control-Expose-Headers`
  - `OPTIONS /api/download/latest` (unlisted origin) → **`403`**

## Remaining Blockers / Notes
- Note: `vercel.json` currently targets `https://infovault-website.onrender.com` — update that URL in `vercel.json` (and `VITE_WEBSITE_API_URL` in Vercel env) if Render assigns a different service URL (e.g., `infovault-website-xxxx.onrender.com`).
- Changes are local only (awaiting approval to commit, push, and deploy).


---

# InfoVault — Phase 15: Pre-Deployment Security & Configuration Review

**Date:** December 29, 2026  
**Status:** Read-Only Review Complete (No commits, pushes, or deployments executed)

## Classification
- **BLOCKER:** **None (`0`)**
- **WARNING:**
  1. `vercel.json` API rewrites assume the Render website service URL is `https://infovault-website.onrender.com`; update `vercel.json` and Vercel `VITE_WEBSITE_API_URL` if Render assigns a different subdomain.
- **READY:**
  1. **Git Cleanliness:** Only `9` expected modified files + `2` new files (`scripts/merge-expo-web.mjs`, `vercel.json`); `0` `.env`, `.db`, `backups/`, `dist/`, `node_modules/`, or private key files staged/tracked.
  2. **Vercel Config (`vercel.json`):** Uses `build:vercel`, scopes `/sw.js` to `/app/`, routes `/app` & `/app/*` to `/app/index.html`, proxies only website JSON APIs, and leaves APK upload/download to direct Render calls.
  3. **Render Config (`render.yaml`):** Both services use `npm install --include=dev`, remain logically separated, and `certs/supabase-ca.crt` is tracked in Git.
  4. **CORS & APK Transfers (`server.ts`, `format.ts`, `DownloadSection.tsx`, `ApkUploadTab.tsx`):** Strict origin allowlist (`403` on unlisted preflight, no wildcard), `Authorization` + `Range` + `X-InfoVault-SHA256` headers preserved, JSON APIs remain relative.

## Final Recommendation
**SAFE TO COMMIT AND PUSH** to `https://github.com/srinithi0707/infovault-app.git` (`main`).


---

# InfoVault — Phase F: Complete Production Deployment Report

**Date:** December 29, 2026  

## 1. Git & GitHub (`PASSED`)
- **Commit Hash:** `b05ad0cf5d10577723cb2d90e46316fbd2b0c5d3` (`b05ad0c`)
- **Commit Message:** `feat: prepare Infovaulte production deployment`
- **GitHub Push Status:** **PASSED** (`ccc8aff..b05ad0c main -> main`, `legacy-vercel-firebase` preserved at `3f33848`).
- **Security Scan:** **PASSED** (`0` secrets, `0` `.env`/`.db` files, `certs/supabase-ca.crt` tracked).

## 2. Render & Vercel Deployment Status
- **Website Render Deployment (`infovault-website`):** **BLOCKED** — `render` CLI / `RENDER_API_KEY` not available, and `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME` are **NOT CONFIGURED** (`https://infovault-website.onrender.com/api/health` → `404`).
- **Mobile Render Deployment (`infovault-mobile-api`):** **BLOCKED** (for redeploy from `main`) — `RENDER_API_KEY` and mobile `DATABASE_URL` / `AWS_*` / `CLOUDINARY_*` are not available locally. *Note:* Existing mobile backend at `https://infovalut.onrender.com/api/health` returned **`200`** (`database: "connected"`).
- **Vercel Deployment (`https://infovault-app-lac.vercel.app/`):** **BLOCKED** — `vercel whoami` returned `login_required` (`VERCEL_TOKEN` unset). Live `/` returned **`200`**, while `/app` and `/api/health` returned **`404`** until Vercel is linked/redeployed from `main` (`b05ad0c`) and `infovault-website` is live on Render.

## 3. Database & Storage Status
- **Website Supabase PostgreSQL (`infovaulte_app`):** **READY / PASSED** (migrated, RLS + least-privilege verified, local `node dist/server.mjs` smoke tests passed).
- **Cloudflare R2 APK Storage:** **NOT CONFIGURED** (code ready; awaiting `R2_*` credentials).
- **Mobile Media Storage (S3/Cloudinary):** **NOT CONFIGURED** locally (awaiting Render env vars).


---

## Mobile App Folder Replacement (`InFoValut-main (2).zip` -> `info-vaulte-package-main`)

- **Backup Created:** `backups/info-vaulte-package-main-backup.zip` (`324.45` MB).
- **Replacement Source:** `C:\Users\SRINITHI\Downloads\InFoValut-main (2).zip\InFoValut-main` (`99,586` entries, no nested `.git`).
- **Gitignore Hardening:** Added `.neon` and `backend/uploads/` to root `.gitignore` (alongside `.env*` and `backups/`).
- **PWA `/app/` Scope Restored:** Updated `info-vaulte-package-main/public/manifest.json` (`start_url: "/app/"`, `scope: "/app/"`), `info-vaulte-package-main/public/sw.js` (`/app/` shell & fallback), and `info-vaulte-package-main/public/index.html` (`{ scope: '/app/' }`) to match root `vercel.json`.
- **Verification:** `npm run lint`, `npm run build:vercel`, and `npm run build` all exited `0`.


---

# INFOVAULTE — COMPLETE PROJECT ARCHITECTURE & HOSTING AUDIT

> **Audit Mode:** Strictly READ-ONLY. No source files modified, no packages installed, no migrations executed, no deployments triggered, no credentials exposed.  
> **Status Legend:** `IMPLEMENTED AND VERIFIED` | `IMPLEMENTED BUT NOT VERIFIED` | `PARTIALLY IMPLEMENTED` | `NOT IMPLEMENTED` | `LEGACY / UNUSED` | `BLOCKED`

---

## 1. Executive Summary

- **Combined Repository State:** `infovalut-main/` now holds the **download website** (React 19 + Vite 8 + Express 4 at root) unified with the **finalized Expo mobile/web app** (`info-vaulte-package-main/`, Expo SDK `~58.1.4` + React Native `0.88.2` + Express 5 + Prisma backend).
- **What Works / Is Reusable:**
  - **Root Website & Expo Web `/app` Integration:** `IMPLEMENTED AND VERIFIED` (`npm run lint`, `npm run build:vercel`, and `npm run build` exited `0`; `vercel.json` + `scripts/merge-expo-web.mjs` merge Expo Web into `dist/app/`).
  - **Website Database (Supabase PostgreSQL):** `IMPLEMENTED AND VERIFIED` (8 tables migrated, `certs/supabase-ca.crt` TLS verification active, least-privilege `infovaulte_app` role verified).
  - **Friend's Live Mobile Backend (`https://infovalut.onrender.com`):** `IMPLEMENTED AND VERIFIED` (Express 5 + Prisma + PostgreSQL, already referenced by `eas.json` and `src/config/api.ts`; can be reused temporarily or re-hosted under your own Render account).
  - **Cloudflare R2 APK Storage (`server/storage.ts`):** `IMPLEMENTED BUT NOT VERIFIED` (code complete with Range streaming and SHA-256 verification, awaiting R2 credentials).
- **Key Gaps & Blockers:**
  - **`infovault-website` Render Service:** `NOT IMPLEMENTED` (not yet deployed; `vercel.json` rewrites `/api/*` to `https://infovault-website.onrender.com`).
  - **IPA Distribution in R2:** `NOT IMPLEMENTED` (website upload/download only accepts `.apk` with `AndroidManifest.xml`).
  - **Replaced `app.json` Settings:** `PARTIALLY IMPLEMENTED` (replacement zip overwrote `owner`, `projectId`, `ios.bundleIdentifier`, `versionCode`, and set `usesCleartextTraffic: true`).
  - **Uncommitted Replacement Changes:** `BLOCKED` for deployment until reviewed, `app.json` reconciled, and pushed to `srinithi0707/infovault-app`.

---

## 2. Actual Project Architecture

| Layer | Location | Technology | Status | Evidence |
| :--- | :--- | :--- | :--- | :--- |
| **Download Website Frontend** | `src/`, `index.html`, `vite.config.ts` | React `^19.0.1`, Vite `^8.3.0`, Tailwind CSS v4 | `IMPLEMENTED AND VERIFIED` | `package.json:17-33`, `vite.config.ts:1-50` |
| **Download Website Backend** | `server.ts`, `server/{db,storage,security}.ts` | Express `^4.21.2`, `pg` `^8.23.1`, `@aws-sdk/client-s3` | `IMPLEMENTED AND VERIFIED` | `server.ts:1-1548`, `server/db.ts:1-399` |
| **Expo Mobile & Web App** | `info-vaulte-package-main/src/`, `App.tsx`, `index.ts` | Expo `~58.1.4`, React Native `0.88.2`, React `19.3.0` | `IMPLEMENTED AND VERIFIED` | `info-vaulte-package-main/package.json:1-43` |
| **Mobile API Backend (Active)** | `info-vaulte-package-main/backend/src/express/` | Express `^5.3.0`, Prisma `^6.5.0`, PostgreSQL | `IMPLEMENTED AND VERIFIED` | `info-vaulte-package-main/backend/package.json:8-13` |
| **Mobile Admin Dashboard** | `info-vaulte-package-main/admin/` | React `^19.0.0`, Vite `^6.0.11` | `PARTIALLY IMPLEMENTED` | `info-vaulte-package-main/admin/vite.config.ts:1-15` |
| **Mobile NestJS Backend** | `info-vaulte-package-main/backend/src/main.ts` | NestJS `^11.0.0` | `LEGACY / UNUSED` | Not built/started by `build`/`render:build`/`start` (`backend/package.json:8-15`) |
| **Legacy Mobile SQLite Server** | `info-vaulte-package-main/server/index.mjs` | `node:http` + `storemate.db` | `LEGACY / UNUSED` | `server/index.mjs:38-42` (port `4000`, `node:sqlite`) |

---

## 3. Active and Legacy Backend Identification

1. **Website Backend (`server.ts`) — `IMPLEMENTED AND VERIFIED` (Active for Website):**
   - Entry: `server.ts:1-1548`, compiled to `dist/server.mjs` (`package.json:8`).
   - Security & Middleware: `trust proxy = 1` (`server.ts:218`), `helmet`-style headers + HSTS (`L219-232`), strict CORS allowlist (`L234-269`), sliding-window rate limits (`server/security.ts:133-182`).
   - Health: `GET /api/health` (`server.ts:274-280`) runs `SELECT 1 AS ok`.
   - Routes: Public overview/reviews/contact (`L311-511`), APK download/HEAD/Range (`L557-619`), Admin auth/dashboard/versions/reviews/messages/settings (`L622-1431`), `/app` Expo Web static serving (`L1438-1479`).
2. **Mobile Express 5 Backend (`info-vaulte-package-main/backend/src/express/server.ts`) — `IMPLEMENTED AND VERIFIED` (Active for Mobile/Expo Web):**
   - Entry: `createApp()` (`L32`) on `0.0.0.0:${ENV.PORT}` (`L187`, default `5000` in `env.ts:25`).
   - Security: `trust proxy = 1` (`L35`), `helmet()` (`L36`), `cors` (`L37-42`), `express.json({ limit: '25mb' })` (`L43`), in-memory rate limiters (`middleware/rateLimit.middleware.ts:8-54`, 60/15m on `/api/auth`, 300/1m on `/api`, 25/15m on register/login).
   - Auth: `bcryptjs` + `15m` access / `365d` refresh JWT (`auth.service.ts:9,126,193,203-256`) + SHA-256 `Session` rotation. `requireAuth` (`auth.middleware.ts:28-81`), `requireAdminAuth` (`adminAuth.middleware.ts:28-81`).
   - Payments: Real Razorpay (`pricing.service.ts:1129-1865`) with HMAC-SHA256 verification and webhook deduplication; sandbox fallback only in non-production.
   - Uploads: `multer.memoryStorage()` 10 MB limit + magic-byte validation (`upload.routes.ts:7-10`, `upload.controller.ts:30-75`) -> AWS S3 primary, Cloudinary fallback (`s3Upload.service.ts:109-139`).
   - Health: `/health` and `/api/health` (`server.ts:45-64`) executing `prisma.$queryRaw\`SELECT 1\``.
   - **Redis (`REDIS_URL`):** Declared in `env.ts:27` but **unused** in `backend/src/express/` (only used in legacy `server/*.mjs`).
3. **Mobile NestJS Backend (`backend/src/main.ts`, `app.module.ts`) — `LEGACY / UNUSED`:**
   - Not compiled by `tsconfig.express.json` or started by `package.json` `start`. Contains Google OAuth (`auth.controller.ts:31-34`) which is absent from Express 5.
4. **Legacy Mobile Server (`info-vaulte-package-main/server/index.mjs`) — `LEGACY / UNUSED`:**
   - 2,848-line standalone `node:http` + SQLite (`storemate.db`) server on port `4000`.
5. **Do Backends Compete?**
   - **Website (`server.ts`) and Mobile Express 5 (`backend/src/express/server.ts`) serve separate purposes** (APK distribution/website CMS vs. mobile directory/listings/payments/auth) and do not compete.
   - **Mobile Express 5 vs. NestJS vs. `server/index.mjs`:** Only Express 5 is active; NestJS and `server/index.mjs` are dormant/legacy.

---

## 4. Database Comparison: Supabase vs Neon

| Dimension | Website DB (Supabase PostgreSQL) | Mobile DB (Neon PostgreSQL) |
| :--- | :--- | :--- |
| **Schema & Client** | `pg` Pool (`server/db.ts:195-227`), 8 tables (`server/postgres-schema.sql:3-87`), `certs/supabase-ca.crt` | Prisma `^6.5.0` (`info-vaulte-package-main/backend/prisma/schema.prisma:1-1125`), 3 migrations + dynamic SQL in `pricing.service.ts:383-637` |
| **Actual Runtime Usage** | `IMPLEMENTED AND VERIFIED` — Website backend `server.ts` connects to Supabase via `infovaulte_app` role | `IMPLEMENTED AND VERIFIED` — Mobile Express 5 backend connects to Neon via `DATABASE_URL` |
| **Neon Auth (`@neon/auth`)** | Not used | `LEGACY / UNUSED` at runtime — `src/lib/neonAuth.ts` is not imported anywhere; `AuthContext.tsx` uses custom JWT (`src/api/backendApi.ts`) |
| **Supabase SQL Files in Mobile** | N/A | `LEGACY / UNUSED` reference schemas in `info-vaulte-package-main/supabase/*.sql` |
| **Divergent Prisma Schema** | N/A | `info-vaulte-package-main/prisma/schema.prisma` (`storemate.db` SQLite) is `LEGACY / UNUSED` and conflicts with `backend/prisma/schema.prisma` |
| **Can Both Share One DB?** | Technically possible (zero table-name collisions between the 8 website tables and Prisma tables), **but NOT recommended** | Keeping them separated isolates least-privilege RLS (`infovaulte_app`) from Prisma's runtime DDL (`ensurePricingTables()`, `ensureCatalogTables()`) |

**Technical Verdict (Pending Decision):**
- **Keep Supabase for the Website** (already migrated, RLS-hardened, `infovaulte_app` role verified) and **keep Neon (or a separate PostgreSQL DB) for the Mobile Backend** unless you explicitly want to consolidate billing onto one provider.
- **Supabase is still required** as long as the website backend uses its migrated 8-table database and `certs/supabase-ca.crt`.

---

## 5. Cloudflare R2 Readiness

- **Implemented (`IMPLEMENTED BUT NOT VERIFIED`):**
  - `server/storage.ts:25-63`: `S3Client` configured for R2 (`region: 'auto'`, `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME`, `R2_KEY_PREFIX`).
  - `server/storage.ts:65-100`: `uploadApkObject()` uploads APKs with `ContentType: application/vnd.android.package-archive` and `sha256` metadata; fails fast in production if R2 is unconfigured.
  - `server/storage.ts:102-259`: `streamApkObject()` supports `GET`, `HEAD`, HTTP `Range` (`206` / `416`), `Accept-Ranges: bytes`, `X-InfoVault-SHA256`, `Cache-Control: no-store`.
  - `server/storage.ts:261-282`: `deleteApkObject()` removes objects from R2.
  - `scripts/migrate-apks-to-r2.ts:1-51`: Migrates local APKs to R2 while verifying SHA-256.
  - `server/security.ts:59-99`: `verifyApkMagicBytes()` verifies ZIP header + `AndroidManifest.xml`.
  - `src/lib/format.ts:64-73`, `ApkUploadTab.tsx:85,442`, `DownloadSection.tsx:53`: `VITE_WEBSITE_API_URL` routes large APK uploads/downloads directly to Render.
- **Not Implemented / Remaining:**
  - **IPA Support:** `NOT IMPLEMENTED` — `server.ts:192-199` rejects non-`.apk` files, `verifyApkMagicBytes()` requires `AndroidManifest.xml`, and `DownloadSection.tsx:312-340` links iOS to `settings.app_store_url`.
  - **R2 Credentials & Live Verification:** R2 env vars (`R2_*`) are not yet populated in `.env` or Render.
  - **Signed URLs:** Currently streams through the Express backend (which preserves download tracking and authorization); presigned URLs are not used for APKs.
- **Recommended Architecture:** Keep APK/IPA binary storage in a **private R2 bucket**, metadata/versions in PostgreSQL (`apk_files`, `app_versions`), and authorization/streaming/download counting in `server.ts`, while mobile user media continues separately via AWS S3 / Cloudinary in `backend/src/express/services/s3Upload.service.ts`.

---

## 6. Render Readiness

| Service | Root Dir | Build Command | Start Command | Health Path | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **`infovault-website`** | `.` | `npm install --include=dev && npm --prefix info-vaulte-package-main install --include=dev && npm run build:web-app && npm run build` | `npm start` (`node dist/server.mjs`) | `/api/health` | `PARTIALLY IMPLEMENTED` (config ready in `render.yaml:2-38`; **not yet deployed** — returns `404`) |
| **`infovault-mobile-api`** | `info-vaulte-package-main/backend` | `npm install --include=dev && npm run render:build` | `npm start` (`node dist/express/server.js`) | `/api/health` | `IMPLEMENTED AND VERIFIED` (friend's `https://infovalut.onrender.com` live; ready to deploy under your account via `render.yaml:40-61`) |

- **Required Env Var Names:**
  - `infovault-website`: `NODE_ENV`, `APP_URL`, `CORS_ORIGIN`, `EXPO_PUBLIC_API_URL`, `DATABASE_URL`, `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME`, `IP_HASH_SALT`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `ADMIN_SETUP_TOKEN`.
  - `infovault-mobile-api`: `NODE_ENV`, `DATABASE_URL`, `JWT_SECRET`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `CORS_ORIGIN`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`, plus optional `AWS_REGION`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_S3_BUCKET_NAME` / `CLOUDINARY_*`, `RAZORPAY_*` (note: `render.yaml:40-61` does not list S3/Cloudinary/Razorpay env keys yet—add in Render dashboard or `render.yaml`).
- **Practicality of Free Tier:** Free tier spins down on idle (cold starts of 30–60s on `/api/public/overview` and mobile API calls) and has no persistent disk (fine because APKs use R2 and mobile media uses S3/Cloudinary). `render.yaml` specifies `plan: starter` (paid, no spin-down).
- **Can Existing Backends Run Without Code Changes?** Yes, both Express backends bind `PORT`, have `/api/health`, and avoid persistent local disk in production.

---

## 7. Vercel Readiness

- **Root `vercel.json` (`L1-96`):** `IMPLEMENTED AND VERIFIED`
  - `buildCommand: "npm run build:vercel"`, `outputDirectory: "dist"`.
  - `/sw.js` served with `Service-Worker-Allowed: /app/`, `/manifest.json` served with `application/manifest+json`.
  - Rewrites JSON API routes (`/api/health`, `/api/public/*`, `/api/admin/*` except `/api/admin/versions/upload`) to `https://infovault-website.onrender.com/api/...`.
  - Excludes `/api/download/*` and `/api/admin/versions/upload` so large APK binaries use `VITE_WEBSITE_API_URL` directly against Render.
  - Routes `/app` and `/app/*` to `/app/index.html`, and root SPA fallback to `/index.html`.
- **Nested `info-vaulte-package-main/vercel.json` (`L1-40`):** Only used if deploying the mobile app standalone; ignored by root Vercel builds.
- **PWA `/app/` Scope:** `IMPLEMENTED AND VERIFIED` after our post-replacement updates to `public/manifest.json:5-6`, `public/sw.js:8,80`, and `public/index.html:69-70`.
- **Vercel Env Var Needed:** `VITE_WEBSITE_API_URL=https://infovault-website.onrender.com` (build-time).

---

## 8. Expo and EAS Readiness

- **`info-vaulte-package-main/app.json` (`L1-64`):** `PARTIALLY IMPLEMENTED`
  - Current values from replacement zip: `name: "UPM App"`, `slug: "InfoVault"`, `android.package: "com.infovault.app"`, `extra.eas.projectId: "2c948ff7-62e6-4b64-83bc-5db98cf146b3"`, `usesCleartextTraffic: true` (`L51-55`), **missing `owner`, `android.versionCode`, `ios.bundleIdentifier`, `ios.buildNumber`, `ios.infoPlist`**.
- **`info-vaulte-package-main/eas.json` (`L1-30`):** `IMPLEMENTED AND VERIFIED`
  - `preview` (APK) and `production` (`autoIncrement: true`) set `EXPO_PUBLIC_API_URL: "https://infovalut.onrender.com"` (`L17, L23`).
- **API URL Resolution (`src/config/api.ts:1-64`):** `IMPLEMENTED AND VERIFIED` — uses `EXPO_PUBLIC_API_URL`, falling back to `PRODUCTION_API_URL` (`https://infovalut.onrender.com`) in release builds.
- **EAS Ownership Decision Needed:** Confirm whether to build under your Expo account (`itsmearavinth4` / previous `projectId: "30c8331f-fa63-4139-96ca-d50381ab7c8a"`) or your friend's `projectId` (`2c948ff7-62e6-4b64-83bc-5db98cf146b3`), and restore `usesCleartextTraffic: false` + `ios.bundleIdentifier` before production builds.

---

## 9. Security Audit

| Severity | Finding | Location | Evidence & Recommended Fix |
| :--- | :--- | :--- | :--- |
| **HIGH** | Mobile backend CORS falls back to `origin: true` with `credentials: true` | `info-vaulte-package-main/backend/src/express/server.ts:37-42` | If `CORS_ORIGIN`/`CORS_ORIGINS` is unset in Render, any origin is reflected with credentials. **Fix:** Require explicit `CORS_ORIGIN` in Render or deny unknown origins in production. |
| **MEDIUM** | `android.usesCleartextTraffic: true` in Expo config | `info-vaulte-package-main/app.json:51-55` | Allows unencrypted HTTP traffic in Android release builds. **Fix:** Set `usesCleartextTraffic: false` before production APK/AAB builds. |
| **MEDIUM** | In-memory rate limiters in both Express backends | `server/security.ts:133-182`, `backend/src/express/middleware/rateLimit.middleware.ts:8-54` | Resets on Render restart and does not share across multiple instances. Acceptable for single-instance `starter`; upgrade to Redis if scaling horizontally. |
| **MEDIUM** | Secret `.env*` and `.neon` files present locally inside replaced folder | `info-vaulte-package-main/.env.local`, `.neon`, `backend/.env` | Verified **gitignored** (`git check-ignore` confirmed). Never force-add or commit them. |
| **LOW** | Nested `info-vaulte-package-main/admin/` uses relative `/api` with no `VITE_API_URL` | `info-vaulte-package-main/admin/src/api/adminApi.ts` | Works only via Vite dev proxy (`:5173` -> `:5000`); cannot be hosted on a separate domain without configuring an API base URL. |
| **PASS** | Website DB TLS, RLS, & Admin Auth | `server/db.ts:195-227`, `server.ts:622-835` | `certs/supabase-ca.crt` (`rejectUnauthorized: true`), `infovaulte_app` least-privilege role, `scrypt`/timing-safe admin auth, `.apk` magic-byte validation. |

---

## 10. GitHub Integration Readiness

- **Remote:** `origin` -> `https://github.com/srinithi0707/infovault-app.git` (`main` at `b05ad0c`, `legacy-vercel-firebase` preserved at `3f33848`).
- **Nested Git:** None (`info-vaulte-package-main/.git` does not exist).
- **Sensitive File Check (`git ls-files`):** Only `.env.example` templates are tracked; `.env`, `.env.local`, `.neon`, `*.db`, `backups/`, and `data/` are excluded by `.gitignore`.
- **Readiness:** `PARTIALLY IMPLEMENTED` — Safe to stage/commit once `app.json` decisions are confirmed; do not push until reviewed.

---

## 11. Existing Infrastructure That Can Be Reused

1. **Vercel Website + Custom Domain:** Reuse existing project; redeploy from `main` after pushing so `/app` and `vercel.json` rewrites activate.
2. **Supabase PostgreSQL (`infovaulte_app` + `certs/supabase-ca.crt`):** Reuse as-is for the website backend.
3. **Friend's Render Mobile API (`https://infovalut.onrender.com`) + Neon DB + S3/Cloudinary + Razorpay:** Already live and wired into `eas.json` / `src/config/api.ts`; can be reused immediately while migrating ownership to your own Render/cloud accounts if desired.
4. **Unused/Optional Services:** **Redis (`REDIS_URL`)** and **Neon Auth (`@neon/auth`)** are **not used** by the active Express 5 backend or mobile app—no need to provision Redis for v1.

---

## 12. Missing Configuration and Remaining Work

1. Deploy `infovault-website` on Render (`render.yaml:2-38`) and set `DATABASE_URL`, `R2_*`, `ADMIN_*`, `APP_URL`, `CORS_ORIGIN`, `EXPO_PUBLIC_API_URL`.
2. Create Cloudflare R2 bucket + API token and run `scripts/migrate-apks-to-r2.ts` if migrating local APKs.
3. Set `VITE_WEBSITE_API_URL=https://infovault-website.onrender.com` in Vercel and redeploy `main`.
4. Reconcile `info-vaulte-package-main/app.json` (`owner`, `projectId`, `usesCleartextTraffic: false`, `ios.bundleIdentifier`, `versionCode`).
5. Add `CORS_ORIGIN` (and `S3`/`Cloudinary`/`Razorpay` env vars if needed) to `infovault-mobile-api` on Render, then remove `infovault-website.onrender.com` `404`.
6. Optional later: implement IPA upload/magic-byte validation if distributing iOS IPAs directly outside TestFlight/App Store.

---

## 13. Recommended Final Architecture

- **Vercel (Custom Domain):** Static Vite download website (`/`, `/admin`, `/privacy`, `/terms`) + Expo Web PWA (`/app/*`) + JSON API proxy to `infovault-website.onrender.com`.
- **Render Service 1 (`infovault-website`):** Root `dist/server.mjs` handling APK uploads/Range downloads, reviews, contact, admin portal, and `/api/health`.
- **Render Service 2 (`infovault-mobile-api`):** `info-vaulte-package-main/backend/dist/express/server.js` handling mobile & `/app` user auth, directory, listings, and Razorpay payments.
- **Databases:** Supabase PostgreSQL (`infovaulte_app`) for `infovault-website`; Neon PostgreSQL (Prisma) for `infovault-mobile-api`.
- **Storage:** Private Cloudflare R2 bucket for APK (and future IPA) binaries; AWS S3 / Cloudinary for mobile user images/videos.
- **Mobile Builds:** Expo EAS (`preview` APK / `production` AAB & IPA).

---

## 14. Deployment Roadmap

1. **Reconcile `app.json` & Security Fixes** -> fix `usesCleartextTraffic: false`, EAS `owner`/`projectId`, and mobile `CORS_ORIGIN`.
2. **Commit & Push to `srinithi0707/infovault-app` (`main`)** -> verify `git status` & secret scan first.
3. **Provision Cloudflare R2 + Deploy `infovault-website` on Render** -> verify `https://infovault-website.onrender.com/api/health`.
4. **Deploy/Verify `infovault-mobile-api` on Render** -> verify `/api/health` and `CORS_ORIGIN`.
5. **Set `VITE_WEBSITE_API_URL` in Vercel & Redeploy** -> test `/`, `/admin`, `/app`, and APK upload/download end-to-end.
6. **Run EAS Build (`eas build --platform android --profile preview`)** -> verify Android APK against production API.

---

## 15. Critical Risks and Blockers

- **BLOCKER — `infovault-website` Not Deployed:** `vercel.json` rewrites `/api/*` to `https://infovault-website.onrender.com`, which currently returns `404`.
- **BLOCKER — R2 Credentials Not Configured:** Production APK upload (`server/storage.ts:90-94`) throws if `R2_*` env vars are missing.
- **HIGH — Mobile Backend CORS Fallback:** `backend/src/express/server.ts:39` allows any origin with credentials if `CORS_ORIGIN` is unset.
- **MEDIUM — `app.json` Overwritten by Zip:** `usesCleartextTraffic: true`, missing `owner`, `versionCode`, and `ios` bundle/plist fields.
- **LOW — IPA Not Supported:** Only `.apk` is accepted (`server.ts:192-199`, `server/security.ts:59-99`).
