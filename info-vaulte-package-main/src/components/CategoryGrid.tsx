import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { ArrowRight, Star } from 'lucide-react-native';
import { CATEGORIES } from '../data/categories';
import { useResponsiveLayout } from '../hooks/useResponsiveLayout';
import { COLORS, RADIUS, SHADOWS, SPACING } from '../theme/theme';
import { CategoryIcon } from './CategoryIcon';

interface CategoryGridProps {
  onSelectCategory: (categoryId: string) => void;
  onPressViewAll: () => void;
}

export const CategoryGrid: React.FC<CategoryGridProps> = React.memo(function CategoryGrid({
  onSelectCategory,
  onPressViewAll,
}) {
  const { gridColumns, horizontalPadding, getGridCardWidth } = useResponsiveLayout();
  const cardWidth = getGridCardWidth(gridColumns, 10, horizontalPadding);
  const homeCategories = CATEGORIES.slice(0, 9);

  return (
    <View style={[styles.section, { paddingHorizontal: horizontalPadding }]}>
      <View style={styles.headerRow}>
        <View style={styles.titleRow}>
          <Star
            size={19}
            color={COLORS.primary}
            fill={COLORS.primary}
            strokeWidth={2}
          />
          <Text style={styles.sectionTitle}>Categories</Text>
        </View>

        <TouchableOpacity
          onPress={onPressViewAll}
          activeOpacity={0.75}
          style={styles.viewAllBtn}
        >
          <Text style={styles.viewAllText}>View All</Text>
          <ArrowRight size={15} color={COLORS.primary} strokeWidth={2.4} />
        </TouchableOpacity>
      </View>

      <View style={styles.grid}>
        {homeCategories.map((cat) => (
          <TouchableOpacity
            key={cat.id}
            onPress={() => onSelectCategory(cat.id)}
            activeOpacity={0.82}
            style={[styles.card, { width: cardWidth }]}
          >
            <View style={styles.iconCircle}>
              <CategoryIcon name={cat.icon} size={20} color={COLORS.textInverse} />
            </View>

            <View style={styles.cardBottomRow}>
              <Text style={styles.cardTitle} numberOfLines={2}>
                {cat.title}
              </Text>
              <ArrowRight size={14} color={COLORS.primary} strokeWidth={2.5} />
            </View>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  section: {
    marginTop: SPACING.lg,
    paddingHorizontal: SPACING.lg,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  viewAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  viewAllText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: COLORS.primary,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 10,
  },
  card: {
    width: '31.4%',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    padding: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    justifyContent: 'space-between',
    minHeight: 104,
    ...SHADOWS.subtle,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  cardBottomRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 4,
  },
  cardTitle: {
    flex: 1,
    fontSize: 11.5,
    fontWeight: '700',
    color: COLORS.textPrimary,
    lineHeight: 14.5,
  },
});
