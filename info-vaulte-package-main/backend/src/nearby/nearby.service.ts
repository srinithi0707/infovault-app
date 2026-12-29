import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  DEFAULT_EMERGENCY_CATEGORIES,
  INDIA_STATES_AND_UTS,
  KNOWN_TOWN_PINCODES,
  TAMIL_NADU_38_DISTRICTS,
} from './location-seed.data';

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const EARTH_RADIUS_KM = 6371;

export function haversineKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(EARTH_RADIUS_KM * c * 100) / 100;
}

export function validateCoordinates(latRaw: unknown, lngRaw: unknown) {
  const latitude = Number(latRaw);
  const longitude = Number(lngRaw);
  if (
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude) ||
    latitude < -90 ||
    latitude > 90 ||
    longitude < -180 ||
    longitude > 180
  ) {
    throw new BadRequestException('Valid latitude (-90..90) and longitude (-180..180) are required.');
  }
  return { latitude, longitude };
}

@Injectable()
export class NearbyService {
  private seeded = false;
  private seedPromise: Promise<void> | null = null;
  private pincodeCache = new Map<string, string[]>();

  constructor(private readonly prisma: PrismaService) {}

  async ensureSeeded() {
    if (this.seeded) return;
    if (this.seedPromise) return this.seedPromise;
    this.seedPromise = (async () => {
      try {
        const stateCount = await this.prisma.state.count();
        if (stateCount === 0) {
          const tn = await this.prisma.state.create({
            data: { name: 'Tamil Nadu', code: 'TN' },
          });
          for (const dist of TAMIL_NADU_38_DISTRICTS) {
            const dRow = await this.prisma.district.create({
              data: { stateId: tn.id, name: dist.name },
            });
            for (const t of dist.towns) {
              await this.prisma.town.create({
                data: {
                  districtId: dRow.id,
                  name: t.name,
                  latitude: t.latitude,
                  longitude: t.longitude,
                },
              });
            }
          }
        }

        const catCount = await this.prisma.emergencyCategory.count();
        if (catCount === 0) {
          for (const c of DEFAULT_EMERGENCY_CATEGORIES) {
            await this.prisma.emergencyCategory.upsert({
              where: { name: c.name },
              create: { name: c.name, icon: c.icon, status: 'ACTIVE' },
              update: {},
            });
          }
        }
        this.seeded = true;
      } finally {
        this.seedPromise = null;
      }
    })();
    return this.seedPromise;
  }

  async getStates() {
    await this.ensureSeeded();
    const dbStates = await this.prisma.state.findMany({ orderBy: { name: 'asc' } });
    const dbCodes = new Set(dbStates.map((s) => s.code.toUpperCase()));
    const extraStates = INDIA_STATES_AND_UTS.filter(
      (s) => !dbCodes.has(s.code.toUpperCase())
    ).map((s) => ({
      id: `in:${s.code.toLowerCase()}`,
      name: s.name,
      code: s.code,
    }));
    const states = [...dbStates, ...extraStates].sort((a, b) =>
      a.name.localeCompare(b.name)
    );
    return { states };
  }

  async getDistricts(stateId?: string) {
    await this.ensureSeeded();
    let where: any = {};
    const clean = stateId?.trim();
    if (clean) {
      if (clean.startsWith('in:')) {
        const stateCode = clean.slice(3).toUpperCase();
        const stateEntry = INDIA_STATES_AND_UTS.find(
          (s) => s.code.toUpperCase() === stateCode
        );
        if (!stateEntry) return { districts: [] };
        return {
          districts: stateEntry.districts.map((d) => ({
            id: `in:${stateEntry.code.toLowerCase()}:${d.name.toLowerCase().replace(/[^a-z0-9]+/g, '_')}`,
            stateId: clean,
            name: d.name,
          })),
        };
      }
      if (UUID_REGEX.test(clean)) {
        where = { stateId: clean };
      } else {
        // Resolve non-UUID identifiers (e.g., "tn" state code or state name) safely without PostgreSQL UUID cast errors
        const allStates = await this.prisma.state.findMany();
        const lower = clean.toLowerCase();
        const matchedDb = allStates.find(
          (s) =>
            s.id === clean ||
            s.code.toLowerCase() === lower ||
            s.name.toLowerCase() === lower
        );
        if (matchedDb) {
          where = { stateId: matchedDb.id };
        } else {
          const matchedIndia = INDIA_STATES_AND_UTS.find(
            (s) =>
              s.code.toLowerCase() === lower || s.name.toLowerCase() === lower
          );
          if (!matchedIndia) return { districts: [] };
          return {
            districts: matchedIndia.districts.map((d) => ({
              id: `in:${matchedIndia.code.toLowerCase()}:${d.name.toLowerCase().replace(/[^a-z0-9]+/g, '_')}`,
              stateId: `in:${matchedIndia.code.toLowerCase()}`,
              name: d.name,
            })),
          };
        }
      }
    }
    const districts = await this.prisma.district.findMany({
      where,
      orderBy: { name: 'asc' },
    });
    return { districts };
  }

