import { API_BASE_URL as API_BASE } from '../config/api';

export interface EventProviderDTO {
  id: string;
  ownerId: string;
  eventCategory: string;
  eventSubcategory: string;
  providerName: string;
  logo: string | null;
  coverImage: string | null;
  description: string;
  address: string;
  town: string;
  district: string;
  providerInformation: Record<string, unknown>;
  categorySpecificInformation: Record<string, string>;
  services: string[];
  packages: string[];
  gallery: string[];
  availability: Record<string, unknown>;
  contactInformation: Record<string, string>;
  socialMedia: Record<string, string>;
  approvalStatus: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface EventBookingDTO {
  id: string;
  providerId: string;
  providerName?: string;
  ownerId: string;
  customerUserId: string | null;
  bookingKind: string;
  customerInformation: Record<string, string>;
  eventDetails: Record<string, string>;
  eventDate: string;
  endDate: string;
  bookingStatus: 'Pending' | 'Confirmed' | 'Rejected' | 'Cancelled' | 'Completed';
  createdAt: string;
}

export interface REBusinessDTO {
  id: string;
  ownerId: string;
  mainSection: 'real_estate' | 'construction';
  category: string;
  subcategory: string;
  companyName: string;
  logo: string | null;
  coverImage: string | null;
  establishedYear: string;
  description: string;
  address: string;
  town: string;
  district: string;
  pinCode: string;
  companyInformation: Record<string, unknown>;
  categorySpecificInformation: Record<string, string>;
  services: string[];
  projects: string[];
  gallery: string[];
  contactInformation: Record<string, string>;
  socialMedia: Record<string, string>;
  approvalStatus: string;
  isActive: boolean;
  createdAt: string;
}

export interface PropertyListingDTO {
  id: string;
  businessId: string;
  companyName?: string;
  ownerId: string;
  propertyTitle: string;
  propertyType: string;
  listingCategory: 'Sale' | 'Rent' | 'Lease';
  description: string;
  priceInr: number;
  propertyDetails: Record<string, unknown>;
  images: string[];
  town: string;
  district: string;
  address: string;
  approvalStatus: string;
  isActive: boolean;
  createdAt: string;
}

export interface REEnquiryDTO {
  id: string;
  businessId: string;
  companyName?: string;
  propertyId: string | null;
  ownerId: string;
  enquiryKind: string;
  customerInformation: Record<string, string>;
  enquiryDetails: Record<string, string>;
  enquiryStatus: string;
  createdAt: string;
}

async function req<T>(path: string, options: RequestInit = {}, token?: string | null): Promise<T> {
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

// ─── Events API ───────────────────────────────────────────────────────────────

export function fetchEventProviders(params?: {
  eventCategory?: string;
  eventSubcategory?: string;
  town?: string;
  search?: string;
}) {
  const qs = new URLSearchParams();
  if (params?.eventCategory) qs.set('eventCategory', params.eventCategory);
  if (params?.eventSubcategory) qs.set('eventSubcategory', params.eventSubcategory);
  if (params?.town) qs.set('town', params.town);
  if (params?.search) qs.set('search', params.search);
  const q = qs.toString();
  return req<{ providers: EventProviderDTO[] }>(`/api/events${q ? `?${q}` : ''}`);
}

export function fetchEventProviderById(id: string) {
  return req<{ provider: EventProviderDTO }>(`/api/events/${encodeURIComponent(id)}`);
}

export function fetchMyEventProviders(token: string) {
  return req<{ providers: EventProviderDTO[] }>('/api/events/my/list', {}, token);
}

export function createEventProviderApi(payload: Record<string, unknown>, token: string) {
  return req<{ provider: EventProviderDTO }>('/api/events', { method: 'POST', body: JSON.stringify(payload) }, token);
}

export function updateEventProviderApi(id: string, payload: Record<string, unknown>, token: string) {
  return req<{ provider: EventProviderDTO }>(`/api/events/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(payload) }, token);
}

export function createEventBookingApi(providerId: string, payload: Record<string, unknown>, token?: string | null) {
  return req<{ booking: EventBookingDTO }>(`/api/events/${encodeURIComponent(providerId)}/bookings`, { method: 'POST', body: JSON.stringify(payload) }, token);
}

export function fetchMyEventBookings(token: string) {
  return req<{ incomingBookings: EventBookingDTO[]; myBookings: EventBookingDTO[] }>('/api/events/my/bookings', {}, token);
}

export function updateEventBookingStatusApi(bookingId: string, bookingStatus: string, token: string) {
  return req<{ booking: EventBookingDTO }>(`/api/events/bookings/${encodeURIComponent(bookingId)}/status`, { method: 'PATCH', body: JSON.stringify({ bookingStatus }) }, token);
}

// ─── Real Estate & Construction API ───────────────────────────────────────────

export function fetchREBusinesses(params?: {
  mainSection?: string;
  subcategory?: string;
  town?: string;
  search?: string;
}) {
  const qs = new URLSearchParams();
  if (params?.mainSection) qs.set('mainSection', params.mainSection);
  if (params?.subcategory) qs.set('subcategory', params.subcategory);
  if (params?.town) qs.set('town', params.town);
  if (params?.search) qs.set('search', params.search);
  const q = qs.toString();
  return req<{ businesses: REBusinessDTO[] }>(`/api/real-estate${q ? `?${q}` : ''}`);
}

export function fetchPropertyListingsApi(params?: {
  propertyType?: string;
  listingCategory?: string;
  town?: string;
  minPrice?: number;
  maxPrice?: number;
  search?: string;
}) {
  const qs = new URLSearchParams();
  if (params?.propertyType) qs.set('propertyType', params.propertyType);
  if (params?.listingCategory) qs.set('listingCategory', params.listingCategory);
  if (params?.town) qs.set('town', params.town);
  if (params?.minPrice) qs.set('minPrice', String(params.minPrice));
  if (params?.maxPrice) qs.set('maxPrice', String(params.maxPrice));
  if (params?.search) qs.set('search', params.search);
  const q = qs.toString();
  return req<{ properties: PropertyListingDTO[] }>(`/api/real-estate/properties${q ? `?${q}` : ''}`);
}

export function fetchREBusinessById(id: string) {
  return req<{ business: REBusinessDTO; properties: PropertyListingDTO[] }>(`/api/real-estate/${encodeURIComponent(id)}`);
}

export function fetchMyREBusinesses(token: string) {
  return req<{ businesses: REBusinessDTO[] }>('/api/real-estate/my/list', {}, token);
}

export function fetchMyREEnquiries(token: string) {
  return req<{ enquiries: REEnquiryDTO[] }>('/api/real-estate/my/enquiries', {}, token);
}

export function createREBusinessApi(payload: Record<string, unknown>, token: string) {
  return req<{ business: REBusinessDTO }>('/api/real-estate', { method: 'POST', body: JSON.stringify(payload) }, token);
}

export function updateREBusinessApi(id: string, payload: Record<string, unknown>, token: string) {
  return req<{ business: REBusinessDTO }>(`/api/real-estate/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(payload) }, token);
}

export function createPropertyListingApi(businessId: string, payload: Record<string, unknown>, token: string) {
  return req<{ property: PropertyListingDTO }>(`/api/real-estate/${encodeURIComponent(businessId)}/properties`, { method: 'POST', body: JSON.stringify(payload) }, token);
}

export function createREEnquiryApi(businessId: string, payload: Record<string, unknown>, token?: string | null) {
  return req<{ enquiry: REEnquiryDTO }>(`/api/real-estate/${encodeURIComponent(businessId)}/enquiries`, { method: 'POST', body: JSON.stringify(payload) }, token);
}
