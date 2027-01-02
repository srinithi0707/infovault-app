import { API_BASE_URL } from '../config/api';
import {
  classifyAppError,
  getUserFriendlyErrorMessage,
  logTechnicalError,
  TaggedApiError,
} from '../utils/errorHandler';

export interface BackendUser {
  id: string;
  fullName: string;
  phoneNumber: string;
  username: string;
  preferredLanguage: 'en' | 'ta';
  accountStatus: string;
  hasBusinessProfile?: boolean;
  hasPortfolioProfile?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export type PublicationStatus =
  | 'DRAFT'
  | 'PENDING'
  | 'PUBLISHED'
  | 'REJECTED'
  | 'INACTIVE';

export interface BackendBusinessProfile {
  id: string;
  userId: string;
  businessName: string;
  businessCategory: string;
  category: string;
  subCategory?: string | null;
  description: string;
  contactNumber: string;
  whatsappNumber?: string | null;
  email?: string | null;
  address?: string | null;
  district: string;
  locality?: string | null;
  profileImage?: string | null;
  galleryImages?: string[];
  portfolioVideos?: string[];
  socialLinks?: Record<string, string> | null;
  dynamicFields?: Record<string, unknown> | null;
  publicationStatus: PublicationStatus;
  publishedAt?: string | null;
  averageRating?: number;
  reviewCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface BackendPortfolioProfile {
  id: string;
  userId: string;
  portfolioType?: 'professional' | 'student';
  fullName: string;
  profession: string;
  category: string;
  subCategory?: string | null;
  description: string;
  contactNumber: string;
  whatsappNumber?: string | null;
  email?: string | null;
  location: string;
  district: string;
  locality?: string | null;
  profileImage?: string | null;
  portfolioDetails?: {
    age?: string;
    expectedSalary?: string;
    careerObjective?: string;
    professionalDescription?: string;
    skills?: string[];
    additionalSkills?: string[];
    specialization?: string;
    experience?: string;
    experienceYears?: string;
    experienceSummary?: string;
    education?: string;
    educationInstitution?: string;
    educationYear?: string;
    certificates?: string[];
    socialLinks?: Record<string, string>;
    resumeUrl?: string | null;
    resumeFileName?: string | null;
    projects?: {
      name: string;
      imageUrl?: string | null;
      websiteUrl?: string | null;
      description?: string | null;
    }[];
    subProfileType?: string;
    posts?: {
      id: string;
      imageUrl: string;
      caption: string;
      width?: number;
      height?: number;
      createdAt: string;
      updatedAt?: string;
    }[];
    customFields?: Record<string, unknown>;
    [key: string]: unknown;
  } | null;
  dynamicFields?: Record<string, unknown> | null;
  publicationStatus: PublicationStatus;
  publishedAt?: string | null;
  averageRating?: number;
  reviewCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface AccountHistoryItem {
  id: string;
  activityType: string;
  activityDescription: string;
  createdAt: string;
}

let tokenRefresher: (() => Promise<string | null>) | null = null;
const READ_CACHE_TTL_MS = 60_000;
const readCache = new Map<string, { expiresAt: number; data: unknown }>();

const inFlightGet = new Map<string, Promise<unknown>>();

export function clearApiReadCache() {
  readCache.clear();
  inFlightGet.clear();
}

async function cachedGetJson<T>(path: string): Promise<T> {
  const hit = readCache.get(path);
  if (hit && Date.now() <= hit.expiresAt) {
    return hit.data as T;
  }
  const existing = inFlightGet.get(path);
  if (existing) {
    return existing as Promise<T>;
  }
  const job = requestJson<T>(path)
    .then((data) => {
      readCache.set(path, { expiresAt: Date.now() + READ_CACHE_TTL_MS, data });
      return data;
    })
    .finally(() => {
      inFlightGet.delete(path);
    });
  inFlightGet.set(path, job);
  return job;
}

export function setApiTokenRefresher(fn: (() => Promise<string | null>) | null) {
  tokenRefresher = fn;
}

async function requestJson<T>(
  path: string,
  options: RequestInit = {},
  token?: string | null,
  retried = false,
  gatewayAttempt = 0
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
    res = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers,
      signal: controller.signal,
    });
  } catch (err) {
    clearTimeout(timer);
    logTechnicalError(`API:${path}`, err);
    if ((err as Error)?.name === 'AbortError') {
      const timeoutErr: TaggedApiError = new Error(
        getUserFriendlyErrorMessage(new Error('Request timed out'), 'action')
      );
      timeoutErr.kind = 'server';
      throw timeoutErr;
    }
    const info = classifyAppError(err, 'action');
    const wrapped: TaggedApiError = new Error(
      getUserFriendlyErrorMessage(err, 'action')
    );
    wrapped.kind = info.kind === 'validation' ? 'offline' : info.kind;
    throw wrapped;
  }
  clearTimeout(timer);

  const method = (options.method || 'GET').toUpperCase();
  const isRetryableTransient =
    (res.status === 502 || res.status === 503 || res.status === 504) &&
    (method === 'GET' || path.startsWith('/api/auth/refresh')) &&
    gatewayAttempt < 2;
  if (isRetryableTransient) {
    const delayMs = 1500 * (gatewayAttempt + 1);
    await new Promise((resolve) => setTimeout(resolve, delayMs));
    return requestJson<T>(path, options, token, retried, gatewayAttempt + 1);
  }

  if (
    res.status === 401 &&
    token &&
    !retried &&
    tokenRefresher &&
    !path.startsWith('/api/auth/refresh') &&
    !path.startsWith('/api/auth/login') &&
    !path.startsWith('/api/auth/register')
  ) {
    const nextToken = await tokenRefresher().catch(() => null);
    if (nextToken) {
      return requestJson<T>(path, options, nextToken, true);
    }
  }

  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    const rawMsg = body?.error || body?.message || `Request failed (${res.status})`;
    const rawErr: TaggedApiError = new Error(rawMsg);
    rawErr.status = res.status;
    rawErr.code = body?.code;
    if (res.status !== 401) {
      logTechnicalError(`API:${path}:${res.status}`, rawErr);
    }

    const info = classifyAppError(rawErr, 'action');
    const friendlyErr: TaggedApiError = new Error(
      info.kind === 'validation'
        ? info.message
        : getUserFriendlyErrorMessage(rawErr, 'action')
    );
    friendlyErr.status = res.status;
    friendlyErr.code = body?.code;
    friendlyErr.kind = info.kind;
    throw friendlyErr;
  }
  return body as T;
}

// ============================================================================
// Auth APIs
// ============================================================================

