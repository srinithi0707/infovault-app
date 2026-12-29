import { NativeModules, Platform } from 'react-native';

const DEFAULT_API_PORT = process.env.EXPO_PUBLIC_API_PORT || '5000';
const PRODUCTION_API_URL = 'https://infovalut.onrender.com';
const LAN_FALLBACK_IP = '10.33.24.232';

function getExpoHostIp(): string | null {
  try {
    const scriptURL: string | undefined = NativeModules?.SourceCode?.scriptURL;
    if (scriptURL && typeof scriptURL === 'string') {
      const match = scriptURL.match(/^https?:\/\/([^/:]+)(?::\d+)?/i);
      const host = match?.[1]?.trim();
      if (host && host !== 'localhost' && host !== '127.0.0.1') {
        return host;
      }
    }
  } catch {
    // ignore
  }
  return null;
}

function resolveApiBaseUrl(): string {
  const explicitUrl = (
    process.env.EXPO_PUBLIC_API_URL ||
    process.env.EXPO_PUBLIC_API_BASE_URL ||
    ''
  )
    .trim()
    .replace(/\/+$/, '')
    .replace(/\/api$/i, '');

  if (explicitUrl) {
    if (
      Platform.OS === 'android' &&
      /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(explicitUrl)
    ) {
      if (typeof __DEV__ !== 'undefined' && !__DEV__) {
        return PRODUCTION_API_URL;
      }
      const lanIp = getExpoHostIp();
      if (lanIp) return `http://${lanIp}:${DEFAULT_API_PORT}`;
      return `http://${LAN_FALLBACK_IP}:${DEFAULT_API_PORT}`;
    }
    return explicitUrl;
  }

  if (typeof __DEV__ !== 'undefined' && !__DEV__) {
    return PRODUCTION_API_URL;
  }

  const lanIp = getExpoHostIp();
  if (lanIp) {
    return `http://${lanIp}:${DEFAULT_API_PORT}`;
  }

  if (Platform.OS === 'android') {
    return `http://${LAN_FALLBACK_IP}:${DEFAULT_API_PORT}`;
  }

  return `http://localhost:${DEFAULT_API_PORT}`;
}

export const API_BASE_URL = resolveApiBaseUrl();
