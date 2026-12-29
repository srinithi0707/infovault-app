import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const ELITE_MODE_KEY = 'storemate_elite_mode_v1';

interface EliteModeContextValue {
  isEliteMode: boolean;
  toggleEliteMode: () => void;
  setEliteMode: (val: boolean) => void;
  openEBadgeDetails: () => void;
  setEBadgeNavigator: (fn: () => void) => void;
}

const EliteModeContext = createContext<EliteModeContextValue>({
  isEliteMode: false,
  toggleEliteMode: () => {},
  setEliteMode: () => {},
  openEBadgeDetails: () => {},
  setEBadgeNavigator: () => {},
});

export const EliteModeProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [isEliteMode, setIsEliteMode] = useState(false);
  const navigatorRef = useRef<() => void>(() => {});

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(ELITE_MODE_KEY)
      .then((val) => {
        if (active && val === 'true') {
          setIsEliteMode(true);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const setEliteMode = useCallback((val: boolean) => {
    setIsEliteMode(val);
    AsyncStorage.setItem(ELITE_MODE_KEY, val ? 'true' : 'false').catch(() => {});
  }, []);

  const toggleEliteMode = useCallback(() => {
    setIsEliteMode((prev) => {
      const next = !prev;
      AsyncStorage.setItem(ELITE_MODE_KEY, next ? 'true' : 'false').catch(() => {});
      return next;
    });
  }, []);

  const setEBadgeNavigator = useCallback((fn: () => void) => {
    navigatorRef.current = fn;
  }, []);

  const openEBadgeDetails = useCallback(() => {
    navigatorRef.current();
  }, []);

  return (
    <EliteModeContext.Provider
      value={{
        isEliteMode,
        toggleEliteMode,
        setEliteMode,
        openEBadgeDetails,
        setEBadgeNavigator,
      }}
    >
      {children}
    </EliteModeContext.Provider>
  );
};

export const useEliteMode = () => useContext(EliteModeContext);
