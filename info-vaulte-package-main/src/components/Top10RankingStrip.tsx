import React, { useEffect, useState } from 'react';
import {
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Award, Eye, MapPin, Star, ThumbsUp } from 'lucide-react-native';
import { API_BASE_URL } from '../config/api';
import { COLORS, RADIUS, SHADOWS, SPACING } from '../theme/theme';

export interface Top10RankedEntry {
  rank: number;
  rankingId: string;
  targetType: string;
  targetId: string;
  pricingKey: string;
  categoryKey: string;
  district: string;
  title: string;
  subtitle: string;
  imageUrl: string | null;
  engagementScore: number;
  viewsCount: number;
  likesCount: number;
  reviewsCount: number;
  avgRating: number;
}

interface Top10RankingStripProps {
  category?: string;
  subcategory?: string;
  district?: string;
  title?: string;
  onPressItem?: (item: Top10RankedEntry) => void;
}

export const Top10RankingStrip: React.FC<Top10RankingStripProps> = ({
  category,
  subcategory,
  district,
  title,
  onPressItem,
}) => {
  const [items, setItems] = useState<Top10RankedEntry[]>([]);

  useEffect(() => {
    let active = true;
    const qs = new URLSearchParams();
    if (category) qs.set('category', category);
    if (subcategory) qs.set('subcategory', subcategory);
    if (district) qs.set('district', district);
    fetch(`${API_BASE_URL}/api/rankings/top10?${qs.toString()}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active && Array.isArray(data?.rankings)) {
          setItems(data.rankings);
        }
      })
      .catch(() => {
        if (active) setItems([]);
      });
    return () => {
      active = false;
    };
  }, [category, subcategory, district]);

  if (items.length === 0) return null;

  const locationLabel =
    !district || district === 'ALL' || district === 'All Tamil Nadu'
      ? 'All Locations'
      : district;

  return (
    <View style={styles.wrap}>
      <View style={styles.headerRow}>
        <View style={styles.titleRow}>
          <Award size={17} color={COLORS.primary} />
          <Text style={styles.heading}>
            {title || `Top 10 Ranked (${locationLabel})`}
          </Text>
        </View>
        <Text style={styles.note}>Dynamic Ranking</Text>
      </View>

      <View style={styles.verticalList}>
        {items.slice(0, 10).map((item) => (
          <TouchableOpacity
            key={item.rankingId}
            activeOpacity={0.85}
            style={styles.card}
            onPress={() => onPressItem?.(item)}
          >
            <View
              style={[
                styles.rankBadge,
                item.rank === 1 && styles.rankBadgeTop1,
                item.rank === 2 && styles.rankBadgeTop2,
                item.rank === 3 && styles.rankBadgeTop3,
              ]}
            >
              <Text style={styles.rankBadgeText}>#{item.rank}</Text>
            </View>

            {item.imageUrl ? (
              <Image source={{ uri: item.imageUrl }} style={styles.avatar} />
            ) : (
              <View style={styles.avatarPlaceholder}>
                <Text style={styles.avatarLetter}>
                  {item.title.charAt(0).toUpperCase()}
                </Text>
              </View>
            )}

            <View style={styles.infoCol}>
              <Text style={styles.itemTitle} numberOfLines={1}>
                {item.title}
              </Text>
              <Text style={styles.itemSub} numberOfLines={1}>
                {item.subtitle || item.categoryKey}
              </Text>
              <View style={styles.metaRow}>
                {item.district ? (
                  <View style={styles.metaPill}>
                    <MapPin size={11} color={COLORS.primary} />
                    <Text style={styles.metaText} numberOfLines={1}>
                      {item.district}
                    </Text>
                  </View>
                ) : null}
                <View style={styles.metaPill}>
                  <Star
                    size={11}
                    color="#F59E0B"
                    fill={item.reviewsCount > 0 ? '#F59E0B' : 'transparent'}
                  />
                  <Text style={styles.metaText}>
                    {item.avgRating > 0 ? item.avgRating.toFixed(1) : '0.0'} ({item.reviewsCount})
                  </Text>
                </View>
                <View style={styles.metaPill}>
                  <ThumbsUp size={11} color={COLORS.primary} />
                  <Text style={styles.metaText}>{item.likesCount}</Text>
                </View>
                <View style={styles.metaPill}>
                  <Eye size={11} color={COLORS.textMuted} />
                  <Text style={styles.metaText}>{item.viewsCount}</Text>
                </View>
              </View>
            </View>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: '#FED7AA',
    ...SHADOWS.subtle,
    gap: 10,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1 },
  heading: { fontSize: 14.5, fontWeight: '800', color: COLORS.textPrimary },
  note: { fontSize: 11, fontWeight: '600', color: COLORS.textMuted },
  verticalList: {
    gap: 8,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.md,
    padding: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 10,
  },
  rankBadge: {
    minWidth: 34,
    height: 28,
    borderRadius: RADIUS.pill,
    backgroundColor: '#FEF3C7',
    borderWidth: 1.2,
    borderColor: '#F59E0B',
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rankBadgeTop1: { backgroundColor: '#FEF3C7', borderColor: '#D97706' },
  rankBadgeTop2: { backgroundColor: '#FEF3C7', borderColor: '#F59E0B' },
  rankBadgeTop3: { backgroundColor: '#FEF3C7', borderColor: '#F59E0B' },
  rankBadgeText: { color: '#B45309', fontSize: 11.5, fontWeight: '900' },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: '#FED7AA',
    backgroundColor: COLORS.borderLight,
  },
  avatarPlaceholder: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarLetter: { fontSize: 16, fontWeight: '800', color: COLORS.primary },
  infoCol: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  itemTitle: { fontSize: 13.5, fontWeight: '800', color: COLORS.textPrimary },
  itemSub: { fontSize: 11.5, fontWeight: '600', color: COLORS.primary },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
    marginTop: 2,
  },
  metaPill: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  metaText: { fontSize: 11, fontWeight: '700', color: COLORS.textSecondary },
});
