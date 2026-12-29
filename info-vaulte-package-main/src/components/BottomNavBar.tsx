import React from 'react';
import { StyleSheet, Text, TouchableOpacity, useWindowDimensions, View } from 'react-native';
import {
  Briefcase,
  Home,
  LayoutGrid,
  Settings,
  ShieldAlert,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppLanguage, TRANSLATIONS } from '../i18n/translations';
import { COLORS, SHADOWS } from '../theme/theme';
import { TabRoute } from '../types';

interface BottomNavBarProps {
  activeTab: TabRoute;
  language?: AppLanguage;
  onSelectTab: (tab: TabRoute) => void;
}

export const BottomNavBar: React.FC<BottomNavBarProps> = React.memo(function BottomNavBar({
  activeTab,
  language = 'en',
  onSelectTab,
}) {
  const { width } = useWindowDimensions();
  const isSmall = width < 360;
  const t = TRANSLATIONS[language];
  const NAV_ITEMS: { key: TabRoute; label: string }[] = [
    { key: 'home', label: t.navHome },
    { key: 'menu', label: t.navMenu },
    { key: 'emergency', label: t.navEmergency },
    { key: 'career', label: t.navCareer },
    { key: 'settings', label: t.navSettings },
  ];
  const insets = useSafeAreaInsets();

  const renderIcon = (key: TabRoute, isActive: boolean) => {
    const color = isActive ? COLORS.primary : COLORS.textPrimary;
    switch (key) {
      case 'home':
        return <Home size={20} color={color} strokeWidth={2.2} />;
      case 'menu':
        return <LayoutGrid size={20} color={color} strokeWidth={2.2} />;
      case 'emergency':
        return (
          <ShieldAlert
            size={22}
            color={COLORS.textInverse}
            strokeWidth={2.3}
          />
        );
      case 'career':
        return <Briefcase size={20} color={color} strokeWidth={2.2} />;
      case 'settings':
        return <Settings size={20} color={color} strokeWidth={2.2} />;
    }
  };

  return (
    <View
      style={[
        styles.wrapper,
        { paddingBottom: Math.max(insets.bottom, 6) },
      ]}
      pointerEvents="box-none"
    >
      <View style={styles.bar}>
        {NAV_ITEMS.map((item) => {
          const isActive = activeTab === item.key;
          const isEmergency = item.key === 'emergency';

          if (isEmergency) {
            return (
              <TouchableOpacity
                key={item.key}
                onPress={() => onSelectTab(item.key)}
                activeOpacity={0.85}
                style={styles.nearbyItem}
              >
                <View
                  style={[
                    styles.nearbyCircle,
                    isSmall && styles.nearbyCircleSmall,
                    isActive && styles.nearbyCircleActive,
                  ]}
                >
                  {renderIcon(item.key, isActive)}
                </View>
                <Text
                  style={[
                    styles.label,
                    isSmall && { fontSize: 9.5 },
                    isActive ? styles.labelActive : styles.labelNearbyDefault,
                  ]}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  minimumFontScale={0.8}
                >
                  {item.label}
                </Text>
              </TouchableOpacity>
            );
          }

          return (
            <TouchableOpacity
              key={item.key}
              onPress={() => onSelectTab(item.key)}
              activeOpacity={0.75}
              style={styles.tabItem}
            >
              {renderIcon(item.key, isActive)}
              <Text
                style={[styles.label, isSmall && { fontSize: 9.5 }, isActive && styles.labelActive]}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.8}
              >
                {item.label}
              </Text>
              {isActive && <View style={styles.activeIndicator} />}
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    zIndex: 50,
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: COLORS.surface,
    paddingHorizontal: 6,
    paddingTop: 8,
    paddingBottom: 4,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
    position: 'relative',
  },
  nearbyItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -22,
  },
  nearbyCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: COLORS.surface,
    ...SHADOWS.card,
  },
  nearbyCircleSmall: {
    width: 44,
    height: 44,
    borderRadius: 22,
  },
  nearbyCircleActive: {
    backgroundColor: COLORS.primaryDark,
    transform: [{ scale: 1.06 }],
  },
  label: {
    fontSize: 10.5,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginTop: 3,
  },
  labelActive: {
    color: COLORS.primary,
  },
  labelNearbyDefault: {
    color: COLORS.primary,
  },
  activeIndicator: {
    position: 'absolute',
    bottom: -2,
    width: 22,
    height: 3,
    borderRadius: 2,
    backgroundColor: COLORS.primary,
  },
});
