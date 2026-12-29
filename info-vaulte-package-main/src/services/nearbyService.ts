import * as Location from 'expo-location';
import { API_BASE_URL as API_BASE } from '../config/api';
import { NearbyCategoryItem } from '../data/nearbyCategories';
import { REGISTERED_PROVIDERS, RegisteredProvider } from '../data/providers';

export type LocationStatus =
  | 'loading'
  | 'live'
  | 'permission_denied'
  | 'gps_disabled'
  | 'saved_fallback';

export interface UserLocationState {
  status: LocationStatus;
  latitude: number;
  longitude: number;
  area: string;
  city?: string;
  locality?: string;
  district: string;
  label: string;
  isFallback: boolean;
  permissionMessage?: string;
}

export interface NearbyProviderResult extends RegisteredProvider {
  distanceKm: number;
  membershipTier?: 'PREMIUM' | 'BASIC' | 'STANDARD';
  priorityRank?: 1 | 2 | 3;
  ePageSlug?: string | null;
}

export interface SavedAccountLocation {
  latitude: number;
  longitude: number;
  area: string;
  district: string;
}

const EARTH_RADIUS_KM = 6371;

const toRadians = (deg: number) => (deg * Math.PI) / 180;

/**
 * Haversine great-circle distance in kilometers between two GPS coordinates.
 */
export function calculateDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(EARTH_RADIUS_KM * c * 100) / 100;
}

export function formatDistance(distanceKm: number): string {
  if (distanceKm < 1) {
    return `${Math.max(50, Math.round(distanceKm * 1000))} m`;
  }
  return `${distanceKm.toFixed(1)} km`;
}

export async function detectDeviceLocation(
  savedFallback: SavedAccountLocation
): Promise<UserLocationState> {
  try {
    const servicesEnabled = await Location.hasServicesEnabledAsync();
    if (!servicesEnabled) {
      return {
        status: 'gps_disabled',
        latitude: savedFallback.latitude,
        longitude: savedFallback.longitude,
        area: savedFallback.area,
        district: savedFallback.district,
        label: `${savedFallback.area}, ${savedFallback.district} (Saved Location)`,
        isFallback: true,
        permissionMessage:
          'Device GPS is turned off. Turn on Location Services for live nearby results.',
      };
    }

    let { status } = await Location.getForegroundPermissionsAsync();
    if (status !== 'granted') {
      const requested = await Location.requestForegroundPermissionsAsync();
      status = requested.status;
    }

    if (status !== 'granted') {
      return {
        status: 'permission_denied',
        latitude: savedFallback.latitude,
        longitude: savedFallback.longitude,
        area: savedFallback.area,
        district: savedFallback.district,
        label: `${savedFallback.area}, ${savedFallback.district} (Saved Location)`,
        isFallback: true,
        permissionMessage:
          'Location permission denied. Showing your saved account location as fallback.',
      };
    }

    const position = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });

    const { latitude, longitude } = position.coords;

    let area = savedFallback.area;
    let district = savedFallback.district;

    try {
      const places = await Location.reverseGeocodeAsync({
        latitude,
        longitude,
      });
      if (places.length > 0) {
        const p = places[0];
        area =
          p.district ||
          p.subregion ||
          p.street ||
          p.name ||
          p.city ||
          'Current Area';
        district = p.city || p.subregion || p.region || 'Tamil Nadu';
      }
    } catch {
      area = `${latitude.toFixed(3)}, ${longitude.toFixed(3)}`;
      district = 'Live GPS';
    }

    return {
      status: 'live',
      latitude,
      longitude,
      area,
      city: area,
      locality: area,
      district,
      label: `${area}, ${district}`,
      isFallback: false,
    };
  } catch {
    return {
      status: 'saved_fallback',
      latitude: savedFallback.latitude,
      longitude: savedFallback.longitude,
      area: savedFallback.area,
      district: savedFallback.district,
      label: `${savedFallback.area}, ${savedFallback.district} (Saved Location)`,
      isFallback: true,
      permissionMessage:
        'Live GPS is currently unavailable. Using saved account location.',
    };
  }
}

export interface NearbyQueryParams {
  userLat: number;
  userLng: number;
  useGpsDistance?: boolean;
  district?: string;
  city?: string;
  locality?: string;
  category?: NearbyCategoryItem;
  radiusKm: number | null; // null = All Available
  searchQuery?: string;
  verifiedOnly?: boolean;
}

export interface BackendProviderRecord {
  id: string;
  businessName: string;
  categoryId: string;
  subCategoryId?: string | null;
  description: string;
  phone: string;
  image?: string | null;
  address: string;
  district: string;
  city: string;
  locality?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  availabilityStatus?: string | null;
  distanceKm?: number | null;
}

