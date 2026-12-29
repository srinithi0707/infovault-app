import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  BackendUser,
  getMeApi,
  loginApi,
  logoutApi,
  refreshTokenApi,
  registerApi,
  setApiTokenRefresher,
  updateLanguageApi,
} from '../api/backendApi';
import { MembershipRecord } from '../data/membershipData';
import {
  getLocalJson,
  removeLocalItem,
  setLocalJson,
} from '../services/localStorageService';

export type AuthStatus = 'checking' | 'unauthenticated' | 'authenticated';

interface StoredAuthSession {
  accessToken: string;
  refreshToken: string;
  user: BackendUser;
}

interface AuthContextValue {
  authStatus: AuthStatus;
  accessToken: string | null;
  customerToken: string | null;
  refreshToken: string | null;
  user: BackendUser | null;
  membership: MembershipRecord | null;
  login: (identifier: string, password: string) => Promise<void>;
  register: (input: {
    fullName: string;
    phoneNumber: string;
    username: string;
    password: string;
    confirmPassword: string;
  }) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  updateLanguagePreference: (lang: 'en' | 'ta') => Promise<void>;
}

const SESSION_STORAGE_KEY = 'storemate_auth_session_v3';

function isAuthSessionInvalidError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const status = (err as { status?: number; statusCode?: number }).status ??
    (err as { statusCode?: number }).statusCode;
  if (status === 401 || status === 403) return true;
  const msg = String((err as { message?: string }).message || '').toLowerCase();
  return (
    msg.includes('invalid or expired refresh token') ||
    msg.includes('refresh token revoked') ||
    msg.includes('session expired') ||
    msg.includes('invalid refresh token')
  );
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [authStatus, setAuthStatus] = useState<AuthStatus>('checking');
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [refreshToken, setRefreshToken] = useState<string | null>(null);
  const [user, setUser] = useState<BackendUser | null>(null);
  const refreshInFlightRef = useRef<Promise<string | null> | null>(null);

  const saveSession = useCallback(async (session: StoredAuthSession) => {
    setAccessToken(session.accessToken);
    setRefreshToken(session.refreshToken);
    setUser(session.user);
    setAuthStatus('authenticated');
    await setLocalJson(SESSION_STORAGE_KEY, session);
  }, []);

  const clearSession = useCallback(async () => {
    setAccessToken(null);
    setRefreshToken(null);
    setUser(null);
    setAuthStatus('unauthenticated');
    await removeLocalItem(SESSION_STORAGE_KEY);
  }, []);

  useEffect(() => {
    if (!refreshToken) {
      setApiTokenRefresher(null);
      return;
    }
    setApiTokenRefresher(async () => {
      if (refreshInFlightRef.current) return refreshInFlightRef.current;
      const job = (async () => {
        try {
          const refreshed = await refreshTokenApi(refreshToken);
          await saveSession({
            accessToken: refreshed.accessToken,
            refreshToken: refreshed.refreshToken,
            user: refreshed.user,
          });
          return refreshed.accessToken;
        } catch (err) {
          if (isAuthSessionInvalidError(err)) {
            await clearSession();
          }
          return null;
        } finally {
          refreshInFlightRef.current = null;
        }
      })();
      refreshInFlightRef.current = job;
      return job;
    });
    return () => setApiTokenRefresher(null);
  }, [clearSession, refreshToken, saveSession]);

  useEffect(() => {
    let active = true;
    const bootstrap = async () => {
      try {
        const stored = await getLocalJson<StoredAuthSession | null>(
          SESSION_STORAGE_KEY,
          null
        );
        if (!stored?.accessToken || !stored?.refreshToken) {
          if (active) setAuthStatus('unauthenticated');
          return;
        }
        // Restore persisted session immediately so cold starts or offline launches never log users out.
        if (active) {
          setAccessToken(stored.accessToken);
          setRefreshToken(stored.refreshToken);
          setUser(stored.user);
          setAuthStatus('authenticated');
        }
        try {
          const meRes = await getMeApi(stored.accessToken);
          if (active) {
            await saveSession({
              accessToken: stored.accessToken,
              refreshToken: stored.refreshToken,
              user: meRes.user,
            });
          }
        } catch (meErr) {
          try {
            const refreshed = await refreshTokenApi(stored.refreshToken);
            if (active) {
              await saveSession({
                accessToken: refreshed.accessToken,
                refreshToken: refreshed.refreshToken,
                user: refreshed.user,
              });
            }
          } catch (refreshErr) {
            if (
              active &&
              (isAuthSessionInvalidError(refreshErr) ||
                (isAuthSessionInvalidError(meErr) &&
                  isAuthSessionInvalidError(refreshErr)))
            ) {
              await clearSession();
            }
          }
        }
      } catch {
        if (active) setAuthStatus('unauthenticated');
      }
    };
    bootstrap();
    return () => {
      active = false;
    };
  }, [clearSession, saveSession]);

  const login = useCallback(
    async (identifier: string, password: string) => {
      const res = await loginApi({ identifier, password });
      await saveSession({
        accessToken: res.accessToken,
        refreshToken: res.refreshToken,
        user: res.user,
      });
    },
    [saveSession]
  );

  const register = useCallback(
    async (input: {
      fullName: string;
      phoneNumber: string;
      username: string;
      password: string;
      confirmPassword: string;
    }) => {
      const res = await registerApi(input);
      await saveSession({
        accessToken: res.accessToken,
        refreshToken: res.refreshToken,
        user: res.user,
      });
    },
    [saveSession]
  );

  const logout = useCallback(async () => {
    if (accessToken) {
      await logoutApi(accessToken, refreshToken).catch(() => {});
    }
    await clearSession();
  }, [accessToken, clearSession, refreshToken]);

  const refreshUser = useCallback(async () => {
    if (!accessToken) return;
    try {
      const meRes = await getMeApi(accessToken);
      if (refreshToken) {
        await saveSession({
          accessToken,
          refreshToken,
          user: meRes.user,
        });
      }
    } catch {
      if (refreshToken) {
        const refreshed = await refreshTokenApi(refreshToken);
        await saveSession({
          accessToken: refreshed.accessToken,
          refreshToken: refreshed.refreshToken,
          user: refreshed.user,
        });
      }
    }
  }, [accessToken, refreshToken, saveSession]);

  const updateLanguagePreference = useCallback(
    async (lang: 'en' | 'ta') => {
      await setLocalJson('storemate_language', lang).catch(() => {});
      if (accessToken) {
        const res = await updateLanguageApi(lang, accessToken).catch(() => null);
        if (res?.user && refreshToken) {
          await saveSession({
            accessToken,
            refreshToken,
            user: res.user,
          });
        }
      }
    },
    [accessToken, refreshToken, saveSession]
  );

  return (
    <AuthContext.Provider
      value={{
        authStatus,
        accessToken,
        customerToken: accessToken,
        refreshToken,
        user,
        membership: null,
        login,
        register,
        logout,
        refreshUser,
        updateLanguagePreference,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