export interface AuthResponse {
  user: BackendUser;
  accessToken: string;
  refreshToken: string;
  expiresAt: string;
}

export function registerApi(payload: {
  fullName: string;
  phoneNumber: string;
  username: string;
  password: string;
  confirmPassword: string;
}) {
  return requestJson<AuthResponse>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function loginApi(payload: { identifier: string; password: string }) {
  return requestJson<AuthResponse>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function refreshTokenApi(refreshToken: string) {
  return requestJson<AuthResponse>('/api/auth/refresh', {
    method: 'POST',
    body: JSON.stringify({ refreshToken }),
  });
}

export function logoutApi(token: string, refreshToken?: string | null) {
  return requestJson<{ ok: boolean }>(
    '/api/auth/logout',
    {
      method: 'POST',
      body: JSON.stringify({ refreshToken: refreshToken || undefined }),
    },
    token
  );
}

export function getMeApi(token: string) {
  return requestJson<{ user: BackendUser }>('/api/auth/me', {}, token);
}

export function updateLanguageApi(
  preferredLanguage: 'en' | 'ta',
  token: string
) {
  return requestJson<{ user: BackendUser }>(
    '/api/auth/language',
    {
      method: 'PATCH',
      body: JSON.stringify({ preferredLanguage }),
    },
    token
  );
}

// ============================================================================
// Business Profile APIs (1 per user)
// ============================================================================

export function getMyBusinessProfileApi(token: string) {
  return requestJson<{ businessProfile: BackendBusinessProfile | null }>(
    '/api/business-profile/me',
    {},
    token
  );
}

export function createBusinessProfileApi(
  payload: Partial<BackendBusinessProfile>,
  token: string
) {
  clearApiReadCache();
  return requestJson<{ businessProfile: BackendBusinessProfile }>(
    '/api/business-profile',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
    token
  );
}

export function updateMyBusinessProfileApi(
  payload: Partial<BackendBusinessProfile>,
  token: string
) {
  clearApiReadCache();
  return requestJson<{ businessProfile: BackendBusinessProfile }>(
    '/api/business-profile/me',
    {
      method: 'PUT',
      body: JSON.stringify(payload),
    },
    token
  );
}

export function getPublicBusinessProfileApi(id: string) {
  return requestJson<{ businessProfile: BackendBusinessProfile }>(
    `/api/business-profile/${encodeURIComponent(id)}`
  );
}

export function deleteBusinessProfileApi(id: string, token: string) {
  clearApiReadCache();
  return requestJson<{ deleted: boolean; id: string }>(
    `/api/business-profile/${encodeURIComponent(id)}`,
    { method: 'DELETE' },
    token
  );
}

// ============================================================================
// Portfolio Profile APIs (1 per user)
// ============================================================================

export function getMyPortfolioProfileApi(token: string) {
  return requestJson<{ portfolioProfile: BackendPortfolioProfile | null }>(
    '/api/portfolio-profile/me',
    {},
    token
  );
}

export function createPortfolioProfileApi(
  payload: Partial<BackendPortfolioProfile>,
  token: string
) {
  return requestJson<{ portfolioProfile: BackendPortfolioProfile }>(
    '/api/portfolio-profile',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
    token
  );
}

export function updateMyPortfolioProfileApi(
  payload: Partial<BackendPortfolioProfile>,
  token: string
) {
  return requestJson<{ portfolioProfile: BackendPortfolioProfile }>(
    '/api/portfolio-profile/me',
    {
      method: 'PUT',
      body: JSON.stringify(payload),
    },
    token
  );
}

export function getPublicPortfolioProfileApi(id: string) {
  return requestJson<{ portfolioProfile: BackendPortfolioProfile }>(
    `/api/portfolio-profile/${encodeURIComponent(id)}`
  );
}

export function deletePortfolioProfileApi(id: string, token: string) {
  clearApiReadCache();
  return requestJson<{ deleted: boolean; id: string }>(
    `/api/portfolio-profile/${encodeURIComponent(id)}`,
    { method: 'DELETE' },
    token
  );
}

// ============================================================================
// Account History API
// ============================================================================

export function getAccountHistoryApi(token: string) {
  return requestJson<{ history: AccountHistoryItem[] }>(
    '/api/account-history',
    {},
    token
  );
}

// ============================================================================
// AWS S3 Upload API
// ============================================================================

export async function uploadImageApi(
  asset: {
    uri: string;
    base64?: string | null;
    fileName?: string | null;
    mimeType?: string | null;
  },
  folder: 'business-profiles' | 'portfolio-profiles' | 'documents',
  token: string,
  retried = false
): Promise<{ key: string; url: string }> {
  const fileName = asset.fileName || `upload_${Date.now()}.jpg`;
  const rawMime = (asset.mimeType || '').trim().toLowerCase();
  const mimeType =
    !rawMime || rawMime === 'image' || rawMime === 'image/*'
      ? 'image/jpeg'
      : rawMime === 'image/jpg'
        ? 'image/jpeg'
        : rawMime;

  let dataUri = '';
  if (asset.base64) {
    dataUri = `data:${mimeType};base64,${asset.base64}`;
  } else if (asset.uri.startsWith('data:')) {
    dataUri = asset.uri;
  } else {
    const blobRes = await fetch(asset.uri);
    const blob = await blobRes.blob();
    dataUri = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () =>
        typeof reader.result === 'string'
          ? resolve(reader.result)
          : reject(new Error('Failed to read image data'));
      reader.onerror = () => reject(new Error('Failed to read image data'));
      reader.readAsDataURL(blob);
    });
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 30000);
  let res: Response;
  try {
    res = await fetch(`${API_BASE_URL}/api/uploads/image`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        dataUri,
        fileName,
        mimeType,
        folder,
      }),
      signal: controller.signal,
    });
  } catch (err) {
    clearTimeout(timer);
    if ((err as Error)?.name === 'AbortError') {
      throw new Error('Image upload timed out. Please try a smaller image.');
    }
    throw err;
  }
  clearTimeout(timer);

  if (res.status === 401 && !retried && tokenRefresher) {
    const nextToken = await tokenRefresher().catch(() => null);
    if (nextToken) {
      return uploadImageApi(asset, folder, nextToken, true);
    }
  }

  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(body?.error || 'Image upload failed');
  }
  return body as { key: string; url: string };
}

// ============================================================================
// Dynamic Home Page APIs
// ============================================================================

export interface HomeQuery {
  page?: number;
  limit?: number;
  category?: string;
  subCategory?: string;
  district?: string;
  locality?: string;
  search?: string;
  sort?: 'ranked' | 'latest';
}

