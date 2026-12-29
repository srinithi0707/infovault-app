import { API_BASE_URL as API_BASE } from '../config/api';

export interface StateDTO {
  id: string;
  name: string;
  code: string;
}

export interface DistrictDTO {
  id: string;
  stateId: string;
  name: string;
}

export interface TownDTO {
  id: string;
  districtId: string;
  name: string;
  latitude: number | null;
  longitude: number | null;
}

export interface EmergencyCategoryDTO {
  id: string;
  name: string;
  icon: string;
  status: string;
}

export interface EmergencyServiceDTO {
  id: string;
  ownerId?: string | null;
  categoryId: string;
  name: string;
  description?: string | null;
  imageUrl?: string | null;
  phone?: string | null;
  whatsapp?: string | null;
  address: string;
  stateId: string;
  districtId: string;
  townId?: string | null;
  latitude: number;
  longitude: number;
  operatingHours?: string | null;
  verificationStatus: string;
  status: string;
  distanceKm: number | null;
  category?: EmergencyCategoryDTO;
  district?: DistrictDTO;
  town?: TownDTO | null;
}

export interface ReverseGeocodeResultDTO {
  state: StateDTO;
  district: { id: string; name: string };
  town: { id: string; name: string };
  locality: string;
  latitude: number;
  longitude: number;
  nearestReferenceKm: number;
}

export interface UserLocationRecordDTO {
  id: string;
  userId: string;
  locationType: 'gps' | 'manual';
  stateId?: string | null;
  stateName?: string | null;
  districtId?: string | null;
  district: string;
  townId?: string | null;
  city?: string | null;
  locality?: string | null;
  latitude?: number | null;
  longitude?: number | null;
}

async function locRequest<T>(
  path: string,
  options: RequestInit = {},
  token?: string | null
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || data.error || `Location request failed (${res.status})`);
  }
  return data as T;
}

export function fetchStates() {
  return locRequest<{ states: StateDTO[] }>('/api/locations/states');
}

export function fetchPincodes(params: {
  city?: string;
  district?: string;
  state?: string;
}) {
  const qs = new URLSearchParams();
  if (params.city?.trim()) qs.set('city', params.city.trim());
  if (params.district?.trim()) qs.set('district', params.district.trim());
  if (params.state?.trim()) qs.set('state', params.state.trim());
  return locRequest<{ pincodes: string[] }>(
    `/api/locations/pincodes?${qs.toString()}`
  );
}

export function fetchDistricts(stateId?: string) {
  const qs = stateId ? `?stateId=${encodeURIComponent(stateId)}` : '';
  return locRequest<{ districts: DistrictDTO[] }>(`/api/locations/districts${qs}`);
}

export function fetchTowns(districtId: string, search?: string) {
  const qs = new URLSearchParams({ districtId });
  if (search?.trim()) qs.set('search', search.trim());
  return locRequest<{ towns: TownDTO[] }>(`/api/locations/towns?${qs.toString()}`);
}

export function reverseGeocodeCoords(latitude: number, longitude: number) {
  const qs = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
  });
  return locRequest<ReverseGeocodeResultDTO>(
    `/api/locations/reverse-geocode?${qs.toString()}`
  );
}

export function fetchEmergencyCategories() {
  return locRequest<{ categories: EmergencyCategoryDTO[] }>('/api/nearby/categories');
}

export function fetchNearbyServicesApi(params: {
  latitude: number;
  longitude: number;
  radius: number;
  categoryId?: string;
  search?: string;
}) {
  const qs = new URLSearchParams({
    latitude: String(params.latitude),
    longitude: String(params.longitude),
    radius: String(params.radius),
  });
  if (params.categoryId) qs.set('categoryId', params.categoryId);
  if (params.search?.trim()) qs.set('search', params.search.trim());
  return locRequest<{
    radiusKm: number;
    center: { latitude: number; longitude: number };
    services: EmergencyServiceDTO[];
  }>(`/api/nearby/services?${qs.toString()}`);
}

export function fetchNearbyManualApi(params: {
  districtId?: string;
  townId?: string;
  radius: number;
  categoryId?: string;
  search?: string;
}) {
  const qs = new URLSearchParams({ radius: String(params.radius) });
  if (params.districtId) qs.set('districtId', params.districtId);
  if (params.townId) qs.set('townId', params.townId);
  if (params.categoryId) qs.set('categoryId', params.categoryId);
  if (params.search?.trim()) qs.set('search', params.search.trim());
  return locRequest<{
    radiusKm: number;
    center: { latitude: number; longitude: number } | null;
    services: EmergencyServiceDTO[];
  }>(`/api/nearby/manual?${qs.toString()}`);
}

export function fetchNearbyServiceDetail(
  id: string,
  latitude?: number | null,
  longitude?: number | null
) {
  const qs = new URLSearchParams();
  if (latitude != null && longitude != null) {
    qs.set('latitude', String(latitude));
    qs.set('longitude', String(longitude));
  }
  const suffix = qs.toString() ? `?${qs.toString()}` : '';
  return locRequest<{ service: EmergencyServiceDTO }>(
    `/api/nearby/services/${encodeURIComponent(id)}${suffix}`
  );
}

export function searchNearbyServicesApi(
  q: string,
  latitude?: number | null,
  longitude?: number | null
) {
  const qs = new URLSearchParams({ q });
  if (latitude != null && longitude != null) {
    qs.set('latitude', String(latitude));
    qs.set('longitude', String(longitude));
  }
  return locRequest<{ services: EmergencyServiceDTO[] }>(
    `/api/nearby/search?${qs.toString()}`
  );
}

export function saveUserLocationApi(
  payload: {
    locationType: 'gps' | 'manual';
    stateId?: string;
    stateName?: string;
    districtId?: string;
    district: string;
    townId?: string;
    city?: string;
    locality?: string;
    latitude?: number;
    longitude?: number;
  },
  token: string
) {
  return locRequest<{ location: UserLocationRecordDTO }>(
    '/api/users/location',
    { method: 'POST', body: JSON.stringify(payload) },
    token
  );
}

export function getUserLocationApi(token: string) {
  return locRequest<{ location: UserLocationRecordDTO | null }>(
    '/api/users/location',
    {},
    token
  );
}

// Legacy compatibility exports for TamilNaduLocationPicker
export type CityDTO = TownDTO;

export interface UserLocationSelection {
  stateId: string;
  stateName: string;
  districtId: string;
  districtName: string;
  cityId: string;
  cityName: string;
  pincode?: string;
}

export async function fetchCities(params: { districtId: string; search?: string }) {
  const res = await fetchTowns(params.districtId, params.search);
  return { cities: res.towns };
}

export function createNewCity(
  payload: { districtId: string; name: string },
  token?: string | null
) {
  return locRequest<{ city: CityDTO }>(
    '/api/locations/cities',
    { method: 'POST', body: JSON.stringify(payload) },
    token
  );
}
