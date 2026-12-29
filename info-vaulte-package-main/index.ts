import * as ExpoCrypto from 'expo-crypto';
import { registerRootComponent } from 'expo';

if (typeof globalThis.crypto === 'undefined') {
  (globalThis as unknown as { crypto: Record<string, unknown> }).crypto = {
    getRandomValues: ExpoCrypto.getRandomValues,
    randomUUID: ExpoCrypto.randomUUID,
  };
} else if (typeof globalThis.crypto.getRandomValues !== 'function') {
  (globalThis.crypto as unknown as Record<string, unknown>).getRandomValues =
    ExpoCrypto.getRandomValues;
}

// eslint-disable-next-line @typescript-eslint/no-require-imports
const App = require('./App').default;

registerRootComponent(App);
