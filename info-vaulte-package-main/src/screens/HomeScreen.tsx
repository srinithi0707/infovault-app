import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  DeviceEventEmitter,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  ArrowRight,
  Car,
  ShoppingBag,
  Wrench,
} from 'lucide-react-native';
import {
  BackendBusinessProfile,
  fetchHomeFeedApi,
} from '../api/backendApi';
import { BannerSwiper } from '../components/BannerSwiper';
import { AnimatedEntrance } from '../components/AnimatedEntrance';
import { CategoryGrid } from '../components/CategoryGrid';
import { ErrorRetryCard } from '../components/ErrorRetryCard';
import { ListingCard } from '../components/ListingCard';
import { LocationSelector } from '../components/LocationSelector';
import { MenuCategoryIcon } from '../components/MenuCategoryIcon';
import { SearchBar } from '../components/SearchBar';
import {
  BannerSkeleton,
  CategoryGridSkeleton,
  ListingCardsSkeleton,
  LocationSelectorSkeleton,
} from '../components/Skeleton';
import { TopHeader } from '../components/TopHeader';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useEliteMode } from '../context/EliteModeContext';
import { ALL_DISTRICTS_OPTION, isAllowedLaunchLocation } from '../data/districts';
import { extractSocialLinksMap } from '../utils/socialLinks';
import { HOME_HORIZONTAL_SHORTCUTS } from '../data/homeShortcuts';
import { AppLanguage, TRANSLATIONS } from '../i18n/translations';
import { COLORS, getBottomNavPadding, RADIUS, SHADOWS, SPACING } from '../theme/theme';
import { BannerItem, ListingItem, ListingKind } from '../types';

