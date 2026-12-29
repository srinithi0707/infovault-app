# InfoVault Mobile App & Backend Workspace

## Directory Guide

- **`src/`, `App.tsx`, `app.json`, `eas.json`**: Active **Expo (SDK 58) / React Native (`0.88.2`)** mobile and web application (`com.infovault.app`).
- **`backend/` (`src/express/server.ts`)**: **ACTIVE** Express 5 + Prisma PostgreSQL API server (port `5000`). Use `npm run render:build` and `npm start` inside `backend/`.
  - *Note:* `backend/src/main.ts` is a **dormant** NestJS 11 entrypoint preserved for reference.
- **`admin/`**: Standalone Vite + React 19 Admin Portal for managing mobile backend data (proxies `/api` to port `5000`).
- **`server/` (`index.mjs`, `storemate.db`)**: **LEGACY** Node `http` + SQLite server (port `4000`), kept for reference only; incompatible with the current mobile app.
- **`supabase/` & `neon.ts`**: Unused reference SQL schemas and Neon config.
