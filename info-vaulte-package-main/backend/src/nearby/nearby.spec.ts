import { BadRequestException, NotFoundException } from '@nestjs/common';
import { NearbyService, haversineKm, validateCoordinates } from './nearby.service';
import {
  DEFAULT_EMERGENCY_CATEGORIES,
  TAMIL_NADU_38_DISTRICTS,
} from './location-seed.data';

function createMockPrisma() {
  const states: any[] = [];
  const districts: any[] = [];
  const towns: any[] = [];
  const categories: any[] = [];
  const services: any[] = [];
  const userLocations: any[] = [];
  let seq = 1;
  const nextId = (prefix: string) => `${prefix}-${seq++}`;

  const matchesWhere = (row: any, where: any = {}) => {
    for (const [key, val] of Object.entries(where)) {
      if (val === undefined) continue;
      if (key === 'OR' && Array.isArray(val)) {
        const ok = val.some((clause) => matchesWhere(row, clause));
        if (!ok) return false;
        continue;
      }
      if (val && typeof val === 'object' && !Array.isArray(val)) {
        if ('not' in val) {
          if (val.not === null && row[key] === null) return false;
          continue;
        }
        if ('contains' in val) {
          const hay = String(row[key] ?? '').toLowerCase();
          const needle = String(val.contains).toLowerCase();
          if (!hay.includes(needle)) return false;
          continue;
        }
        if ('gte' in val || 'lte' in val) {
          const num = Number(row[key]);
          if ('gte' in val && num < Number(val.gte)) return false;
          if ('lte' in val && num > Number(val.lte)) return false;
          continue;
        }
      }
      if (row[key] !== val) return false;
    }
    return true;
  };

  const attachRelations = (svc: any) => ({
    ...svc,
    category: categories.find((c) => c.id === svc.categoryId) || null,
    district: districts.find((d) => d.id === svc.districtId) || null,
    town: towns.find((t) => t.id === svc.townId) || null,
  });

  return {
    _data: { states, districts, towns, categories, services, userLocations },
    state: {
      count: async () => states.length,
      create: async ({ data }: any) => {
        const row = { id: nextId('st'), ...data };
        states.push(row);
        return row;
      },
      findMany: async () => [...states].sort((a, b) => a.name.localeCompare(b.name)),
    },
    district: {
      create: async ({ data }: any) => {
        const row = { id: nextId('dist'), ...data };
        districts.push(row);
        return row;
      },
      findMany: async ({ where }: any = {}) =>
        districts
          .filter((d) => matchesWhere(d, where))
          .sort((a, b) => a.name.localeCompare(b.name)),
      findUnique: async ({ where }: any) =>
        districts.find((d) => d.id === where.id) || null,
    },
    town: {
      create: async ({ data }: any) => {
        const row = { id: nextId('town'), ...data };
        towns.push(row);
        return row;
      },
      findUnique: async ({ where }: any) =>
        towns.find((t) => t.id === where.id) || null,
      findMany: async ({ where, include }: any = {}) =>
        towns
          .filter((t) => matchesWhere(t, where))
          .sort((a, b) => a.name.localeCompare(b.name))
          .map((t) => {
            if (!include?.district) return t;
            const dist = districts.find((d) => d.id === t.districtId) || null;
            const st = dist ? states.find((s) => s.id === dist.stateId) || null : null;
            return { ...t, district: dist ? { ...dist, state: st } : null };
          }),
    },
    emergencyCategory: {
      count: async () => categories.length,
      upsert: async ({ where, create }: any) => {
        const existing = categories.find((c) => c.name === where.name);
        if (existing) return existing;
        const row = { id: nextId('cat'), ...create };
        categories.push(row);
        return row;
      },
      findMany: async ({ where }: any = {}) =>
        categories
          .filter((c) => matchesWhere(c, where))
          .sort((a, b) => a.name.localeCompare(b.name)),
    },
    emergencyService: {
      create: async ({ data }: any) => {
        const row = {
          id: nextId('svc'),
          createdAt: new Date(),
          updatedAt: new Date(),
          ...data,
        };
        services.push(row);
        return attachRelations(row);
      },
      findUnique: async ({ where }: any) =>
        services.find((s) => s.id === where.id) || null,
      findFirst: async ({ where }: any) => {
        const found = services.find((s) => matchesWhere(s, where));
        return found ? attachRelations(found) : null;
      },
      findMany: async ({ where, take }: any = {}) => {
        let rows = services
          .filter((s) => matchesWhere(s, where))
          .map(attachRelations);
        if (typeof take === 'number') rows = rows.slice(0, take);
        return rows;
      },
      update: async ({ where, data }: any) => {
        const idx = services.findIndex((s) => s.id === where.id);
        if (idx === -1) return null;
        services[idx] = { ...services[idx], ...data, updatedAt: new Date() };
        return attachRelations(services[idx]);
      },
      delete: async ({ where }: any) => {
        const idx = services.findIndex((s) => s.id === where.id);
        if (idx >= 0) services.splice(idx, 1);
        return { id: where.id };
      },
    },
    userLocation: {
      upsert: async ({ where, create, update }: any) => {
        const idx = userLocations.findIndex((l) => l.userId === where.userId);
        if (idx === -1) {
          const row = { id: nextId('loc'), updatedAt: new Date(), ...create };
          userLocations.push(row);
          return row;
        }
        userLocations[idx] = {
          ...userLocations[idx],
          ...update,
          updatedAt: new Date(),
        };
        return userLocations[idx];
      },
      findUnique: async ({ where }: any) =>
        userLocations.find((l) => l.userId === where.userId) || null,
    },
  };
}

