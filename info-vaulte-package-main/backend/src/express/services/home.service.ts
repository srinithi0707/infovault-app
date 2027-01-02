import { Prisma } from '@prisma/client';
import {
  LAUNCH_LOCATIONS,
  canonicalLaunchLocation,
  isAllDistrict,
} from '../config/launchLocations';
import { prisma } from '../config/prisma';
import { getRankingStatusForTargets } from './pricing.service';
import { getReviewSummariesForTargets } from './review.service';

export function sortByPaidAndReviewRanking<
  T extends {
    isRanked: boolean;
    rankingSequence: number | null;
    averageRating: number;
    reviewCount: number;
    lastReviewAt?: string | null;
    createdAt: Date | string;
  },
>(items: T[]): T[] {
  return [...items].sort((a, b) => {
    if (a.isRanked !== b.isRanked) return a.isRanked ? -1 : 1;
    if (a.isRanked && b.isRanked) {
      return (a.rankingSequence ?? Number.MAX_SAFE_INTEGER) - (b.rankingSequence ?? Number.MAX_SAFE_INTEGER);
    }
    if (b.averageRating !== a.averageRating) return b.averageRating - a.averageRating;
    if (b.reviewCount !== a.reviewCount) return b.reviewCount - a.reviewCount;
    const aRev = a.lastReviewAt ? new Date(a.lastReviewAt).getTime() : 0;
    const bRev = b.lastReviewAt ? new Date(b.lastReviewAt).getTime() : 0;
    if (bRev !== aRev) return bRev - aRev;
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });
}

export interface HomeFilterParams {
  page: number;
  limit: number;
  category?: string;
  subCategory?: string;
  district?: string;
  locality?: string;
  search?: string;
  sort?: 'ranked' | 'latest';
}

function getLaunchCacheKey(params: HomeFilterParams) {
  return `biz:${JSON.stringify(params)}`;
}

const HOME_CACHE_TTL_MS = 60_000;
const homeCache = new Map<string, { expiresAt: number; data: unknown }>();

export function clearHomeCache() {
  homeCache.clear();
}

function getCached<T>(key: string): T | null {
  const hit = homeCache.get(key);
  if (!hit) return null;
  if (Date.now() > hit.expiresAt) {
    homeCache.delete(key);
    return null;
  }
  return hit.data as T;
}

function setCached(key: string, data: unknown) {
  homeCache.set(key, { expiresAt: Date.now() + HOME_CACHE_TTL_MS, data });
}

export async function getHomeBusinesses(params: HomeFilterParams) {
  const cacheKey = `biz:${JSON.stringify(params)}`;
  const cached = getCached<Awaited<ReturnType<typeof _fetchHomeBusinesses>>>(cacheKey);
  if (cached) return cached;
  const result = await _fetchHomeBusinesses(params);
  setCached(cacheKey, result);
  return result;
}

const CATEGORY_ALIASES: Record<string, string[]> = {
  shops: ['shops', 'shop'],
  shop: ['shops', 'shop'],
  services: ['services', 'service'],
  service: ['services', 'service'],
  transport: ['transport', 'Transport Services', 'Travel, Tourism & Transport', 'travels'],
  education: ['education', 'Education'],
  clubs: ['clubs', 'Clubs'],
  real_estate: ['real_estate', 'real-estate', 'Real Estate & Construction'],
  'real-estate': ['real_estate', 'real-estate', 'Real Estate & Construction'],
  events: ['events', 'Events & Functions'],
  other_business: ['other_business', 'Other Business', 'other'],
  other: ['other_business', 'Other Business', 'other'],
  rooms: ['rooms', 'Rooms / Accommodation'],
  packages: ['packages', 'Packages'],
  gym: ['gym', 'Gym / Fitness Centre'],
};

