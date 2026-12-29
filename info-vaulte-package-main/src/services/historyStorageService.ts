import {
  getLocalJson,
  getLocalJsonSync,
  setLocalJson,
} from './localStorageService';

export const HISTORY_STORAGE_KEY = 'storemate_view_history_v1';
const MAX_HISTORY_ITEMS = 50;

export type HistoryItemType = 'business' | 'portfolio' | 'listing';

export interface ViewHistoryItem {
  id: string;
  targetId: string;
  type: HistoryItemType;
  title: string;
  subtitle: string;
  imageRef?: string | null;
  viewedAt: string;
}

type HistoryListener = () => void;
const historyListeners = new Set<HistoryListener>();

export function subscribeHistory(listener: HistoryListener): () => void {
  historyListeners.add(listener);
  return () => {
    historyListeners.delete(listener);
  };
}

function notifyHistoryListeners() {
  historyListeners.forEach((fn) => fn());
}

export function getHistorySync(): ViewHistoryItem[] {
  const list = getLocalJsonSync<ViewHistoryItem[]>(HISTORY_STORAGE_KEY, []);
  return Array.isArray(list) ? list : [];
}

export async function getHistory(): Promise<ViewHistoryItem[]> {
  const list = await getLocalJson<ViewHistoryItem[]>(HISTORY_STORAGE_KEY, []);
  return Array.isArray(list) ? list : [];
}

export async function addHistoryEntry(input: {
  targetId: string;
  type: HistoryItemType;
  title: string;
  subtitle: string;
  imageRef?: string | null;
}): Promise<void> {
  const existing = await getHistory();
  const filtered = existing.filter(
    (item) => !(item.targetId === input.targetId && item.type === input.type)
  );
  const entry: ViewHistoryItem = {
    id: `hist_${input.type}_${input.targetId}`,
    targetId: input.targetId,
    type: input.type,
    title: input.title,
    subtitle: input.subtitle,
    imageRef: input.imageRef || null,
    viewedAt: new Date().toISOString(),
  };
  const next = [entry, ...filtered].slice(0, MAX_HISTORY_ITEMS);
  await setLocalJson(HISTORY_STORAGE_KEY, next);
  notifyHistoryListeners();
}

export async function removeHistoryEntry(id: string): Promise<void> {
  const existing = await getHistory();
  const next = existing.filter((item) => item.id !== id);
  await setLocalJson(HISTORY_STORAGE_KEY, next);
  notifyHistoryListeners();
}

export async function clearHistory(): Promise<void> {
  await setLocalJson(HISTORY_STORAGE_KEY, []);
  notifyHistoryListeners();
}
