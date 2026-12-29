import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BANNERS } from '../data/banners';
import { CATEGORIES } from '../data/categories';
import { LISTINGS, NOTIFICATIONS_DATA } from '../data/listings';
import { MENU_CATEGORY_GROUPS, MenuCategoryGroup } from '../data/menuCategories';
import { REGISTERED_PROVIDERS, RegisteredProvider } from '../data/providers';
import { fetchAndCacheMyAccounts } from '../services/accountsCacheService';
import { preloadAllDynamicCategories } from '../services/categoryCacheService';
import {
  BannerItem,
  CategoryItem,
  ListingItem,
  NotificationItem,
} from '../types';
import { useAuth } from './AuthContext';

export type LoadStatus = 'idle' | 'loading' | 'ready' | 'error';

export interface DomainSlice<T> {
  status: LoadStatus;
  data: T;
  error?: string;
}

interface DataCacheContextValue {
  home: DomainSlice<{
    banners: BannerItem[];
    categories: CategoryItem[];
    listings: ListingItem[];
  }>;
  menu: DomainSlice<MenuCategoryGroup[]>;
  nearby: DomainSlice<RegisteredProvider[]>;
  notifications: DomainSlice<NotificationItem[]>;
  profileReady: DomainSlice<boolean>;
  markAllNotificationsRead: () => void;
  clearAllNotifications: () => void;
  retryHome: () => void;
  retryMenu: () => void;
  retryNearby: () => void;
  retryNotifications: () => void;
  retryProfile: () => void;
}

const DataCacheContext = createContext<DataCacheContextValue | null>(null);

export const DataCacheProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { authStatus, accessToken, user } = useAuth();

  const [home, setHome] = useState<DataCacheContextValue['home']>({
    status: 'idle',
    data: { banners: [], categories: [], listings: [] },
  });
  const [menu, setMenu] = useState<DataCacheContextValue['menu']>({
    status: 'idle',
    data: [],
  });
  const [nearby, setNearby] = useState<DataCacheContextValue['nearby']>({
    status: 'idle',
    data: [],
  });
  const [notifications, setNotifications] = useState<
    DataCacheContextValue['notifications']
  >({
    status: 'idle',
    data: [],
  });
  const [profileReady, setProfileReady] = useState<
    DataCacheContextValue['profileReady']
  >({
    status: 'idle',
    data: false,
  });

  const activeTimersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const hasLoadedSessionRef = useRef(false);

  const clearAllTimers = useCallback(() => {
    activeTimersRef.current.forEach((t) => clearTimeout(t));
    activeTimersRef.current = [];
  }, []);

  const scheduleDomain = useCallback(
    <T,>(
      setter: React.Dispatch<React.SetStateAction<DomainSlice<T>>>,
      _delayMs: number,
      loadFn: () => T,
      errorMessage: string
    ) => {
      try {
        const result = loadFn();
        setter({ status: 'ready', data: result });
      } catch (err) {
        setter((prev) => ({
          ...prev,
          status: 'error',
          error: err instanceof Error ? err.message : errorMessage,
        }));
      }
    },
    []
  );

  const retryHome = useCallback(() => {
    scheduleDomain(
      setHome,
      300,
      () => ({
        banners: BANNERS,
        categories: CATEGORIES,
        listings: LISTINGS,
      }),
      'Unable to load Home screen data.'
    );
  }, [scheduleDomain]);

  const retryMenu = useCallback(() => {
    scheduleDomain(
      setMenu,
      250,
      () => MENU_CATEGORY_GROUPS,
      'Unable to load categories.'
    );
  }, [scheduleDomain]);

  const retryNearby = useCallback(() => {
    scheduleDomain(
      setNearby,
      280,
      () => REGISTERED_PROVIDERS,
      'Unable to load nearby providers.'
    );
  }, [scheduleDomain]);

  const retryNotifications = useCallback(() => {
    const STATE_KEY = 'storemate_notif_state_v1';

    setNotifications((prev) => ({ ...prev, status: 'loading', error: undefined }));
    AsyncStorage.getItem(STATE_KEY)
      .then((r) => (r ? JSON.parse(r) : {}))
      .catch(() => ({}))
      .then((localState) => {
        if (localState?.cleared) {
          setNotifications({ status: 'ready', data: [] });
          return;
        }
        const baseList: NotificationItem[] = NOTIFICATIONS_DATA;
        const readAll = Boolean(localState?.readAll);
        setNotifications({
          status: 'ready',
          data: readAll ? baseList.map((n) => ({ ...n, unread: false })) : baseList,
        });
      });
  }, []);

  const retryProfile = useCallback(() => {
    scheduleDomain(
      setProfileReady,
      220,
      () => true,
      'Unable to load profile details.'
    );
  }, [scheduleDomain]);

  useEffect(() => {
    if (authStatus === 'authenticated' || authStatus === 'unauthenticated') {
      if (hasLoadedSessionRef.current) return;
      hasLoadedSessionRef.current = true;

      retryHome();
      retryMenu();
      retryNearby();
      retryNotifications();
      retryProfile();
      void preloadAllDynamicCategories();
      if (authStatus === 'authenticated' && accessToken && user?.id) {
        void fetchAndCacheMyAccounts(accessToken, user.id).catch(() => {});
      }
      return;
    }

    if (authStatus === 'checking') {
      hasLoadedSessionRef.current = false;
      clearAllTimers();
      const resetTimer = setTimeout(() => {
        setHome({
          status: 'idle',
          data: { banners: [], categories: [], listings: [] },
        });
        setMenu({ status: 'idle', data: [] });
        setNearby({ status: 'idle', data: [] });
        setNotifications({ status: 'idle', data: [] });
        setProfileReady({ status: 'idle', data: false });
      }, 0);
      return () => clearTimeout(resetTimer);
    }
  }, [
    authStatus,
    accessToken,
    user?.id,
    clearAllTimers,
    retryHome,
    retryMenu,
    retryNearby,
    retryNotifications,
    retryProfile,
  ]);

  useEffect(() => {
    return () => clearAllTimers();
  }, [clearAllTimers]);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => ({
      ...prev,
      data: prev.data.map((n) => ({ ...n, unread: false })),
    }));
    AsyncStorage.getItem('storemate_notif_state_v1')
      .then((r) => (r ? JSON.parse(r) : {}))
      .then((st) =>
        AsyncStorage.setItem(
          'storemate_notif_state_v1',
          JSON.stringify({ ...st, readAll: true })
        )
      )
      .catch(() => {});
  }, []);

  const clearAllNotifications = useCallback(() => {
    setNotifications((prev) => ({ ...prev, data: [] }));
    AsyncStorage.setItem(
      'storemate_notif_state_v1',
      JSON.stringify({ readAll: true, cleared: true })
    ).catch(() => {});
  }, []);

  return (
    <DataCacheContext.Provider
      value={{
        home,
        menu,
        nearby,
        notifications,
        profileReady,
        markAllNotificationsRead,
        clearAllNotifications,
        retryHome,
        retryMenu,
        retryNearby,
        retryNotifications,
        retryProfile,
      }}
    >
      {children}
    </DataCacheContext.Provider>
  );
};

export function useDataCache(): DataCacheContextValue {
  const ctx = useContext(DataCacheContext);
  if (!ctx) {
    throw new Error('useDataCache must be used inside DataCacheProvider');
  }
  return ctx;
}
