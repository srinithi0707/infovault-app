import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { fetchLikeCountsApi, registerCardLikeApi, toggleCardLikeApi } from '../api/backendApi';
import { useAuth } from './AuthContext';
import { notifyModal } from './NotificationModalContext';

interface LikesContextValue {
  counts: Record<string, number>;
  likedMap: Record<string, boolean>;
  ensureLoaded: (cardId: string) => void;
  likeCard: (cardId: string, cardType: string) => Promise<void>;
  toggleLikeCard: (cardId: string, cardType: string) => Promise<void>;
}

const EMPTY_LIKED_MAP: Record<string, boolean> = {};

const LikesContext = createContext<LikesContextValue>({
  counts: {},
  likedMap: {},
  ensureLoaded: () => {},
  likeCard: async () => {},
  toggleLikeCard: async () => {},
});

export function formatLikeCount(count: number): string {
  const n = Math.max(0, Math.floor(count || 0));
  if (n === 1) return '1 Like';
  if (n >= 1000) {
    const k = (n / 1000).toFixed(1).replace(/\.0$/, '');
    return `${k}K Likes`;
  }
  return `${n} Likes`;
}

export const LikesProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { accessToken, user } = useAuth();
  const isAuthenticated = Boolean(accessToken && user);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [likedMap, setLikedMap] = useState<Record<string, boolean>>({});

  const fetchedSetRef = useRef<Set<string>>(new Set());
  const pendingBatchRef = useRef<Set<string>>(new Set());
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inFlightLikeRef = useRef<Set<string>>(new Set());

  // Reset fetched set when auth session changes
  useEffect(() => {
    fetchedSetRef.current.clear();
  }, [isAuthenticated, accessToken]);

  const effectiveLikedMap = isAuthenticated ? likedMap : EMPTY_LIKED_MAP;

  const flushBatch = useCallback(() => {
    const batch = Array.from(pendingBatchRef.current).slice(0, 100);
    if (batch.length === 0) return;
    batch.forEach((id) => pendingBatchRef.current.delete(id));

    fetchLikeCountsApi(batch, accessToken)
      .then((res) => {
        setCounts((prev) => ({ ...prev, ...(res.counts || {}) }));
        if (accessToken && res.likedByMe) {
          setLikedMap((prev) => ({ ...prev, ...res.likedByMe }));
        }
      })
      .catch(() => {});
  }, [accessToken]);

  const ensureLoaded = useCallback(
    (cardId: string) => {
      const id = String(cardId || '').trim();
      if (!id || fetchedSetRef.current.has(id)) return;
      fetchedSetRef.current.add(id);
      pendingBatchRef.current.add(id);

      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(flushBatch, 60);
    },
    [flushBatch]
  );

  const likeCard = useCallback(
    async (cardId: string, cardType: string) => {
      const id = String(cardId || '').trim();
      if (!id) return;

      if (!isAuthenticated || !accessToken) {
        notifyModal({
          kind: 'info',
          title: 'Login Required',
          message: 'Please sign in to your InfoVault account to like this card.',
        });
        return;
      }

      // One-way like & double-click guard
      if (likedMap[id] || inFlightLikeRef.current.has(id)) {
        return;
      }

      inFlightLikeRef.current.add(id);
      const prevCount = counts[id] ?? 0;

      // Optimistic immediate UI update
      setLikedMap((prev) => ({ ...prev, [id]: true }));
      setCounts((prev) => ({ ...prev, [id]: prevCount + 1 }));

      try {
        const res = await registerCardLikeApi(id, cardType, accessToken);
        setLikedMap((prev) => ({ ...prev, [id]: true }));
        setCounts((prev) => ({ ...prev, [id]: res.likeCount }));
      } catch {
        // Revert optimistic update on network/auth failure
        setLikedMap((prev) => ({ ...prev, [id]: false }));
        setCounts((prev) => ({ ...prev, [id]: prevCount }));
      } finally {
        inFlightLikeRef.current.delete(id);
      }
    },
    [accessToken, counts, isAuthenticated, likedMap]
  );

  const toggleLikeCard = useCallback(
    async (cardId: string, cardType: string) => {
      const id = String(cardId || '').trim();
      if (!id) return;

      if (!isAuthenticated || !accessToken) {
        notifyModal({
          kind: 'info',
          title: 'Login Required',
          message: 'Please sign in to your InfoVault account to like this card.',
        });
        return;
      }

      if (inFlightLikeRef.current.has(id)) {
        return;
      }

      inFlightLikeRef.current.add(id);
      const prevLiked = Boolean(likedMap[id]);
      const prevCount = counts[id] ?? 0;
      const nextLiked = !prevLiked;
      const nextCount = Math.max(0, prevCount + (nextLiked ? 1 : -1));

      // Optimistic immediate UI update
      setLikedMap((prev) => ({ ...prev, [id]: nextLiked }));
      setCounts((prev) => ({ ...prev, [id]: nextCount }));

      try {
        const res = await toggleCardLikeApi(id, cardType, accessToken);
        setLikedMap((prev) => ({ ...prev, [id]: Boolean(res.liked) }));
        setCounts((prev) => ({ ...prev, [id]: res.likeCount }));
      } catch {
        // Revert optimistic update on network/auth failure
        setLikedMap((prev) => ({ ...prev, [id]: prevLiked }));
        setCounts((prev) => ({ ...prev, [id]: prevCount }));
      } finally {
        inFlightLikeRef.current.delete(id);
      }
    },
    [accessToken, counts, isAuthenticated, likedMap]
  );

  return (
    <LikesContext.Provider
      value={{ counts, likedMap: effectiveLikedMap, ensureLoaded, likeCard, toggleLikeCard }}
    >
      {children}
    </LikesContext.Provider>
  );
};

export function useLikes() {
  return useContext(LikesContext);
}
