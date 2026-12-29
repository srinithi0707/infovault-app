import { useEffect } from 'react';
import { BackHandler } from 'react-native';

/**
 * Native (Android/iOS) hardware back button handler.
 */
export function useHardwareBack(onBack: () => boolean) {
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', onBack);
    return () => sub.remove();
  }, [onBack]);
}
