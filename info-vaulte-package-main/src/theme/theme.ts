import { Platform, StatusBar as RNStatusBar, TextStyle, ViewStyle } from 'react-native';

export const COLORS = {
  primary: '#FF6900',
  primaryLight: '#FFF2E8',
  primaryDark: '#E05A00',
  secondary: '#080808',
  background: '#F5F6F8',
  surface: '#FFFFFF',
  textPrimary: '#080808',
  textSecondary: '#4B5563',
  textMuted: '#6B7280',
  textInverse: '#FFFFFF',
  border: '#E5E7EB',
  borderLight: '#F0F1F4',
  badgeRed: '#EF4444',
  success: '#16A34A',
  divider: '#E5E7EB',
} as const;

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
} as const;

export const RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  pill: 999,
} as const;

export const SHADOWS: Record<'card' | 'floating' | 'subtle', ViewStyle> = {
  subtle: Platform.select({
    ios: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.06,
      shadowRadius: 4,
    },
    android: {
      elevation: 2,
    },
    default: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.06,
      shadowRadius: 4,
    },
  }) as ViewStyle,
  card: Platform.select({
    ios: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 3 },
      shadowOpacity: 0.08,
      shadowRadius: 8,
    },
    android: {
      elevation: 3,
    },
    default: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 3 },
      shadowOpacity: 0.08,
      shadowRadius: 8,
    },
  }) as ViewStyle,
  floating: Platform.select({
    ios: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.14,
      shadowRadius: 16,
    },
    android: {
      elevation: 10,
    },
    default: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.14,
      shadowRadius: 16,
    },
  }) as ViewStyle,
};

export function getHeaderTopPadding(insetsTop: number): number {
  const androidBar =
    Platform.OS === 'android' ? (RNStatusBar.currentHeight ?? 24) : 0;
  const safeTop = Math.max(insetsTop, androidBar);
  return safeTop > 0 ? safeTop + 8 : 14;
}

export function getBottomNavPadding(insetsBottom: number): number {
  return Math.max(insetsBottom, 10) + 86;
}

export const SEARCH_INPUT_BASE: TextStyle = {
  flex: 1,
  backgroundColor: 'transparent',
  borderWidth: 0,
  ...(Platform.OS === 'web'
    ? ({
        outlineStyle: 'none',
        outlineWidth: 0,
        boxShadow: 'none',
        appearance: 'none',
      } as unknown as TextStyle)
    : {}),
};