function toQueryString(q: HomeQuery): string {
  const params = new URLSearchParams();
  if (q.page) params.set('page', String(q.page));
  if (q.limit) params.set('limit', String(q.limit));
  if (q.category) params.set('category', q.category);
  if (q.subCategory) params.set('subCategory', q.subCategory);
  if (q.district) params.set('district', q.district);
  if (q.locality) params.set('locality', q.locality);
  if (q.search) params.set('search', q.search);
  if (q.sort) params.set('sort', q.sort);
  const str = params.toString();
  return str ? `?${str}` : '';
}

export function fetchHomeFeedApi(query: { district?: string; search?: string } = {}) {
  return cachedGetJson<{
    shops: BackendBusinessProfile[];
    services: BackendBusinessProfile[];
    transports: BackendBusinessProfile[];
  }>(`/api/home/feed${toQueryString(query)}`);
}

export function fetchHomeBusinessesApi(query: HomeQuery = {}) {
  return cachedGetJson<{
    businesses: BackendBusinessProfile[];
    pagination: { page: number; limit: number; total: number; totalPages: number };
  }>(`/api/home/businesses${toQueryString(query)}`);
}

export function fetchHomePortfoliosApi(query: HomeQuery = {}) {
  return cachedGetJson<{
    portfolios: BackendPortfolioProfile[];
    pagination: { page: number; limit: number; total: number; totalPages: number };
  }>(`/api/home/portfolios${toQueryString(query)}`);
}

export function fetchHomeByCategoryApi(categoryId: string, query: HomeQuery = {}) {
  return cachedGetJson<{
    categoryId: string;
    type: 'business' | 'portfolio';
    businesses: BackendBusinessProfile[];
    portfolios: BackendPortfolioProfile[];
    pagination?: { page: number; limit: number; total: number; totalPages: number };
  }>(`/api/home/categories/${encodeURIComponent(categoryId)}${toQueryString(query)}`);
}

export function searchHomeApi(query: HomeQuery = {}) {
  return requestJson<{
    businesses: BackendBusinessProfile[];
    portfolios: BackendPortfolioProfile[];
  }>(`/api/home/search${toQueryString(query)}`);
}

// ============================================================================
// Career Hub Posters API
// ============================================================================

export interface BackendCareerPoster {
  id: string;
  userId: string;
  title: string;
  description: string;
  district: string;
  imageUrl: string;
  createdAt: string;
  updatedAt: string;
  user?: {
    id: string;
    fullName: string;
    username: string;
  };
}

export function fetchPostersApi(district?: string) {
  const qs =
    district && district !== 'ALL' && district !== 'All Tamil Nadu'
      ? `?district=${encodeURIComponent(district)}`
      : '';
  return requestJson<{ posters: BackendCareerPoster[] }>(`/api/posters${qs}`);
}

export function createPosterApi(
  payload: {
    title: string;
    description: string;
    district: string;
    imageUrl: string;
    width?: number;
    height?: number;
  },
  token: string
) {
  return requestJson<{ poster: BackendCareerPoster }>(
    '/api/posters',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
    token
  );
}

export function updatePosterApi(
  id: string,
  payload: Partial<{
    title: string;
    description: string;
    district: string;
    imageUrl: string;
    width?: number;
    height?: number;
  }>,
  token: string
) {
  return requestJson<{ poster: BackendCareerPoster }>(
    `/api/posters/${encodeURIComponent(id)}`,
    {
      method: 'PATCH',
      body: JSON.stringify(payload),
    },
    token
  );
}

export function deletePosterApi(id: string, token: string) {
  return requestJson<{ deletedId: string }>(
    `/api/posters/${encodeURIComponent(id)}`,
    {
      method: 'DELETE',
    },
    token
  );
}

// ============================================================================
// Multi-Profile & Dynamic Form Builder APIs
// ============================================================================

export function getMyBusinessProfilesApi(token: string) {
  return requestJson<{ businessProfiles: BackendBusinessProfile[] }>(
    '/api/business-profile/my-list',
    {},
    token
  );
}

export function updateBusinessProfileByIdApi(
  id: string,
  payload: Partial<BackendBusinessProfile>,
  token: string
) {
  return requestJson<{ businessProfile: BackendBusinessProfile }>(
    `/api/business-profile/${encodeURIComponent(id)}`,
    {
      method: 'PUT',
      body: JSON.stringify(payload),
    },
    token
  );
}

export function getMyPortfolioProfilesApi(token: string) {
  return requestJson<{ portfolioProfiles: BackendPortfolioProfile[] }>(
    '/api/portfolio-profile/my-list',
    {},
    token
  );
}

export function updatePortfolioProfileByIdApi(
  id: string,
  payload: Partial<BackendPortfolioProfile>,
  token: string
) {
  return requestJson<{ portfolioProfile: BackendPortfolioProfile }>(
    `/api/portfolio-profile/${encodeURIComponent(id)}`,
    {
      method: 'PUT',
      body: JSON.stringify(payload),
    },
    token
  );
}

export function addPortfolioPostApi(
  profileId: string,
  payload: { imageUrl: string; caption: string; width?: number; height?: number },
  token: string
) {
  return requestJson<{
    post: NonNullable<NonNullable<BackendPortfolioProfile['portfolioDetails']>['posts']>[number];
    portfolioProfile: BackendPortfolioProfile;
  }>(
    `/api/portfolio-profile/${encodeURIComponent(profileId)}/posts`,
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
    token
  );
}

export function updatePortfolioPostApi(
  profileId: string,
  postId: string,
  payload: Partial<{ imageUrl: string; caption: string; width?: number; height?: number }>,
  token: string
) {
  return requestJson<{
    post: NonNullable<NonNullable<BackendPortfolioProfile['portfolioDetails']>['posts']>[number];
    portfolioProfile: BackendPortfolioProfile;
  }>(
    `/api/portfolio-profile/${encodeURIComponent(profileId)}/posts/${encodeURIComponent(postId)}`,
    {
      method: 'PATCH',
      body: JSON.stringify(payload),
    },
    token
  );
}

export function deletePortfolioPostApi(profileId: string, postId: string, token: string) {
  return requestJson<{ deletedPostId: string; portfolioProfile: BackendPortfolioProfile }>(
    `/api/portfolio-profile/${encodeURIComponent(profileId)}/posts/${encodeURIComponent(postId)}`,
    { method: 'DELETE' },
    token
  );
}

export type DynamicFieldType =
  | 'text'
  | 'number'
  | 'dropdown'
  | 'multiselect'
  | 'checkbox'
  | 'date'
  | 'image'
  | 'video'
  | 'project'
  | 'location'
  | 'social'
  | 'price'
  | 'textarea';

