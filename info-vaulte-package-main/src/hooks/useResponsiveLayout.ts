import { useEffect, useState } from 'react';
import { useWindowDimensions } from 'react-native';
import { SPACING } from '../theme/theme';

export function useResponsiveLayout() {
  const { width, height } = useWindowDimensions();
  const isSmallPhone = width < 360;
  const isLargePhone = width >= 410;
  const isTablet = width >= 680;
  const horizontalPadding = isSmallPhone ? SPACING.md : SPACING.lg;
  const gridColumns = isTablet ? 4 : isSmallPhone ? 2 : 3;

  const getGridCardWidth = (columns = gridColumns, gap = 10, padding = horizontalPadding) => {
    const available = Math.max(width - padding * 2 - gap * (columns - 1), 180);
    return Math.floor((available / columns) * 10) / 10;
  };

  return {
    width,
    height,
    isSmallPhone,
    isLargePhone,
    isTablet,
    horizontalPadding,
    gridColumns,
    getGridCardWidth,
  };
}

export function useDebouncedValue<T>(value: T, delayMs = 280): T {
  const [debounced, setDebounced] = useState<T>(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}
