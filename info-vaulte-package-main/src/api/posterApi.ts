import { API_BASE_URL as API_BASE } from '../config/api';

export interface PosterDTO {
  id: string;
  userId: string;
  title: string;
  description: string;
  imageUrl: string;
  contactPhone: string;
  contactWhatsapp?: string | null;
  contactEmail?: string | null;
  district?: string | null;
  status: 'DRAFT' | 'PENDING_PAYMENT' | 'PUBLISHED';
  isPaid: boolean;
  publishedAt?: string | null;
  createdAt: string;
  updatedAt: string;
  payments?: PosterPaymentDTO[];
}

export interface PosterPaymentDTO {
  id: string;
  posterId: string;
  userId: string;
  amountPaise: number;
  currency: string;
  provider: string;
  razorpayOrderId?: string | null;
  razorpayPaymentId?: string | null;
  transactionId: string;
  status: 'PENDING' | 'SUCCESSFUL' | 'FAILED' | 'CANCELLED' | 'REFUNDED';
  verified: boolean;
  failureReason?: string | null;
  createdAt: string;
  poster?: { id: string; title: string; status: string; publishedAt?: string | null };
  user?: {
    id: string;
    email?: string | null;
    phone?: string | null;
    profile?: { fullName?: string | null } | null;
  };
}

export interface AdminCategoryDTO {
  id: string;
  key: string;
  name: string;
  nameTamil?: string | null;
  icon?: string | null;
  imageUrl?: string | null;
  description?: string | null;
  isActive: boolean;
  sortOrder: number;
  subcategories?: { id: string; name: string; nameTamil?: string | null; isActive: boolean }[];
}

async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
  token?: string | null
): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers as Record<string, string> | undefined),
    },
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = Array.isArray(body.message)
      ? body.message[0]
      : body.message || body.error || `Request failed (${res.status})`;
    throw new Error(msg);
  }
  return body as T;
}

export function createPosterDraftApi(
  token: string,
  payload: {
    title: string;
    description: string;
    imageUrl: string;
    contactPhone: string;
    contactWhatsapp?: string;
    contactEmail?: string;
    district?: string;
  }
) {
  return apiFetch<{ poster: PosterDTO }>(
    '/api/posters',
    { method: 'POST', body: JSON.stringify(payload) },
    token
  );
}

export function updatePosterApi(
  token: string,
  posterId: string,
  payload: Partial<{
    title: string;
    description: string;
    imageUrl: string;
    contactPhone: string;
    contactWhatsapp: string;
    contactEmail: string;
    district: string;
  }>
) {
  return apiFetch<{ poster: PosterDTO }>(
    `/api/posters/${encodeURIComponent(posterId)}`,
    { method: 'PATCH', body: JSON.stringify(payload) },
    token
  );
}

export function fetchMyPostersApi(token: string) {
  return apiFetch<{ posters: PosterDTO[] }>('/api/posters/my', {}, token);
}

export function createPosterPaymentOrderApi(token: string, posterId: string) {
  return apiFetch<{
    posterPayment: PosterPaymentDTO;
    orderId: string;
    amountPaise: number;
    currency: string;
    provider: string;
    keyId?: string;
  }>(
    `/api/posters/${encodeURIComponent(posterId)}/create-payment-order`,
    { method: 'POST' },
    token
  );
}

export function verifyPosterPaymentApi(
  token: string,
  posterId: string,
  payload: { orderId: string; paymentId?: string; signature?: string }
) {
  return apiFetch<{ verified: boolean; poster: PosterDTO; payment: PosterPaymentDTO }>(
    `/api/posters/${encodeURIComponent(posterId)}/verify-payment`,
    { method: 'POST', body: JSON.stringify(payload) },
    token
  );
}

export function failPosterPaymentApi(
  token: string,
  posterId: string,
  payload: { orderId?: string; reason?: string; cancelled?: boolean }
) {
  return apiFetch<{ poster: PosterDTO; status: string }>(
    `/api/posters/${encodeURIComponent(posterId)}/fail-payment`,
    { method: 'POST', body: JSON.stringify(payload) },
    token
  );
}

export function fetchAdminPosterPaymentsApi(
  token: string,
  params?: { status?: string; search?: string }
) {
  const qs = new URLSearchParams();
  if (params?.status) qs.set('status', params.status);
  if (params?.search?.trim()) qs.set('search', params.search.trim());
  const suffix = qs.toString() ? `?${qs.toString()}` : '';
  return apiFetch<{
    stats: {
      totalPosters: number;
      publishedPosters: number;
      pendingPayments: number;
      successfulPayments: number;
      failedPayments: number;
      totalRevenuePaise: number;
      totalRevenueInr: number;
    };
    payments: PosterPaymentDTO[];
  }>(`/api/admin/poster-payments${suffix}`, {}, token);
}

export function fetchAdminCategoriesApi(token: string) {
  return apiFetch<{ categories: AdminCategoryDTO[] }>('/api/admin/categories', {}, token);
}

export function createAdminCategoryApi(
  token: string,
  payload: {
    key: string;
    name: string;
    nameTamil?: string;
    icon?: string;
    imageUrl?: string;
    description?: string;
  }
) {
  return apiFetch<{ category: AdminCategoryDTO }>(
    '/api/admin/categories',
    { method: 'POST', body: JSON.stringify(payload) },
    token
  );
}

export function updateAdminCategoryApi(
  token: string,
  id: string,
  payload: Partial<{
    name: string;
    nameTamil: string;
    icon: string;
    imageUrl: string;
    description: string;
    isActive: boolean;
    sortOrder: number;
  }>
) {
  return apiFetch<{ category: AdminCategoryDTO }>(
    `/api/admin/categories/${encodeURIComponent(id)}`,
    { method: 'PATCH', body: JSON.stringify(payload) },
    token
  );
}

export function deleteAdminCategoryApi(token: string, id: string) {
  return apiFetch<{ deleted: boolean }>(
    `/api/admin/categories/${encodeURIComponent(id)}`,
    { method: 'DELETE' },
    token
  );
}

export function createAdminSubcategoryApi(
  token: string,
  payload: { categoryId: string; name: string; nameTamil?: string }
) {
  return apiFetch<{ subcategory: any }>(
    '/api/admin/subcategories',
    { method: 'POST', body: JSON.stringify(payload) },
    token
  );
}
