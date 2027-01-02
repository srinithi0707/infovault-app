import React, { useMemo, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import { ChevronRight, MapPin, Search, X } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ErrorRetryCard } from '../components/ErrorRetryCard';
import { MenuCategoryIcon } from '../components/MenuCategoryIcon';
import { CategoryGridSkeleton } from '../components/Skeleton';
import { useLanguage } from '../context/LanguageContext';
import { useLocationBranding } from '../context/LocationBrandingContext';
import {
  DIRECTORY_MAIN_CATEGORIES,
  DirectoryMainCategory,
} from '../data/directoryCategories';
import { VERIFIED_TOURIST_PLACES } from '../data/touristPlacesData';
import {
  COLORS,
  getHeaderTopPadding,
  RADIUS,
  SEARCH_INPUT_BASE,
  SHADOWS,
  SPACING,
} from '../theme/theme';

interface MenuScreenProps {
  isLoading?: boolean;
  error?: string;
  onRetry?: () => void;
  unreadCount: number;
  onPressNotifications: () => void;
  onPressProfile?: () => void;
  onSelectMainCategory?: (mainCategoryId: string) => void;
  onSelectCategory: (categoryId: string, subcategoryName?: string) => void;
  onSelectTouristDistrict?: (district: string) => void;
}

export const MenuScreen: React.FC<MenuScreenProps> = ({
  isLoading = false,
  error,
  onRetry,
  unreadCount,
  onPressNotifications,
  onSelectMainCategory,
  onSelectCategory,
  onSelectTouristDistrict,
}) => {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const isVerySmall = width < 360;
  const isDesktop = width >= 640;
  const { t } = useLanguage();
  const { primaryWord, secondaryWord } = useLocationBranding();
  const [searchQuery, setSearchQuery] = useState('');

  const q = searchQuery.trim().toLowerCase();

  const filteredMainCategories = useMemo(() => {
    if (!q) return DIRECTORY_MAIN_CATEGORIES;
    return DIRECTORY_MAIN_CATEGORIES.filter(
      (cat) =>
        cat.name.toLowerCase().includes(q) ||
        cat.subtitle.toLowerCase().includes(q) ||
        cat.groups.some(
          (g) =>
            g.groupTitle.toLowerCase().includes(q) ||
            g.items.some((i) => i.name.toLowerCase().includes(q))
        )
    );
  }, [q]);

  const matchingSubcategories = useMemo(() => {
    if (!q) return [];
    const results: { mainId: string; mainName: string; name: string }[] = [];
    for (const main of DIRECTORY_MAIN_CATEGORIES) {
      for (const grp of main.groups) {
        for (const item of grp.items) {
          if (item.name.toLowerCase().includes(q)) {
            results.push({
              mainId: main.id,
              mainName: main.name,
              name: item.name,
            });
          }
        }
      }
    }
    return results.slice(0, 12);
  }, [q]);

  const matchingTouristPlaces = useMemo(() => {
    if (!q) return [];
    return VERIFIED_TOURIST_PLACES.filter(
      (tp) =>
        tp.name.toLowerCase().includes(q) ||
        tp.district.toLowerCase().includes(q)
    ).slice(0, 6);
  }, [q]);

  const handlePressMain = (cat: DirectoryMainCategory) => {
    if (onSelectMainCategory) {
      onSelectMainCategory(cat.id);
    } else {
      onSelectCategory(cat.id);
    }
  };

  return (
    <View style={styles.screen}>
      {/* Fixed Header */}
      <View
        style={[
          styles.headerContainer,
          { paddingTop: getHeaderTopPadding(insets.top) },
        ]}
      >
        <View style={styles.headerRow}>
          <View style={styles.headerTextWrap}>
            <Text style={styles.headerBrand} numberOfLines={1}>
              <Text style={styles.brandStore}>{primaryWord} </Text>
              <Text style={styles.brandMate}>{secondaryWord}</Text>
            </Text>
            <Text style={styles.headerTitle}>{t.allCategories}</Text>
            <Text style={styles.headerSubtitle}>
              {t.exploreEverything}
            </Text>
          </View>
        </View>

        <View style={styles.searchPill}>
          <Search size={19} color={COLORS.primary} strokeWidth={2.2} />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search categories, subcategories & tourist places..."
            placeholderTextColor={COLORS.textMuted}
            style={styles.searchInput}
          />
          {searchQuery.length > 0 ? (
            <TouchableOpacity
              onPress={() => setSearchQuery('')}
              style={{ padding: 4 }}
            >
              <X size={16} color={COLORS.textMuted} />
            </TouchableOpacity>
          ) : null}
        </View>
      </View>

      {isLoading ? (
        <CategoryGridSkeleton count={12} />
      ) : error && onRetry ? (
        <ErrorRetryCard message={error} onRetry={onRetry} />
      ) : (
        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: Math.max(insets.bottom, 24) + 88 },
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* LEVEL 1: 9 Main Categories Full-Orange Grid */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>All Categories (9)</Text>
            <View style={styles.grid2}>
              {filteredMainCategories.map((cat) => (
                <TouchableOpacity
                  key={cat.id}
                  style={[
                    styles.mainCard,
                    isVerySmall && styles.mainCardSmall,
                    isDesktop && styles.mainCardDesktop,
                  ]}
                  onPress={() => handlePressMain(cat)}
                  activeOpacity={0.85}
                >
                  <View style={styles.cardTopRow}>
                    <View style={styles.iconWrap}>
                      <MenuCategoryIcon
                        name={cat.icon}
                        size={22}
                        color="#FFFFFF"
                      />
                    </View>
                    <ChevronRight size={17} color="#FFFFFF" />
                  </View>
                  <View style={styles.cardTextBlock}>
                    <Text style={styles.mainCardTitle} numberOfLines={2}>
                      {cat.name}
                    </Text>
                    <Text style={styles.mainCardSub} numberOfLines={2}>
                      {cat.subtitle}
                    </Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Direct Search Matches for Subcategories & Tourist Places */}
          {matchingSubcategories.length > 0 ? (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Matching Subcategories</Text>
              <View style={styles.matchList}>
                {matchingSubcategories.map((sub, idx) => (
                  <TouchableOpacity
                    key={`${sub.mainId}-${sub.name}-${idx}`}
                    style={styles.matchRow}
                    onPress={() => onSelectCategory(sub.mainId, sub.name)}
                  >
                    <View style={{ flex: 1 }}>
                      <Text style={styles.matchTitle}>{sub.name}</Text>
                      <Text style={styles.matchSub}>in {sub.mainName}</Text>
                    </View>
                    <ChevronRight size={16} color={COLORS.primary} />
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          ) : null}

          {matchingTouristPlaces.length > 0 ? (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Matching Tourist Places</Text>
              <View style={styles.matchList}>
                {matchingTouristPlaces.map((tp) => (
                  <TouchableOpacity
                    key={tp.id}
                    style={styles.matchRow}
                    onPress={() => {
                      const touristCat = DIRECTORY_MAIN_CATEGORIES.find((c) => c.id === 'tourist');
                      if (onSelectTouristDistrict) {
                        onSelectTouristDistrict(tp.district);
                      } else if (touristCat) {
                        handlePressMain(touristCat);
                      }
                    }}
                  >
                    <MapPin size={16} color={COLORS.primary} />
                    <View style={{ flex: 1 }}>
                      <Text style={styles.matchTitle}>{tp.name}</Text>
                      <Text style={styles.matchSub}>{tp.district}</Text>
                    </View>
                    <ChevronRight size={16} color={COLORS.primary} />
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          ) : null}
        </ScrollView>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  headerContainer: {
    backgroundColor: COLORS.secondary,
    paddingHorizontal: SPACING.lg,
    paddingBottom: 14,
    gap: 12,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  headerTextWrap: { flex: 1 },
  headerBrand: { fontSize: 13, fontWeight: '800' },
  brandStore: { color: COLORS.primary },
  brandMate: { color: '#FFFFFF' },
  headerTitle: { color: '#FFFFFF', fontSize: 19, fontWeight: '800', marginTop: 2 },
  headerSubtitle: { color: '#D1D5DB', fontSize: 11.5, marginTop: 1 },
  bellBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#1F2937',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    top: -3,
    right: -3,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeText: { color: '#FFFFFF', fontSize: 9, fontWeight: '800' },
  searchPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    paddingHorizontal: 14,
    height: 46,
    borderWidth: 1.5,
    borderColor: COLORS.primary,
  },
  searchInput: {
    ...SEARCH_INPUT_BASE,
    marginLeft: 8,
    fontSize: 13.5,
    color: COLORS.textPrimary,
  },
  scrollContent: {
    width: '100%',
    maxWidth: 760,
    alignSelf: 'center',
  },
  section: { padding: SPACING.md, gap: 12 },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: COLORS.textPrimary },
  grid2: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  mainCard: {
    width: '48.2%',
    minHeight: 118,
    justifyContent: 'space-between',
    backgroundColor: '#F47716',
    borderRadius: 18,
    padding: 14,
    ...SHADOWS.card,
  },
  mainCardSmall: {
    width: '48%',
    minHeight: 114,
  },
  mainCardDesktop: {
    width: '31.8%',
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  iconWrap: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTextBlock: {
    gap: 3,
  },
  mainCardTitle: {
    fontSize: 14.5,
    fontWeight: '800',
    color: '#FFFFFF',
    lineHeight: 18,
  },
  mainCardSub: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.88)',
    lineHeight: 15,
  },
  matchList: { gap: 8 },
  matchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.md,
    padding: 12,
    ...SHADOWS.subtle,
  },
  matchTitle: { fontSize: 13.5, fontWeight: '700', color: COLORS.textPrimary },
  matchSub: { fontSize: 11.5, color: COLORS.textMuted },
});
