import { randomBytes } from 'node:crypto';

function genId(prefix) {
  return `${prefix}-${randomBytes(6).toString('hex')}`;
}

function safeJsonParse(raw, fallback) {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function initBusinessDetailSchema(db) {
  const shopCols = [
    'coverImagesJson TEXT',
    'brandName TEXT',
    'aboutIntro TEXT',
    'brandStory TEXT',
    'servicesSummary TEXT',
    'specialties TEXT',
    'experience TEXT',
    'achievements TEXT',
  ];
  for (const colDef of shopCols) {
    try {
      db.exec(`ALTER TABLE "Shop" ADD COLUMN ${colDef}`);
    } catch {
      // Column already exists
    }
  }

  for (const postCol of [
    'title TEXT',
    'postDate TEXT',
    'publicationStatus TEXT NOT NULL DEFAULT \'PUBLISHED\'',
  ]) {
    try {
      db.exec(`ALTER TABLE "BusinessPost" ADD COLUMN ${postCol}`);
    } catch {
      // Column already exists
    }
  }

  db.exec(`
    CREATE TABLE IF NOT EXISTS "BusinessPost" (
      "id" TEXT NOT NULL PRIMARY KEY,
      "businessId" TEXT NOT NULL,
      "authorId" TEXT NOT NULL,
      "postType" TEXT NOT NULL DEFAULT 'update',
      "caption" TEXT NOT NULL,
      "mediaUrl" TEXT,
      "mediaType" TEXT,
      "likesCount" INTEGER NOT NULL DEFAULT 0,
      "createdAt" TEXT NOT NULL DEFAULT (datetime('now')),
      "updatedAt" TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS "BusinessPostLike" (
      "id" TEXT NOT NULL PRIMARY KEY,
      "postId" TEXT NOT NULL,
      "userId" TEXT NOT NULL,
      "createdAt" TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE ("postId", "userId")
    );

    CREATE TABLE IF NOT EXISTS "BusinessPostComment" (
      "id" TEXT NOT NULL PRIMARY KEY,
      "postId" TEXT NOT NULL,
      "userId" TEXT NOT NULL,
      "userName" TEXT NOT NULL,
      "commentText" TEXT NOT NULL,
      "createdAt" TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS "BusinessProject" (
      "id" TEXT NOT NULL PRIMARY KEY,
      "businessId" TEXT NOT NULL,
      "ownerId" TEXT NOT NULL,
      "title" TEXT NOT NULL,
      "category" TEXT NOT NULL,
      "shortDescription" TEXT NOT NULL,
      "fullDescription" TEXT,
      "coverImageUrl" TEXT NOT NULL,
      "status" TEXT,
      "completionDate" TEXT,
      "servicesUsedJson" TEXT,
      "videoUrl" TEXT,
      "createdAt" TEXT NOT NULL DEFAULT (datetime('now')),
      "updatedAt" TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS "BusinessProjectImage" (
      "id" TEXT NOT NULL PRIMARY KEY,
      "projectId" TEXT NOT NULL,
      "imageUrl" TEXT NOT NULL,
      "caption" TEXT,
      "sortOrder" INTEGER NOT NULL DEFAULT 0
    );
  `);
}

function getDecodedActor(req, verifyToken) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
  const decoded = verifyToken(token);
  if (!decoded) return null;
  const id = decoded.id || decoded.sub;
  if (!id) return null;
  const isAdmin = decoded.role === 'admin' || decoded.role === 'super_admin';
  return {
    id,
    role: decoded.role || 'customer',
    isAdmin,
    name: decoded.fullName || decoded.email || decoded.username || 'StoreMate User',
  };
}

function canEditBusiness(db, businessId, actor) {
  if (!actor) return false;
  if (actor.isAdmin) return true;
  const shop = db.prepare('SELECT "ownerId" FROM "Shop" WHERE id = ?').get(businessId);
  return Boolean(shop && shop.ownerId === actor.id);
}

