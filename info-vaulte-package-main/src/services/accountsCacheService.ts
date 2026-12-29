import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  BackendBusinessProfile,
  BackendPortfolioProfile,
  EmergencyProviderDTO,
  getMyBusinessProfilesApi,
  getMyEmergencyProvidersApi,
  getMyPortfolioProfilesApi,
} from '../api/backendApi';

export type AccountKind = 'business' | 'portfolio' | 'emergency';

export interface ManagedAccountItem {
  id: string;
  kind: AccountKind;
  name: string;
  accountTypeLabel: string;
  category: string;
  location: string;
  status: string;
  imageUrl?: string | null;
  description?: string;
  contactNumber?: string;
  rawBusiness?: BackendBusinessProfile;
  rawPortfolio?: BackendPortfolioProfile;
  rawEmergency?: EmergencyProviderDTO;
}

const STORAGE_PREFIX = 'infovault_my_accounts_v1_';
const memoryAccounts = new Map<string, ManagedAccountItem[]>();
const inFlightAccounts = new Map<string, Promise<ManagedAccountItem[]>>();

export function getInstantMyAccounts(userId?: string | null): ManagedAccountItem[] {
  if (!userId) return [];
  return memoryAccounts.get(userId) || [];
}

export async function hydrateMyAccountsFromStorage(
  userId?: string | null
): Promise<ManagedAccountItem[]> {
  if (!userId) return [];
  const mem = memoryAccounts.get(userId);
  if (mem) return mem;
  try {
    const raw = await AsyncStorage.getItem(`${STORAGE_PREFIX}${userId}`);
    if (raw) {
      const parsed = JSON.parse(raw) as ManagedAccountItem[];
      if (Array.isArray(parsed)) {
        memoryAccounts.set(userId, parsed);
        return parsed;
      }
    }
  } catch {
    // ignore storage read error
  }
  return [];
}

export function invalidateMyAccountsCache(userId?: string | null): void {
  if (userId) {
    memoryAccounts.delete(userId);
    AsyncStorage.removeItem(`${STORAGE_PREFIX}${userId}`).catch(() => {});
  } else {
    memoryAccounts.clear();
  }
}

export async function fetchAndCacheMyAccounts(
  accessToken: string,
  userId?: string | null
): Promise<ManagedAccountItem[]> {
  const key = userId || 'current';
  const existing = inFlightAccounts.get(key);
  if (existing) return existing;

  const job = (async () => {
    try {
      const [bizRes, portRes, emgRes] = await Promise.allSettled([
        getMyBusinessProfilesApi(accessToken),
        getMyPortfolioProfilesApi(accessToken),
        getMyEmergencyProvidersApi(accessToken),
      ]);

      const allRejected =
        bizRes.status === 'rejected' &&
        portRes.status === 'rejected' &&
        emgRes.status === 'rejected';

      if (allRejected) {
        const cached = getInstantMyAccounts(userId);
        if (cached.length > 0) return cached;
        throw bizRes.reason;
      }

      const list: ManagedAccountItem[] = [];

      if (bizRes.status === 'fulfilled') {
        for (const b of bizRes.value.businessProfiles || []) {
          list.push({
            id: b.id,
            kind: 'business',
            name: b.businessName,
            accountTypeLabel: 'Business Profile',
            category: b.subCategory
              ? `${b.businessCategory} • ${b.subCategory}`
              : b.businessCategory,
            location: [b.locality, b.district].filter(Boolean).join(', '),
            status: b.publicationStatus || 'PUBLISHED',
            imageUrl: b.profileImage,
            description: b.description,
            contactNumber: b.contactNumber,
            rawBusiness: b,
          });
        }
      }

      if (portRes.status === 'fulfilled') {
        for (const p of portRes.value.portfolioProfiles || []) {
          list.push({
            id: p.id,
            kind: 'portfolio',
            name: p.fullName,
            accountTypeLabel:
              p.portfolioType === 'student'
                ? 'Student Portfolio'
                : 'Portfolio Profile',
            category: p.profession || p.category || 'Portfolio',
            location: [p.locality, p.district].filter(Boolean).join(', '),
            status: p.publicationStatus || 'PUBLISHED',
            imageUrl: p.profileImage,
            description: p.description,
            contactNumber: p.contactNumber,
            rawPortfolio: p,
          });
        }
      }

      if (emgRes.status === 'fulfilled') {
        for (const e of emgRes.value.providers || []) {
          list.push({
            id: e.id,
            kind: 'emergency',
            name: e.name,
            accountTypeLabel: 'Emergency Profile',
            category: e.subCategoryKey || 'Emergency Service',
            location: e.address || '',
            status: e.verificationStatus || 'PUBLISHED',
            imageUrl: e.imageUrl,
            description: e.description || e.address,
            contactNumber: e.phone || undefined,
            rawEmergency: e,
          });
        }
      }

      if (userId) {
        memoryAccounts.set(userId, list);
        AsyncStorage.setItem(
          `${STORAGE_PREFIX}${userId}`,
          JSON.stringify(list)
        ).catch(() => {});
      }
      return list;
    } finally {
      inFlightAccounts.delete(key);
    }
  })();

  inFlightAccounts.set(key, job);
  return job;
}