describe('NearbyService & Location Architecture', () => {
  let prisma: ReturnType<typeof createMockPrisma>;
  let service: NearbyService;

  beforeEach(() => {
    prisma = createMockPrisma();
    service = new NearbyService(prisma as any);
  });

  it('seeds Tamil Nadu with all 38 districts, towns, and 6 emergency categories', async () => {
    expect(TAMIL_NADU_38_DISTRICTS.length).toBe(38);
    expect(DEFAULT_EMERGENCY_CATEGORIES.length).toBe(6);

    const { states } = await service.getStates();
    expect(states.length).toBeGreaterThanOrEqual(36);
    const tnState = states.find((s) => s.name === 'Tamil Nadu');
    expect(tnState).toBeDefined();

    const { districts } = await service.getDistricts(tnState!.id);
    expect(districts).toHaveLength(38);

    const madurai = districts.find((d) => d.name === 'Madurai');
    expect(madurai).toBeDefined();

    const { towns } = await service.getTowns(madurai!.id);
    expect(towns.length).toBeGreaterThan(0);

    const { categories } = await service.getCategories();
    expect(categories).toHaveLength(6);
  });

  it('validates coordinates and reverse-geocodes nearest town/district/state', async () => {
    expect(() => validateCoordinates(95, 78)).toThrow(BadRequestException);
    expect(() => validateCoordinates(10, 200)).toThrow(BadRequestException);

    // Madurai center coords ~ 9.9252, 78.1198
    const geo = await service.reverseGeocode(9.926, 78.12);
    expect(geo.state.name).toBe('Tamil Nadu');
    expect(geo.district.name).toBe('Madurai');
    expect(geo.town.name).toBe('Madurai');
  });

  it('calculates haversine distance, filters by radius, sorts nearest-first, and excludes unapproved/inactive', async () => {
    const { districts } = await service.getDistricts();
    const madurai = districts.find((d) => d.name === 'Madurai')!;
    const { towns } = await service.getTowns(madurai.id);
    const maduraiTown = towns.find((t) => t.name === 'Madurai')!;
    const { categories } = await service.getCategories();
    const hospitalCat = categories.find((c) => c.name === 'Hospital')!;

    // ~0.5 km from Madurai center (9.9252, 78.1198)
    await service.adminCreateService({
      categoryId: hospitalCat.id,
      districtId: madurai.id,
      townId: maduraiTown.id,
      name: 'Near Approved Hospital',
      address: '10 West Masi St, Madurai',
      latitude: 9.929,
      longitude: 78.121,
      phone: '0452-2345678',
      verificationStatus: 'APPROVED',
      status: 'ACTIVE',
    });

    // ~5.5 km from Madurai center
    await service.adminCreateService({
      categoryId: hospitalCat.id,
      districtId: madurai.id,
      townId: maduraiTown.id,
      name: 'Midrange Approved Hospital',
      address: 'Bypass Road, Madurai',
      latitude: 9.97,
      longitude: 78.14,
      verificationStatus: 'APPROVED',
      status: 'ACTIVE',
    });

    // Pending service right next to center — must NOT appear publicly
    await service.adminCreateService({
      categoryId: hospitalCat.id,
      districtId: madurai.id,
      townId: maduraiTown.id,
      name: 'Pending Unverified Hospital',
      address: 'Secret Lane',
      latitude: 9.9255,
      longitude: 78.12,
      verificationStatus: 'PENDING',
      status: 'ACTIVE',
    });

    const d = haversineKm(9.9252, 78.1198, 9.929, 78.121);
    expect(d).toBeGreaterThan(0);
    expect(d).toBeLessThan(1);

    // 1 KM radius returns only Near Approved Hospital
    const res1km = await service.getNearbyServices({
      latitude: 9.9252,
      longitude: 78.1198,
      radius: 1,
    });
    expect(res1km.services).toHaveLength(1);
    expect(res1km.services[0].name).toBe('Near Approved Hospital');

    // 10 KM radius returns both approved services sorted nearest-first
    const res10km = await service.getNearbyServices({
      latitude: 9.9252,
      longitude: 78.1198,
      radius: 10,
    });
    expect(res10km.services).toHaveLength(2);
    expect(res10km.services[0].name).toBe('Near Approved Hospital');
    expect(res10km.services[1].name).toBe('Midrange Approved Hospital');
    expect(res10km.services[0].distanceKm).toBeLessThan(res10km.services[1].distanceKm);

    // Remote coordinates return empty array
    const emptyRes = await service.getNearbyServices({
      latitude: 13.0827,
      longitude: 80.2707,
      radius: 5,
    });
    expect(emptyRes.services).toHaveLength(0);
  });

  it('supports manual nearby lookup by district and town', async () => {
    const { districts } = await service.getDistricts();
    const chennai = districts.find((d) => d.name === 'Chennai')!;
    const { towns } = await service.getTowns(chennai.id);
    const adyar = towns.find((t) => t.name === 'Adyar')!;
    const { categories } = await service.getCategories();
    const policeCat = categories.find((c) => c.name === 'Police Station')!;

    await service.adminCreateService({
      categoryId: policeCat.id,
      districtId: chennai.id,
      townId: adyar.id,
      name: 'Adyar Police Station',
      address: 'LB Road, Adyar',
      latitude: adyar.latitude!,
      longitude: adyar.longitude!,
      verificationStatus: 'APPROVED',
      status: 'ACTIVE',
    });

    const manual = await service.getNearbyManual({
      districtId: chennai.id,
      townId: adyar.id,
      radius: 5,
    });
    expect(manual.services).toHaveLength(1);
    expect(manual.services[0].name).toBe('Adyar Police Station');
  });

  it('persists and retrieves user location preference', async () => {
    await service.saveUserLocation('user-1', {
      locationType: 'manual',
      district: 'Coimbatore',
      city: 'Pollachi',
      locality: 'Pollachi',
    });

    const { location } = await service.getUserLocation('user-1');
    expect(location).toBeTruthy();
    expect(location!.district).toBe('Coimbatore');
    expect(location!.city).toBe('Pollachi');
  });

  it('supports Admin update and delete and throws NotFoundException on missing IDs', async () => {
    const { districts } = await service.getDistricts();
    const salem = districts.find((d) => d.name === 'Salem')!;
    const { categories } = await service.getCategories();
    const fireCat = categories.find((c) => c.name === 'Fire and Rescue')!;

    const { service: created } = await service.adminCreateService({
      categoryId: fireCat.id,
      districtId: salem.id,
      name: 'Salem Fire Station',
      address: 'Five Roads, Salem',
      latitude: 11.6643,
      longitude: 78.146,
    });

    const { service: updated } = await service.adminUpdateService(created.id, {
      operatingHours: '24x7 Emergency',
    });
    expect(updated.operatingHours).toBe('24x7 Emergency');

    const del = await service.adminDeleteService(created.id);
    expect(del.deleted).toBe(true);

    await expect(service.getServiceById(created.id)).rejects.toThrow(NotFoundException);
  });
});
