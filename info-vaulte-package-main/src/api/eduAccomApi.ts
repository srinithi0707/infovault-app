import { API_BASE_URL as API_BASE } from '../config/api';
import { InstitutionAchievementItem } from '../data/educationCategoriesConfig';
import { BookingStatusType, RoomTypeConfigItem } from '../data/accommodationConfig';

export interface EducationInstitutionDTO {
  id: string;
  ownerId: string;
  institutionType: string;
  institutionSubcategory: string;
  institutionName: string;
  logo: string | null;
  coverImage: string | null;
  establishedYear: string;
  description: string;
  address: string;
  town: string;
  district: string;
  state: string;
  pinCode: string;
  googleMapsLocation: string;
  commonInformation: Record<string, unknown>;
  institutionSpecificInformation: Record<string, string>;
  courses: string[];
  facilities: Record<string, string>;
  achievements: InstitutionAchievementItem[];
  gallery: string[];
  contactInformation: Record<string, string>;
  socialMedia: Record<string, string>;
  approvalStatus: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AccommodationDTO {
  id: string;
  ownerId: string;
  accommodationCategory: string;
  accommodationSubcategory: string;
  propertyName: string;
  logo: string | null;
  coverImage: string | null;
  description: string;
  address: string;
  town: string;
  district: string;
  state: string;
  pinCode: string;
  googleMapsLocation: string;
  propertyInformation: Record<string, string>;
  roomTypes: RoomTypeConfigItem[];
  pricing: Record<string, unknown>;
  availability: Record<string, unknown>;
  gallery: string[];
  contactInformation: Record<string, string>;
  socialMedia: Record<string, string>;
  approvalStatus: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AccommodationBookingDTO {
  id: string;
  propertyId: string;
  propertyName?: string;
  ownerId: string;
  guestUserId: string | null;
  roomTypeId: string;
  roomTypeName: string;
  guestInformation: {
    guestName: string;
    mobileNumber: string;
    whatsappNumber: string;
    email?: string;
  };
  checkInDate: string;
  checkOutDate: string;
  nights: number;
  adults: number;
  children: number;
  roomCount: number;
  estimatedTotalInr: number;
  specialRequirements: string;
  bookingStatus: BookingStatusType;
  createdAt: string;
  updatedAt: string;
}

async function apiReq<T>(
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
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data as T;
}

// ─── Education API ────────────────────────────────────────────────────────────

export function fetchEducationInstitutions(params?: {
  institutionType?: string;
  subcategory?: string;
  town?: string;
  search?: string;
}) {
  const qs = new URLSearchParams();
  if (params?.institutionType) qs.set('institutionType', params.institutionType);
  if (params?.subcategory) qs.set('subcategory', params.subcategory);
  if (params?.town) qs.set('town', params.town);
  if (params?.search) qs.set('search', params.search);
  const q = qs.toString();
  return apiReq<{ institutions: EducationInstitutionDTO[] }>(
    `/api/education${q ? `?${q}` : ''}`
  );
}

export function fetchEducationInstitutionById(id: string) {
  return apiReq<{ institution: EducationInstitutionDTO }>(
    `/api/education/${encodeURIComponent(id)}`
  );
}

export function fetchMyEducationInstitutions(token: string) {
  return apiReq<{ institutions: EducationInstitutionDTO[] }>(
    '/api/education/my/list',
    {},
    token
  );
}

export function createEducationInstitutionApi(
  payload: Record<string, unknown>,
  token: string
) {
  return apiReq<{ institution: EducationInstitutionDTO }>(
    '/api/education',
    { method: 'POST', body: JSON.stringify(payload) },
    token
  );
}

export function updateEducationInstitutionApi(
  id: string,
  payload: Record<string, unknown>,
  token: string
) {
  return apiReq<{ institution: EducationInstitutionDTO }>(
    `/api/education/${encodeURIComponent(id)}`,
    { method: 'PUT', body: JSON.stringify(payload) },
    token
  );
}

// ─── Accommodation & Booking API ──────────────────────────────────────────────

export function fetchAccommodations(params?: {
  category?: string;
  subcategory?: string;
  town?: string;
  search?: string;
}) {
  const qs = new URLSearchParams();
  if (params?.category) qs.set('category', params.category);
  if (params?.subcategory) qs.set('subcategory', params.subcategory);
  if (params?.town) qs.set('town', params.town);
  if (params?.search) qs.set('search', params.search);
  const q = qs.toString();
  return apiReq<{ properties: AccommodationDTO[] }>(
    `/api/accommodations${q ? `?${q}` : ''}`
  );
}

export function fetchAccommodationById(id: string) {
  return apiReq<{ property: AccommodationDTO }>(
    `/api/accommodations/${encodeURIComponent(id)}`
  );
}

export function fetchMyAccommodations(token: string) {
  return apiReq<{ properties: AccommodationDTO[] }>(
    '/api/accommodations/my/list',
    {},
    token
  );
}

export function createAccommodationApi(
  payload: Record<string, unknown>,
  token: string
) {
  return apiReq<{ property: AccommodationDTO }>(
    '/api/accommodations',
    { method: 'POST', body: JSON.stringify(payload) },
    token
  );
}

export function updateAccommodationApi(
  id: string,
  payload: Record<string, unknown>,
  token: string
) {
  return apiReq<{ property: AccommodationDTO }>(
    `/api/accommodations/${encodeURIComponent(id)}`,
    { method: 'PUT', body: JSON.stringify(payload) },
    token
  );
}

export function createAccommodationBookingApi(
  propertyId: string,
  payload: {
    roomTypeId: string;
    guestName: string;
    mobileNumber: string;
    whatsappNumber?: string;
    email?: string;
    checkInDate: string;
    checkOutDate: string;
    adults: number;
    children?: number;
    roomCount: number;
    specialRequirements?: string;
  },
  token?: string | null
) {
  return apiReq<{ booking: AccommodationBookingDTO }>(
    `/api/accommodations/${encodeURIComponent(propertyId)}/bookings`,
    { method: 'POST', body: JSON.stringify(payload) },
    token
  );
}

export function fetchMyAccommodationBookings(token: string) {
  return apiReq<{
    incomingOwnerBookings: AccommodationBookingDTO[];
    myGuestBookings: AccommodationBookingDTO[];
  }>('/api/accommodations/my/bookings', {}, token);
}

export function updateAccommodationBookingStatusApi(
  bookingId: string,
  bookingStatus: BookingStatusType,
  token: string
) {
  return apiReq<{ booking: AccommodationBookingDTO }>(
    `/api/accommodations/bookings/${encodeURIComponent(bookingId)}/status`,
    { method: 'PATCH', body: JSON.stringify({ bookingStatus }) },
    token
  );
}
