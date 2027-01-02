import { SocialPlatform } from '../components/BrandSocialIcons';
import { API_BASE_URL as API_BASE } from '../config/api';

export interface BusinessPostCommentDTO {
  id: string;
  postId: string;
  userId: string;
  userName: string;
  commentText: string;
  createdAt: string;
}

export interface BusinessPostDTO {
  id: string;
  businessId: string;
  authorId: string;
  postType: string;
  title?: string | null;
  caption: string;
  mediaUrl: string | null;
  mediaType: 'image' | 'video' | null;
  postDate?: string | null;
  publicationStatus?: 'PUBLISHED' | 'DRAFT';
  likesCount: number;
  likedByMe: boolean;
  createdAt: string;
  comments: BusinessPostCommentDTO[];
}

export interface BusinessProjectImageDTO {
  id: string;
  projectId: string;
  imageUrl: string;
  caption: string | null;
  sortOrder: number;
}

export interface BusinessProjectDTO {
  id: string;
  businessId: string;
  ownerId: string;
  title: string;
  category: string;
  shortDescription: string;
  fullDescription: string | null;
  coverImageUrl: string;
  status: string | null;
  completionDate: string | null;
  servicesUsed: string[];
  videoUrl: string | null;
  images: BusinessProjectImageDTO[];
  business?: {
    id: string;
    shopName: string;
    logoUrl: string;
    ownerId: string;
  } | null;
}

export interface BusinessMediaDTO {
  id: string;
  shopId: string;
  mediaUrl: string;
  mediaType: 'image' | 'video';
  caption: string | null;
  createdAt: string;
}

export interface FullBusinessDTO {
  id: string;
  ownerId: string;
  shopName: string;
  shopCategory: string | null;
  description: string;
  logoUrl: string;
  phoneNumber: string | null;
  whatsappNumber: string | null;
  address: string | null;
  district: string | null;
  city: string | null;
  area: string | null;
  mapUrl: string | null;
  isElite: boolean;
  coverImages: string[];
  brandName: string | null;
  aboutIntro: string | null;
  brandStory: string | null;
  servicesSummary: string | null;
  specialties: string | null;
  experience: string | null;
  achievements: string | null;
  socialLinks: {
    id: string;
    platform: SocialPlatform;
    url: string;
    isVisible: boolean;
  }[];
}

export interface FullBusinessResponse {
  business: FullBusinessDTO | null;
  posts: BusinessPostDTO[];
  projects: BusinessProjectDTO[];
  mediaGallery: BusinessMediaDTO[];
}

async function req<T>(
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
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

const fullBusinessClientCache = new Map<string, { data: FullBusinessResponse; expiresAt: number }>();

export async function fetchFullBusinessProfile(
  businessId: string,
  token?: string | null
): Promise<FullBusinessResponse> {
  const key = `${businessId}:${token ? 'auth' : 'pub'}`;
  const now = Date.now();
  const cached = fullBusinessClientCache.get(key);
  if (cached && cached.expiresAt > now) {
    return cached.data;
  }
  const data = await req<FullBusinessResponse>(
    `/api/businesses/${encodeURIComponent(businessId)}/full`,
    { method: 'GET' },
    token
  );
  fullBusinessClientCache.set(key, { data, expiresAt: now + 30_000 });
  return data;
}

export function updateBusinessAbout(
  businessId: string,
  payload: Record<string, unknown>,
  token: string
) {
  return req<{ updated: boolean }>(
    `/api/businesses/${encodeURIComponent(businessId)}/about`,
    { method: 'PUT', body: JSON.stringify(payload) },
    token
  );
}

export function createBusinessPost(
  businessId: string,
  payload: {
    postType: string;
    title?: string | null;
    caption: string;
    mediaUrl?: string | null;
    mediaType?: 'image' | 'video' | null;
    postDate?: string;
    publicationStatus?: 'PUBLISHED' | 'DRAFT';
  },
  token: string
) {
  return req<{ id: string }>(
    `/api/businesses/${encodeURIComponent(businessId)}/posts`,
    { method: 'POST', body: JSON.stringify(payload) },
    token
  );
}

export function updateBusinessPost(
  businessId: string,
  postId: string,
  payload: Record<string, unknown>,
  token: string
) {
  return req<{ updated: boolean }>(
    `/api/businesses/${encodeURIComponent(businessId)}/posts/${encodeURIComponent(postId)}`,
    { method: 'PUT', body: JSON.stringify(payload) },
    token
  );
}

export function deleteBusinessPost(
  businessId: string,
  postId: string,
  token: string
) {
  return req<{ deleted: boolean }>(
    `/api/businesses/${encodeURIComponent(businessId)}/posts/${encodeURIComponent(postId)}`,
    { method: 'DELETE' },
    token
  );
}

export function togglePostLike(
  businessId: string,
  postId: string,
  token: string
) {
  return req<{ liked: boolean; likesCount: number }>(
    `/api/businesses/${encodeURIComponent(businessId)}/posts/${encodeURIComponent(postId)}/like`,
    { method: 'POST' },
    token
  );
}

export function addPostComment(
  businessId: string,
  postId: string,
  commentText: string,
  token: string
) {
  return req<BusinessPostCommentDTO>(
    `/api/businesses/${encodeURIComponent(businessId)}/posts/${encodeURIComponent(postId)}/comments`,
    { method: 'POST', body: JSON.stringify({ commentText }) },
    token
  );
}

export function createBusinessProject(
  businessId: string,
  payload: Record<string, unknown>,
  token: string
) {
  return req<{ id: string }>(
    `/api/businesses/${encodeURIComponent(businessId)}/projects`,
    { method: 'POST', body: JSON.stringify(payload) },
    token
  );
}

export function updateBusinessProject(
  businessId: string,
  projectId: string,
  payload: Record<string, unknown>,
  token: string
) {
  return req<{ updated: boolean }>(
    `/api/businesses/${encodeURIComponent(businessId)}/projects/${encodeURIComponent(projectId)}`,
    { method: 'PUT', body: JSON.stringify(payload) },
    token
  );
}

export function deleteBusinessProject(
  businessId: string,
  projectId: string,
  token: string
) {
  return req<{ deleted: boolean }>(
    `/api/businesses/${encodeURIComponent(businessId)}/projects/${encodeURIComponent(projectId)}`,
    { method: 'DELETE' },
    token
  );
}

export function fetchProjectDetail(projectId: string) {
  return req<{ project: BusinessProjectDTO }>(
    `/api/projects/${encodeURIComponent(projectId)}`,
    { method: 'GET' }
  );
}