export interface DynamicSubcategoryDTO {
  id: string;
  categoryId: string;
  key: string;
  name: string;
  description?: string | null;
  isCustom: boolean;
  approvalStatus: string;
  sortOrder: number;
}

export interface DynamicCategoryTreeDTO {
  id: string;
  key: string;
  profileType: 'business' | 'professional' | 'student';
  name: string;
  description?: string | null;
  icon?: string | null;
  isCustom: boolean;
  approvalStatus: string;
  sortOrder: number;
  subcategories: DynamicSubcategoryDTO[];
}

export interface DynamicFormFieldDTO {
  id: string;
  formId: string;
  fieldKey: string;
  label: string;
  fieldType: DynamicFieldType;
  placeholder?: string | null;
  optionsJson?: string[] | null;
  isRequired: boolean;
  isEnabled: boolean;
  sortOrder: number;
}

export interface DynamicFormDefinitionDTO {
  id: string;
  profileType: string;
  categoryKey: string;
  subcategoryKey?: string | null;
  title: string;
  description?: string | null;
  fields: DynamicFormFieldDTO[];
}

export function fetchDynamicCategoriesTreeApi(
  profileType?: 'business' | 'professional' | 'student',
  includePending = false
) {
  const params = new URLSearchParams();
  if (profileType) params.set('profileType', profileType);
  if (includePending) params.set('includePending', 'true');
  const qs = params.toString();
  return requestJson<{ categories: DynamicCategoryTreeDTO[] }>(
    `/api/dynamic-forms/categories${qs ? `?${qs}` : ''}`
  );
}

export function createCustomDynamicCategoryApi(
  payload: {
    profileType: 'business' | 'professional' | 'student' | 'emergency';
    categoryName: string;
    subcategoryName?: string;
    description?: string;
  },
  token: string
) {
  return requestJson<{
    category: DynamicCategoryTreeDTO;
    subcategory: DynamicSubcategoryDTO | null;
  }>(
    '/api/dynamic-forms/custom-category',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
    token
  );
}

export function fetchDynamicFormSchemaApi(
  params: {
    profileType: 'business' | 'professional' | 'student';
    categoryKey: string;
    subcategoryKey?: string | null;
    includeDisabled?: boolean;
  }
) {
  const qs = new URLSearchParams();
  qs.set('profileType', params.profileType);
  qs.set('categoryKey', params.categoryKey);
  if (params.subcategoryKey) qs.set('subcategoryKey', params.subcategoryKey);
  if (params.includeDisabled) qs.set('includeDisabled', 'true');
  return requestJson<{ form: DynamicFormDefinitionDTO; isFallback: boolean }>(
    `/api/dynamic-forms/schema?${qs.toString()}`
  );
}

export function adminCreateDynamicCategoryApi(
  payload: { profileType: 'business' | 'professional' | 'student'; name: string; description?: string },
  token: string
) {
  return requestJson<{ category: DynamicCategoryTreeDTO }>(
    '/api/dynamic-forms/admin/categories',
    { method: 'POST', body: JSON.stringify(payload) },
    token
  );
}

export function adminCreateDynamicSubcategoryApi(
  payload: { categoryId: string; name: string; description?: string },
  token: string
) {
  return requestJson<{ subcategory: DynamicSubcategoryDTO }>(
    '/api/dynamic-forms/admin/subcategories',
    { method: 'POST', body: JSON.stringify(payload) },
    token
  );
}

export function adminAddDynamicFieldApi(
  payload: {
    profileType: 'business' | 'professional' | 'student';
    categoryKey: string;
    subcategoryKey?: string | null;
    label: string;
    fieldType: DynamicFieldType;
    placeholder?: string;
    options?: string[];
    isRequired?: boolean;
  },
  token: string
) {
  return requestJson<{ field: DynamicFormFieldDTO }>(
    '/api/dynamic-forms/admin/fields',
    { method: 'POST', body: JSON.stringify(payload) },
    token
  );
}

export function adminUpdateDynamicFieldApi(
  fieldId: string,
  payload: {
    label?: string;
    fieldType?: DynamicFieldType;
    placeholder?: string | null;
    options?: string[] | null;
    isRequired?: boolean;
    isEnabled?: boolean;
    sortOrder?: number;
  },
  token: string
) {
  return requestJson<{ field: DynamicFormFieldDTO }>(
    `/api/dynamic-forms/admin/fields/${encodeURIComponent(fieldId)}`,
    { method: 'PUT', body: JSON.stringify(payload) },
    token
  );
}

export function adminDeleteDynamicFieldApi(fieldId: string, token: string) {
  return requestJson<{ deletedId: string }>(
    `/api/dynamic-forms/admin/fields/${encodeURIComponent(fieldId)}`,
    { method: 'DELETE' },
    token
  );
}

export function adminModerateDynamicCategoryApi(
  categoryId: string,
  approvalStatus: 'APPROVED' | 'PENDING' | 'REJECTED',
  token: string
) {
  return requestJson<{ category: DynamicCategoryTreeDTO }>(
    `/api/dynamic-forms/admin/categories/${encodeURIComponent(categoryId)}/approval`,
    { method: 'PATCH', body: JSON.stringify({ approvalStatus }) },
    token
  );
}

// ============================================================================
// Emergency Services & Moderation APIs
// ============================================================================

export interface EmergencyTownDTO {
  id: string;
  districtId: string;
  name: string;
}

export interface EmergencyDistrictDTO {
  id: string;
  stateId: string;
  name: string;
  towns: EmergencyTownDTO[];
}

export interface EmergencyCategoryItemDTO {
  id: string;
  name: string;
  icon: string;
  status: string;
}

export interface EmergencyProviderDTO {
  id: string;
  ownerId?: string | null;
  categoryId: string;
  subCategoryKey?: string | null;
  name: string;
  description?: string | null;
  imageUrl?: string | null;
  galleryImages?: string[];
  phone?: string | null;
  altPhone?: string | null;
  whatsapp?: string | null;
  contactPerson?: string | null;
  address: string;
  landmark?: string | null;
  pincode?: string | null;
  stateId: string;
  districtId: string;
  townId?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  operatingHours?: string | null;
  detailsJson?: Record<string, unknown> | null;
  availabilityJson?: Record<string, unknown> | null;
  verificationDocsJson?: Record<string, unknown> | null;
  verificationStatus: string;
  isVerified: boolean;
  reportCount: number;
  averageRating?: number;
  reviewCount?: number;
  status: string;
  createdAt: string;
  updatedAt: string;
  category?: EmergencyCategoryItemDTO;
  district?: { id: string; name: string };
  town?: { id: string; name: string } | null;
  owner?: { id: string; fullName: string; username: string; phoneNumber: string };
}