export async function fetchNearbyProvidersFromBackend(params: {
  categoryId?: string;
  categoryName?: string;
  district?: string;
  city?: string;
  locality?: string;
  lat?: number | null;
  lng?: number | null;
  radiusKm?: number | null;
  search?: string;
}): Promise<NearbyProviderResult[]> {
  try {
    const qs = new URLSearchParams();
    if (params.categoryId) qs.set('categoryId', params.categoryId);
    if (params.categoryName) qs.set('categoryName', params.categoryName);
    if (params.district) qs.set('district', params.district);
    if (params.city) qs.set('city', params.city);
    if (params.locality) qs.set('locality', params.locality);
    if (params.lat !== undefined && params.lat !== null) {
      qs.set('lat', String(params.lat));
    }
    if (params.lng !== undefined && params.lng !== null) {
      qs.set('lng', String(params.lng));
    }
    if (params.radiusKm !== undefined && params.radiusKm !== null) {
      qs.set('radiusKm', String(params.radiusKm));
    }
    if (params.search) qs.set('search', params.search);

    const res = await fetch(`${API_BASE}/api/nearby/providers?${qs.toString()}`);
    if (!res.ok) return [];
    const data = (await res.json().catch(() => ({}))) as {
      providers?: BackendProviderRecord[];
    };
    return (data.providers || []).map((p) => ({
      id: p.id,
      kind: 'service',
      categoryId: p.categoryId,
      subcategory: p.subCategoryId || params.categoryName || 'Service',
      name: p.businessName,
      shortDescription: p.description,
      fullDescription: p.description,
      categoryLabel: params.categoryName || 'Registered Service',
      imageUrl:
        p.image ||
        'https://images.unsplash.com/photo-1581578731548-c64645cc6952?auto=format&fit=crop&w=400&q=80',
      district: p.district,
      area: p.locality || p.city,
      address: p.address,
      phone: p.phone,
      openHours: p.availabilityStatus || 'Open',
      rating: '4.8',
      highlights: [],
      latitude: p.latitude ?? 0,
      longitude: p.longitude ?? 0,
      verified: true,
      active: true,
      distanceKm: p.distanceKm ?? -1,
    }));
  } catch {
    return [];
  }
}

export function queryNearbyProviders({
  userLat,
  userLng,
  useGpsDistance = true,
  district,
  city,
  locality,
  category,
  radiusKm,
  searchQuery = '',
  verifiedOnly = false,
}: NearbyQueryParams): NearbyProviderResult[] {
  const q = searchQuery.trim().toLowerCase();

  return REGISTERED_PROVIDERS.filter((provider) => {
    if (!provider.active) return false;
    if (verifiedOnly && !provider.verified) return false;

    if (!useGpsDistance) {
      if (district && provider.district.toLowerCase() !== district.toLowerCase()) {
        return false;
      }
      if (
        city &&
        !provider.area.toLowerCase().includes(city.toLowerCase()) &&
        !provider.address.toLowerCase().includes(city.toLowerCase())
      ) {
        return false;
      }
      if (
        locality &&
        !provider.area.toLowerCase().includes(locality.toLowerCase()) &&
        !provider.address.toLowerCase().includes(locality.toLowerCase())
      ) {
        return false;
      }
    }

    if (category) {
      const catLower = category.name.toLowerCase();
      const isBroadCategory =
        catLower === 'all services' || catLower === 'other services';

      if (!isBroadCategory) {
        const directMatch =
          provider.subcategory.toLowerCase() === catLower ||
          provider.categoryLabel.toLowerCase() === catLower;

        const keywordMatch = category.keywords.some(
          (kw) =>
            provider.subcategory.toLowerCase().includes(kw) ||
            provider.categoryLabel.toLowerCase().includes(kw) ||
            provider.name.toLowerCase().includes(kw) ||
            provider.shortDescription.toLowerCase().includes(kw)
        );

        if (!directMatch && !keywordMatch) return false;
      }
    }

    if (q) {
      const matchesSearch =
        provider.name.toLowerCase().includes(q) ||
        provider.categoryLabel.toLowerCase().includes(q) ||
        provider.shortDescription.toLowerCase().includes(q) ||
        provider.area.toLowerCase().includes(q) ||
        provider.district.toLowerCase().includes(q);
      if (!matchesSearch) return false;
    }

    return true;
  })
    .map((provider) => ({
      ...provider,
      distanceKm: useGpsDistance
        ? calculateDistanceKm(
            userLat,
            userLng,
            provider.latitude,
            provider.longitude
          )
        : -1,
    }))
    .filter((provider) =>
      !useGpsDistance || radiusKm === null ? true : provider.distanceKm <= radiusKm
    )
    .map((provider) => ({
      ...provider,
      membershipTier: 'STANDARD' as const,
      priorityRank: 3 as const,
    }))
    .sort((a, b) => a.distanceKm - b.distanceKm);
}
