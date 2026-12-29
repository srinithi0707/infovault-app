import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Image,
  NativeScrollEvent,
  NativeSyntheticEvent,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import { ArrowRight } from 'lucide-react-native';
import { BANNERS } from '../data/banners';
import { COLORS, RADIUS, SHADOWS, SPACING } from '../theme/theme';
import { BannerItem } from '../types';

interface BannerSwiperProps {
  onPressBanner: (banner: BannerItem) => void;
}

const BannerSlideCard = React.memo(function BannerSlideCard({
  item,
  cardWidth,
  onPressBanner,
}: {
  item: BannerItem;
  cardWidth: number;
  onPressBanner: (banner: BannerItem) => void;
}) {
  return (
    <View style={[styles.bannerCard, { width: cardWidth }]}>
      <Image
        source={{ uri: item.imageUrl }}
        style={styles.bannerImage}
        resizeMode="cover"
      />
      <View style={styles.darkOverlay} />

      <View style={styles.contentWrap}>
        <Text style={styles.titleText} numberOfLines={2}>
          {item.title}
        </Text>
        <Text style={styles.highlightText} numberOfLines={1}>
          {item.highlight}
        </Text>
        <Text style={styles.subtitleText} numberOfLines={1}>
          {item.subtitle}
        </Text>

        <TouchableOpacity
          onPress={() => onPressBanner(item)}
          activeOpacity={0.85}
          style={styles.ctaButton}
        >
          <Text style={styles.ctaText}>{item.ctaLabel}</Text>
          <ArrowRight size={15} color={COLORS.textInverse} strokeWidth={2.5} />
        </TouchableOpacity>
      </View>
    </View>
  );
});

export const BannerSwiper: React.FC<BannerSwiperProps> = React.memo(
  function BannerSwiper({ onPressBanner }) {
    const { width } = useWindowDimensions();
    const cardWidth = Math.max(width - SPACING.lg * 2, 280);
    const scrollRef = useRef<React.ElementRef<typeof ScrollView>>(null);
    const activeIndexRef = useRef(0);
    const [activeIndex, setActiveIndex] = useState(0);

    useEffect(() => {
      const timer = setInterval(() => {
        const next = (activeIndexRef.current + 1) % BANNERS.length;
        activeIndexRef.current = next;
        setActiveIndex(next);
        scrollRef.current?.scrollTo({
          x: next * cardWidth,
          animated: true,
        });
      }, 4200);
      return () => clearInterval(timer);
    }, [cardWidth]);

    const handleMomentumScrollEnd = useCallback(
      (event: NativeSyntheticEvent<NativeScrollEvent>) => {
        const offsetX = event.nativeEvent.contentOffset.x;
        const idx = Math.round(offsetX / cardWidth);
        if (idx >= 0 && idx < BANNERS.length) {
          activeIndexRef.current = idx;
          setActiveIndex(idx);
        }
      },
      [cardWidth]
    );

    return (
      <View style={styles.container}>
        <ScrollView
          ref={scrollRef}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          snapToInterval={cardWidth}
          decelerationRate="fast"
          onMomentumScrollEnd={handleMomentumScrollEnd}
        >
          {BANNERS.map((item) => (
            <BannerSlideCard
              key={item.id}
              item={item}
              cardWidth={cardWidth}
              onPressBanner={onPressBanner}
            />
          ))}
        </ScrollView>

      <View style={styles.dotsRow}>
        {BANNERS.map((banner, idx) => {
          const isActive = idx === activeIndex;
          return (
            <View
              key={banner.id}
              style={[styles.dot, isActive && styles.dotActive]}
            />
          );
        })}
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    marginTop: SPACING.md,
    paddingHorizontal: SPACING.lg,
  },
  bannerCard: {
    height: 174,
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    backgroundColor: COLORS.secondary,
    position: 'relative',
    ...SHADOWS.card,
  },
  bannerImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
  },
  darkOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(8, 8, 8, 0.58)',
  },
  contentWrap: {
    flex: 1,
    padding: 16,
    justifyContent: 'center',
    maxWidth: '78%',
  },
  titleText: {
    color: COLORS.textInverse,
    fontSize: 20,
    fontWeight: '800',
    lineHeight: 24,
  },
  highlightText: {
    color: COLORS.primary,
    fontSize: 22,
    fontWeight: '900',
    lineHeight: 26,
    marginBottom: 4,
  },
  subtitleText: {
    color: '#E5E7EB',
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 12,
  },
  ctaButton: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
  },
  ctaText: {
    color: COLORS.textInverse,
    fontSize: 12.5,
    fontWeight: '800',
  },
  dotsRow: {
    position: 'absolute',
    bottom: 10,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
  },
  dotActive: {
    width: 18,
    backgroundColor: COLORS.primary,
  },
});