export function fetchEmergencyLocationsApi() {
  return requestJson<{
    state: { id: string; name: string; code: string } | null;
    districts: EmergencyDistrictDTO[];
  }>('/api/emergency/locations');
}

export function fetchEmergencyCategoriesApi() {
  return requestJson<{ categories: EmergencyCategoryItemDTO[] }>(
    '/api/emergency/categories'
  );
}

export function searchEmergencyProvidersApi(params: {
  districtId?: string;
  townId?: string;
  categoryId?: string;
  location?: string;
  includeDistrictFallback?: boolean;
}) {
  const qs = new URLSearchParams();
  if (params.districtId) qs.set('districtId', params.districtId);
  if (params.townId) qs.set('townId', params.townId);
  if (params.categoryId) qs.set('categoryId', params.categoryId);
  if (params.location) qs.set('location', params.location);
  if (params.includeDistrictFallback) qs.set('includeDistrictFallback', 'true');
  return requestJson<{
    providers: EmergencyProviderDTO[];
    areaEmpty: boolean;
    districtCount: number;
  }>(`/api/emergency/search?${qs.toString()}`);
}

export function fetchEmergencyProviderDetailApi(id: string, token?: string | null) {
  return requestJson<{ provider: EmergencyProviderDTO }>(
    `/api/emergency/providers/${encodeURIComponent(id)}`,
    {},
    token
  );
}

export function createEmergencyProviderApi(
  payload: Record<string, unknown>,
  token: string
) {
  return requestJson<{ provider: EmergencyProviderDTO }>(
    '/api/emergency/providers',
    { method: 'POST', body: JSON.stringify(payload) },
    token
  );
}

export function getMyEmergencyProvidersApi(token: string) {
  return requestJson<{ providers: EmergencyProviderDTO[] }>(
    '/api/emergency/my-providers',
    {},
    token
  );
}

export function updateMyEmergencyProviderApi(
  id: string,
  payload: Record<string, unknown>,
  token: string
) {
  return requestJson<{ provider: EmergencyProviderDTO }>(
    `/api/emergency/providers/${encodeURIComponent(id)}`,
    { method: 'PUT', body: JSON.stringify(payload) },
    token
  );
}

export function deleteEmergencyProviderApi(id: string, token: string) {
  clearApiReadCache();
  return requestJson<{ deleted: boolean; id: string }>(
    `/api/emergency/providers/${encodeURIComponent(id)}`,
    { method: 'DELETE' },
    token
  );
}

export function reportEmergencyProviderApi(id: string, token: string) {
  return requestJson<{ id: string; reportCount: number }>(
    `/api/emergency/providers/${encodeURIComponent(id)}/report`,
    { method: 'POST' },
    token
  );
}

export function adminListEmergencyProvidersApi(status: string, token: string) {
  return requestJson<{ providers: EmergencyProviderDTO[] }>(
    `/api/emergency/admin/providers?status=${encodeURIComponent(status)}`,
    {},
    token
  );
}

export function adminModerateEmergencyProviderApi(
  id: string,
  action: 'APPROVE' | 'REJECT' | 'SUSPEND',
  token: string,
  isVerified?: boolean
) {
  return requestJson<{ provider: EmergencyProviderDTO }>(
    `/api/emergency/admin/providers/${encodeURIComponent(id)}/moderate`,
    { method: 'PATCH', body: JSON.stringify({ action, isVerified }) },
    token
  );
}

// ============================================================================
// Category-Wise Pricing, Razorpay Orders & Poster Credits API
// ============================================================================

export interface CategoryPriceDTO {
  key: string;
  label: string;
  groupName: string;
  priceInr: number;
  creditsGranted: number;
  description: string | null;
  isActive: boolean;
}

export interface PosterCreditsDTO {
  remainingCredits: number;
  totalPurchasedCredits: number;
  purchaseHistory: {
    id: string;
    pricingKey: string;
    categoryLabel: string;
    amountInr: number;
    status: string;
    razorpayOrderId: string;
    razorpayPaymentId: string | null;
    createdAt: string;
  }[];
}

export type PricingMode = 'normal' | 'ranking_total' | 'ranking_upgrade';

export interface PaymentBreakdownDTO {
  pricingKey: string;
  pricingMode?: PricingMode;
  categoryLabel: string;
  isActive: boolean;
  normalPriceInr?: number;
  rankingTotalInr?: number | null;
  rankingUpgradeInr?: number | null;
  baseAmountPaise: number;
  platformFeePaise: number;
  proposedPlatformFeePaise: number;
  platformFeeEnabled: boolean;
  taxPaise: number;
  totalAmountPaise: number;
  totalAmountInr: number;
  currency: string;
  gatewayConfigured: boolean;
  gatewayMode: 'disabled' | 'test' | 'live';
}

export interface ProfileRankingDTO {
  id: string;
  targetType: string;
  targetId: string;
  pricingKey: string;
  categoryKey: string;
  district: string;
  rankingSequence: number;
  isActive: boolean;
  activatedAt: string;
}

export interface PaymentTransactionDTO {
  id: string;
  pricingKey: string;
  categoryLabel: string;
  targetType: string;
  targetId?: string | null;
  amountInr: number;
  amountPaise: number;
  baseAmountPaise: number;
  platformFeePaise: number;
  taxPaise: number;
  currency: string;
  paymentMethod?: string | null;
  receiptNumber?: string | null;
  mode: string;
  status: 'PENDING' | 'SUCCESS' | 'FAILED' | 'CANCELLED' | 'REFUNDED' | string;
  verified: boolean;
  razorpayOrderId: string;
  razorpayPaymentId?: string | null;
  failureReason?: string | null;
  createdAt: string;
}

export function fetchCategoryPricesApi() {
  return cachedGetJson<{ prices: CategoryPriceDTO[] }>('/api/pricing');
}

export function fetchPaymentBreakdownApi(
  pricingKey: string,
  mode: PricingMode = 'normal'
) {
  return requestJson<{ breakdown: PaymentBreakdownDTO }>(
    `/api/pricing/breakdown/${encodeURIComponent(pricingKey)}?mode=${encodeURIComponent(mode)}`
  );
}

export function getMyRankingsApi(token: string) {
  return requestJson<{ rankings: ProfileRankingDTO[] }>(
    '/api/pricing/my-rankings',
    {},
    token
  );
}