async function _fetchHomeBusinesses(params: HomeFilterParams) {
  const { page, limit, category, subCategory, district, locality, search, sort } = params;
  const skip = (page - 1) * limit;
  const isLatestOnly = sort === 'latest';

  const where: Prisma.BusinessProfileWhereInput = {
    publicationStatus: 'PUBLISHED',
  };
  const andFilters: Prisma.BusinessProfileWhereInput[] = [];

  if (category && category !== 'all') {
    const key = category.trim().toLowerCase();
    const aliases = CATEGORY_ALIASES[key] || [category.trim()];
    andFilters.push({
      OR: aliases.map((alias) => ({
        category: { equals: alias, mode: 'insensitive' },
      })),
    });
  }
  if (subCategory) {
    andFilters.push({
      OR: [
        { subCategory: { contains: subCategory.trim(), mode: 'insensitive' } },
        { businessCategory: { contains: subCategory.trim(), mode: 'insensitive' } },
      ],
    });
  }
  if (!isAllDistrict(district)) {
    const allowed = canonicalLaunchLocation(district!);
    if (!allowed) {
      return {
        businesses: [],
        pagination: {
          page,
          limit,
          total: 0,
          totalPages: 1,
        },
      };
    }
    where.district = { equals: allowed, mode: 'insensitive' };
  } else {
    andFilters.push({
      OR: LAUNCH_LOCATIONS.map((loc) => ({
        district: { equals: loc, mode: 'insensitive' },
      })),
    });
  }
  if (locality && locality.trim()) {
    where.locality = { contains: locality.trim(), mode: 'insensitive' };
  }
  if (search && search.trim()) {
    const q = search.trim();
    andFilters.push({
      OR: [
        { businessName: { contains: q, mode: 'insensitive' } },
        { businessCategory: { contains: q, mode: 'insensitive' } },
        { subCategory: { contains: q, mode: 'insensitive' } },
        { category: { contains: q, mode: 'insensitive' } },
        { description: { contains: q, mode: 'insensitive' } },
        { district: { contains: q, mode: 'insensitive' } },
        { locality: { contains: q, mode: 'insensitive' } },
      ],
    });
  }
  if (andFilters.length > 0) {
    where.AND = andFilters;
  }

  const [items, total] = await Promise.all([
    prisma.businessProfile.findMany({
      where,
      orderBy: isLatestOnly
        ? [{ createdAt: 'desc' }]
        : [{ publishedAt: 'desc' }, { updatedAt: 'desc' }],
      ...(isLatestOnly ? { skip, take: limit } : {}),
    }),
    prisma.businessProfile.count({ where }),
  ]);

  const ids = items.map((b) => b.id);
  const hasCategoryScope = Boolean(category && category !== 'all');
  const districtScope = !isAllDistrict(district)
    ? canonicalLaunchLocation(district!) || district!.trim()
    : undefined;
  const [ratings, rankings] = await Promise.all([
    getReviewSummariesForTargets(ids),
    !isLatestOnly && hasCategoryScope
      ? getRankingStatusForTargets(
          'business_profile',
          ids,
          districtScope ? { district: districtScope } : undefined
        )
      : Promise.resolve(new Map<string, { isRanked: boolean; rankingSequence: number }>()),
  ]);
  const mapped = items.map((b) => {
    const r = ratings.get(b.id);
    const rk = rankings.get(b.id);
    return {
      ...b,
      isRanked: Boolean(rk?.isRanked),
      rankingSequence: rk?.rankingSequence ?? null,
      averageRating: r?.averageRating ?? 0,
      reviewCount: r?.reviewCount ?? 0,
      lastReviewAt: r?.lastReviewAt ?? null,
    };
  });
  const enriched = isLatestOnly
    ? mapped
    : sortByPaidAndReviewRanking(mapped).slice(skip, skip + limit);

  return {
    businesses: enriched,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

export async function getHomePortfolios(params: HomeFilterParams) {
  const cacheKey = `port:${JSON.stringify(params)}`;
  const cached = getCached<Awaited<ReturnType<typeof _fetchHomePortfolios>>>(cacheKey);
  if (cached) return cached;
  const result = await _fetchHomePortfolios(params);
  setCached(cacheKey, result);
  return result;
}

async function _fetchHomePortfolios(params: HomeFilterParams) {
  const { page, limit, category, subCategory, district, locality, search } = params;
  const skip = (page - 1) * limit;

  const where: Prisma.AppPortfolioProfileWhereInput = {
    publicationStatus: 'PUBLISHED',
  };

  if (category && category !== 'all' && category !== 'All Professionals') {
    const trimmed = category.trim();
    if (trimmed.toLowerCase() === 'e-sports players') {
      where.OR = [
        { category: { equals: 'E-sports Players', mode: 'insensitive' } },
        {
          AND: [
            { category: { equals: 'Sports Players', mode: 'insensitive' } },
            {
              OR: [
                { subCategory: { in: ['esports_player', 'esports_team'] } },
                { subCategory: { contains: 'esport', mode: 'insensitive' } },
                { subCategory: { contains: 'e-sport', mode: 'insensitive' } },
                { subCategory: { contains: 'gaming', mode: 'insensitive' } },
                { profession: { contains: 'esport', mode: 'insensitive' } },
                { profession: { contains: 'e-sport', mode: 'insensitive' } },
              ],
            },
          ],
        },
      ];
    } else if (trimmed.toLowerCase() === 'teams') {
      where.OR = [
        { category: { equals: 'Teams', mode: 'insensitive' } },
        { subCategory: { in: ['team', 'sports_team', 'esports_team'] } },
      ];
    } else {
      where.category = { equals: trimmed, mode: 'insensitive' };
    }
  }
  if (subCategory) {
    where.subCategory = { contains: subCategory.trim(), mode: 'insensitive' };
  }
  if (!isAllDistrict(district)) {
    where.district = { equals: district!.trim(), mode: 'insensitive' };
  }
  if (locality && locality.trim()) {
    where.OR = [
      { locality: { contains: locality.trim(), mode: 'insensitive' } },
      { location: { contains: locality.trim(), mode: 'insensitive' } },
    ];
  }
  if (search && search.trim()) {
    const q = search.trim();
    where.AND = [
      {
        OR: [
          { fullName: { contains: q, mode: 'insensitive' } },
          { profession: { contains: q, mode: 'insensitive' } },
          { category: { contains: q, mode: 'insensitive' } },
          { description: { contains: q, mode: 'insensitive' } },
          { district: { contains: q, mode: 'insensitive' } },
          { location: { contains: q, mode: 'insensitive' } },
        ],
      },
    ];
  }

  const [items, total] = await Promise.all([
    prisma.appPortfolioProfile.findMany({
      where,
      orderBy: [{ publishedAt: 'desc' }, { updatedAt: 'desc' }],
    }),
    prisma.appPortfolioProfile.count({ where }),
  ]);

  const ids = items.map((p) => p.id);
  const hasCategoryScope = Boolean(
    category && category !== 'all' && category !== 'All Professionals'
  );
  const districtScope = !isAllDistrict(district) ? district!.trim() : undefined;
  const [ratings, rankings] = await Promise.all([
    getReviewSummariesForTargets(ids),
    params.sort !== 'latest' && hasCategoryScope
      ? getRankingStatusForTargets(
          'portfolio_profile',
          ids,
          districtScope ? { district: districtScope } : undefined
        )
      : Promise.resolve(new Map<string, { isRanked: boolean; rankingSequence: number }>()),
  ]);
  const enriched = sortByPaidAndReviewRanking(
    items.map((p) => {
      const r = ratings.get(p.id);
      const rk = rankings.get(p.id);
      return {
        ...p,
        isRanked: Boolean(rk?.isRanked),
        rankingSequence: rk?.rankingSequence ?? null,
        averageRating: r?.averageRating ?? 0,
        reviewCount: r?.reviewCount ?? 0,
        lastReviewAt: r?.lastReviewAt ?? null,
      };
    })
  ).slice(skip, skip + limit);

  return {
    portfolios: enriched,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

export async function getHomeByCategory(
  categoryId: string,
  params: HomeFilterParams
) {
  const normalized = categoryId.trim().toLowerCase();
  if (normalized === 'career' || normalized === 'portfolios') {
    const res = await getHomePortfolios(params);
    return {
      categoryId: normalized,
      type: 'portfolio' as const,
      businesses: [],
      portfolios: res.portfolios,
      pagination: res.pagination,
    };
  }

  const res = await getHomeBusinesses({
    ...params,
    category: normalized,
  });

  return {
    categoryId: normalized,
    type: 'business' as const,
    businesses: res.businesses,
    portfolios: [],
    pagination: res.pagination,
  };
}

export async function getHomeFeed(params: {
  district?: string;
  search?: string;
}) {
  const cacheKey = `feed:${JSON.stringify(params)}`;
  const cached = getCached<{
    shops: Awaited<ReturnType<typeof getHomeBusinesses>>['businesses'];
    services: Awaited<ReturnType<typeof getHomeBusinesses>>['businesses'];
    transports: Awaited<ReturnType<typeof getHomeBusinesses>>['businesses'];
  }>(cacheKey);
  if (cached) return cached;

  const baseParams = {
    page: 1,
    limit: 5,
    district: params.district,
    search: params.search,
    sort: 'latest' as const,
  };

  const [shopsRes, servicesRes, transportsRes] = await Promise.all([
    _fetchHomeBusinesses({ ...baseParams, category: 'shops' }),
    _fetchHomeBusinesses({ ...baseParams, category: 'services' }),
    _fetchHomeBusinesses({ ...baseParams, category: 'transport' }),
  ]);

  const result = {
    shops: shopsRes.businesses.slice(0, 5),
    services: servicesRes.businesses.slice(0, 5),
    transports: transportsRes.businesses.slice(0, 5),
  };
  setCached(cacheKey, result);
  return result;
}

export async function searchHome(params: HomeFilterParams) {
  const [bizRes, portRes] = await Promise.all([
    getHomeBusinesses(params),
    getHomePortfolios(params),
  ]);

  return {
    businesses: bizRes.businesses,
    portfolios: portRes.portfolios,
    pagination: {
      page: params.page,
      limit: params.limit,
      totalBusinesses: bizRes.pagination.total,
      totalPortfolios: portRes.pagination.total,
    },
  };
}
