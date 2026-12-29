import { randomUUID } from 'crypto';
import bcryptjs from 'bcryptjs';
import { Prisma } from '@prisma/client';
import { prisma } from '../config/prisma';
import { ensureCatalogTables } from './catalogItems.service';
import { createClubRecord, ensureClubTables } from './club.service';
import {
  DEMO_BUSINESS_SPECS,
  DEMO_CLUB_SPECS,
  DEMO_EMERGENCY_SPECS,
  DEMO_ESPORTS_TEAMS,
  DEMO_PORTFOLIO_SPECS,
} from './demoData';
import { ensureEmergencySeeded } from './emergency.seed';
import { ensureEsportsTeamTables } from './esportsTeam.service';
import { clearHomeCache } from './home.service';

const DEMO_USERS = [
  { username: 'infovault_demo', fullName: 'InfoVault Demo Partner', phoneNumber: '9000000001', passwordPlain: 'Demo@1234' },
  { username: 'infovault_student', fullName: 'Arjun Kumar (Demo)', phoneNumber: '9000000002', passwordPlain: 'Demo@1234' },
  { username: 'infovault_esports', fullName: 'Vikram Rex (Demo)', phoneNumber: '9000000003', passwordPlain: 'Demo@1234' },
  { username: 'infovault_clubs', fullName: 'InfoVault Demo Clubs', phoneNumber: '9000000004', passwordPlain: 'Demo@1234' },
  { username: 'infovault_sports', fullName: 'InfoVault Demo Sports', phoneNumber: '9000000005', passwordPlain: 'Demo@1234' },
];