  async getTowns(districtId: string, search?: string) {
    await this.ensureSeeded();
    const clean = districtId?.trim();
    if (!clean) {
      throw new BadRequestException('districtId is required.');
    }
    if (clean.startsWith('in:')) {
      const parts = clean.split(':');
      const stateCode = (parts[1] || '').toUpperCase();
      const distSlug = parts[2] || '';
      const stateEntry = INDIA_STATES_AND_UTS.find(
        (s) => s.code.toUpperCase() === stateCode
      );
      const distEntry = stateEntry?.districts.find(
        (d) => d.name.toLowerCase().replace(/[^a-z0-9]+/g, '_') === distSlug
      );
      if (!distEntry) return { towns: [] };
      const q = (search || '').trim().toLowerCase();
      const towns = distEntry.towns
        .filter((t) => !q || t.toLowerCase().includes(q))
        .map((t) => ({
          id: `${clean}:${t.toLowerCase().replace(/[^a-z0-9]+/g, '_')}`,
          districtId: clean,
          name: t,
          latitude: null,
          longitude: null,
        }));
      return { towns };
    }
    const where: any = { districtId: clean };
    if (search?.trim()) {
      where.name = { contains: search.trim(), mode: 'insensitive' };
    }
    const towns = await this.prisma.town.findMany({
      where,
      orderBy: { name: 'asc' },
    });
    return { towns };
  }