export async function handleBusinessDetailRoutes(req, res, url, ctx) {
  const { db, sendJson, readBody, verifyToken } = ctx;
  const path = url.pathname;

  // 1. GET /api/businesses/:id/full
  if (req.method === 'GET' && path.match(/^\/api\/businesses\/[^/]+\/full$/)) {
    const businessId = decodeURIComponent(path.split('/')[3]);
    const actor = getDecodedActor(req, verifyToken);

    const shop = db
      .prepare(
        `SELECT s.*, m.name as membershipName, m.isElite as membershipIsElite, m.maxMediaUploads
         FROM "Shop" s
         LEFT JOIN "Membership" m ON s.membershipId = m.id
         WHERE s.id = ?`
      )
      .get(businessId);

    const socialLinks = shop
      ? db
          .prepare('SELECT * FROM "ShopSocialLink" WHERE "shopId" = ?')
          .all(businessId)
          .map((l) => ({ ...l, isVisible: Boolean(l.isVisible) }))
      : [];

    const mediaGallery = shop
      ? db
          .prepare(
            'SELECT * FROM "ShopMedia" WHERE "shopId" = ? ORDER BY "sortOrder" ASC, "createdAt" DESC'
          )
          .all(businessId)
      : [];

    const isOwner = canEditBusiness(db, businessId, actor);
    const postsRaw = isOwner
      ? db
          .prepare(
            'SELECT * FROM "BusinessPost" WHERE "businessId" = ? ORDER BY "createdAt" DESC'
          )
          .all(businessId)
      : db
          .prepare(
            'SELECT * FROM "BusinessPost" WHERE "businessId" = ? AND ("publicationStatus" IS NULL OR "publicationStatus" = \'PUBLISHED\') ORDER BY "createdAt" DESC LIMIT 5'
          )
          .all(businessId);

    const posts = postsRaw.map((p) => {
      const likedByMe = actor
        ? Boolean(
            db
              .prepare(
                'SELECT id FROM "BusinessPostLike" WHERE "postId" = ? AND "userId" = ?'
              )
              .get(p.id, actor.id)
          )
        : false;
      const comments = db
        .prepare(
          'SELECT * FROM "BusinessPostComment" WHERE "postId" = ? ORDER BY "createdAt" ASC'
        )
        .all(p.id);
      return { ...p, likedByMe, comments };
    });

    const projectsRaw = db
      .prepare(
        'SELECT * FROM "BusinessProject" WHERE "businessId" = ? ORDER BY "createdAt" DESC'
      )
      .all(businessId);

    const projects = projectsRaw.map((proj) => {
      const images = db
        .prepare(
          'SELECT * FROM "BusinessProjectImage" WHERE "projectId" = ? ORDER BY "sortOrder" ASC'
        )
        .all(proj.id);
      return {
        ...proj,
        servicesUsed: safeJsonParse(proj.servicesUsedJson, []),
        images,
      };
    });

    sendJson(res, 200, {
      business: shop
        ? {
            ...shop,
            isPublished: Boolean(shop.isPublished),
            isElite: Boolean(shop.membershipIsElite),
            coverImages: safeJsonParse(shop.coverImagesJson, []),
            socialLinks,
          }
        : null,
      posts,
      projects,
      mediaGallery,
    });
    return true;
  }

  // 2. PUT /api/businesses/:id/about (owner/admin updates cover, logo, brand, about, socials, contact, location)
  if (req.method === 'PUT' && path.match(/^\/api\/businesses\/[^/]+\/about$/)) {
    const businessId = decodeURIComponent(path.split('/')[3]);
    const actor = getDecodedActor(req, verifyToken);
    if (!actor) {
      sendJson(res, 401, { error: 'Authentication required' });
      return true;
    }
    const existing = db.prepare('SELECT * FROM "Shop" WHERE id = ?').get(businessId);
    if (!existing) {
      sendJson(res, 404, { error: 'Business not found' });
      return true;
    }
    if (!canEditBusiness(db, businessId, actor)) {
      sendJson(res, 403, { error: 'Only the business owner or admin can edit this profile' });
      return true;
    }
    const body = await readBody(req);
    const now = new Date().toISOString();

    db.prepare(
      `UPDATE "Shop" SET
       shopName = COALESCE(?, shopName),
       shopCategory = COALESCE(?, shopCategory),
       description = COALESCE(?, description),
       logoUrl = COALESCE(?, logoUrl),
       phoneNumber = COALESCE(?, phoneNumber),
       whatsappNumber = COALESCE(?, whatsappNumber),
       address = COALESCE(?, address),
       district = COALESCE(?, district),
       city = COALESCE(?, city),
       area = COALESCE(?, area),
       mapUrl = COALESCE(?, mapUrl),
       coverImagesJson = COALESCE(?, coverImagesJson),
       brandName = COALESCE(?, brandName),
       aboutIntro = COALESCE(?, aboutIntro),
       brandStory = COALESCE(?, brandStory),
       servicesSummary = COALESCE(?, servicesSummary),
       specialties = COALESCE(?, specialties),
       experience = COALESCE(?, experience),
       achievements = COALESCE(?, achievements),
       updatedAt = ?
       WHERE id = ?`
    ).run(
      body.shopName ?? null,
      body.shopCategory ?? null,
      body.description ?? null,
      body.logoUrl ?? null,
      body.phoneNumber ?? null,
      body.whatsappNumber ?? null,
      body.address ?? null,
      body.district ?? null,
      body.city ?? null,
      body.area ?? null,
      body.mapUrl ?? null,
      Array.isArray(body.coverImages) ? JSON.stringify(body.coverImages) : null,
      body.brandName ?? null,
      body.aboutIntro ?? null,
      body.brandStory ?? null,
      body.servicesSummary ?? null,
      body.specialties ?? null,
      body.experience ?? null,
      body.achievements ?? null,
      now,
      businessId
    );

    if (Array.isArray(body.socialLinks)) {
      db.prepare('DELETE FROM "ShopSocialLink" WHERE "shopId" = ?').run(businessId);
      const ins = db.prepare(
        'INSERT INTO "ShopSocialLink" ("id", "shopId", "platform", "url", "isVisible") VALUES (?, ?, ?, ?, ?)'
      );
      for (const link of body.socialLinks) {
        if (link?.platform && link?.url) {
          ins.run(
            genId('sl'),
            businessId,
            String(link.platform),
            String(link.url).trim(),
            link.isVisible === false ? 0 : 1
          );
        }
      }
    }

    sendJson(res, 200, { updated: true });
    return true;
  }

  // 3. Posts CRUD + Likes + Comments
  if (req.method === 'POST' && path.match(/^\/api\/businesses\/[^/]+\/posts$/)) {
    const businessId = decodeURIComponent(path.split('/')[3]);
    const actor = getDecodedActor(req, verifyToken);
    if (!actor) {
      sendJson(res, 401, { error: 'Authentication required' });
      return true;
    }
    if (!canEditBusiness(db, businessId, actor)) {
      sendJson(res, 403, { error: 'Only the business owner or admin can create posts' });
      return true;
    }
    const existingCount = db
      .prepare(
        'SELECT COUNT(*) AS cnt FROM "BusinessPost" WHERE "businessId" = ?'
      )
      .get(businessId).cnt;
    if (existingCount >= 5) {
      sendJson(res, 403, {
        error: 'You have reached your 5 post limit. Delete an existing post to add another.',
        limitReached: true,
      });
      return true;
    }

    const body = await readBody(req);
    if (!body.caption || !String(body.caption).trim()) {
      sendJson(res, 400, { error: 'Post caption is required' });
      return true;
    }
    const id = genId('post');
    const now = new Date().toISOString();
    const pubStatus = body.publicationStatus === 'DRAFT' ? 'DRAFT' : 'PUBLISHED';
    db.prepare(
      `INSERT INTO "BusinessPost"
       ("id", "businessId", "authorId", "postType", "title", "caption", "mediaUrl", "mediaType", "postDate", "publicationStatus", "likesCount", "createdAt", "updatedAt")
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?)`
    ).run(
      id,
      businessId,
      actor.id,
      String(body.postType || 'update'),
      body.title ? String(body.title).trim() : null,
      String(body.caption).trim(),
      body.mediaUrl ? String(body.mediaUrl).trim() : null,
      body.mediaType || (body.mediaUrl ? 'image' : null),
      body.postDate ? String(body.postDate).trim() : now.slice(0, 10),
      pubStatus,
      now,
      now
    );
    sendJson(res, 201, { id });
    return true;
  }

  if (req.method === 'PUT' && path.match(/^\/api\/businesses\/[^/]+\/posts\/[^/]+$/)) {
    const parts = path.split('/');
    const businessId = decodeURIComponent(parts[3]);
    const postId = decodeURIComponent(parts[5]);
    const actor = getDecodedActor(req, verifyToken);
    if (!actor || !canEditBusiness(db, businessId, actor)) {
      sendJson(res, 403, { error: 'Forbidden' });
      return true;
    }
    const body = await readBody(req);
    db.prepare(
      `UPDATE "BusinessPost" SET
       postType = COALESCE(?, postType),
       title = ?,
       caption = COALESCE(?, caption),
       mediaUrl = ?,
       mediaType = ?,
       postDate = COALESCE(?, postDate),
       publicationStatus = COALESCE(?, publicationStatus),
       updatedAt = ?
       WHERE id = ? AND businessId = ?`
    ).run(
      body.postType ?? null,
      body.title !== undefined ? (body.title ? String(body.title).trim() : null) : null,
      body.caption ?? null,
      body.mediaUrl !== undefined ? body.mediaUrl : null,
      body.mediaType !== undefined ? body.mediaType : null,
      body.postDate ?? null,
      body.publicationStatus ?? null,
      new Date().toISOString(),
      postId,
      businessId
    );
    sendJson(res, 200, { updated: true });
    return true;
  }

  if (req.method === 'DELETE' && path.match(/^\/api\/businesses\/[^/]+\/posts\/[^/]+$/)) {
    const parts = path.split('/');
    const businessId = decodeURIComponent(parts[3]);
    const postId = decodeURIComponent(parts[5]);
    const actor = getDecodedActor(req, verifyToken);
    if (!actor || !canEditBusiness(db, businessId, actor)) {
      sendJson(res, 403, { error: 'Forbidden' });
      return true;
    }
    db.prepare('DELETE FROM "BusinessPostLike" WHERE "postId" = ?').run(postId);
    db.prepare('DELETE FROM "BusinessPostComment" WHERE "postId" = ?').run(postId);
    db.prepare('DELETE FROM "BusinessPost" WHERE id = ? AND "businessId" = ?').run(postId, businessId);
    sendJson(res, 200, { deleted: true });
    return true;
  }

  if (req.method === 'POST' && path.match(/^\/api\/businesses\/[^/]+\/posts\/[^/]+\/like$/)) {
    const parts = path.split('/');
    const postId = decodeURIComponent(parts[5]);
    const actor = getDecodedActor(req, verifyToken);
    if (!actor) {
      sendJson(res, 401, { error: 'Please sign in to like posts' });
      return true;
    }
    const post = db.prepare('SELECT * FROM "BusinessPost" WHERE id = ?').get(postId);
    if (!post) {
      sendJson(res, 404, { error: 'Post not found' });
      return true;
    }
    const existingLike = db
      .prepare('SELECT id FROM "BusinessPostLike" WHERE "postId" = ? AND "userId" = ?')
      .get(postId, actor.id);

    let liked = false;
    if (existingLike) {
      db.prepare('DELETE FROM "BusinessPostLike" WHERE id = ?').run(existingLike.id);
      liked = false;
    } else {
      db.prepare(
        'INSERT INTO "BusinessPostLike" ("id", "postId", "userId", "createdAt") VALUES (?, ?, ?, ?)'
      ).run(genId('like'), postId, actor.id, new Date().toISOString());
      liked = true;
    }
    const likesCount = db
      .prepare('SELECT COUNT(*) as c FROM "BusinessPostLike" WHERE "postId" = ?')
      .get(postId).c;
    db.prepare('UPDATE "BusinessPost" SET "likesCount" = ? WHERE id = ?').run(likesCount, postId);
    sendJson(res, 200, { liked, likesCount });
    return true;
  }

  if (req.method === 'POST' && path.match(/^\/api\/businesses\/[^/]+\/posts\/[^/]+\/comments$/)) {
    const parts = path.split('/');
    const postId = decodeURIComponent(parts[5]);
    const actor = getDecodedActor(req, verifyToken);
    if (!actor) {
      sendJson(res, 401, { error: 'Please sign in to comment' });
      return true;
    }
    const body = await readBody(req);
    if (!body.commentText || !String(body.commentText).trim()) {
      sendJson(res, 400, { error: 'Comment text is required' });
      return true;
    }
    const id = genId('cmt');
    const now = new Date().toISOString();
    db.prepare(
      'INSERT INTO "BusinessPostComment" ("id", "postId", "userId", "userName", "commentText", "createdAt") VALUES (?, ?, ?, ?, ?, ?)'
    ).run(id, postId, actor.id, actor.name, String(body.commentText).trim(), now);
    sendJson(res, 201, {
      id,
      postId,
      userId: actor.id,
      userName: actor.name,
      commentText: String(body.commentText).trim(),
      createdAt: now,
    });
    return true;
  }

  // 4. Projects Portfolio CRUD + Dedicated Project Detail
  if (req.method === 'POST' && path.match(/^\/api\/businesses\/[^/]+\/projects$/)) {
    const businessId = decodeURIComponent(path.split('/')[3]);
    const actor = getDecodedActor(req, verifyToken);
    if (!actor || !canEditBusiness(db, businessId, actor)) {
      sendJson(res, 403, { error: 'Only the business owner or admin can add projects' });
      return true;
    }
    const body = await readBody(req);
    if (!body.title || !body.coverImageUrl) {
      sendJson(res, 400, { error: 'Project title and coverImageUrl are required' });
      return true;
    }
    const id = genId('proj');
    const now = new Date().toISOString();
    db.prepare(
      `INSERT INTO "BusinessProject"
       ("id", "businessId", "ownerId", "title", "category", "shortDescription", "fullDescription", "coverImageUrl", "status", "completionDate", "servicesUsedJson", "videoUrl", "createdAt", "updatedAt")
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      id,
      businessId,
      actor.id,
      String(body.title).trim(),
      String(body.category || 'Project').trim(),
      String(body.shortDescription || '').trim(),
      body.fullDescription || null,
      String(body.coverImageUrl).trim(),
      body.status || null,
      body.completionDate || null,
      JSON.stringify(Array.isArray(body.servicesUsed) ? body.servicesUsed : []),
      body.videoUrl || null,
      now,
      now
    );
    if (Array.isArray(body.images)) {
      const insImg = db.prepare(
        'INSERT INTO "BusinessProjectImage" ("id", "projectId", "imageUrl", "caption", "sortOrder") VALUES (?, ?, ?, ?, ?)'
      );
      body.images.forEach((img, idx) => {
        if (img?.imageUrl) {
          insImg.run(genId('pimg'), id, String(img.imageUrl).trim(), img.caption || null, idx);
        }
      });
    }
    sendJson(res, 201, { id });
    return true;
  }

  if (req.method === 'PUT' && path.match(/^\/api\/businesses\/[^/]+\/projects\/[^/]+$/)) {
    const parts = path.split('/');
    const businessId = decodeURIComponent(parts[3]);
    const projectId = decodeURIComponent(parts[5]);
    const actor = getDecodedActor(req, verifyToken);
    if (!actor || !canEditBusiness(db, businessId, actor)) {
      sendJson(res, 403, { error: 'Forbidden' });
      return true;
    }
    const body = await readBody(req);
    db.prepare(
      `UPDATE "BusinessProject" SET
       title = COALESCE(?, title),
       category = COALESCE(?, category),
       shortDescription = COALESCE(?, shortDescription),
       fullDescription = COALESCE(?, fullDescription),
       coverImageUrl = COALESCE(?, coverImageUrl),
       status = ?,
       completionDate = ?,
       servicesUsedJson = COALESCE(?, servicesUsedJson),
       videoUrl = ?,
       updatedAt = ?
       WHERE id = ? AND businessId = ?`
    ).run(
      body.title ?? null,
      body.category ?? null,
      body.shortDescription ?? null,
      body.fullDescription ?? null,
      body.coverImageUrl ?? null,
      body.status !== undefined ? body.status : null,
      body.completionDate !== undefined ? body.completionDate : null,
      Array.isArray(body.servicesUsed) ? JSON.stringify(body.servicesUsed) : null,
      body.videoUrl !== undefined ? body.videoUrl : null,
      new Date().toISOString(),
      projectId,
      businessId
    );
    if (Array.isArray(body.images)) {
      db.prepare('DELETE FROM "BusinessProjectImage" WHERE "projectId" = ?').run(projectId);
      const insImg = db.prepare(
        'INSERT INTO "BusinessProjectImage" ("id", "projectId", "imageUrl", "caption", "sortOrder") VALUES (?, ?, ?, ?, ?)'
      );
      body.images.forEach((img, idx) => {
        if (img?.imageUrl) {
          insImg.run(genId('pimg'), projectId, String(img.imageUrl).trim(), img.caption || null, idx);
        }
      });
    }
    sendJson(res, 200, { updated: true });
    return true;
  }

  if (req.method === 'DELETE' && path.match(/^\/api\/businesses\/[^/]+\/projects\/[^/]+$/)) {
    const parts = path.split('/');
    const businessId = decodeURIComponent(parts[3]);
    const projectId = decodeURIComponent(parts[5]);
    const actor = getDecodedActor(req, verifyToken);
    if (!actor || !canEditBusiness(db, businessId, actor)) {
      sendJson(res, 403, { error: 'Forbidden' });
      return true;
    }
    db.prepare('DELETE FROM "BusinessProjectImage" WHERE "projectId" = ?').run(projectId);
    db.prepare('DELETE FROM "BusinessProject" WHERE id = ? AND "businessId" = ?').run(projectId, businessId);
    sendJson(res, 200, { deleted: true });
    return true;
  }

  if (req.method === 'GET' && path.match(/^\/api\/projects\/[^/]+$/)) {
    const projectId = decodeURIComponent(path.split('/')[3]);
    const proj = db.prepare('SELECT * FROM "BusinessProject" WHERE id = ?').get(projectId);
    if (!proj) {
      sendJson(res, 404, { error: 'Project not found' });
      return true;
    }
    const images = db
      .prepare('SELECT * FROM "BusinessProjectImage" WHERE "projectId" = ? ORDER BY "sortOrder" ASC')
      .all(projectId);
    const business = db
      .prepare('SELECT id, shopName, logoUrl, ownerId FROM "Shop" WHERE id = ?')
      .get(proj.businessId);
    sendJson(res, 200, {
      project: {
        ...proj,
        servicesUsed: safeJsonParse(proj.servicesUsedJson, []),
        images,
        business: business || null,
      },
    });
    return true;
  }

  return false;
}
