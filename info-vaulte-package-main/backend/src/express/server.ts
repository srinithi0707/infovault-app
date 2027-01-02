import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { ENV, validateProductionEnv } from './config/env';
import { prisma, warmDatabaseConnection } from './config/prisma';
import { errorHandler } from './middleware/error.middleware';
import { createRateLimiter } from './middleware/rateLimit.middleware';
import { listDynamicCategories } from './services/dynamicForm.service';
import { ensureCatalogTables } from './services/catalogItems.service';
import { adminRouter } from './routes/admin.routes';
import { authRouter } from './routes/auth.routes';
import { businessProfileRouter } from './routes/businessProfile.routes';
import { clubRouter, myClubRouter } from './routes/club.routes';
import { accommodationRouter, educationRouter } from './routes/eduAccom.routes';
import { eventsRouter, realEstateRouter } from './routes/eventsRealEstate.routes';
import { dynamicFormRouter } from './routes/dynamicForm.routes';
import { emergencyRouter } from './routes/emergency.routes';
import { esportsTeamRouter } from './routes/esportsTeam.routes';
import { historyRouter } from './routes/history.routes';
import { homeRouter } from './routes/home.routes';
import { likeRouter } from './routes/like.routes';
import { portfolioProfileRouter } from './routes/portfolioProfile.routes';
import { posterRouter } from './routes/poster.routes';
import { pricingRouter } from './routes/pricing.routes';
import { rankingRouter } from './routes/ranking.routes';
import { reviewRouter } from './routes/review.routes';
import { touristRouter } from './routes/tourist.routes';
import { uploadRouter } from './routes/upload.routes';
import { getFullBusinessProfilePublic } from './services/businessProfile.service';

