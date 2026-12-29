import {
  deleteImage,
  saveImage,
} from './imageStorageService';
import {
  getLocalJson,
  getLocalJsonSync,
  setLocalJson,
} from './localStorageService';

export const BUSINESS_PROFILES_STORAGE_KEY = 'storemate_business_profiles_v1';
export const PORTFOLIO_PROFILES_STORAGE_KEY = 'storemate_portfolio_profiles_v1';

export interface SocialLinks {
  instagram?: string;
  facebook?: string;
  youtube?: string;
  whatsapp?: string;
  linkedin?: string;
  x?: string;
  website?: string;
}

export interface LocalBusinessProfile {
  id: string;
  businessName: string;
  ownerName: string;
  category: string;
  subcategory: string;
  shortDescription: string;
  description: string;
  productsServices: string;
  phone: string;
  whatsapp: string;
  email: string;
  district: string;
  locality: string;
  address: string;
  openHours: string;
  yearEstablished: string;
  logoImageRef: string | null;
  coverImageRef: string | null;
  galleryImageRefs: string[];
  socialLinks: SocialLinks;
  createdAt: string;
  updatedAt: string;
}

export interface LocalPortfolioProfile {
  id: string;
  fullName: string;
  profession: string;
  category: string;
  profileImageRef: string | null;
  coverImageRef: string | null;
  phone: string;
  whatsapp: string;
  email: string;
  district: string;
  locality: string;
  bio: string;
  skills: string[];
  experience: string;
  education: string;
  workImageRefs: string[];
  socialLinks: SocialLinks;
  createdAt: string;
  updatedAt: string;
}

type Listener = () => void;
const businessListeners = new Set<Listener>();
const portfolioListeners = new Set<Listener>();

export function subscribeBusinessProfiles(listener: Listener): () => void {
  businessListeners.add(listener);
  return () => {
    businessListeners.delete(listener);
  };
}

export function subscribePortfolioProfiles(listener: Listener): () => void {
  portfolioListeners.add(listener);
  return () => {
    portfolioListeners.delete(listener);
  };
}

function notifyBusinessListeners() {
  businessListeners.forEach((fn) => fn());
}

function notifyPortfolioListeners() {
  portfolioListeners.forEach((fn) => fn());
}

function generateId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

// ============================================================================
// Business Profile CRUD
// ============================================================================

export function getBusinessProfilesSync(): LocalBusinessProfile[] {
  const list = getLocalJsonSync<LocalBusinessProfile[]>(
    BUSINESS_PROFILES_STORAGE_KEY,
    []
  );
  return Array.isArray(list) ? list : [];
}

export async function getBusinessProfiles(): Promise<LocalBusinessProfile[]> {
  const list = await getLocalJson<LocalBusinessProfile[]>(
    BUSINESS_PROFILES_STORAGE_KEY,
    []
  );
  return Array.isArray(list) ? list : [];
}

export async function getBusinessProfileById(
  id: string
): Promise<LocalBusinessProfile | null> {
  const list = await getBusinessProfiles();
  return list.find((item) => item.id === id) || null;
}

export interface SaveBusinessProfileInput {
  id?: string;
  businessName: string;
  ownerName: string;
  category: string;
  subcategory?: string;
  shortDescription?: string;
  description?: string;
  productsServices?: string;
  phone: string;
  whatsapp?: string;
  email?: string;
  district: string;
  locality?: string;
  address?: string;
  openHours?: string;
  yearEstablished?: string;
  logoImage?: string | null;
  coverImage?: string | null;
  galleryImages?: string[];
  socialLinks?: SocialLinks;
}

