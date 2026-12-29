import { API_BASE_URL as API_BASE } from '../config/api';
import {
  classifyAppError,
  getUserFriendlyErrorMessage,
  logTechnicalError,
  TaggedApiError,
} from '../utils/errorHandler';

export type ApprovalStatus =
  | 'DRAFT'
  | 'PENDING_APPROVAL'
  | 'APPROVED'
  | 'REJECTED'
  | 'SUSPENDED';

export type CategoryKey =
  | 'shops'
  | 'services'
  | 'transport'
  | 'government'
  | 'trains'
  | 'clubs'
  | 'career';

export const SERVICE_CATEGORIES = [
  'Digital Marketing',
  'Web Development',
  'Graphic Design',
  'Electrical Services',
  'Plumbing',
  'Painting',
  'AC Services',
  'Computer Services',
  'Photography',
  'Event Management',
  'Cleaning Services',
  'Repair Services',
  'Professional Services',
] as const;

export const TRANSPORT_SUBCATEGORIES = [
  'Private Bus',
  'Tourist Bus',
  'Local Bus',
  'Taxi',
  'Auto',
  'Travels',
  'Rental Vehicles',
  'Goods Transport',
  'Other Transport Services',
] as const;

export const WEEK_DAYS = [
  'Daily',
  'Mon',
  'Tue',
  'Wed',
  'Thu',
  'Fri',
  'Sat',
  'Sun',
] as const;

async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
  token?: string | null
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 25000);
  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
      signal: controller.signal,
    });
  } catch (err) {
    clearTimeout(timer);
    logTechnicalError(`CategoryAPI:${path}`, err);
    const info = classifyAppError(err, 'action');
    const wrapped: TaggedApiError = new Error(
      getUserFriendlyErrorMessage(err, 'action')
    );
    wrapped.kind = info.kind === 'validation' ? 'offline' : info.kind;
    throw wrapped;
  }
  clearTimeout(timer);
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) {
    const rawErr: TaggedApiError = new Error(data.error || `Request failed (${res.status})`);
    rawErr.status = res.status;
    logTechnicalError(`CategoryAPI:${path}:${res.status}`, rawErr);
    const info = classifyAppError(rawErr, 'action');
    const friendlyErr: TaggedApiError = new Error(
      info.kind === 'validation'
        ? info.message
        : getUserFriendlyErrorMessage(rawErr, 'action')
    );
    friendlyErr.status = res.status;
    friendlyErr.kind = info.kind;
    throw friendlyErr;
  }
  return data;
}

export interface CategoryProfileSummary {
  id: string;
  ownerId: string;
  categoryKey: CategoryKey;
  title: string;
  district: string | null;
  membershipId: string | null;
  approvalStatus: ApprovalStatus;
  isPublished: boolean;
  rejectionReason: string | null;
  mediaCount: number;
  docCount: number;
  updatedAt: string;
  details: Record<string, unknown> | null;
}

export interface ServiceProfileDTO {
  id: string;
  profileId: string;
  ownerId: string;
  businessName: string;
  serviceCategory: string;
  description: string;
  imageUrl: string | null;
  servicesOffered: string;
  pricing: string | null;
  workingHours: string | null;
  phoneNumber: string | null;
  whatsappNumber: string | null;
  socialLinks: { platform: string; url: string; isVisible: boolean }[];
  district: string | null;
  city: string | null;
  area: string | null;
  fullAddress: string | null;
  mapUrl: string | null;
  isElite: boolean;
  approvalStatus: ApprovalStatus;
  media?: {
    id: string;
    mediaUrl: string;
    mediaType: 'image' | 'video';
    caption: string | null;
  }[];
}

export interface TransportProfileDTO {
  id: string;
  profileId: string;
  ownerId: string;
  businessName: string;
  transportType: string;
  vehicleType: string | null;
  startingLocation: string;
  destination: string;
  intermediateStops: string[];
  routeDescription: string | null;
  departureTime: string | null;
  arrivalTime: string | null;
  operatingDays: string[];
  ticketPrice: string | null;
  bookingContact: string | null;
  whatsappNumber: string | null;
  location: string | null;
  district: string | null;
  vehicleImages: string[];
  routeInfo: string | null;
  isElite: boolean;
  approvalStatus: ApprovalStatus;
  media?: {
    id: string;
    mediaUrl: string;
    mediaType: 'image' | 'video';
    caption: string | null;
  }[];
}

