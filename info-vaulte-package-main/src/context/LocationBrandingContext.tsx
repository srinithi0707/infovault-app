import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ALL_DISTRICTS_OPTION } from '../data/districts';

const STORAGE_KEY = 'storemate_selected_district_v1';

export interface ResolvedAppBranding {
  appName: string;
  primaryWord: string;
  secondaryWord: string;
}

export function resolveAppBranding(
  district?: string | null
): ResolvedAppBranding {
  const raw = String(district || '').trim().toLowerCase();
  if (!raw || raw === 'all' || raw === 'all tamil nadu') {
    return { appName: 'UPM App', primaryWord: 'UPM', secondaryWord: 'App' };
  }
  if (raw === 'udumalpet' || raw === 'udumalai') {
    return { appName: 'Udumalai App', primaryWord: 'Udumalai', secondaryWord: 'App' };
  }
  if (raw === 'pollachi') {
    return { appName: 'Pollachi App', primaryWord: 'Pollachi', secondaryWord: 'App' };
  }
  if (raw === 'palani') {
    return { appName: 'Palani App', primaryWord: 'Palani', secondaryWord: 'App' };
  }
  if (raw === 'madathukulam') {
    return {
      appName: 'Madathukulam App',
      primaryWord: 'Madathukulam',
      secondaryWord: 'App',
    };
  }
  return { appName: 'UPM App', primaryWord: 'UPM', secondaryWord: 'App' };
}

interface LocationBrandingContextValue extends ResolvedAppBranding {
  selectedDistrict: string;
  setSelectedDistrict: (district: string) => void;
}

const LocationBrandingContext = createContext<LocationBrandingContextValue>({
  selectedDistrict: ALL_DISTRICTS_OPTION,
  setSelectedDistrict: () => {},
  appName: 'UPM App',
  primaryWord: 'UPM',
  secondaryWord: 'App',
});

export const LocationBrandingProvider: React.FC<{
  children: React.ReactNode;
}> = ({ children }) => {
  const [selectedDistrict, setSelectedDistrictState] =
    useState<string>(ALL_DISTRICTS_OPTION);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((saved) => {
        if (saved) setSelectedDistrictState(saved);
      })
      .catch(() => {});
  }, []);

  const setSelectedDistrict = useCallback((district: string) => {
    setSelectedDistrictState(district);
    AsyncStorage.setItem(STORAGE_KEY, district).catch(() => {});
  }, []);

  const branding = useMemo(
    () => resolveAppBranding(selectedDistrict),
    [selectedDistrict]
  );

  useEffect(() => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      document.title = branding.appName;
    }
  }, [branding.appName]);

  const value = useMemo<LocationBrandingContextValue>(
    () => ({
      selectedDistrict,
      setSelectedDistrict,
      ...branding,
    }),
    [selectedDistrict, setSelectedDistrict, branding]
  );

  return (
    <LocationBrandingContext.Provider value={value}>
      {children}
    </LocationBrandingContext.Provider>
  );
};

export function useLocationBranding(): LocationBrandingContextValue {
  return useContext(LocationBrandingContext);
}
