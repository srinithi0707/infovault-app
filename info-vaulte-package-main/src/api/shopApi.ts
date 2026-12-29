import { SocialPlatform } from '../components/BrandSocialIcons';
import { API_BASE_URL as API_BASE } from '../config/api';

export interface ShopSocialLinkDTO {
  id?: string;
  platform: SocialPlatform;
  url: string;
  isVisible: boolean;
}

export interface ShopMediaDTO {
  id: string;
  shopId: string;
  mediaUrl: string;
  mediaType: 'image' | 'video';
  caption: string | null;
  createdAt: string;
}

export interface ShopMembershipDTO {
  id: string;
  name: string;
  price: number;
  maxMediaUploads: number | null;
  isElite: boolean;
}

export interface ShopProfileDTO {
  id: string;
  userId: string;
  membershipId: string;
  shopName: string;
  shopCategory?: string | null;
  description: string;
  logoUrl: string | null;
  phoneNumber: string | null;
  whatsappNumber: string | null;
  address: string | null;
  district: string | null;
  city: string | null;
  area: string | null;
  mapUrl: string | null;
  isPublished: boolean;
  status: string;
  createdAt: string;
  updatedAt: string;
  isElite: boolean;
  membership: ShopMembershipDTO | null;
  socialLinks: ShopSocialLinkDTO[];
  mediaCount?: number;
}

export interface CreateOrUpdateShopPayload {
  shopName: string;
  shopCategory?: string | null;
  description: string;
  logoUrl?: string | null;
  phoneNumber?: string | null;
  whatsappNumber?: string | null;
  address?: string | null;
  district?: string | null;
  city?: string | null;
  area?: string | null;
  mapUrl?: string | null;
  isPublished?: boolean;
  socialLinks: ShopSocialLinkDTO[];
}

async function shopRequest<T>(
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
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export async function fetchPublishedShops(params?: {
  district?: string;
  search?: string;
  mine?: boolean;
  eliteOnly?: boolean;
  token?: string | null;
}): Promise<ShopProfileDTO[]> {
  const qs = new URLSearchParams();
  if (params?.district) qs.set('district', params.district);
  if (params?.search) qs.set('search', params.search);
  if (params?.mine) qs.set('mine', 'true');
  if (params?.eliteOnly) qs.set('eliteOnly', 'true');
  const query = qs.toString() ? `?${qs.toString()}` : '';
  const data = await shopRequest<{ shops: ShopProfileDTO[] }>(
    `/api/shops${query}`,
    { method: 'GET' },
    params?.token
  );
  return data.shops || [];
}

export async function fetchShopDetail(
  shopId: string,
  token?: string | null
): Promise<ShopProfileDTO> {
  const data = await shopRequest<{ shop: ShopProfileDTO }>(
    `/api/shops/${encodeURIComponent(shopId)}`,
    { method: 'GET' },
    token
  );
  return data.shop;
}

export async function createShopProfile(
  payload: CreateOrUpdateShopPayload,
  token: string
): Promise<{ id: string; shopName: string; membershipId: string }> {
  return shopRequest('/api/shops', {
    method: 'POST',
    body: JSON.stringify(payload),
  }, token);
}

export async function updateShopProfile(
  shopId: string,
  payload: Partial<CreateOrUpdateShopPayload>,
  token: string
): Promise<{ updated: boolean }> {
  return shopRequest(`/api/shops/${encodeURIComponent(shopId)}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  }, token);
}

export async function publishShopProfile(
  shopId: string,
  isPublished: boolean,
  token: string
): Promise<{ id: string; isPublished: boolean }> {
  return shopRequest(`/api/shops/${encodeURIComponent(shopId)}/publish`, {
    method: 'POST',
    body: JSON.stringify({ isPublished }),
  }, token);
}

export async function fetchShopPortfolio(
  shopId: string,
  page = 1,
  limit = 6
): Promise<{
  media: ShopMediaDTO[];
  total: number;
  page: number;
  hasMore: boolean;
}> {
  return shopRequest(
    `/api/shops/${encodeURIComponent(shopId)}/portfolio?page=${page}&limit=${limit}`,
    { method: 'GET' }
  );
}

export async function uploadShopMedia(
  shopId: string,
  payload: { mediaUrl: string; mediaType: 'image' | 'video'; caption?: string },
  token: string
): Promise<{ id: string; mediaUrl: string; mediaType: 'image' | 'video' }> {
  return shopRequest(`/api/shops/${encodeURIComponent(shopId)}/media`, {
    method: 'POST',
    body: JSON.stringify(payload),
  }, token);
}

export async function deleteShopMedia(
  shopId: string,
  mediaId: string,
  token: string
): Promise<{ deleted: boolean }> {
  return shopRequest(
    `/api/shops/${encodeURIComponent(shopId)}/media/${encodeURIComponent(mediaId)}`,
    { method: 'DELETE' },
    token
  );
}
