import { useCallback, useEffect, useState } from 'react';
import {
  deleteBusinessProfile,
  deletePortfolioProfile,
  getBusinessProfiles,
  getBusinessProfilesSync,
  getPortfolioProfiles,
  getPortfolioProfilesSync,
  LocalBusinessProfile,
  LocalPortfolioProfile,
  SaveBusinessProfileInput,
  saveBusinessProfile,
  SavePortfolioProfileInput,
  savePortfolioProfile,
  subscribeBusinessProfiles,
  subscribePortfolioProfiles,
} from '../services/profileStorageService';

export function useBusinessProfiles() {
  const [profiles, setProfiles] = useState<LocalBusinessProfile[]>(() =>
    getBusinessProfilesSync()
  );
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getBusinessProfiles();
      setProfiles(data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    getBusinessProfiles().then((data) => {
      if (active) setProfiles(data);
    });
    const unsub = subscribeBusinessProfiles(() => {
      getBusinessProfiles().then((data) => {
        if (active) setProfiles(data);
      });
    });
    return () => {
      active = false;
      unsub();
    };
  }, []);

  const save = useCallback(async (input: SaveBusinessProfileInput) => {
    return saveBusinessProfile(input);
  }, []);

  const remove = useCallback(async (id: string) => {
    await deleteBusinessProfile(id);
  }, []);

  return { profiles, loading, refresh, save, remove };
}

export function usePortfolioProfiles() {
  const [profiles, setProfiles] = useState<LocalPortfolioProfile[]>(() =>
    getPortfolioProfilesSync()
  );
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getPortfolioProfiles();
      setProfiles(data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    getPortfolioProfiles().then((data) => {
      if (active) setProfiles(data);
    });
    const unsub = subscribePortfolioProfiles(() => {
      getPortfolioProfiles().then((data) => {
        if (active) setProfiles(data);
      });
    });
    return () => {
      active = false;
      unsub();
    };
  }, []);

  const save = useCallback(async (input: SavePortfolioProfileInput) => {
    return savePortfolioProfile(input);
  }, []);

  const remove = useCallback(async (id: string) => {
    await deletePortfolioProfile(id);
  }, []);

  return { profiles, loading, refresh, save, remove };
}