export async function saveBusinessProfile(
  input: SaveBusinessProfileInput
): Promise<LocalBusinessProfile> {
  const businessName = input.businessName.trim();
  const ownerName = input.ownerName.trim();
  const phone = input.phone.trim();
  const district = input.district.trim();

  if (!businessName) {
    throw new Error('Business name is required.');
  }
  if (!ownerName) {
    throw new Error('Owner / Contact person name is required.');
  }
  if (!phone || phone.replace(/\D/g, '').length < 7) {
    throw new Error('A valid contact phone number is required.');
  }
  if (!district) {
    throw new Error('District is required.');
  }

  const existingList = await getBusinessProfiles();
  const existing = input.id
    ? existingList.find((item) => item.id === input.id)
    : undefined;

  const newLogoRef = await saveImage(input.logoImage);
  const newCoverRef = await saveImage(input.coverImage);
  const rawGallery = input.galleryImages || [];
  const newGalleryRefs: string[] = [];
  for (const img of rawGallery) {
    const savedRef = await saveImage(img);
    if (savedRef) newGalleryRefs.push(savedRef);
  }

  // Clean up replaced images in IndexedDB
  if (existing) {
    if (existing.logoImageRef && existing.logoImageRef !== newLogoRef) {
      await deleteImage(existing.logoImageRef);
    }
    if (existing.coverImageRef && existing.coverImageRef !== newCoverRef) {
      await deleteImage(existing.coverImageRef);
    }
    for (const oldRef of existing.galleryImageRefs || []) {
      if (!newGalleryRefs.includes(oldRef)) {
        await deleteImage(oldRef);
      }
    }
  }

  const now = new Date().toISOString();
  const record: LocalBusinessProfile = {
    id: existing?.id || generateId('biz'),
    businessName,
    ownerName,
    category: input.category.trim() || 'Shops',
    subcategory: input.subcategory?.trim() || '',
    shortDescription: input.shortDescription?.trim() || '',
    description: input.description?.trim() || '',
    productsServices: input.productsServices?.trim() || '',
    phone,
    whatsapp: input.whatsapp?.trim() || phone,
    email: input.email?.trim() || '',
    district,
    locality: input.locality?.trim() || '',
    address: input.address?.trim() || '',
    openHours: input.openHours?.trim() || '',
    yearEstablished: input.yearEstablished?.trim() || '',
    logoImageRef: newLogoRef,
    coverImageRef: newCoverRef,
    galleryImageRefs: newGalleryRefs,
    socialLinks: input.socialLinks || {},
    createdAt: existing?.createdAt || now,
    updatedAt: now,
  };

  const nextList = existing
    ? existingList.map((item) => (item.id === record.id ? record : item))
    : [record, ...existingList];

  await setLocalJson(BUSINESS_PROFILES_STORAGE_KEY, nextList);
  notifyBusinessListeners();
  return record;
}

export async function deleteBusinessProfile(id: string): Promise<void> {
  const existingList = await getBusinessProfiles();
  const target = existingList.find((item) => item.id === id);
  if (target) {
    await deleteImage(target.logoImageRef);
    await deleteImage(target.coverImageRef);
    for (const ref of target.galleryImageRefs || []) {
      await deleteImage(ref);
    }
  }
  const nextList = existingList.filter((item) => item.id !== id);
  await setLocalJson(BUSINESS_PROFILES_STORAGE_KEY, nextList);
  notifyBusinessListeners();
}

// ============================================================================
// Portfolio Profile CRUD
// ============================================================================

export function getPortfolioProfilesSync(): LocalPortfolioProfile[] {
  const list = getLocalJsonSync<LocalPortfolioProfile[]>(
    PORTFOLIO_PROFILES_STORAGE_KEY,
    []
  );
  return Array.isArray(list) ? list : [];
}

export async function getPortfolioProfiles(): Promise<LocalPortfolioProfile[]> {
  const list = await getLocalJson<LocalPortfolioProfile[]>(
    PORTFOLIO_PROFILES_STORAGE_KEY,
    []
  );
  return Array.isArray(list) ? list : [];
}

export async function getPortfolioProfileById(
  id: string
): Promise<LocalPortfolioProfile | null> {
  const list = await getPortfolioProfiles();
  return list.find((item) => item.id === id) || null;
}