interface HomeScreenProps {
  language?: AppLanguage;
  isLoading?: boolean;
  error?: string;
  onRetry?: () => void;
  selectedDistrict: string;
  onSelectDistrict: (district: string) => void;
  unreadCount: number;
  homeRefreshKey?: number;
  onPressNotifications: () => void;
  onPressSettings: () => void;
  onSelectCategory: (categoryId: string) => void;
  onSelectSubcategoryShortcut?: (categoryId: string, subcategoryName: string) => void;
  onPressViewAllCategories: () => void;
  onSelectListing: (listingId: string) => void;
  onSelectBusinessProfile?: (businessId: string) => void;
  onSelectPortfolioProfile?: (portfolioId: string) => void;
  onPressGovBanner: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  language = 'en',
  isLoading = false,
  error,
  onRetry,
  selectedDistrict,
  onSelectDistrict,
  unreadCount,
  homeRefreshKey = 0,
  onPressNotifications,
  onPressSettings,
  onSelectCategory,
  onSelectSubcategoryShortcut,
  onPressViewAllCategories,
  onSelectListing,
  onSelectBusinessProfile,
  onSelectPortfolioProfile: _onSelectPortfolioProfile,
  onPressGovBanner,
}) => {
  const insets = useSafeAreaInsets();
  const t = TRANSLATIONS[language];
  const { isEliteMode } = useEliteMode();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFilter, setSearchFilter] = useState<ListingKind | 'all'>('all');
  const [dbBusinesses, setDbBusinesses] = useState<BackendBusinessProfile[]>([]);
  const [homeFetching, setHomeFetching] = useState(true);

  useEffect(() => {
    let mounted = true;

    fetchHomeFeedApi({
      district: selectedDistrict !== ALL_DISTRICTS_OPTION ? selectedDistrict : undefined,
    })
      .then((feedRes) => {
        if (!mounted) return;
        setDbBusinesses([
          ...(feedRes.shops || []),
          ...(feedRes.services || []),
          ...(feedRes.transports || []),
        ]);
      })
      .catch(() => {
        if (!mounted) return;
        setDbBusinesses([]);
      })
      .finally(() => {
        if (mounted) setHomeFetching(false);
      });

    return () => {
      mounted = false;
    };
  }, [homeRefreshKey, selectedDistrict]);

  useEffect(() => {
    const sub = DeviceEventEmitter.addListener(
      'infovault:reviewsUpdated',
      (payload: { targetId: string; averageRating: number; reviewCount: number }) => {
        setDbBusinesses((prev) =>
          prev.map((b) =>
            b.id === payload.targetId
              ? { ...b, averageRating: payload.averageRating, reviewCount: payload.reviewCount }
              : b
          )
        );
      }
    );
    return () => sub.remove();
  }, []);

  const toListingCardItem = useCallback(
    (b: BackendBusinessProfile): ListingItem => {
      const socials = extractSocialLinksMap(b as any);
      return {
        id: b.id,
        kind:
          b.category === 'transport'
            ? 'transport'
            : b.category === 'services'
              ? 'service'
              : 'shop',
        categoryId: b.category,
        subcategory: b.subCategory || b.businessCategory,
        name: b.businessName,
        shortDescription: b.description,
        fullDescription: b.description,
        categoryLabel: b.businessCategory,
        imageUrl:
          b.profileImage ||
          'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400',
        district: b.district,
        area: b.locality || b.district,
        address: b.address || '',
        phone: b.contactNumber,
        whatsapp: socials.whatsapp || b.whatsappNumber || undefined,
        instagram: socials.instagram,
        facebook: socials.facebook,
        youtube: socials.youtube,
        linkedin: socials.linkedin,
        x: socials.x,
        telegram: socials.telegram,
        website: socials.website,
        openHours: 'Open',
        rating: (b.averageRating ?? 0) > 0 ? Number(b.averageRating).toFixed(1) : '0.0',
        averageRating: b.averageRating ?? 0,
        reviewCount: b.reviewCount ?? 0,
        highlights: [],
        isPremium: false,
      };
    },
    []
  );

  const filteredBusinesses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return dbBusinesses.filter((b) => {
      if (isEliteMode) return false;
      if (!isAllowedLaunchLocation(b.district)) {
        return false;
      }
      if (
        selectedDistrict !== ALL_DISTRICTS_OPTION &&
        b.district.toLowerCase() !== selectedDistrict.toLowerCase()
      ) {
        return false;
      }
      if (q) {
        return (
          b.businessName.toLowerCase().includes(q) ||
          b.businessCategory.toLowerCase().includes(q) ||
          b.description.toLowerCase().includes(q) ||
          b.district.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [dbBusinesses, isEliteMode, searchQuery, selectedDistrict]);

  const shops = useMemo(
    () =>
      (searchFilter === 'all' || searchFilter === 'shop'
        ? filteredBusinesses.filter((b) => b.category === 'shops').slice(0, 5)
        : []
      ).map(toListingCardItem),
    [filteredBusinesses, searchFilter, toListingCardItem]
  );

  const services = useMemo(
    () =>
      (searchFilter === 'all' || searchFilter === 'service'
        ? filteredBusinesses.filter((b) => b.category === 'services').slice(0, 5)
        : []
      ).map(toListingCardItem),
    [filteredBusinesses, searchFilter, toListingCardItem]
  );

  const transports = useMemo(
    () =>
      (searchFilter === 'all' || searchFilter === 'transport'
        ? filteredBusinesses.filter((b) => b.category === 'transport').slice(0, 5)
        : []
      ).map(toListingCardItem),
    [filteredBusinesses, searchFilter, toListingCardItem]
  );

  const handleShareBusiness = useCallback((b: ListingItem) => {
    Share.share({
      message: `${b.name} (${b.categoryLabel}) - ${b.district}. Contact: ${b.phone}`,
    }).catch(() => {});
  }, []);

  const handlePressBanner = (banner: BannerItem) => {
    if (banner.targetCategoryId) {
      onSelectCategory(banner.targetCategoryId);
    }
  };

  const renderSectionHeader = (
    title: string,
    icon: React.ReactNode,
    categoryId: string
  ) => (
    <AnimatedEntrance duration={220} offsetY={6}>
      <View style={styles.sectionHeader}>
        <View style={styles.sectionTitleRow}>
          {icon}
          <Text style={styles.sectionTitle}>{title}</Text>
        </View>
        <TouchableOpacity
          onPress={() => onSelectCategory(categoryId)}
          style={styles.seeAllBtn}
        >
          <Text style={styles.seeAllText}>View All</Text>
          <ArrowRight size={14} color={COLORS.primary} strokeWidth={2.4} />
        </TouchableOpacity>
      </View>
    </AnimatedEntrance>
  );

  const renderEmptyForDistrict = (label: string) => (
    <View style={styles.emptyCard}>
      <Text style={styles.emptyText}>
        {isEliteMode
          ? 'No E listings available'
          : `No ${label} found in ${selectedDistrict} right now.`}
      </Text>
      <TouchableOpacity
        onPress={() => onSelectDistrict(ALL_DISTRICTS_OPTION)}
        style={styles.resetDistrictBtn}
      >
        <Text style={styles.resetDistrictText}>Show ALL Districts</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.screen}>
      {/* 1. Fixed Sticky Top Header */}
      <TopHeader
        selectedDistrict={selectedDistrict}
        onSelectDistrict={onSelectDistrict}
        onPressGoPro={onPressSettings}
      />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: getBottomNavPadding(insets.bottom) },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* 2. Search Bar */}
        <SearchBar
          query={searchQuery}
          onChangeQuery={setSearchQuery}
          activeFilter={searchFilter}
          onChangeFilter={setSearchFilter}
          onSelectListing={onSelectListing}
          onSelectCategory={onSelectCategory}
        />

      {/* 3. Banner Swiper */}
      {isLoading ? (
        <>
          <BannerSkeleton />
          <LocationSelectorSkeleton />
          <CategoryGridSkeleton count={9} />
          <View style={styles.listingSection}>
            <ListingCardsSkeleton count={3} />
          </View>
        </>
      ) : error && onRetry ? (
        <ErrorRetryCard message={error} onRetry={onRetry} />
      ) : (
        <>
          <BannerSwiper onPressBanner={handlePressBanner} />

          {/* Expanded Horizontal Category Shortcuts */}
          <View style={styles.shortcutsWrap}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.shortcutsRow}
            >
              {HOME_HORIZONTAL_SHORTCUTS.map((sc) => (
                <TouchableOpacity
                  key={sc.id}
                  activeOpacity={0.8}
                  style={styles.shortcutChip}
                  onPress={() =>
                    onSelectSubcategoryShortcut
                      ? onSelectSubcategoryShortcut(sc.categoryId, sc.subcategoryName)
                      : onSelectCategory(sc.categoryId)
                  }
                >
                  <MenuCategoryIcon
                    name={sc.icon}
                    size={14}
                    color={COLORS.primary}
                  />
                  <Text
                    style={styles.shortcutText}
                    numberOfLines={1}
                  >
                    {sc.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* 4. Tamil Nadu Location Selector */}
          <LocationSelector
            selectedDistrict={selectedDistrict}
            onSelectDistrict={onSelectDistrict}
          />

          {/* 5. Categories Grid */}
          <CategoryGrid
            onSelectCategory={onSelectCategory}
            onPressViewAll={onPressViewAllCategories}
          />

          {/* 6. New Shops Cards */}
          <View style={styles.listingSection}>
            {renderSectionHeader(
              t.popularShops,
              <ShoppingBag size={18} color={COLORS.primary} strokeWidth={2.3} />,
              'shops'
            )}
            <View style={styles.cardsList}>
              {homeFetching && shops.length === 0 ? (
                <ListingCardsSkeleton count={2} />
              ) : shops.length > 0 ? (
                shops.map((item) => (
                  <ListingCard
                    key={item.id}
                    item={item}
                    isNew
                    onPressView={(id) =>
                      onSelectBusinessProfile
                        ? onSelectBusinessProfile(id)
                        : onSelectListing(id)
                    }
                    onPressShare={() => handleShareBusiness(item)}
                  />
                ))
              ) : (
                renderEmptyForDistrict('shops')
              )}
            </View>
          </View>

          {/* 7. New Services Cards */}
          <View style={styles.listingSection}>
            {renderSectionHeader(
              t.popularServices,
              <Wrench size={18} color={COLORS.primary} strokeWidth={2.3} />,
              'services'
            )}
            <View style={styles.cardsList}>
              {homeFetching && services.length === 0 ? (
                <ListingCardsSkeleton count={2} />
              ) : services.length > 0
                ? services.map((item) => (
                    <ListingCard
                      key={item.id}
                      item={item}
                      isNew
                      onPressView={(id) =>
                        onSelectBusinessProfile
                          ? onSelectBusinessProfile(id)
                          : onSelectListing(id)
                      }
                      onPressShare={() => handleShareBusiness(item)}
                    />
                  ))
                : renderEmptyForDistrict('services')}
            </View>
          </View>

          {/* 8. Transport & Travels Cards */}
          <View style={styles.listingSection}>
            {renderSectionHeader(
              t.transportTravels,
              <Car size={18} color={COLORS.primary} strokeWidth={2.3} />,
              'transport'
            )}
            <View style={styles.cardsList}>
              {homeFetching && transports.length === 0 ? (
                <ListingCardsSkeleton count={2} />
              ) : transports.length > 0
                ? transports.map((item) => (
                    <ListingCard
                      key={item.id}
                      item={item}
                      isNew
                      onPressView={(id) =>
                        onSelectBusinessProfile
                          ? onSelectBusinessProfile(id)
                          : onSelectListing(id)
                      }
                      onPressShare={() => handleShareBusiness(item)}
                    />
                  ))
                : renderEmptyForDistrict('transport services')}
            </View>
          </View>

          {/* Government Updates Banner removed */}
        </>
      )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  screenElite: {
    backgroundColor: '#0A0A0A',
  },
  shortcutsWrap: {
    marginTop: SPACING.md,
  },
  shortcutsRow: {
    paddingHorizontal: SPACING.lg,
    gap: 8,
  },
  shortcutChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.surface,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
    ...SHADOWS.subtle,
  },
  shortcutChipElite: {
    backgroundColor: '#141414',
  },
  shortcutText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  shortcutTextElite: {
    color: '#FFFFFF',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 112,
  },
  vipWrap: {
    marginTop: SPACING.md,
    paddingHorizontal: SPACING.lg,
  },
  vipBannerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.secondary,
    borderRadius: RADIUS.lg,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderWidth: 1,
    borderColor: '#FBBF24',
    ...SHADOWS.subtle,
  },
  nonVipBannerBtn: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
  },
  vipLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  vipIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#1F2937',
    alignItems: 'center',
    justifyContent: 'center',
  },
  nonVipIconCircle: {
    backgroundColor: COLORS.primaryLight,
  },
  vipTitle: {
    color: COLORS.textInverse,
    fontSize: 14.5,
    fontWeight: '800',
  },
  nonVipTitle: {
    color: COLORS.textPrimary,
  },
  nonVipSub: {
    color: COLORS.textSecondary,
  },
  statusPill: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 999,
  },
  statusPillVip: {
    backgroundColor: '#FBBF24',
  },
  statusPillStandard: {
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  statusPillText: {
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  statusPillTextVip: {
    color: '#080808',
  },
  statusPillTextStandard: {
    color: COLORS.textMuted,
  },
  vipSub: {
    color: '#D1D5DB',
    fontSize: 11,
    marginTop: 1,
  },
  vipCta: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listingSection: {
    marginTop: SPACING.xl,
    paddingHorizontal: SPACING.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  seeAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  seeAllText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
  },
  cardsList: {
    gap: 10,
  },
  emptyCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    gap: 10,
  },
  emptyText: {
    fontSize: 13,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  resetDistrictBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
  },
  resetDistrictText: {
    color: COLORS.textInverse,
    fontSize: 12,
    fontWeight: '700',
  },
});
