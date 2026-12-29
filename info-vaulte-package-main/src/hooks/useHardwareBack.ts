import { useEffect } from 'react';

/**
 * Web browser back navigation handler (avoids importing BackHandler on react-native-web).
 */
export function useHardwareBack(onBack: () => boolean) {
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handlePopState = () => {
      onBack();
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [onBack]);
}