export function createApp() {
  const app = express();

  app.set('trust proxy', 1);
  app.use(helmet());
  app.use(
    cors({
      origin: ENV.CORS_ORIGINS.length > 0 ? ENV.CORS_ORIGINS : true,
      credentials: true,
    })
  );
  app.use(express.json({ limit: '25mb' }));

  const healthHandler = async (_req: express.Request, res: express.Response) => {
    try {
      await prisma.$queryRaw`SELECT 1`;
      res.json({
        status: 'ok',
        service: 'infovault-backend',
        database: 'connected',
        timestamp: new Date().toISOString(),
      });
    } catch {
      res.status(503).json({
        status: 'error',
        service: 'infovault-backend',
        database: 'disconnected',
        timestamp: new Date().toISOString(),
      });
    }
  };

  app.get('/health', healthHandler);
  app.get('/api/health', healthHandler);

  const authRateLimiter = createRateLimiter({
    windowMs: 15 * 60 * 1000,
    max: 60,
    message: 'Too many authentication attempts. Please try again later.',
  });
  const apiRateLimiter = createRateLimiter({
    windowMs: 60 * 1000,
    max: 300,
  });

  app.use('/api/auth', authRateLimiter);
  app.use('/api', apiRateLimiter);

  app.use('/api/admin', adminRouter);
  app.use('/api/auth', authRouter);
  app.use('/api/business-profile', businessProfileRouter);
  app.get('/api/businesses/:id/full', async (req, res, next) => {
    try {
      const data = await getFullBusinessProfilePublic(String(req.params.id || '').trim());
      res.status(200).json(data);
    } catch (err) {
      next(err);
    }
  });
  app.use('/api/clubs', clubRouter);
  app.use('/api/education', educationRouter);
  app.use('/api/accommodations', accommodationRouter);
  app.use('/api/events', eventsRouter);
  app.use('/api/real-estate', realEstateRouter);
  app.use('/api/my', myClubRouter);
  app.use('/api/portfolio-profile', portfolioProfileRouter);
  app.use('/api/account-history', historyRouter);
  app.use('/api/home', homeRouter);
  app.use('/api/posters', posterRouter);
  app.use('/api/dynamic-forms', dynamicFormRouter);
  app.use('/api/emergency', emergencyRouter);
  app.use('/api/esports-teams', esportsTeamRouter);
  app.use('/api/likes', likeRouter);
  app.use('/api/pricing', pricingRouter);
  app.use('/api/rankings', rankingRouter);
  app.use('/api/reviews', reviewRouter);
  app.use('/api/tourist-places', touristRouter);
  app.use('/api/uploads', uploadRouter);

  app.get('/portfolio/:id', async (req, res) => {
    const rawId = String(req.params.id || '').trim();
    const esc = (v: string) =>
      v
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');

    const deepLink = `infovault://portfolio/${encodeURIComponent(rawId)}`;
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(rawId);

    let title = 'InfoVault Portfolio';
    let subtitle = 'Professional & Career Hub';
    let location = '';
    let description = 'Open this portfolio in the InfoVault mobile app to view full details, skills, projects, and contact options.';

    if (isUuid) {
      try {
        const profile = await prisma.appPortfolioProfile.findUnique({
          where: { id: rawId },
          select: {
            fullName: true,
            profession: true,
            district: true,
            locality: true,
            description: true,
            publicationStatus: true,
          },
        });
        if (profile && profile.publicationStatus === 'PUBLISHED') {
          title = profile.fullName;
          subtitle = profile.profession || subtitle;
          location = [profile.locality, profile.district].filter(Boolean).join(', ');
          if (profile.description) description = profile.description;
        }
      } catch {
        // fallback to generic view
      }
    }

    res
      .status(200)
      .type('html')
      .send(`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>${esc(title)} — InfoVault</title>
  <style>
    body{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:#f8fafc;color:#0f172a;margin:0;padding:24px;display:flex;justify-content:center;align-items:center;min-height:100vh}
    .card{max-width:440px;width:100%;background:#fff;border:1px solid #e2e8f0;border-radius:20px;padding:24px;box-shadow:0 10px 30px rgba(15,23,42,.08)}
    .brand{font-weight:800;font-size:13px;letter-spacing:1px;color:#f97316;margin-bottom:12px}
    h1{font-size:22px;margin:0 0 6px}
    .sub{color:#f97316;font-weight:700;font-size:14px;margin:0 0 8px}
    .loc{color:#64748b;font-size:13px;margin:0 0 14px}
    .desc{color:#334155;font-size:14px;line-height:1.5;margin:0 0 20px}
    .btn{display:block;text-align:center;background:#f97316;color:#fff;text-decoration:none;font-weight:700;padding:13px 18px;border-radius:999px}
  </style>
</head>
<body>
  <div class="card">
    <div class="brand">INFOVAULT</div>
    <h1>${esc(title)}</h1>
    <p class="sub">${esc(subtitle)}</p>
    ${location ? `<p class="loc">${esc(location)}</p>` : ''}
    <p class="desc">${esc(description)}</p>
    <a class="btn" href="${esc(deepLink)}">Open in InfoVault App</a>
  </div>
</body>
</html>`);
  });

  app.use(errorHandler);
  return app;
}

if (require.main === module) {
  validateProductionEnv();
  const app = createApp();
  const server = app.listen(ENV.PORT, '0.0.0.0', () => {
    console.log(`InfoVault Express API running on http://0.0.0.0:${ENV.PORT}/api`);
    void warmDatabaseConnection().then(() =>
      Promise.all([
        listDynamicCategories({ profileType: 'business' }),
        listDynamicCategories({ profileType: 'professional' }),
        listDynamicCategories({ profileType: 'student' }),
        ensureCatalogTables(),
      ]).catch(() => {})
    );
  });

  const keepAliveTimer = setInterval(() => {
    void prisma.$queryRaw`SELECT 1`.catch(() => {});
  }, 90 * 1000);
  keepAliveTimer.unref();

  const shutdown = (signal: string) => {
    console.log(`[Server] Received ${signal}, shutting down gracefully...`);
    clearInterval(keepAliveTimer);
    server.close(() => {
      void prisma.$disconnect().finally(() => process.exit(0));
    });
    setTimeout(() => process.exit(1), 10_000).unref();
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}
