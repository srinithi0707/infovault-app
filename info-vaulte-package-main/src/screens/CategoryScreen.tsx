import React, { useEffect, useMemo, useState } from 'react';
import {
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { ArrowLeft, MapPin, Phone, Search, X } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BackendBusinessProfile, fetchHomeByCategoryApi } from '../api/backendApi';
import { CategoryIcon } from '../components/CategoryIcon';
import { ListingCard } from '../components/ListingCard';
import { LocationSelector } from '../components/LocationSelector';
import { useEliteMode } from '../context/EliteModeContext';
import { CATEGORIES } from '../data/categories';
import { DIRECTORY_MAIN_CATEGORIES } from '../data/directoryCategories';
import { ALL_DISTRICTS_OPTION } from '../data/districts';
import { extractSocialLinksMap } from '../utils/socialLinks';
import { GOV_UPDATES_DATA, JOBS_DATA } from '../data/listings';
import { useDebouncedValue } from '../hooks/useResponsiveLayout';
import { COLORS, getHeaderTopPadding, RADIUS, SEARCH_INPUT_BASE, SHADOWS, SPACING } from '../theme/theme';
import { CategoryItem } from '../types';

interface CategoryScreenProps {
  categoryId: string;
  initialSubcategory?: string;
  selectedDistrict: string;
  onSelectDistrict: (district: string) => void;
  onBack: () => void;
  onSelectListing: (listingId: string) => void;
}