export async function runDemoSeed() {
  console.log('[DemoSeed] Step 0: ensuring base tables...');
  await ensureEmergencySeeded();
  console.log('[DemoSeed] Step 0a: emergency ok');
  await ensureCatalogTables();
  console.log('[DemoSeed] Step 0b: catalog ok');
  await ensureClubTables();
  console.log('[DemoSeed] Step 0c: clubs ok');
  await ensureEsportsTeamTables();
  console.log('[DemoSeed] Step 0d: esports ok');

  const userMap = new Map<string, string>();
  const demoUserIds = new Set<string>();
  const passwordHash = await bcryptjs.hash('Demo@1234', 10);

  for (const u of DEMO_USERS) {
    const user = await prisma.appUser.upsert({
      where: { username: u.username },
      update: { fullName: u.fullName, accountStatus: 'ACTIVE' },
      create: {
        username: u.username,
        fullName: u.fullName,
        phoneNumber: u.phoneNumber,
        passwordHash,
        accountStatus: 'ACTIVE',
      },
    });
    userMap.set(u.username, user.id);
    demoUserIds.add(user.id);
  }

  const demoUserId = userMap.get('infovault_demo')!;
  const studentUserId = userMap.get('infovault_student')!;
  const esportsUserId = userMap.get('infovault_esports')!;
  const clubsUserId = userMap.get('infovault_clubs')!;
  const sportsUserId = userMap.get('infovault_sports')!;

  // 1. Business Profiles + Products + Services (batched createMany)
  const existingBiz = await prisma.businessProfile.findMany({
    select: { id: true, userId: true, businessName: true, district: true },
  });
  const bizByKey = new Map(
    existingBiz.map((b) => [
      `${b.businessName.trim().toLowerCase()}::${b.district.trim().toLowerCase()}`,
      b,
    ])
  );

  const bizToCreate: Prisma.BusinessProfileCreateManyInput[] = [];
  for (const spec of DEMO_BUSINESS_SPECS) {
    const key = `${spec.businessName.trim().toLowerCase()}::${spec.district.trim().toLowerCase()}`;
    if (!bizByKey.has(key)) {
      bizToCreate.push({
        userId: demoUserId,
        businessName: spec.businessName,
        businessCategory: spec.subCategory,
        category: spec.category,
        subCategory: spec.subCategory,
        description: spec.description,
        contactNumber: spec.contactNumber,
        whatsappNumber: spec.whatsappNumber,
        email: spec.email,
        address: `${spec.locality}, ${spec.district}, Tamil Nadu`,
        district: spec.district,
        locality: spec.locality,
        profileImage: spec.profileImage,
        galleryImages: spec.galleryImages,
        socialLinks: spec.socialLinks as Prisma.InputJsonValue,
        dynamicFields: {
          isDemo: true,
          ownerName: spec.ownerName,
          openingHours: spec.openingHours,
        } as Prisma.InputJsonValue,
        publicationStatus: 'PUBLISHED',
        publishedAt: new Date(),
      });
    }
  }

  if (bizToCreate.length > 0) {
    await prisma.businessProfile.createMany({ data: bizToCreate });
  }
  const businessCreated = bizToCreate.length;
  const businessUpdated = 0;

  const allBizAfter = await prisma.businessProfile.findMany({
    select: { id: true, businessName: true, district: true },
  });
  const bizIdByKey = new Map(
    allBizAfter.map((b) => [
      `${b.businessName.trim().toLowerCase()}::${b.district.trim().toLowerCase()}`,
      b.id,
    ])
  );

  const prodBatch: Prisma.AppBusinessProductCreateManyInput[] = [];
  const svcBatch: Prisma.AppBusinessServiceCreateManyInput[] = [];

  const [existingProdGroups, existingSvcGroups] = await Promise.all([
    prisma.appBusinessProduct.groupBy({ by: ['businessProfileId'] }),
    prisma.appBusinessService.groupBy({ by: ['businessProfileId'] }),
  ]);
  const bizWithProds = new Set(existingProdGroups.map((g) => g.businessProfileId));
  const bizWithSvcs = new Set(existingSvcGroups.map((g) => g.businessProfileId));

  for (const spec of DEMO_BUSINESS_SPECS) {
    const key = `${spec.businessName.trim().toLowerCase()}::${spec.district.trim().toLowerCase()}`;
    const bizId = bizIdByKey.get(key);
    if (!bizId) continue;

    if (spec.products && spec.products.length > 0 && !bizWithProds.has(bizId)) {
      bizWithProds.add(bizId);
      for (const [idx, p] of spec.products.slice(0, 5).entries()) {
        prodBatch.push({
          businessProfileId: bizId,
          userId: demoUserId,
          name: p.name,
          pricePaise: Math.round(p.priceInr * 100),
          description: p.description,
          imageUrl: p.imageUrl,
          sortOrder: idx,
        });
      }
    }

    if (spec.services && spec.services.length > 0 && !bizWithSvcs.has(bizId)) {
      bizWithSvcs.add(bizId);
      for (const [idx, s] of spec.services.slice(0, 5).entries()) {
        svcBatch.push({
          businessProfileId: bizId,
          userId: demoUserId,
          name: s.name,
          pricePaise: Math.round(s.priceInr * 100),
          isStartingPrice: Boolean(s.isStartingPrice),
          imageUrl: s.imageUrl,
          sortOrder: idx,
        });
      }
    }
  }

  if (prodBatch.length > 0) {
    await prisma.appBusinessProduct.createMany({ data: prodBatch });
  }
  if (svcBatch.length > 0) {
    await prisma.appBusinessService.createMany({ data: svcBatch });
  }
  const productsCreated = prodBatch.length;
  const servicesCreated = svcBatch.length;
  console.log(`[DemoSeed] Step 1 ok: biz=${businessCreated}, prod=${productsCreated}, svc=${servicesCreated}`);

  // 2. Portfolio Profiles + Career Achievements (batched createMany)
  const existingPort = await prisma.appPortfolioProfile.findMany({
    select: { id: true, userId: true, fullName: true, category: true },
  });
  const portByKey = new Map(
    existingPort.map((p) => [
      `${p.fullName.trim().toLowerCase()}::${p.category.trim().toLowerCase()}`,
      p,
    ])
  );

  const portToCreate: Prisma.AppPortfolioProfileCreateManyInput[] = [];
  for (const spec of DEMO_PORTFOLIO_SPECS) {
    const key = `${spec.fullName.trim().toLowerCase()}::${spec.category.trim().toLowerCase()}`;
    if (!portByKey.has(key)) {
      const ownerId =
        spec.portfolioType === 'student'
          ? studentUserId
          : spec.category === 'E-sports Players'
            ? esportsUserId
            : spec.category === 'Sports Players'
              ? sportsUserId
              : demoUserId;
      portToCreate.push({
        userId: ownerId,
        portfolioType: spec.portfolioType,
        fullName: spec.fullName,
        profession: spec.profession,
        category: spec.category,
        subCategory: spec.subCategory,
        description: spec.description,
        contactNumber: spec.contactNumber,
        whatsappNumber: spec.contactNumber,
        email: spec.email,
        location: `${spec.locality}, ${spec.district}`,
        district: spec.district,
        locality: spec.locality,
        profileImage: spec.profileImage,
        portfolioDetails: {
          isDemo: true,
          bannerImage: spec.bannerImage,
          skills: spec.skills,
          experience: spec.experience,
          subProfileType: spec.subProfileType,
          socialLinks: spec.socialLinks,
          posts: spec.posts,
          ...(spec.extraDetails || {}),
        } as Prisma.InputJsonValue,
        dynamicFields: {
          isDemo: true,
          ...(spec.extraDetails || {}),
        } as Prisma.InputJsonValue,
        publicationStatus: 'PUBLISHED',
        publishedAt: new Date(),
      });
    }
  }

  if (portToCreate.length > 0) {
    await prisma.appPortfolioProfile.createMany({ data: portToCreate });
  }
  const portfolioCreated = portToCreate.length;
  const portfolioUpdated = 0;

  const allPortAfter = await prisma.appPortfolioProfile.findMany({
    select: { id: true, userId: true, fullName: true, category: true },
  });
  const portAfterByKey = new Map(
    allPortAfter.map((p) => [
      `${p.fullName.trim().toLowerCase()}::${p.category.trim().toLowerCase()}`,
      p,
    ])
  );

  const achBatch: Prisma.AppCareerAchievementCreateManyInput[] = [];
  const existingAchGroups = await prisma.appCareerAchievement.groupBy({
    by: ['portfolioProfileId'],
  });
  const portWithAch = new Set(existingAchGroups.map((g) => g.portfolioProfileId));

  for (const spec of DEMO_PORTFOLIO_SPECS) {
    const key = `${spec.fullName.trim().toLowerCase()}::${spec.category.trim().toLowerCase()}`;
    const port = portAfterByKey.get(key);
    if (!port) continue;

    if (spec.achievements.length > 0 && !portWithAch.has(port.id)) {
      portWithAch.add(port.id);
      for (const [idx, a] of spec.achievements.slice(0, 5).entries()) {
        achBatch.push({
          portfolioProfileId: port.id,
          userId: port.userId,
          title: a.title,
          description: a.description,
          achievedDate: a.achievedDate,
          imageUrl: a.imageUrl,
          sortOrder: idx,
        });
      }
    }
  }

  if (achBatch.length > 0) {
    await prisma.appCareerAchievement.createMany({ data: achBatch });
  }
  const achievementsCreated = achBatch.length;
  console.log(`[DemoSeed] Step 2 ok: port=${portfolioCreated}, ach=${achievementsCreated}`);

  // 3. Esports Teams (5 players each)
  let esportsTeamsCreated = 0;
  for (const team of DEMO_ESPORTS_TEAMS) {
    const existingTeam = await prisma.$queryRawUnsafe<{ id: string }[]>(
      `SELECT "id"::text FROM "AppEsportsTeam" WHERE LOWER("teamName") = LOWER($1) LIMIT 1`,
      team.teamName
    );
    if (!existingTeam[0]) {
      const teamId = randomUUID();
      await prisma.$executeRawUnsafe(
        `INSERT INTO "AppEsportsTeam" (
          "id", "userId", "teamName", "teamLogo", "gameName", "description", "teamLeader",
          "socialLinksJson", "location", "district", "contactNumber", "whatsappNumber", "email",
          "publicationStatus", "paymentStatus"
        ) VALUES ($1::uuid, $2::uuid, $3, $4, $5, $6, $7, $8::jsonb, $9, $10, $11, $12, $13, 'PUBLISHED', 'PAID')`,
        teamId,
        esportsUserId,
        team.teamName,
        team.teamLogo,
        team.gameName,
        team.description,
        team.teamLeader,
        JSON.stringify(team.socialLinks),
        team.location,
        team.district,
        team.contactNumber,
        team.contactNumber,
        team.email
      );
      for (const m of team.members.slice(0, 5)) {
        await prisma.$executeRawUnsafe(
          `INSERT INTO "AppEsportsTeamMember" (
            "id", "teamId", "slotIndex", "playerName", "playerImage", "gamingUsername",
            "gameName", "playerRole", "experience", "achievements", "description"
          ) VALUES ($1::uuid, $2::uuid, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
          randomUUID(),
          teamId,
          m.slotIndex,
          m.playerName,
          m.playerImage,
          m.gamingUsername,
          m.gameName,
          m.playerRole,
          m.experience,
          m.achievements,
          m.description
        );
      }
      esportsTeamsCreated++;
    }
  }

  console.log(`[DemoSeed] Step 3 ok: esportsTeams=${esportsTeamsCreated}`);
  // 4. Clubs (All categories - batched)
  const [existingClubs, clubCats] = await Promise.all([
    prisma.$queryRawUnsafe<{ clubName: string }[]>(`SELECT "clubName" FROM "AppClubs"`),
    prisma.$queryRawUnsafe<{ id: string; name: string; icon: string }[]>(
      `SELECT "id", "name", "icon" FROM "AppClubCategories"`
    ),
  ]);
  const existingClubNames = new Set(existingClubs.map((c) => c.clubName.trim().toLowerCase()));
  const clubCatByName = new Map(clubCats.map((c) => [c.name.trim().toLowerCase(), c]));
  const clubsToInsert = DEMO_CLUB_SPECS.filter(
    (c) => !existingClubNames.has(c.clubName.trim().toLowerCase())
  );
  if (clubsToInsert.length > 0) {
    const cVals: string[] = [];
    const cParams: unknown[] = [];
    clubsToInsert.forEach((club, idx) => {
      const cat = clubCatByName.get(club.clubTypeName.trim().toLowerCase());
      const base = idx * 21;
      cVals.push(
        `($${base + 1}::uuid, $${base + 2}::uuid, $${base + 3}, $${base + 4}, $${base + 5}, $${base + 6}, $${base + 7}, $${base + 8}, $${base + 9}, $${base + 10}, $${base + 11}, $${base + 12}, $${base + 13}, $${base + 14}, $${base + 15}, $${base + 16}, $${base + 17}::jsonb, $${base + 18}, $${base + 19}, $${base + 20}, $${base + 21}::jsonb, 'APPROVED', 'PAID', 155)`
      );
      cParams.push(
        randomUUID(),
        clubsUserId,
        club.clubName,
        club.logo,
        cat?.id || null,
        cat?.name || club.clubTypeName,
        cat?.icon || 'award',
        club.clubTypeName,
        club.description,
        club.district,
        club.district,
        club.locality,
        club.address,
        club.contactPerson,
        club.phone,
        club.email,
        JSON.stringify(club.socialLinks),
        club.activities,
        club.membershipInfo,
        club.establishedYear,
        JSON.stringify([club.coverImage])
      );
    });
    await prisma.$executeRawUnsafe(
      `INSERT INTO "AppClubs" (
        "id", "ownerUserId", "clubName", "logo", "clubTypeId", "clubTypeName", "clubTypeIcon",
        "requestedClubType", "description", "district", "city", "locality", "address",
        "contactPerson", "phone", "email", "socialLinksJson", "activities",
        "membershipInfo", "establishedYear", "mediaJson", "registrationStatus", "paymentStatus", "amountInr"
      ) VALUES ${cVals.join(', ')}`,
      ...cParams
    );
  }
  const clubsCreated = clubsToInsert.length;

  console.log(`[DemoSeed] Step 4 ok: clubs=${clubsCreated}`);
  // 5. Emergency Services (batched)
  const [categories, districts, tnState, existingEm] = await Promise.all([
    prisma.emergencyCategory.findMany(),
    prisma.district.findMany({ include: { towns: true } }),
    prisma.state.findUnique({ where: { code: 'TN' } }),
    prisma.emergencyService.findMany({ select: { name: true, categoryId: true } }),
  ]);
  const existingEmSet = new Set(
    existingEm.map((e) => `${e.name.trim().toLowerCase()}::${e.categoryId}`)
  );
  const emBatch: Prisma.EmergencyServiceCreateManyInput[] = [];

  if (tnState) {
    for (const spec of DEMO_EMERGENCY_SPECS) {
      const cat = categories.find((c) => c.name.toLowerCase() === spec.categoryName.toLowerCase());
      const dist = districts.find((d) => d.name.toLowerCase() === spec.districtName.toLowerCase());
      const town = dist?.towns.find((t) => t.name.toLowerCase() === spec.townName.toLowerCase());
      if (!cat || !dist) continue;

      const key = `${spec.name.trim().toLowerCase()}::${cat.id}`;
      if (!existingEmSet.has(key)) {
        existingEmSet.add(key);
        emBatch.push({
          ownerId: demoUserId,
          categoryId: cat.id,
          name: spec.name,
          description: spec.description,
          phone: spec.phone,
          whatsapp: spec.phone,
          address: spec.address,
          stateId: tnState.id,
          districtId: dist.id,
          townId: town?.id ?? null,
          operatingHours: spec.operatingHours,
          verificationStatus: 'APPROVED',
          isVerified: true,
          status: 'ACTIVE',
        });
      }
    }
  }
  if (emBatch.length > 0) {
    await prisma.emergencyService.createMany({ data: emBatch });
  }
  const emergencyCreated = emBatch.length;
  console.log(`[DemoSeed] Step 5 ok: emergency=${emergencyCreated}`);

  clearHomeCache();

  return {
    demoUsers: DEMO_USERS.length,
    businessCreated,
    businessUpdated,
    businessTotalSpecs: DEMO_BUSINESS_SPECS.length,
    productsCreated,
    servicesCreated,
    portfolioCreated,
    portfolioUpdated,
    portfolioTotalSpecs: DEMO_PORTFOLIO_SPECS.length,
    achievementsCreated,
    esportsTeamsCreated,
    esportsTeamsTotalSpecs: DEMO_ESPORTS_TEAMS.length,
    clubsCreated,
    clubsTotalSpecs: DEMO_CLUB_SPECS.length,
    emergencyCreated,
    emergencyTotalSpecs: DEMO_EMERGENCY_SPECS.length,
  };
}
