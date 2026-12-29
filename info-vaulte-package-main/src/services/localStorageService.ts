import AsyncStorage from '@react-native-async-storage/async-storage';

const hasWebLocalStorage = (): boolean => {
  try {
    return (
      typeof window !== 'undefined' &&
      typeof window.localStorage !== 'undefined'
    );
  } catch {
    return false;
  }
};

export function getLocalItemSync(key: string): string | null {
  if (hasWebLocalStorage()) {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  }
  return null;
}

export async function getLocalItem(key: string): Promise<string | null> {
  if (hasWebLocalStorage()) {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  }
  try {
    return await AsyncStorage.getItem(key);
  } catch {
    return null;
  }
}

export async function setLocalItem(key: string, value: string): Promise<void> {
  if (hasWebLocalStorage()) {
    try {
      window.localStorage.setItem(key, value);
    } catch (err) {
      throw new Error(
        err instanceof Error
          ? `Failed to save to localStorage: ${err.message}`
          : 'Failed to save to localStorage'
      );
    }
  }
  try {
    await AsyncStorage.setItem(key, value);
  } catch {
    // Ignore AsyncStorage mirror errors on web
  }
}

export async function removeLocalItem(key: string): Promise<void> {
  if (hasWebLocalStorage()) {
    try {
      window.localStorage.removeItem(key);
    } catch {
      // ignore
    }
  }
  try {
    await AsyncStorage.removeItem(key);
  } catch {
    // ignore
  }
}

export function getLocalJsonSync<T>(key: string, fallback: T): T {
  const raw = getLocalItemSync(key);
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export async function getLocalJson<T>(key: string, fallback: T): Promise<T> {
  const raw = await getLocalItem(key);
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export async function setLocalJson<T>(key: string, value: T): Promise<void> {
  await setLocalItem(key, JSON.stringify(value));
}
