import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  DynamicCategoryTreeDTO,
  DynamicFormDefinitionDTO,
  fetchDynamicCategoriesTreeApi,
  fetchDynamicFormSchemaApi,
} from '../api/backendApi';

export type DynamicCategoryProfileType = 'business' | 'professional' | 'student';

const STORAGE_PREFIX = 'infovault_dyn_cats_v1_';
const CACHE_TTL_MS = 5 * 60_000;

interface CachedEntry {
  categories: DynamicCategoryTreeDTO[];
  fetchedAt: number;
}

const memoryCache = new Map<DynamicCategoryProfileType, CachedEntry>();
const inFlight = new Map<
  DynamicCategoryProfileType,
  Promise<DynamicCategoryTreeDTO[]>
>();

function filterForProfileType(
  profileType: DynamicCategoryProfileType,
  cats: DynamicCategoryTreeDTO[]
): DynamicCategoryTreeDTO[] {
  const cleaned = (cats || []).filter(
    (c) => !c.key.startsWith('demo-') && !c.name.toLowerCase().startsWith('demo custom')
  );
  if (profileType === 'business') {
    return cleaned.filter((c) => c.key !== 'emergency');
  }
  return cleaned;
}

export function getInstantDynamicCategories(
  profileType: DynamicCategoryProfileType
): DynamicCategoryTreeDTO[] {
  return memoryCache.get(profileType)?.categories || [];
}

export async function hydrateDynamicCategoriesFromStorage(
  profileType: DynamicCategoryProfileType
): Promise<DynamicCategoryTreeDTO[]> {
  const mem = memoryCache.get(profileType);
  if (mem && mem.categories.length > 0) {
    return mem.categories;
  }
  try {
    const raw = await AsyncStorage.getItem(`${STORAGE_PREFIX}${profileType}`);
    if (raw) {
      const parsed = JSON.parse(raw) as CachedEntry;
      if (Array.isArray(parsed?.categories) && parsed.categories.length > 0) {
        const filtered = filterForProfileType(profileType, parsed.categories);
        memoryCache.set(profileType, {
          categories: filtered,
          fetchedAt: parsed.fetchedAt || 0,
        });
        return filtered;
      }
    }
  } catch {
    // ignore storage read error
  }
  return [];
}

export async function loadAndCacheDynamicCategories(
  profileType: DynamicCategoryProfileType,
  forceRefresh = false
): Promise<DynamicCategoryTreeDTO[]> {
  const mem = memoryCache.get(profileType);
  if (
    !forceRefresh &&
    mem &&
    mem.categories.length > 0 &&
    Date.now() - mem.fetchedAt < CACHE_TTL_MS
  ) {
    return mem.categories;
  }

  const existingJob = inFlight.get(profileType);
  if (existingJob) {
    return existingJob;
  }

  const job = (async () => {
    try {
      const res = await fetchDynamicCategoriesTreeApi(profileType);
      const filtered = filterForProfileType(profileType, res.categories || []);
      const entry: CachedEntry = {
        categories: filtered,
        fetchedAt: Date.now(),
      };
      memoryCache.set(profileType, entry);
      AsyncStorage.setItem(
        `${STORAGE_PREFIX}${profileType}`,
        JSON.stringify(entry)
      ).catch(() => {});
      return filtered;
    } catch (err) {
      const fallback =
        memoryCache.get(profileType)?.categories ||
        (await hydrateDynamicCategoriesFromStorage(profileType));
      if (fallback.length > 0) {
        return fallback;
      }
      throw err;
    } finally {
      inFlight.delete(profileType);
    }
  })();

  inFlight.set(profileType, job);
  return job;
}

export function invalidateDynamicCategoriesCache(
  profileType?: DynamicCategoryProfileType
): void {
  if (profileType) {
    memoryCache.delete(profileType);
    AsyncStorage.removeItem(`${STORAGE_PREFIX}${profileType}`).catch(() => {});
  } else {
    memoryCache.clear();
    (['business', 'professional', 'student'] as DynamicCategoryProfileType[]).forEach(
      (t) => {
        AsyncStorage.removeItem(`${STORAGE_PREFIX}${t}`).catch(() => {});
      }
    );
  }
}

export async function preloadAllDynamicCategories(): Promise<void> {
  const types: DynamicCategoryProfileType[] = [
    'business',
    'professional',
    'student',
  ];
  await Promise.all(
    types.map(async (t) => {
      await hydrateDynamicCategoriesFromStorage(t);
      await loadAndCacheDynamicCategories(t).catch(() => {});
    })
  );
}

const SCHEMA_STORAGE_PREFIX = 'infovault_dyn_schema_v1_';
const schemaMemoryCache = new Map<
  string,
  { form: DynamicFormDefinitionDTO; fetchedAt: number }
>();
const inFlightSchema = new Map<string, Promise<DynamicFormDefinitionDTO>>();

function schemaKey(
  profileType: DynamicCategoryProfileType,
  categoryKey: string,
  subcategoryKey?: string | null
): string {
  return `${profileType}:${categoryKey}:${subcategoryKey || ''}`;
}

export function getInstantDynamicFormSchema(
  profileType: DynamicCategoryProfileType,
  categoryKey: string,
  subcategoryKey?: string | null
): DynamicFormDefinitionDTO | null {
  const exact = schemaMemoryCache.get(
    schemaKey(profileType, categoryKey, subcategoryKey)
  );
  if (exact) return exact.form;
  const catLevel = schemaMemoryCache.get(
    schemaKey(profileType, categoryKey, null)
  );
  if (catLevel) return catLevel.form;
  return null;
}

export async function loadAndCacheDynamicFormSchema(params: {
  profileType: DynamicCategoryProfileType;
  categoryKey: string;
  subcategoryKey?: string | null;
}): Promise<DynamicFormDefinitionDTO> {
  const key = schemaKey(
    params.profileType,
    params.categoryKey,
    params.subcategoryKey
  );
  const mem = schemaMemoryCache.get(key);
  if (mem && Date.now() - mem.fetchedAt < CACHE_TTL_MS) {
    return mem.form;
  }

  const existing = inFlightSchema.get(key);
  if (existing) return existing;

  const job = (async () => {
    try {
      const res = await fetchDynamicFormSchemaApi(params);
      const entry = { form: res.form, fetchedAt: Date.now() };
      schemaMemoryCache.set(key, entry);
      if (params.subcategoryKey) {
        schemaMemoryCache.set(
          schemaKey(params.profileType, params.categoryKey, null),
          entry
        );
      }
      AsyncStorage.setItem(
        `${SCHEMA_STORAGE_PREFIX}${key}`,
        JSON.stringify(entry)
      ).catch(() => {});
      return res.form;
    } catch (err) {
      const fallback = getInstantDynamicFormSchema(
        params.profileType,
        params.categoryKey,
        params.subcategoryKey
      );
      if (fallback) return fallback;
      try {
        const raw = await AsyncStorage.getItem(`${SCHEMA_STORAGE_PREFIX}${key}`);
        if (raw) {
          const parsed = JSON.parse(raw) as { form?: DynamicFormDefinitionDTO };
          if (parsed?.form) {
            schemaMemoryCache.set(key, { form: parsed.form, fetchedAt: 0 });
            return parsed.form;
          }
        }
      } catch {
        // ignore storage error
      }
      throw err;
    } finally {
      inFlightSchema.delete(key);
    }
  })();

  inFlightSchema.set(key, job);
  return job;
}