  async getPincodes(city?: string, district?: string, state?: string) {
    const cleanCity = (city || '').trim();
    const cleanDistrict = (district || '').trim();
    const cleanState = (state || '').trim();
    const queryTerm = cleanCity || cleanDistrict;
    if (!queryTerm) {
      return { pincodes: [] };
    }

    const cacheKey = `${queryTerm.toLowerCase()}|${cleanDistrict.toLowerCase()}|${cleanState.toLowerCase()}`;
    const cached = this.pincodeCache.get(cacheKey);
    if (cached) {
      return { pincodes: cached };
    }

    const collected = new Set<string>();
    const knownCity = KNOWN_TOWN_PINCODES[cleanCity.toLowerCase()];
    if (knownCity) {
      for (const p of knownCity) collected.add(p);
    }

    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 4000);
      const res = await fetch(
        `https://api.postalpincode.in/postoffice/${encodeURIComponent(queryTerm)}`,
        { signal: controller.signal }
      );
      clearTimeout(timer);
      if (res.ok) {
        const json = (await res.json()) as any[];
        const postOffices: any[] = Array.isArray(json) ? json[0]?.PostOffice || [] : [];
        for (const po of postOffices) {
          const poDist = String(po.District || '').toLowerCase();
          const poState = String(po.State || '').toLowerCase();
          const poPin = String(po.Pincode || '').trim();
          if (!/^\d{6}$/.test(poPin)) continue;
          const distMatch =
            !cleanDistrict ||
            poDist.includes(cleanDistrict.toLowerCase()) ||
            cleanDistrict.toLowerCase().includes(poDist);
          const stateMatch =
            !cleanState ||
            poState.includes(cleanState.toLowerCase()) ||
            cleanState.toLowerCase().includes(poState);
          if (distMatch && stateMatch) {
            collected.add(poPin);
          }
        }
      }
    } catch {
      // Fall back to known town pincodes or manual entry if external API is unreachable
    }

    if (collected.size === 0 && cleanDistrict) {
      const knownDist = KNOWN_TOWN_PINCODES[cleanDistrict.toLowerCase()];
      if (knownDist) {
        for (const p of knownDist) collected.add(p);
      }
    }

    const pincodes = Array.from(collected).slice(0, 25);
    this.pincodeCache.set(cacheKey, pincodes);
    return { pincodes };
  }

  async reverseGeocode(latRaw: unknown, lngRaw: unknown) {
    await this.ensureSeeded();
    const { latitude, longitude } = validateCoordinates(latRaw, lngRaw);

    const towns = await this.prisma.town.findMany({
      where: { latitude: { not: null }, longitude: { not: null } },
      include: { district: { include: { state: true } } },
    });

    let bestTown: any = null;
    let bestDistKm = Infinity;
    for (const t of towns) {
      if (t.latitude === null || t.longitude === null) continue;
      const d = haversineKm(latitude, longitude, t.latitude, t.longitude);
      if (d < bestDistKm) {
        bestDistKm = d;
        bestTown = t;
      }
    }

    if (!bestTown) {
      throw new NotFoundException('Unable to resolve location from coordinates.');
    }

    return {
      state: {
        id: bestTown.district.state.id,
        name: bestTown.district.state.name,
        code: bestTown.district.state.code,
      },
      district: {
        id: bestTown.district.id,
        name: bestTown.district.name,
      },
      town: {
        id: bestTown.id,
        name: bestTown.name,
      },
      locality: bestTown.name,
      latitude,
      longitude,
      nearestReferenceKm: bestDistKm,
    };
  }

  async getCategories() {
    await this.ensureSeeded();
    const categories = await this.prisma.emergencyCategory.findMany({
      where: { status: 'ACTIVE' },
      orderBy: { name: 'asc' },
    });
    return { categories };
  }

  async getNearbyServices(params: {
    latitude: unknown;
    longitude: unknown;
    radius?: unknown;
    categoryId?: string;
    search?: string;
  }) {
    const { latitude, longitude } = validateCoordinates(params.latitude, params.longitude);
    const radiusKm = Math.min(100, Math.max(1, Number(params.radius || 10)));

    // Bounding-box pre-filter using indexed latitude/longitude columns
    const latDelta = radiusKm / 111.0;
    const lngDelta = radiusKm / (111.0 * Math.max(0.2, Math.cos((latitude * Math.PI) / 180)));

    const where: any = {
      status: 'ACTIVE',
      verificationStatus: 'APPROVED',
      latitude: { gte: latitude - latDelta, lte: latitude + latDelta },
      longitude: { gte: longitude - lngDelta, lte: longitude + lngDelta },
    };
    if (params.categoryId) where.categoryId = params.categoryId;
    if (params.search?.trim()) {
      where.OR = [
        { name: { contains: params.search.trim(), mode: 'insensitive' } },
        { description: { contains: params.search.trim(), mode: 'insensitive' } },
        { address: { contains: params.search.trim(), mode: 'insensitive' } },
      ];
    }

    const candidates = await this.prisma.emergencyService.findMany({
      where,
      include: { category: true, district: true, town: true },
    });

    const results = candidates
      .filter(
        (s): s is typeof s & { latitude: number; longitude: number } =>
          s.latitude !== null && s.longitude !== null
      )
      .map((s) => ({
        ...s,
        distanceKm: haversineKm(latitude, longitude, s.latitude, s.longitude),
      }))
      .filter((s) => s.distanceKm <= radiusKm)
      .sort((a, b) => a.distanceKm - b.distanceKm);

    return {
      radiusKm,
      center: { latitude, longitude },
      services: results,
    };
  }

  async getNearbyManual(params: {
    districtId?: string;
    townId?: string;
    radius?: unknown;
    categoryId?: string;
    search?: string;
  }) {
    if (!params.districtId && !params.townId) {
      throw new BadRequestException('districtId or townId is required.');
    }
    const radiusKm = Math.min(100, Math.max(1, Number(params.radius || 10)));

    let centerLat: number | null = null;
    let centerLng: number | null = null;

    if (params.townId) {
      const town = await this.prisma.town.findUnique({ where: { id: params.townId } });
      if (town?.latitude != null && town?.longitude != null) {
        centerLat = town.latitude;
        centerLng = town.longitude;
      }
    }

    if (centerLat !== null && centerLng !== null) {
      return this.getNearbyServices({
        latitude: centerLat,
        longitude: centerLng,
        radius: radiusKm,
        categoryId: params.categoryId,
        search: params.search,
      });
    }

    // Fallback when town coordinates are unavailable: filter by districtId/townId
    const where: any = {
      status: 'ACTIVE',
      verificationStatus: 'APPROVED',
      ...(params.districtId ? { districtId: params.districtId } : {}),
      ...(params.townId ? { townId: params.townId } : {}),
      ...(params.categoryId ? { categoryId: params.categoryId } : {}),
    };
    if (params.search?.trim()) {
      where.name = { contains: params.search.trim(), mode: 'insensitive' };
    }

    const rows = await this.prisma.emergencyService.findMany({
      where,
      include: { category: true, district: true, town: true },
      orderBy: { name: 'asc' },
    });

    return {
      radiusKm,
      center: null,
      services: rows.map((r) => ({ ...r, distanceKm: null })),
    };
  }

  async getServiceById(id: string, latRaw?: unknown, lngRaw?: unknown) {
    const service = await this.prisma.emergencyService.findFirst({
      where: { id, status: 'ACTIVE', verificationStatus: 'APPROVED' },
      include: { category: true, district: true, town: true },
    });
    if (!service) {
      throw new NotFoundException('Emergency service not found.');
    }
    let distanceKm: number | null = null;
    if (
      latRaw !== undefined &&
      lngRaw !== undefined &&
      latRaw !== '' &&
      lngRaw !== '' &&
      service.latitude !== null &&
      service.longitude !== null
    ) {
      const { latitude, longitude } = validateCoordinates(latRaw, lngRaw);
      distanceKm = haversineKm(latitude, longitude, service.latitude, service.longitude);
    }
    return {
      service: {
        ...service,
        distanceKm,
      },
    };
  }

  async searchServices(q: string, latRaw?: unknown, lngRaw?: unknown) {
    const query = String(q || '').trim();
    if (!query) return { services: [] };

    const where: any = {
      status: 'ACTIVE',
      verificationStatus: 'APPROVED',
      OR: [
        { name: { contains: query, mode: 'insensitive' } },
        { description: { contains: query, mode: 'insensitive' } },
        { address: { contains: query, mode: 'insensitive' } },
      ],
    };

    const rows = await this.prisma.emergencyService.findMany({
      where,
      include: { category: true, district: true, town: true },
      take: 50,
    });

    if (latRaw !== undefined && lngRaw !== undefined && latRaw !== '' && lngRaw !== '') {
      const { latitude, longitude } = validateCoordinates(latRaw, lngRaw);
      const withDist = rows
        .map((r) => ({
          ...r,
          distanceKm:
            r.latitude !== null && r.longitude !== null
              ? haversineKm(latitude, longitude, r.latitude, r.longitude)
              : null,
        }))
        .sort(
          (a, b) =>
            (a.distanceKm ?? Number.POSITIVE_INFINITY) -
            (b.distanceKm ?? Number.POSITIVE_INFINITY)
        );
      return { services: withDist };
    }

    return { services: rows.map((r) => ({ ...r, distanceKm: null })) };
  }

  async saveUserLocation(
    userId: string,
    body: {
      locationType?: 'gps' | 'manual';
      stateId?: string;
      stateName?: string;
      districtId?: string;
      district: string;
      townId?: string;
      city?: string;
      locality?: string;
      latitude?: number;
      longitude?: number;
    }
  ) {
    if (!body.district?.trim()) {
      throw new BadRequestException('district is required.');
    }
    if (body.latitude !== undefined && body.longitude !== undefined) {
      validateCoordinates(body.latitude, body.longitude);
    }

    const saved = await this.prisma.userLocation.upsert({
      where: { userId },
      create: {
        userId,
        locationType: body.locationType || 'manual',
        stateId: body.stateId || null,
        stateName: body.stateName || 'Tamil Nadu',
        districtId: body.districtId || null,
        district: body.district.trim(),
        townId: body.townId || null,
        city: body.city?.trim() || null,
        locality: body.locality?.trim() || null,
        latitude: body.latitude ?? null,
        longitude: body.longitude ?? null,
      },
      update: {
        locationType: body.locationType || 'manual',
        stateId: body.stateId || null,
        stateName: body.stateName || 'Tamil Nadu',
        districtId: body.districtId || null,
        district: body.district.trim(),
        townId: body.townId || null,
        city: body.city?.trim() || null,
        locality: body.locality?.trim() || null,
        latitude: body.latitude ?? null,
        longitude: body.longitude ?? null,
      },
    });
    return { location: saved };
  }

  async getUserLocation(userId: string) {
    const location = await this.prisma.userLocation.findUnique({
      where: { userId },
    });
    return { location };
  }

  // Admin Emergency Service CRUD
  async adminListServices() {
    const services = await this.prisma.emergencyService.findMany({
      include: { category: true, district: true, town: true },
      orderBy: { updatedAt: 'desc' },
    });
    return { services };
  }

  async adminCreateService(body: {
    categoryId: string;
    name: string;
    description?: string;
    imageUrl?: string;
    phone?: string;
    whatsapp?: string;
    address: string;
    stateId?: string;
    districtId: string;
    townId?: string;
    latitude: number;
    longitude: number;
    operatingHours?: string;
    verificationStatus?: string;
    status?: string;
  }) {
    validateCoordinates(body.latitude, body.longitude);
    let stateId = body.stateId;
    if (!stateId) {
      const dist = await this.prisma.district.findUnique({
        where: { id: body.districtId },
      });
      if (!dist) {
        throw new BadRequestException('Valid districtId is required.');
      }
      stateId = dist.stateId;
    }
    const service = await this.prisma.emergencyService.create({
      data: {
        categoryId: body.categoryId,
        name: body.name.trim(),
        description: body.description?.trim() || null,
        imageUrl: body.imageUrl?.trim() || null,
        phone: body.phone?.trim() || null,
        whatsapp: body.whatsapp?.trim() || null,
        address: body.address.trim(),
        stateId,
        districtId: body.districtId,
        townId: body.townId || null,
        latitude: Number(body.latitude),
        longitude: Number(body.longitude),
        operatingHours: body.operatingHours?.trim() || null,
        verificationStatus: body.verificationStatus || 'APPROVED',
        status: body.status || 'ACTIVE',
      },
      include: { category: true, district: true, town: true },
    });
    return { service };
  }

  async adminUpdateService(id: string, body: Record<string, any>) {
    const existing = await this.prisma.emergencyService.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Emergency service not found.');
    if (body.latitude !== undefined || body.longitude !== undefined) {
      validateCoordinates(body.latitude ?? existing.latitude, body.longitude ?? existing.longitude);
    }
    const service = await this.prisma.emergencyService.update({
      where: { id },
      data: {
        ...(body.name !== undefined ? { name: String(body.name).trim() } : {}),
        ...(body.description !== undefined ? { description: String(body.description).trim() } : {}),
        ...(body.phone !== undefined ? { phone: body.phone ? String(body.phone).trim() : null } : {}),
        ...(body.whatsapp !== undefined ? { whatsapp: body.whatsapp ? String(body.whatsapp).trim() : null } : {}),
        ...(body.address !== undefined ? { address: String(body.address).trim() } : {}),
        ...(body.categoryId !== undefined ? { categoryId: body.categoryId } : {}),
        ...(body.districtId !== undefined ? { districtId: body.districtId } : {}),
        ...(body.townId !== undefined ? { townId: body.townId || null } : {}),
        ...(body.latitude !== undefined ? { latitude: Number(body.latitude) } : {}),
        ...(body.longitude !== undefined ? { longitude: Number(body.longitude) } : {}),
        ...(body.operatingHours !== undefined ? { operatingHours: body.operatingHours } : {}),
        ...(body.verificationStatus !== undefined ? { verificationStatus: body.verificationStatus } : {}),
        ...(body.status !== undefined ? { status: body.status } : {}),
      },
      include: { category: true, district: true, town: true },
    });
    return { service };
  }

  async adminDeleteService(id: string) {
    const existing = await this.prisma.emergencyService.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Emergency service not found.');
    await this.prisma.emergencyService.delete({ where: { id } });
    return { deleted: true, id };
  }
}