export function fetchMyPaymentHistoryApi(
  token: string,
  filters?: { status?: string; fromDate?: string; toDate?: string }
) {
  const qs = new URLSearchParams();
  if (filters?.status && filters.status !== 'ALL') qs.set('status', filters.status);
  if (filters?.fromDate) qs.set('fromDate', filters.fromDate);
  if (filters?.toDate) qs.set('toDate', filters.toDate);
  const suffix = qs.toString() ? `?${qs.toString()}` : '';
  return requestJson<{ transactions: PaymentTransactionDTO[] }>(
    `/api/pricing/history${suffix}`,
    {},
    token
  );
}

export function fetchMyPaymentDetailApi(txId: string, token: string) {
  return requestJson<{ transaction: PaymentTransactionDTO }>(
    `/api/pricing/transactions/${encodeURIComponent(txId)}`,
    {},
    token
  );
}

export function checkOrderStatusApi(orderId: string, token: string) {
  return requestJson<{ order: PaymentTransactionDTO }>(
    `/api/pricing/orders/${encodeURIComponent(orderId)}/status`,
    {},
    token
  );
}

export function getMyPosterCreditsApi(token: string) {
  return requestJson<PosterCreditsDTO>('/api/pricing/my-credits', {}, token);
}

export function createPaymentOrderApi(
  payload: {
    pricingKey: string;
    pricingMode?: PricingMode;
    targetType:
      | 'business_profile'
      | 'portfolio_profile'
      | 'esports_team'
      | 'poster_package'
      | 'emergency_provider';
    targetId?: string;
    idempotencyKey?: string;
    paymentMethod?: string;
    metadata?: Record<string, unknown>;
  },
  token: string
) {
  return requestJson<{
    order: {
      transactionId: string;
      orderId: string;
      receiptNumber?: string;
      pricingKey: string;
      categoryLabel: string;
      amountInr: number;
      amountPaise: number;
      baseAmountPaise?: number;
      platformFeePaise?: number;
      taxPaise?: number;
      currency: string;
      mode: 'razorpay' | 'sandbox' | 'test' | 'live';
      razorpayKeyId?: string;
    };
  }>(
    '/api/pricing/orders',
    { method: 'POST', body: JSON.stringify(payload) },
    token
  );
}

export function verifyPaymentOrderApi(
  payload: {
    orderId: string;
    paymentId: string;
    signature?: string;
    paymentMethod?: string;
  },
  token: string
) {
  clearApiReadCache();
  return requestJson<{
    verified: boolean;
    transaction: PaymentTransactionDTO;
  }>(
    '/api/pricing/verify',
    { method: 'POST', body: JSON.stringify(payload) },
    token
  );
}

export function failPaymentOrderApi(
  payload: { orderId: string; status?: 'FAILED' | 'CANCELLED'; reason?: string },
  token: string
) {
  return requestJson<{ updated: boolean; status: string }>(
    '/api/pricing/fail',
    { method: 'POST', body: JSON.stringify(payload) },
    token
  );
}

// ============================================================================
// Business Products, Services Offered & Career Achievements (Max 5 each)
// ============================================================================

export interface BusinessProductDTO {
  id: string;
  businessProfileId: string;
  name: string;
  pricePaise: number;
  description?: string | null;
  imageUrl?: string | null;
  sortOrder: number;
  createdAt?: string;
}

export interface BusinessServiceItemDTO {
  id: string;
  businessProfileId: string;
  name: string;
  pricePaise: number;
  isStartingPrice: boolean;
  imageUrl?: string | null;
  sortOrder: number;
  createdAt?: string;
}

export interface CareerAchievementDTO {
  id: string;
  portfolioProfileId: string;
  title: string;
  description?: string | null;
  imageUrl?: string | null;
  achievedDate?: string | null;
  sortOrder: number;
  createdAt?: string;
}

export function listBusinessProductsApi(businessId: string) {
  return requestJson<{ products: BusinessProductDTO[] }>(
    `/api/business-profile/${encodeURIComponent(businessId)}/products`
  );
}

export function createBusinessProductApi(
  businessId: string,
  payload: { name: string; priceInr: number; description?: string | null; imageUrl?: string | null },
  token: string
) {
  clearApiReadCache();
  return requestJson<{ product: BusinessProductDTO }>(
    `/api/business-profile/${encodeURIComponent(businessId)}/products`,
    { method: 'POST', body: JSON.stringify(payload) },
    token
  );
}

export function updateBusinessProductApi(
  businessId: string,
  itemId: string,
  payload: { name?: string; priceInr?: number; description?: string | null; imageUrl?: string | null },
  token: string
) {
  clearApiReadCache();
  return requestJson<{ product: BusinessProductDTO }>(
    `/api/business-profile/${encodeURIComponent(businessId)}/products/${encodeURIComponent(itemId)}`,
    { method: 'PUT', body: JSON.stringify(payload) },
    token
  );
}

export function deleteBusinessProductApi(
  businessId: string,
  itemId: string,
  token: string
) {
  clearApiReadCache();
  return requestJson<{ deleted: boolean }>(
    `/api/business-profile/${encodeURIComponent(businessId)}/products/${encodeURIComponent(itemId)}`,
    { method: 'DELETE' },
    token
  );
}

export function listBusinessServicesApi(businessId: string) {
  return requestJson<{ services: BusinessServiceItemDTO[] }>(
    `/api/business-profile/${encodeURIComponent(businessId)}/services`
  );
}

export function createBusinessServiceApi(
  businessId: string,
  payload: {
    name: string;
    priceInr: number;
    isStartingPrice?: boolean;
    imageUrl?: string | null;
  },
  token: string
) {
  clearApiReadCache();
  return requestJson<{ service: BusinessServiceItemDTO }>(
    `/api/business-profile/${encodeURIComponent(businessId)}/services`,
    { method: 'POST', body: JSON.stringify(payload) },
    token
  );
}

export function updateBusinessServiceApi(
  businessId: string,
  itemId: string,
  payload: {
    name?: string;
    priceInr?: number;
    isStartingPrice?: boolean;
    imageUrl?: string | null;
  },
  token: string
) {
  clearApiReadCache();
  return requestJson<{ service: BusinessServiceItemDTO }>(
    `/api/business-profile/${encodeURIComponent(businessId)}/services/${encodeURIComponent(itemId)}`,
    { method: 'PUT', body: JSON.stringify(payload) },
    token
  );
}

export function deleteBusinessServiceApi(
  businessId: string,
  itemId: string,
  token: string
) {
  clearApiReadCache();
  return requestJson<{ deleted: boolean }>(
    `/api/business-profile/${encodeURIComponent(businessId)}/services/${encodeURIComponent(itemId)}`,
    { method: 'DELETE' },
    token
  );
}

