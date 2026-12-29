import React, { useEffect, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Platform,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import { COLORS, RADIUS, SPACING } from '../theme/theme';

const USE_NATIVE_DRIVER = Platform.OS !== 'web';

interface SkeletonBoxProps {
  width?: number | `${number}%`;
  height: number;
  borderRadius?: number;
  style?: ViewStyle;
}

export const SkeletonBox: React.FC<SkeletonBoxProps> = ({
  width = '100%',
  height,
  borderRadius = RADIUS.sm,
  style,
}) => {
  const [pulse] = useState(() => new Animated.Value(0.45));

  useEffect(() => {
    let mounted = true;
    let anim: Animated.CompositeAnimation | null = null;

    AccessibilityInfo.isReduceMotionEnabled()
      .then((reduced) => {
        if (!mounted || reduced) return;
        anim = Animated.loop(
          Animated.sequence([
            Animated.timing(pulse, {
              toValue: 0.9,
              duration: 750,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver: USE_NATIVE_DRIVER,
            }),
            Animated.timing(pulse, {
              toValue: 0.45,
              duration: 750,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver: USE_NATIVE_DRIVER,
            }),
          ])
        );
        anim.start();
      })
      .catch(() => {});

    return () => {
      mounted = false;
      anim?.stop();
    };
  }, [pulse]);

  return (
    <Animated.View
      style={[
        styles.box,
        {
          width,
          height,
          borderRadius,
          opacity: pulse,
        },
        style,
      ]}
    />
  );
};

export const BannerSkeleton: React.FC = () => (
  <View style={styles.sectionPad}>
    <SkeletonBox height={174} borderRadius={RADIUS.lg} />
  </View>
);

export const LocationSelectorSkeleton: React.FC = () => (
  <View style={styles.sectionPad}>
    <View style={styles.locationCard}>
      <SkeletonBox width={96} height={18} borderRadius={RADIUS.sm} />
      <SkeletonBox width={54} height={28} borderRadius={RADIUS.sm} />
      <SkeletonBox width={88} height={28} borderRadius={RADIUS.sm} />
      <SkeletonBox width={78} height={28} borderRadius={RADIUS.sm} />
    </View>
  </View>
);

export const CategoryGridSkeleton: React.FC<{ count?: number }> = ({
  count = 9,
}) => (
  <View style={styles.sectionPad}>
    <View style={styles.rowBetween}>
      <SkeletonBox width={130} height={20} />
      <SkeletonBox width={66} height={16} />
    </View>
    <View style={styles.grid3}>
      {Array.from({ length: count }).map((_, idx) => (
        <View key={idx} style={styles.catCard}>
          <SkeletonBox width={40} height={40} borderRadius={20} />
          <SkeletonBox width="82%" height={12} />
          <SkeletonBox width="60%" height={12} />
        </View>
      ))}
    </View>
  </View>
);

export const ListingCardsSkeleton: React.FC<{ count?: number }> = ({
  count = 3,
}) => (
  <View style={styles.listWrap}>
    {Array.from({ length: count }).map((_, idx) => (
      <View key={idx} style={styles.listingCard}>
        <SkeletonBox width={82} height={96} borderRadius={RADIUS.md} />
        <View style={styles.listingMiddle}>
          <SkeletonBox width="75%" height={15} />
          <SkeletonBox width="95%" height={12} />
          <SkeletonBox width="52%" height={18} borderRadius={RADIUS.sm} />
          <SkeletonBox width="64%" height={12} />
        </View>
        <View style={styles.listingRight}>
          <SkeletonBox width={56} height={14} />
          <SkeletonBox width={60} height={28} borderRadius={RADIUS.pill} />
        </View>
      </View>
    ))}
  </View>
);

export const SearchSuggestionsSkeleton: React.FC = () => (
  <View style={styles.suggestionsSkeleton}>
    {[0, 1, 2].map((i) => (
      <View key={i} style={styles.suggestionRow}>
        <SkeletonBox width="62%" height={14} />
        <SkeletonBox width={64} height={12} />
      </View>
    ))}
  </View>
);

export const NotificationsSkeleton: React.FC = () => (
  <View style={styles.notifList}>
    {[0, 1, 2, 3].map((i) => (
      <View key={i} style={styles.notifCard}>
        <View style={styles.rowBetween}>
          <SkeletonBox width={80} height={18} borderRadius={RADIUS.sm} />
          <SkeletonBox width={56} height={12} />
        </View>
        <SkeletonBox width="70%" height={15} />
        <SkeletonBox width="95%" height={13} />
      </View>
    ))}
  </View>
);

export const ProfileSkeleton: React.FC = () => (
  <View style={styles.profileWrap}>
    <View style={styles.profileCard}>
      <SkeletonBox width={84} height={84} borderRadius={42} />
      <SkeletonBox width={150} height={18} />
      <SkeletonBox width={120} height={14} />
      <SkeletonBox width={130} height={32} borderRadius={RADIUS.pill} />
    </View>
    <View style={styles.notifCard}>
      <SkeletonBox width={140} height={16} />
      <SkeletonBox width="100%" height={14} />
      <SkeletonBox width="85%" height={14} />
      <SkeletonBox width="100%" height={40} borderRadius={RADIUS.pill} />
    </View>
  </View>
);

const styles = StyleSheet.create({
  box: {
    backgroundColor: '#E2E5EA',
  },
  sectionPad: {
    marginTop: SPACING.md,
    paddingHorizontal: SPACING.lg,
    gap: 10,
  },
  locationCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  grid3: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 10,
  },
  catCard: {
    width: '31.4%',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    padding: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    minHeight: 100,
    gap: 8,
  },
  listWrap: {
    gap: 10,
  },
  listingCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    gap: 10,
  },
  listingMiddle: {
    flex: 1,
    gap: 7,
  },
  listingRight: {
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 92,
  },
  suggestionsSkeleton: {
    marginTop: 6,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
    gap: 12,
  },
  suggestionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  notifList: {
    padding: SPACING.lg,
    gap: 10,
  },
  notifCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 8,
  },
  profileWrap: {
    padding: SPACING.lg,
    gap: 14,
  },
  profileCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 18,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 10,
  },
});