export interface SavePortfolioProfileInput {
  id?: string;
  fullName: string;
  profession: string;
  category: string;
  profileImage?: string | null;
  coverImage?: string | null;
  phone: string;
  whatsapp?: string;
  email?: string;
  district: string;
  locality?: string;
  bio?: string;
  skills: string[];
  experience?: string;
  education?: string;
  workImages?: string[];
  socialLinks?: SocialLinks;
}

export async function savePortfolioProfile(
  input: SavePortfolioProfileInput
): Promise<LocalPortfolioProfile> {
  const fullName = input.fullName.trim();
  const profession = input.profession.trim();
  const phone = input.phone.trim();
  const district = input.district.trim();

  if (!fullName) {
    throw new Error('Full name is required.');
  }
  if (!profession) {
    throw new Error('Profession / Role title is required.');
  }
  if (!phone || phone.replace(/\D/g, '').length < 7) {
    throw new Error('A valid contact phone number is required.');
  }
  if (!district) {
    throw new Error('District is required.');
  }

  const existingList = await getPortfolioProfiles();
  const existing = input.id
    ? existingList.find((item) => item.id === input.id)
    : undefined;

  const newProfileImageRef = await saveImage(input.profileImage);
  const newCoverImageRef = await saveImage(input.coverImage);
  const rawWorks = input.workImages || [];
  const newWorkRefs: string[] = [];
  for (const img of rawWorks) {
    const savedRef = await saveImage(img);
    if (savedRef) newWorkRefs.push(savedRef);
  }

  if (existing) {
    if (
      existing.profileImageRef &&
      existing.profileImageRef !== newProfileImageRef
    ) {
      await deleteImage(existing.profileImageRef);
    }
    if (existing.coverImageRef && existing.coverImageRef !== newCoverImageRef) {
      await deleteImage(existing.coverImageRef);
    }
    for (const oldRef of existing.workImageRefs || []) {
      if (!newWorkRefs.includes(oldRef)) {
        await deleteImage(oldRef);
      }
    }
  }

  const now = new Date().toISOString();
  const cleanedSkills = Array.from(
    new Set(
      (input.skills || [])
        .map((s) => s.trim())
        .filter(Boolean)
    )
  );

  const record: LocalPortfolioProfile = {
    id: existing?.id || generateId('port'),
    fullName,
    profession,
    category: input.category.trim() || 'Career / Professional',
    profileImageRef: newProfileImageRef,
    coverImageRef: newCoverImageRef,
    phone,
    whatsapp: input.whatsapp?.trim() || phone,
    email: input.email?.trim() || '',
    district,
    locality: input.locality?.trim() || '',
    bio: input.bio?.trim() || '',
    skills: cleanedSkills,
    experience: input.experience?.trim() || '',
    education: input.education?.trim() || '',
    workImageRefs: newWorkRefs,
    socialLinks: input.socialLinks || {},
    createdAt: existing?.createdAt || now,
    updatedAt: now,
  };

  const nextList = existing
    ? existingList.map((item) => (item.id === record.id ? record : item))
    : [record, ...existingList];

  await setLocalJson(PORTFOLIO_PROFILES_STORAGE_KEY, nextList);
  notifyPortfolioListeners();
  return record;
}

export async function deletePortfolioProfile(id: string): Promise<void> {
  const existingList = await getPortfolioProfiles();
  const target = existingList.find((item) => item.id === id);
  if (target) {
    await deleteImage(target.profileImageRef);
    await deleteImage(target.coverImageRef);
    for (const ref of target.workImageRefs || []) {
      await deleteImage(ref);
    }
  }
  const nextList = existingList.filter((item) => item.id !== id);
  await setLocalJson(PORTFOLIO_PROFILES_STORAGE_KEY, nextList);
  notifyPortfolioListeners();
}
