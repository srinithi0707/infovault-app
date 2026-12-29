# InfoVault Backend

Node.js + TypeScript + Express + Prisma PostgreSQL API for InfoVault.

## Scripts

- `npm run dev`: Build and run the Express server locally
- `npm run build`: Generate Prisma Client and compile TypeScript to `dist/`
- `npm run typecheck`: Run strict TypeScript typechecking (`tsc -p tsconfig.express.json --noEmit`)
- `npm start`: Start the compiled production server (`node dist/express/server.js`)
- `npm test`: Run Jest test suite
- `npm run prisma:migrate:deploy`: Apply Prisma migrations in production
- `npm run seed:demo`: Seed demo accounts and category cards idempotently

## Render Web Service Configuration

- **Root Directory**: `backend`
- **Runtime**: `Node`
- **Build Command**: `npm ci && npm run build`
- **Start Command**: `npm start`
- **Health Check Path**: `/health`

See `.env.example` for all supported environment variables.
