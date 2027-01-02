import { API_BASE_URL as API_BASE } from '../config/api';
import {
  CLUB_TYPE_NAMES_47,
  ClubAchievementItem,
  ClubActivityItem,
  ClubDynamicFieldDef,
} from '../data/clubTypesConfig';

export type ClubRegistrationStatus =
  | 'DRAFT'
  | 'PENDING_PAYMENT'
  | 'PENDING_APPROVAL'
  | 'APPROVED'
  | 'REJECTED'
  | 'SUSPENDED';

export type ClubPaymentStatus = 'UNPAID' | 'PENDING' | 'PAID' | 'FAILED';

export interface ClubTypeDTO {
  id: string;
  name: string;
  normalizedName: string;
  icon: string;
  groupLabel?: string;
  approvalStatus: string;
  isVisible: number;
  isActive: number;
  clubCount?: number;
  dynamicFields?: ClubDynamicFieldDef[];
}

export interface ClubDTO {
  id: string;
  ownerUserId: string;
  clubName: string;
  logo: string | null;
  coverImage?: string | null;
  clubTypeId: string | null;
  clubTypeName: string;
  clubTypeIcon: string;
  requestedClubType: string;
  description: string;
  district: string;
  town?: string;
  city: string;
  state?: string;
  pinCode?: string;
  locality: string;
  address: string;
  contactPerson: string;
  phone: string;
  whatsapp?: string;
  email: string;
  website: string;
  socialLinks: {
    instagram?: string;
    facebook?: string;
    youtube?: string;
    linkedin?: string;
    x?: string;
    other?: string;
  };
  activities: string;
  membershipInfo: string;
  establishedYear: string;
  media: string[];
  commonInformation?: Record<string, unknown>;
  typeSpecificInformation?: Record<string, string>;
  leadership?: Record<string, string>;
  meetingInformation?: Record<string, string>;
  achievements?: ClubAchievementItem[];
  activitiesList?: ClubActivityItem[];
  contactInformation?: Record<string, string>;
  registrationStatus: ClubRegistrationStatus;
  paymentStatus: ClubPaymentStatus;
  razorpayOrderId: string | null;
  razorpayPaymentId: string | null;
  amountInr: number;
  adminNotes: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ClubPricingDTO {
  planId: string;
  planName: string;
  amountInr: number;
  validityDays: number;
}

export const SUGGESTED_CLUB_TYPES = CLUB_TYPE_NAMES_47;

async function clubRequest<T>(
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
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data as T;
}

export function fetchClubPricing() {
  return clubRequest<{ pricing: ClubPricingDTO }>('/api/clubs/pricing');
}

export function fetchClubCategories() {
  return clubRequest<{ categories: ClubTypeDTO[] }>('/api/clubs/categories');
}

export function fetchClubs(params?: {
  clubTypeId?: string;
  district?: string;
  search?: string;
}) {
  const qs = new URLSearchParams();
  if (params?.clubTypeId) qs.set('clubTypeId', params.clubTypeId);
  if (params?.district) qs.set('district', params.district);
  if (params?.search) qs.set('search', params.search);
  const query = qs.toString();
  return clubRequest<{ clubs: ClubDTO[] }>(
    `/api/clubs${query ? `?${query}` : ''}`
  );
}

export function fetchClubById(id: string, token?: string | null) {
  return clubRequest<{ club: ClubDTO }>(
    `/api/clubs/${encodeURIComponent(id)}`,
    {},
    token
  );
}

export function fetchMyClubs(token: string) {
  return clubRequest<{ clubs: ClubDTO[] }>('/api/my/clubs', {}, token);
}

export interface CreateClubPayload {
  clubName: string;
  logo?: string | null;
  coverImage?: string | null;
  requestedClubType: string;
  clubType?: string;
  description: string;
  district: string;
  town?: string;
  city: string;
  state?: string;
  pinCode?: string;
  locality?: string;
  address: string;
  contactPerson: string;
  phone: string;
  whatsapp?: string;
  email: string;
  website?: string;
  socialLinks?: ClubDTO['socialLinks'];
  activities?: string;
  membershipInfo?: string;
  establishedYear?: string;
  media?: string[];
  commonInformation?: Record<string, unknown>;
  typeSpecificInformation?: Record<string, string>;
  leadership?: Record<string, string>;
  meetingInformation?: Record<string, string>;
  achievements?: ClubAchievementItem[];
  activitiesList?: ClubActivityItem[];
  contactInformation?: Record<string, string>;
}

export function createClub(payload: CreateClubPayload, token: string) {
  return clubRequest<{ club: ClubDTO; pricing: ClubPricingDTO }>(
    '/api/clubs',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
    token
  );
}

export function updateClub(
  id: string,
  payload: Partial<CreateClubPayload>,
  token: string
) {
  return clubRequest<{ club: ClubDTO }>(
    `/api/clubs/${encodeURIComponent(id)}`,
    {
      method: 'PUT',
      body: JSON.stringify(payload),
    },
    token
  );
}

export function checkoutClubRegistration(id: string, token: string) {
  return clubRequest<{
    razorpayConfigured: boolean;
    razorpayKeyId: string;
    razorpayOrderId: string;
    amountInr: number;
    planName: string;
  }>(
    `/api/clubs/${encodeURIComponent(id)}/checkout`,
    { method: 'POST' },
    token
  );
}

export function verifyClubPayment(
  id: string,
  payload: {
    razorpayOrderId: string;
    razorpayPaymentId: string;
    razorpaySignature: string;
  },
  token: string
) {
  return clubRequest<{
    verified: boolean;
    alreadyProcessed?: boolean;
    club: ClubDTO;
  }>(
    `/api/clubs/${encodeURIComponent(id)}/verify-payment`,
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
    token
  );
}