export interface GovernmentDepartmentDTO {
  id: string;
  profileId: string;
  departmentName: string;
  officeName: string;
  departmentCategory: string;
  district: string;
  city: string | null;
  officeAddress: string | null;
  officeDescription: string | null;
  officialPhone: string | null;
  officialEmail: string | null;
  officeTimings: string | null;
  officialWebsite: string | null;
  mapUrl: string | null;
}

export interface GovernmentApplicationDTO {
  id: string;
  ownerId: string;
  applicationName: string;
  departmentName: string;
  description: string;
  eligibilityCriteria: string | null;
  requiredDocuments: string | null;
  applicationFee: string | null;
  startDate: string | null;
  lastDate: string | null;
  officialLink: string;
  instructions: string | null;
  applicationPdfUrl: string | null;
  supportingDocs: string[];
  contactDetails: string | null;
  district: string | null;
  approvalStatus: ApprovalStatus;
  officialSourceUrl: string;
  lastUpdatedAt: string;
}

export interface GovernmentAnnouncementDTO {
  id: string;
  title: string;
  departmentName: string;
  district: string | null;
  summary: string;
  officialSourceUrl: string;
  documentUrl: string | null;
  lastUpdatedAt: string;
}

export interface TrainStationDTO {
  id?: string;
  stationName: string;
  arrivalTime?: string | null;
  departureTime?: string | null;
  stopOrder?: number;
}

export interface TrainScheduleDTO {
  id: string;
  ownerId: string;
  trainName: string;
  trainNumber: string;
  trainType: string;
  district: string;
  startingStation: string;
  destinationStation: string;
  departureTime: string;
  arrivalTime: string;
  operatingDays: string[];
  platformNumber: string | null;
  schedulePdfUrl: string | null;
  officialSourceUrl: string | null;
  contributorName: string | null;
  verificationStatus: 'VERIFIED' | 'PENDING_VERIFICATION' | 'UNVERIFIED';
  approvalStatus: ApprovalStatus;
  lastUpdatedAt: string;
  stations: TrainStationDTO[];
}

export async function fetchMyPermissions(token: string) {
  return apiRequest<{
    role: string;
    assignedCategories: string[];
    assignedDistricts: string[];
    subscriptions: Record<string, unknown>[];
  }>('/api/my/permissions', { method: 'GET' }, token);
}

export async function fetchMyProfiles(token: string) {
  return apiRequest<{
    profiles: CategoryProfileSummary[];
    shops: Record<string, unknown>[];
    trains: TrainScheduleDTO[];
    govApps: GovernmentApplicationDTO[];
  }>('/api/my/profiles', { method: 'GET' }, token);
}

export async function createCategoryProfile(
  payload: Record<string, unknown>,
  token: string
) {
  return apiRequest<{ id: string; approvalStatus: ApprovalStatus }>(
    '/api/profiles',
    { method: 'POST', body: JSON.stringify(payload) },
    token
  );
}

export async function updateCategoryProfile(
  profileId: string,
  payload: Record<string, unknown>,
  token: string
) {
  return apiRequest<{ updated: boolean; approvalStatus: ApprovalStatus }>(
    `/api/profiles/${encodeURIComponent(profileId)}`,
    { method: 'PUT', body: JSON.stringify(payload) },
    token
  );
}

export async function submitCategoryProfile(profileId: string, token: string) {
  return apiRequest<{ id: string; approvalStatus: ApprovalStatus }>(
    `/api/profiles/${encodeURIComponent(profileId)}/submit`,
    { method: 'POST' },
    token
  );
}

export async function deleteCategoryProfile(profileId: string, token: string) {
  return apiRequest<{ deleted: boolean }>(
    `/api/profiles/${encodeURIComponent(profileId)}`,
    { method: 'DELETE' },
    token
  );
}

export async function uploadProfileMedia(
  profileId: string,
  payload: { mediaUrl: string; mediaType: 'image' | 'video'; caption?: string },
  token: string
) {
  return apiRequest<{ id: string; mediaUrl: string; mediaType: string }>(
    `/api/profiles/${encodeURIComponent(profileId)}/media`,
    { method: 'POST', body: JSON.stringify(payload) },
    token
  );
}