export function listCareerAchievementsApi(portfolioId: string) {
  return requestJson<{ achievements: CareerAchievementDTO[] }>(
    `/api/portfolio-profile/${encodeURIComponent(portfolioId)}/achievements`
  );
}

export function createCareerAchievementApi(
  portfolioId: string,
  payload: {
    title: string;
    description?: string | null;
    imageUrl?: string | null;
    achievedDate?: string | null;
  },
  token: string
) {
  clearApiReadCache();
  return requestJson<{ achievement: CareerAchievementDTO }>(
    `/api/portfolio-profile/${encodeURIComponent(portfolioId)}/achievements`,
    { method: 'POST', body: JSON.stringify(payload) },
    token
  );
}

export function updateCareerAchievementApi(
  portfolioId: string,
  itemId: string,
  payload: {
    title?: string;
    description?: string | null;
    imageUrl?: string | null;
    achievedDate?: string | null;
  },
  token: string
) {
  clearApiReadCache();
  return requestJson<{ achievement: CareerAchievementDTO }>(
    `/api/portfolio-profile/${encodeURIComponent(portfolioId)}/achievements/${encodeURIComponent(itemId)}`,
    { method: 'PUT', body: JSON.stringify(payload) },
    token
  );
}

export function deleteCareerAchievementApi(
  portfolioId: string,
  itemId: string,
  token: string
) {
  clearApiReadCache();
  return requestJson<{ deleted: boolean }>(
    `/api/portfolio-profile/${encodeURIComponent(portfolioId)}/achievements/${encodeURIComponent(itemId)}`,
    { method: 'DELETE' },
    token
  );
}

// ============================================================================
// Tourist Places Customization & ₹10 Paid Photo Gallery API
// ============================================================================

export interface TouristLocationDTO {
  id: string;
  name: string;
  coverImage: string;
  shortDescription: string;
  placeCount?: number;
}

export interface TouristGalleryPhotoDTO {
  id: string;
  placeId: string;
  placeName: string;
  locationName: string;
  uploaderId: string;
  uploaderName: string;
  description?: string | null;
  previewUrl: string;
  fullImageUrl: string | null;
  priceInr: number;
  purchaseCount: number;
  isUnlocked: boolean;
  isOwner: boolean;
  createdAt: string;
}

export interface TouristPhotoPurchaseDTO {
  purchaseId: string;
  photoId: string;
  placeId: string;
  placeName: string;
  locationName: string;
  uploaderName: string;
  description?: string | null;
  previewUrl: string;
  fullImageUrl: string;
  amountInr: number;
  razorpayPaymentId?: string | null;
  purchasedAt: string;
}

export function fetchTouristLocationsApi() {
  return requestJson<{ locations: TouristLocationDTO[] }>('/api/tourist-places/locations');
}

export function updateTouristLocationCoverApi(
  locationId: string,
  coverImage: string,
  token: string
) {
  clearApiReadCache();
  return requestJson<{ location: TouristLocationDTO }>(
    `/api/tourist-places/locations/${encodeURIComponent(locationId)}`,
    { method: 'PATCH', body: JSON.stringify({ coverImage }) },
    token
  );
}

export function updateTouristPlaceMediaApi(
  placeId: string,
  payload: { imageUrl?: string; profileImage?: string; galleryImages?: string[] },
  token: string
) {
  clearApiReadCache();
  return requestJson<{ place: Record<string, unknown> }>(
    `/api/tourist-places/${encodeURIComponent(placeId)}`,
    { method: 'PATCH', body: JSON.stringify(payload) },
    token
  );
}

export function listPlaceGalleryPhotosApi(placeId: string, token?: string | null) {
  return requestJson<{ photos: TouristGalleryPhotoDTO[] }>(
    `/api/tourist-places/${encodeURIComponent(placeId)}/photos`,
    {},
    token || undefined
  );
}

export function uploadPlaceGalleryPhotoApi(
  placeId: string,
  payload: {
    placeName: string;
    locationName: string;
    description?: string | null;
    previewUrl: string;
    fullImageUrl: string;
  },
  token: string
) {
  clearApiReadCache();
  return requestJson<{ photo: TouristGalleryPhotoDTO }>(
    `/api/tourist-places/${encodeURIComponent(placeId)}/photos`,
    { method: 'POST', body: JSON.stringify(payload) },
    token
  );
}

export function createTouristPhotoOrderApi(photoId: string, token: string) {
  return requestJson<{
    order: {
      purchaseId: string;
      transactionId: string;
      orderId: string;
      amountInr: number;
      amountPaise: number;
      currency: string;
      mode: string;
      razorpayKeyId?: string;
    };
  }>(
    `/api/tourist-places/photos/${encodeURIComponent(photoId)}/order`,
    { method: 'POST' },
    token
  );
}

export function verifyTouristPhotoOrderApi(
  photoId: string,
  payload: { orderId: string; paymentId: string; signature?: string },
  token: string
) {
  clearApiReadCache();
  return requestJson<{
    verified: boolean;
    unlocked: boolean;
    photoId: string;
    fullImageUrl: string;
  }>(
    `/api/tourist-places/photos/${encodeURIComponent(photoId)}/verify`,
    { method: 'POST', body: JSON.stringify(payload) },
    token
  );
}

export function failTouristPhotoOrderApi(
  photoId: string,
  payload: { orderId: string; status?: 'FAILED' | 'CANCELLED' },
  token: string
) {
  return requestJson<{ updated: boolean; unlocked: boolean; status: string }>(
    `/api/tourist-places/photos/${encodeURIComponent(photoId)}/fail`,
    { method: 'POST', body: JSON.stringify(payload) },
    token
  );
}

export function listMyPhotoPurchasesApi(token: string) {
  return requestJson<{ purchases: TouristPhotoPurchaseDTO[] }>(
    '/api/tourist-places/my-photo-purchases',
    {},
    token
  );
}

export function listMyUploadedPhotosApi(token: string) {
  return requestJson<{
    photos: (TouristGalleryPhotoDTO & { totalEarningsPaise: number })[];
    totalEarningsPaise: number;
    totalEarningsInr: number;
    payoutNote: string;
  }>('/api/tourist-places/my-uploaded-photos', {}, token);
}

// ============================================================================
// E-sports Team Profile & 5-Player Roster API
// ============================================================================