export const CategoryScreen: React.FC<CategoryScreenProps> = ({
  categoryId,
  initialSubcategory,
  selectedDistrict,
  onSelectDistrict,
  onBack,
  onSelectListing,
}) => {
  const insets = useSafeAreaInsets();
  const { isEliteMode } = useEliteMode();
  const baseCategory = CATEGORIES.find((c) => c.id === categoryId);
  const directoryMain = DIRECTORY_MAIN_CATEGORIES.find((c) => c.id === categoryId);

  const category: CategoryItem = useMemo(() => {
    if (baseCategory) return baseCategory;
    if (directoryMain) {
      return {
        id: directoryMain.id,
        title: directoryMain.name,
        icon: 'shopping-bag',
        subcategories: directoryMain.groups.flatMap((g) =>
          g.items.slice(0, 6).map((item) => ({
            id: item.id,
            name: item.name,
          }))
        ),
      };
    }
    return CATEGORIES[0];
  }, [baseCategory, directoryMain]);
  const [selectedSub, setSelectedSub] = useState<string>(
    initialSubcategory ?? 'All'
  );
  const [prevRouteKey, setPrevRouteKey] = useState(
    `${categoryId}:${initialSubcategory ?? ''}`
  );
  const currentRouteKey = `${categoryId}:${initialSubcategory ?? ''}`;
  if (currentRouteKey !== prevRouteKey) {
    setPrevRouteKey(currentRouteKey);
    setSelectedSub(initialSubcategory ?? 'All');
  }
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearch = useDebouncedValue(searchQuery, 280);
  const [dbBusinesses, setDbBusinesses] = useState<BackendBusinessProfile[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loadingMore, setLoadingMore] = useState(false);

  const filterKey = `${category.id}:${selectedSub}:${selectedDistrict}:${debouncedSearch}`;
  const [prevFilterKey, setPrevFilterKey] = useState(filterKey);
  if (filterKey !== prevFilterKey) {
    setPrevFilterKey(filterKey);
    if (page !== 1) setPage(1);
  }

  useEffect(() => {
    let active = true;
    fetchHomeByCategoryApi(category.id, {
      page,
      limit: 20,
      subCategory: selectedSub !== 'All' ? selectedSub : undefined,
      district: selectedDistrict !== ALL_DISTRICTS_OPTION ? selectedDistrict : undefined,
      search: debouncedSearch.trim() || undefined,
    })
      .then((res) => {
        if (!active) return;
        const incoming = res.businesses || [];
        setDbBusinesses((prev) =>
          page === 1
            ? incoming
            : [
                ...prev,
                ...incoming.filter((n) => !prev.some((p) => p.id === n.id)),
              ]
        );
        setTotalPages(res.pagination?.totalPages ?? 1);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingMore(false);
      });
    return () => {
      active = false;
    };
  }, [category.id, selectedSub, selectedDistrict, debouncedSearch, page]);

  const subcategoryTabs = useMemo(() => {
    const base = category.subcategories.map((s) => s.name);
    if (initialSubcategory && !base.includes(initialSubcategory)) {
      return [initialSubcategory, ...base];
    }
    return base;
  }, [category.subcategories, initialSubcategory]);

  const mappedDbListings = useMemo<import('../types').ListingItem[]>(
    () =>
      dbBusinesses.map((biz) => {
        const socials = extractSocialLinksMap(biz as any);
        return {
          id: biz.id,
          kind:
            biz.category === 'transport'
              ? 'transport'
              : biz.category === 'services'
                ? 'service'
                : 'shop',
          categoryId: category.id,
          subcategory: biz.subCategory || biz.businessCategory,
          name: biz.businessName,
          shortDescription: biz.description,
          fullDescription: biz.description,
          categoryLabel: biz.businessCategory,
          imageUrl:
            biz.profileImage ||
            biz.galleryImages?.[0] ||
            'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400',
          district: biz.district,
          area: biz.locality || biz.district,
          address: biz.address || '',
          phone: biz.contactNumber || '',
          whatsapp: socials.whatsapp || biz.whatsappNumber || undefined,
          instagram: socials.instagram,
          facebook: socials.facebook,
          youtube: socials.youtube,
          linkedin: socials.linkedin,
          x: socials.x,
          telegram: socials.telegram,
          website: socials.website,
          openHours: 'Open Now',
          rating: (biz.averageRating ?? 0) > 0 ? Number(biz.averageRating).toFixed(1) : '0.0',
          averageRating: biz.averageRating ?? 0,
          reviewCount: biz.reviewCount ?? 0,
          highlights: [],
          isElite: false,
        };
      }),
    [category.id, dbBusinesses]
  );

  const filteredListings: import('../types').ListingItem[] = [];

  const filteredJobs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return JOBS_DATA.filter((job) => {
      if (
        selectedDistrict !== ALL_DISTRICTS_OPTION &&
        job.district !== selectedDistrict
      ) {
        return false;
      }
      if (q) {
        return (
          job.title.toLowerCase().includes(q) ||
          job.company.toLowerCase().includes(q) ||
          job.district.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [selectedDistrict, searchQuery]);

  const filteredGovUpdates = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return GOV_UPDATES_DATA.filter((gov) => {
      if (
        selectedDistrict !== ALL_DISTRICTS_OPTION &&
        gov.district !== 'ALL' &&
        gov.district !== selectedDistrict
      ) {
        return false;
      }
      if (selectedSub !== 'All') {
        const subLower = selectedSub.toLowerCase();
        if (subLower.includes('bus') && gov.group !== 'Bus Timings') {
          return false;
        }
        if (subLower.includes('train') && gov.group !== 'Train Timings') {
          return false;
        }
        if (
          subLower.includes('online') &&
          gov.group !== 'Online Applications'
        ) {
          return false;
        }
        if (
          subLower.includes('scheme') &&
          gov.group !== 'Government Schemes'
        ) {
          return false;
        }
        if (
          subLower.includes('office') &&
          gov.group !== 'Government Offices'
        ) {
          return false;
        }
        if (
          (subLower.includes('utility') || subLower.includes('municipality')) &&
          gov.group !== 'Public Services'
        ) {
          return false;
        }
      }
      if (q) {
        return (
          gov.title.toLowerCase().includes(q) ||
          gov.subtitle.toLowerCase().includes(q) ||
          gov.group.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [selectedDistrict, selectedSub, searchQuery]);

  const isJobsCategory = category.id === 'jobs';
  const isGovtCategory =
    category.id === 'govt-transport' || category.id === 'govt-services';

  const headerTitle = initialSubcategory ?? category.title;

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: getHeaderTopPadding(insets.top) }]}>
        <TouchableOpacity
          onPress={onBack}
          style={styles.backBtn}
          accessibilityLabel="Go back"
        >
          <ArrowLeft size={22} color={COLORS.textInverse} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <View style={styles.headerIcon}>
            <CategoryIcon
              name={category.icon}
              size={18}
              color={COLORS.textInverse}
            />
          </View>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {headerTitle}
          </Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Search inside category */}
        <View style={styles.searchWrap}>
          <View style={styles.searchPill}>
            <Search size={18} color={COLORS.primary} strokeWidth={2.2} />
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder={`Search in ${headerTitle}...`}
              placeholderTextColor={COLORS.textMuted}
              style={styles.searchInput}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity
                onPress={() => setSearchQuery('')}
                style={styles.clearBtn}
              >
                <X size={16} color={COLORS.textMuted} />
              </TouchableOpacity>
            )}
          </View>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.subRow}
        >
          <TouchableOpacity
            onPress={() => setSelectedSub('All')}
            style={[
              styles.subChip,
              selectedSub === 'All' && styles.subChipActive,
            ]}
          >
            <Text
              style={[
                styles.subChipText,
                selectedSub === 'All' && styles.subChipTextActive,
              ]}
            >
              All
            </Text>
          </TouchableOpacity>

          {subcategoryTabs.map((subName) => {
            const active = selectedSub === subName;
            return (
              <TouchableOpacity
                key={subName}
                onPress={() => setSelectedSub(subName)}
                style={[styles.subChip, active && styles.subChipActive]}
              >
                <Text
                  style={[
                    styles.subChipText,
                    active && styles.subChipTextActive,
                  ]}
                >
                  {subName}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <LocationSelector
          selectedDistrict={selectedDistrict}
          onSelectDistrict={onSelectDistrict}
        />

        <View style={styles.resultsWrap}>
          {isJobsCategory ? (
            filteredJobs.length > 0 ? (
              filteredJobs.map((job) => (
                <View key={job.id} style={styles.infoCard}>
                  <View style={styles.jobHeader}>
                    <Text style={styles.infoTitle}>{job.title}</Text>
                    <Text style={styles.infoHighlight}>{job.salary}</Text>
                  </View>
                  <Text style={styles.infoSub}>
                    {job.company} • {job.type} • {job.experience}
                  </Text>
                  <View style={styles.jobFooter}>
                    <View style={styles.locRow}>
                      <MapPin size={13} color={COLORS.primary} />
                      <Text style={styles.locText}>{job.district}</Text>
                    </View>
                    <TouchableOpacity
                      onPress={() =>
                        Linking.openURL(
                          `tel:${job.phone.replace(/[^+\d]/g, '')}`
                        ).catch(() => {})
                      }
                      style={styles.callBtn}
                    >
                      <Phone size={12} color={COLORS.textInverse} />
                      <Text style={styles.callBtnText}>Call</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))
            ) : (
              <View style={styles.emptyBox}>
                <Text style={styles.emptyText}>
                  No job openings found for the selected filters.
                </Text>
                <TouchableOpacity
                  onPress={() => {
                    setSearchQuery('');
                    onSelectDistrict(ALL_DISTRICTS_OPTION);
                  }}
                  style={styles.resetBtn}
                >
                  <Text style={styles.resetText}>Reset Filters</Text>
                </TouchableOpacity>
              </View>
            )
          ) : isGovtCategory ? (
            filteredGovUpdates.length > 0 ? (
              filteredGovUpdates.map((gov) => (
                <View key={gov.id} style={styles.infoCard}>
                  <Text style={styles.infoHighlight}>{gov.group}</Text>
                  <Text style={styles.infoTitle}>{gov.title}</Text>
                  <Text style={styles.infoSub}>{gov.subtitle}</Text>
                  <Text style={styles.infoTiming}>{gov.timingOrStatus}</Text>
                  <Text style={styles.infoDetails}>{gov.details}</Text>
                </View>
              ))
            ) : (
              <View style={styles.emptyBox}>
                <Text style={styles.emptyText}>
                  No government updates found for the selected filters.
                </Text>
                <TouchableOpacity
                  onPress={() => {
                    setSelectedSub('All');
                    setSearchQuery('');
                    onSelectDistrict(ALL_DISTRICTS_OPTION);
                  }}
                  style={styles.resetBtn}
                >
                  <Text style={styles.resetText}>Reset Filters</Text>
                </TouchableOpacity>
              </View>
            )
          ) : filteredListings.length > 0 || mappedDbListings.length > 0 ? (
            <>
              {mappedDbListings.map((item) => (
                <ListingCard
                  key={`db-${item.id}`}
                  item={item}
                  onPressView={onSelectListing}
                />
              ))}
              {filteredListings.map((item) => (
                <ListingCard
                  key={item.id}
                  item={item}
                  onPressView={onSelectListing}
                />
              ))}
              {page < totalPages ? (
                <TouchableOpacity
                  onPress={() => {
                    if (!loadingMore) {
                      setLoadingMore(true);
                      setPage((p) => p + 1);
                    }
                  }}
                  style={[styles.resetBtn, { alignSelf: 'center', marginTop: 8 }]}
                  disabled={loadingMore}
                >
                  <Text style={styles.resetText}>
                    {loadingMore ? 'Loading...' : 'Load More'}
                  </Text>
                </TouchableOpacity>
              ) : null}
            </>
          ) : (
            <View style={styles.emptyBox}>
              <Text style={styles.emptyText}>
                {isEliteMode
                  ? 'No E listings available'
                  : `No listings found for "${selectedSub}"${
                      selectedDistrict !== ALL_DISTRICTS_OPTION
                        ? ` in ${selectedDistrict}`
                        : ''
                    }.`}
              </Text>
              <TouchableOpacity
                onPress={() => {
                  setSelectedSub('All');
                  setSearchQuery('');
                  onSelectDistrict(ALL_DISTRICTS_OPTION);
                }}
                style={styles.resetBtn}
              >
                <Text style={styles.resetText}>Reset Filters</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    backgroundColor: COLORS.secondary,
    paddingHorizontal: SPACING.lg,
    paddingBottom: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#1F2937',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCenter: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  headerIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    color: COLORS.textInverse,
    fontSize: 17,
    fontWeight: '800',
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 32,
  },
  searchWrap: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
  },
  searchPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 24,
    paddingHorizontal: 14,
    height: 46,
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    ...SHADOWS.subtle,
  },
  searchInput: {
    ...SEARCH_INPUT_BASE,
    marginLeft: 8,
    fontSize: 14,
    color: COLORS.textPrimary,
    fontWeight: '500',
  },
  clearBtn: {
    padding: 4,
  },
  subRow: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    gap: 8,
  },
  subChip: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
  },
  subChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  subChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  subChipTextActive: {
    color: COLORS.textInverse,
  },
  resultsWrap: {
    paddingHorizontal: SPACING.lg,
    marginTop: SPACING.md,
    gap: 10,
  },
  infoCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.subtle,
  },
  jobHeader: {
    gap: 2,
  },
  jobFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
  },
  locRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  locText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  callBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
  },
  callBtnText: {
    color: COLORS.textInverse,
    fontSize: 12,
    fontWeight: '700',
  },
  infoTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  infoSub: {
    fontSize: 12.5,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  infoHighlight: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.primary,
    marginTop: 4,
  },
  infoTiming: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginTop: 6,
  },
  infoDetails: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 4,
    lineHeight: 17,
  },
  emptyBox: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    gap: 10,
  },
  emptyText: {
    fontSize: 13.5,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  resetBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
  },
  resetText: {
    color: COLORS.textInverse,
    fontSize: 12,
    fontWeight: '700',
  },
});