export async function deleteProfileMedia(
  profileId: string,
  mediaId: string,
  token: string
) {
  return apiRequest<{ deleted: boolean }>(
    `/api/profiles/${encodeURIComponent(profileId)}/media/${encodeURIComponent(mediaId)}`,
    { method: 'DELETE' },
    token
  );
}

export async function fetchServices(params?: {
  district?: string;
  serviceCategory?: string;
  search?: string;
}) {
  const qs = new URLSearchParams();
  if (params?.district) qs.set('district', params.district);
  if (params?.serviceCategory) qs.set('serviceCategory', params.serviceCategory);
  if (params?.search) qs.set('search', params.search);
  const query = qs.toString() ? `?${qs.toString()}` : '';
  return apiRequest<{ services: ServiceProfileDTO[] }>(`/api/services${query}`);
}

export async function fetchServiceDetail(profileId: string, token?: string | null) {
  return apiRequest<{ service: ServiceProfileDTO }>(
    `/api/services/${encodeURIComponent(profileId)}`,
    { method: 'GET' },
    token
  );
}

export async function fetchTransports(params?: {
  district?: string;
  transportType?: string;
  search?: string;
}) {
  const qs = new URLSearchParams();
  if (params?.district) qs.set('district', params.district);
  if (params?.transportType) qs.set('transportType', params.transportType);
  if (params?.search) qs.set('search', params.search);
  const query = qs.toString() ? `?${qs.toString()}` : '';
  return apiRequest<{ transports: TransportProfileDTO[] }>(`/api/transport${query}`);
}

export async function fetchTransportDetail(
  profileId: string,
  token?: string | null
) {
  return apiRequest<{ transport: TransportProfileDTO }>(
    `/api/transport/${encodeURIComponent(profileId)}`,
    { method: 'GET' },
    token
  );
}

export async function fetchGovDepartments(district?: string) {
  const query = district ? `?district=${encodeURIComponent(district)}` : '';
  return apiRequest<{ departments: GovernmentDepartmentDTO[] }>(
    `/api/government/departments${query}`
  );
}

export async function fetchGovApplications(params?: {
  district?: string;
  department?: string;
  search?: string;
}) {
  const qs = new URLSearchParams();
  if (params?.district) qs.set('district', params.district);
  if (params?.department) qs.set('department', params.department);
  if (params?.search) qs.set('search', params.search);
  const query = qs.toString() ? `?${qs.toString()}` : '';
  return apiRequest<{ applications: GovernmentApplicationDTO[] }>(
    `/api/government/applications${query}`
  );
}

export async function createGovApplication(
  payload: Record<string, unknown>,
  token: string
) {
  return apiRequest<{ id: string; approvalStatus: ApprovalStatus }>(
    '/api/government/applications',
    { method: 'POST', body: JSON.stringify(payload) },
    token
  );
}

export async function fetchGovAnnouncements(district?: string) {
  const query = district ? `?district=${encodeURIComponent(district)}` : '';
  return apiRequest<{ announcements: GovernmentAnnouncementDTO[] }>(
    `/api/government/announcements${query}`
  );
}

export async function fetchTrains(params?: {
  district?: string;
  station?: string;
  destination?: string;
  day?: string;
  search?: string;
}) {
  const qs = new URLSearchParams();
  if (params?.district) qs.set('district', params.district);
  if (params?.station) qs.set('station', params.station);
  if (params?.destination) qs.set('destination', params.destination);
  if (params?.day) qs.set('day', params.day);
  if (params?.search) qs.set('search', params.search);
  const query = qs.toString() ? `?${qs.toString()}` : '';
  return apiRequest<{ trains: TrainScheduleDTO[] }>(`/api/trains${query}`);
}

export async function createTrainSchedule(
  payload: Record<string, unknown>,
  token: string
) {
  return apiRequest<{
    id: string;
    approvalStatus: ApprovalStatus;
    verificationStatus: string;
  }>('/api/trains', { method: 'POST', body: JSON.stringify(payload) }, token);
}