export interface EsportsTeamMemberDTO {
  id: string;
  teamId: string;
  slotIndex: number;
  playerName: string;
  playerImage: string | null;
  gamingUsername: string;
  gameName: string;
  playerRole: string;
  experience: string | null;
  achievements: string | null;
  description: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface EsportsTeamDTO {
  id: string;
  userId: string;
  teamName: string;
  teamLogo: string | null;
  gameName: string;
  description: string;
  teamLeader: string;
  socialLinks: Record<string, string>;
  location: string;
  district: string;
  contactNumber: string;
  whatsappNumber: string | null;
  email: string | null;
  publicationStatus: string;
  paymentStatus: string;
  members: EsportsTeamMemberDTO[];
  createdAt: string;
  updatedAt: string;
}

export function fetchEsportsTeamsApi(params?: { district?: string; search?: string }) {
  const qs = new URLSearchParams();
  if (params?.district && params.district !== 'ALL') qs.set('district', params.district);
  if (params?.search) qs.set('search', params.search);
  const query = qs.toString();
  return requestJson<{ teams: EsportsTeamDTO[] }>(
    `/api/esports-teams${query ? `?${query}` : ''}`
  );
}

export function getEsportsTeamByIdApi(teamId: string) {
  return requestJson<{ team: EsportsTeamDTO }>(`/api/esports-teams/${encodeURIComponent(teamId)}`);
}

export function createEsportsTeamApi(
  payload: {
    teamName: string;
    teamLogo?: string | null;
    gameName: string;
    description: string;
    teamLeader: string;
    socialLinks?: Record<string, string>;
    location: string;
    district: string;
    contactNumber: string;
    whatsappNumber?: string | null;
    email?: string | null;
    publicationStatus?: 'DRAFT' | 'PENDING' | 'PUBLISHED';
  },
  token: string
) {
  clearApiReadCache();
  return requestJson<{ team: EsportsTeamDTO }>(
    '/api/esports-teams',
    { method: 'POST', body: JSON.stringify(payload) },
    token
  );
}

export function addEsportsTeamMemberApi(
  teamId: string,
  payload: {
    playerName: string;
    playerImage?: string | null;
    gamingUsername: string;
    gameName: string;
    playerRole: string;
    experience?: string | null;
    achievements?: string | null;
    description?: string | null;
    slotIndex?: number;
  },
  token: string
) {
  return requestJson<{ team: EsportsTeamDTO }>(
    `/api/esports-teams/${encodeURIComponent(teamId)}/members`,
    { method: 'POST', body: JSON.stringify(payload) },
    token
  );
}

export function updateEsportsTeamMemberApi(
  teamId: string,
  memberId: string,
  payload: Partial<{
    playerName: string;
    playerImage: string | null;
    gamingUsername: string;
    gameName: string;
    playerRole: string;
    experience: string | null;
    achievements: string | null;
    description: string | null;
  }>,
  token: string
) {
  return requestJson<{ team: EsportsTeamDTO }>(
    `/api/esports-teams/${encodeURIComponent(teamId)}/members/${encodeURIComponent(memberId)}`,
    { method: 'PUT', body: JSON.stringify(payload) },
    token
  );
}

export function removeEsportsTeamMemberApi(teamId: string, memberId: string, token: string) {
  return requestJson<{ team: EsportsTeamDTO }>(
    `/api/esports-teams/${encodeURIComponent(teamId)}/members/${encodeURIComponent(memberId)}`,
    { method: 'DELETE' },
    token
  );
}

// ============================================================================
// One-Way Global Card Likes API
// ============================================================================

export function fetchLikeCountsApi(cardIds: string[], token?: string | null) {
  return requestJson<{
    counts: Record<string, number>;
    likedByMe: Record<string, boolean>;
  }>(
    '/api/likes/counts',
    {
      method: 'POST',
      body: JSON.stringify({ cardIds }),
    },
    token
  );
}

export function registerCardLikeApi(
  cardId: string,
  cardType: string,
  token: string
) {
  return requestJson<{
    cardId: string;
    cardType: string;
    likeCount: number;
    liked: boolean;
    alreadyLiked: boolean;
  }>(
    `/api/likes/${encodeURIComponent(cardId)}`,
    {
      method: 'POST',
      body: JSON.stringify({ cardType }),
    },
    token
  );
}

export function toggleCardLikeApi(
  cardId: string,
  cardType: string,
  token: string
) {
  return requestJson<{
    cardId: string;
    cardType: string;
    likeCount: number;
    liked: boolean;
    alreadyLiked: boolean;
  }>(
    `/api/likes/${encodeURIComponent(cardId)}/toggle`,
    {
      method: 'POST',
      body: JSON.stringify({ cardType }),
    },
    token
  );
}

// ============================================================================
// Profile Reviews & Ratings API
// ============================================================================

export interface BackendProfileReview {
  id: string;
  targetId: string;
  targetType: string;
  userId: string;
  authorName: string;
  authorAvatar: string | null;
  rating: number;
  comment: string;
  createdAt: string;
  updatedAt: string;
  isOwner?: boolean;
}

export interface ProfileReviewSummary {
  averageRating: number;
  totalReviews: number;
  distribution: {
    5: number;
    4: number;
    3: number;
    2: number;
    1: number;
  };
}

export function fetchProfileReviewsApi(targetId: string, token?: string | null) {
  return requestJson<{
    reviews: BackendProfileReview[];
    summary: ProfileReviewSummary;
  }>(`/api/reviews/${encodeURIComponent(targetId)}`, {}, token);
}

export function createProfileReviewApi(
  targetId: string,
  payload: { targetType?: string; rating: number; comment: string },
  token: string
) {
  return requestJson<{
    reviews: BackendProfileReview[];
    summary: ProfileReviewSummary;
  }>(
    `/api/reviews/${encodeURIComponent(targetId)}`,
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
    token
  );
}

export function updateProfileReviewApi(
  reviewId: string,
  payload: { rating: number; comment: string },
  token: string
) {
  return requestJson<{
    reviews: BackendProfileReview[];
    summary: ProfileReviewSummary;
  }>(
    `/api/reviews/item/${encodeURIComponent(reviewId)}`,
    {
      method: 'PUT',
      body: JSON.stringify(payload),
    },
    token
  );
}

export function deleteProfileReviewApi(reviewId: string, token: string) {
  return requestJson<{
    reviews: BackendProfileReview[];
    summary: ProfileReviewSummary;
  }>(
    `/api/reviews/item/${encodeURIComponent(reviewId)}`,
    {
      method: 'DELETE',
    },
    token
  );
}

export function getMyProfileEntitlementApi(token: string) {
  return requestJson<{
    hasLifetimeProfileAccess: boolean;
    unlockedPricingKey: string | null;
    unlockedAt: string | null;
  }>('/api/pricing/my-entitlement', {}, token);
}
