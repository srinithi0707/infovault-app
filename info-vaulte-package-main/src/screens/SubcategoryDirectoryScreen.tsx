import { API_BASE_URL as API_BASE } from '../config/api';
import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { ArrowLeft, Bus, Camera, ChevronRight, Search, X } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import {
  fetchTouristLocationsApi,
  updateTouristLocationCoverApi,
  uploadImageApi,
} from '../api/backendApi';
import {
  DynamicCategoryDTO,
  fetchDynamicCategories,
} from '../api/profileSystemApi';
import { MenuCategoryIcon } from '../components/MenuCategoryIcon';
import { useAuth } from '../context/AuthContext';
import {
  DIRECTORY_MAIN_CATEGORIES,
  DirectorySubcategoryGroup,
} from '../data/directoryCategories';
import { MenuIconKey } from '../data/menuCategories';
import { TouristImage, prefetchTouristImages } from '../components/TouristImage';
import {
  TOURIST_LAUNCH_LOCATIONS,
  TOURIST_LOCATION_IMAGE_MAP,
} from '../data/touristPlacesData';
import {
  COLORS,
  RADIUS,
  SEARCH_INPUT_BASE,
  SHADOWS,
  SPACING,
} from '../theme/theme';

interface SubcategoryDirectoryScreenProps {
  mainCategoryId: string;
  onBack: () => void;
  onSelectSubcategory: (mainCategoryId: string, subcategoryName: string) => void;
  onSelectTouristDistrict: (district: string) => void;
  onOpenTouristPlaces?: () => void;
  onOpenTouristTravels?: () => void;
}

export const SubcategoryDirectoryScreen: React.FC<
  SubcategoryDirectoryScreenProps
> = ({
  mainCategoryId,
  onBack,
  onSelectSubcategory,
  onSelectTouristDistrict,
  onOpenTouristPlaces,
  onOpenTouristTravels,
}) => {
  const insets = useSafeAreaInsets();
  const { authStatus, accessToken } = useAuth();
  const isAuthenticated = authStatus === 'authenticated' && Boolean(accessToken);
  const token = accessToken;
  const mainCategory =
    DIRECTORY_MAIN_CATEGORIES.find((c) => c.id === mainCategoryId) ??
    DIRECTORY_MAIN_CATEGORIES[0];

  const [searchQuery, setSearchQuery] = useState('');
  const [dbLocations, setDbLocations] = useState<Record<string, string>>({});
  const [updatingLocId, setUpdatingLocId] = useState<string | null>(null);
  const [dbSubcategories, setDbSubcategories] = useState<
    { id: string; mainCategoryId: string; groupTitle: string; name: string; icon: string }[]
  >([]);
  const [dynCategories, setDynCategories] = useState<DynamicCategoryDTO[]>([]);

  useEffect(() => {
    let active = true;
    fetch(`${API_BASE}/api/directory/subcategories`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active && Array.isArray(data?.subcategories)) {
          setDbSubcategories(
            data.subcategories.filter(
              (s: { mainCategoryId: string }) =>
                s.mainCategoryId === mainCategoryId
            )
          );
        }
      })
      .catch(() => {});

    fetchDynamicCategories({ profileType: 'business' })
      .then((res) => {
        if (active) {
          setDynCategories(
            (res.categories || []).filter(
              (c) =>
                c.approvalStatus === 'APPROVED' &&
                (c.id === mainCategoryId ||
                  c.name.toLowerCase() === mainCategory.name.toLowerCase())
            )
          );
        }
      })
      .catch(() => {});

    if (mainCategory.isTouristDirectory) {
      fetchTouristLocationsApi()
        .then((res) => {
          if (!active || !Array.isArray(res?.locations)) return;
          const map: Record<string, string> = {};
          for (const loc of res.locations) {
            if (loc.id && loc.coverImage) {
              map[loc.id] = loc.coverImage;
            }
          }
          setDbLocations(map);
        })
        .catch(() => {});
    }

    return () => {
      active = false;
    };
  }, [mainCategoryId, mainCategory.name, mainCategory.isTouristDirectory]);

  const handleChangeLocationCover = async (locationId: string) => {
    if (!isAuthenticated || !token) {
      Alert.alert('Sign In Required', 'Please sign in to customize location images.');
      return;
    }
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert('Permission Needed', 'Please allow photo library access to upload a location image.');
        return;
      }
      const picked = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [16, 9],
        quality: 0.85,
      });
      if (picked.canceled || !picked.assets?.[0]) return;
      setUpdatingLocId(locationId);
      const asset = picked.assets[0];
      const uploaded = await uploadImageApi(
        {
          uri: asset.uri,
          fileName: asset.fileName,
          mimeType: asset.mimeType,
        },
        'business-profiles',
        token
      );
      const res = await updateTouristLocationCoverApi(locationId, uploaded.url, token);
      const nextUrl = res?.location?.coverImage || uploaded.url;
      setDbLocations((prev) => ({ ...prev, [locationId]: nextUrl }));
    } catch (err) {
      Alert.alert(
        'Update Failed',
        err instanceof Error ? err.message : 'Unable to update location image right now.'
      );
    } finally {
      setUpdatingLocId(null);
    }
  };

  const q = searchQuery.trim().toLowerCase();

  const filteredTouristLocations = useMemo(() => {
    if (!q) return TOURIST_LAUNCH_LOCATIONS;
    return TOURIST_LAUNCH_LOCATIONS.filter(
      (loc) =>
        loc.name.toLowerCase().includes(q) ||
        loc.shortDescription.toLowerCase().includes(q)
    );
  }, [q]);

  useEffect(() => {
    if (mainCategory.isTouristDirectory) {
      prefetchTouristImages(TOURIST_LAUNCH_LOCATIONS.map((loc) => loc.coverImage));
    }
  }, [mainCategory.isTouristDirectory]);

  const mergedGroups = useMemo<DirectorySubcategoryGroup[]>(() => {
    const groups = mainCategory.groups.map((g) => ({
      ...g,
      items: [...g.items],
    }));
    for (const extra of dbSubcategories) {
      const targetGroup = groups.find(
        (g) => g.groupTitle.toLowerCase() === extra.groupTitle.toLowerCase()
      );
      if (targetGroup) {
        if (!targetGroup.items.some((i) => i.name === extra.name)) {
          targetGroup.items.push({
            id: extra.id,
            name: extra.name,
            icon: (extra.icon as MenuIconKey) || 'store',
          });
        }
      } else {
        groups.push({
          groupTitle: extra.groupTitle,
          items: [
            {
              id: extra.id,
              name: extra.name,
              icon: (extra.icon as MenuIconKey) || 'store',
            },
          ],
        });
      }
    }
    for (const dc of dynCategories) {
      const approvedSubs = (dc.subcategories || []).filter(
        (s) => s.approvalStatus === 'APPROVED'
      );
      if (groups.length > 0) {
        const primaryGroup = groups[0];
        for (const s of approvedSubs) {
          if (
            !groups.some((g) =>
              g.items.some(
                (i) => i.name.trim().toLowerCase() === s.name.trim().toLowerCase()
              )
            )
          ) {
            primaryGroup.items.push({
              id: s.id,
              name: s.name,
              icon: (mainCategory.icon as MenuIconKey) || 'store',
            });
          }
        }
      } else if (approvedSubs.length > 0) {
        groups.push({
          groupTitle: dc.name,
          items: approvedSubs.map((s) => ({
            id: s.id,
            name: s.name,
            icon: (s.icon as MenuIconKey) || 'store',
          })),
        });
      }
    }
    if (!q) return groups;
    return groups
      .map((g) => ({
        ...g,
        items: g.items.filter(
          (i) =>
            i.name.toLowerCase().includes(q) ||
            g.groupTitle.toLowerCase().includes(q)
        ),
      }))
      .filter((g) => g.items.length > 0);
  }, [mainCategory.groups, mainCategory.icon, dbSubcategories, dynCategories, q]);

  return (
    <View style={styles.screen}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 12) }]}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <ArrowLeft size={20} color={COLORS.textInverse} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {mainCategory.name}
          </Text>
          <Text style={styles.headerSub} numberOfLines={1}>
            {mainCategory.isTouristDirectory
              ? 'Explore Udumalpet, Palani & Pollachi'
              : mainCategory.subtitle}
          </Text>
        </View>
        <View style={{ width: 36 }} />
      </View>

      {/* Search */}
      <View style={styles.searchWrap}>
        <View style={styles.searchPill}>
          <Search size={18} color={COLORS.primary} strokeWidth={2.2} />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder={
              mainCategory.isTouristDirectory
                ? 'Search Tamil Nadu district...'
                : `Search ${mainCategory.name.toLowerCase()} subcategories...`
            }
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

      <ScrollView
        contentContainerStyle={[
          styles.body,
          { paddingBottom: Math.max(insets.bottom, 24) + 20 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {mainCategory.id === 'services' && !q ? (
          <View style={styles.groupBlock}>
            <Text style={styles.groupTitle}>Tourist Transport</Text>
            <View style={styles.servicesTourismRow}>
              <TouchableOpacity
                style={styles.servicesTourismCard}
                activeOpacity={0.86}
                onPress={() =>
                  onOpenTouristTravels
                    ? onOpenTouristTravels()
                    : onSelectSubcategory('transport', 'Tourist Bus')
                }
              >
                <View style={styles.servicesTourismIconWrap}>
                  <Bus size={22} color={COLORS.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.servicesTourismTitle}>Tourist Transport</Text>
                  <Text style={styles.servicesTourismSub} numberOfLines={2}>
                    Tourist Bus, Van, Car, Agencies &amp; Rentals
                  </Text>
                </View>
                <ChevronRight size={18} color={COLORS.primary} />
              </TouchableOpacity>
            </View>
          </View>
        ) : null}

        {mainCategory.isTouristDirectory ? (
          <View style={styles.groupBlock}>
            <Text style={styles.groupTitle}>
              Tourist Destinations ({filteredTouristLocations.length})
            </Text>
            <View style={{ gap: 14 }}>
              {filteredTouristLocations.map((loc) => {
                const effectiveCover = dbLocations[loc.id] || loc.coverImage;
                const isCustomized = Boolean(
                  dbLocations[loc.id] &&
                    dbLocations[loc.id] !== TOURIST_LOCATION_IMAGE_MAP[loc.id]
                );
                const isUpdating = updatingLocId === loc.id;
                return (
                  <TouchableOpacity
                    key={loc.id}
                    style={styles.touristLocCard}
                    onPress={() => onSelectTouristDistrict(loc.name)}
                    activeOpacity={0.88}
                  >
                    <TouristImage
                      key={`${loc.id}-${effectiveCover}`}
                      uri={effectiveCover}
                      localSource={isCustomized ? undefined : loc.localCoverImage}
                      fallbackLocalSource={loc.localCoverImage}
                      style={styles.touristLocCover}
                    />
                    <View style={styles.touristLocBody}>
                      <Text style={styles.touristLocName}>{loc.name}</Text>
                      <Text style={styles.touristLocDesc} numberOfLines={2}>
                        {loc.shortDescription}
                      </Text>
                      <View style={styles.touristActionRow}>
                        <View style={styles.exploreBtn}>
                          <Text style={styles.exploreBtnText}>Explore Places</Text>
                          <ChevronRight size={15} color="#FFFFFF" />
                        </View>
                        {isAuthenticated ? (
                          <TouchableOpacity
                            style={styles.changeCoverBtn}
                            onPress={() => handleChangeLocationCover(loc.id)}
                            disabled={isUpdating}
                            activeOpacity={0.84}
                          >
                            {isUpdating ? (
                              <ActivityIndicator size="small" color={COLORS.primary} />
                            ) : (
                              <>
                                <Camera size={14} color={COLORS.primary} />
                                <Text style={styles.changeCoverBtnText}>Change Image</Text>
                              </>
                            )}
                          </TouchableOpacity>
                        ) : null}
                      </View>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        ) : mergedGroups.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyTitle}>No Subcategories Found</Text>
            <Text style={styles.emptySub}>
              Try searching with a different keyword.
            </Text>
          </View>
        ) : (
          mergedGroups.map((group) => (
            <View key={group.groupTitle} style={styles.groupBlock}>
              <Text style={styles.groupTitle}>
                {group.groupTitle} ({group.items.length})
              </Text>
              <View style={styles.grid3}>
                {group.items.map((item) => (
                  <TouchableOpacity
                    key={item.id}
                    style={styles.subTile}
                    onPress={() =>
                      onSelectSubcategory(mainCategory.id, item.name)
                    }
                    activeOpacity={0.84}
                  >
                    <View
                      style={[
                        styles.iconCircle,
                        mainCategory.isEmergency && styles.iconCircleEmergency,
                      ]}
                    >
                      <MenuCategoryIcon
                        name={item.icon}
                        size={19}
                        color={
                          mainCategory.isEmergency
                            ? COLORS.badgeRed
                            : COLORS.primary
                        }
                      />
                    </View>
                    <Text style={styles.subName} numberOfLines={2}>
                      {item.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  header: {
    backgroundColor: COLORS.secondary,
    paddingHorizontal: SPACING.lg,
    paddingBottom: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#1F2937',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { color: '#FFFFFF', fontSize: 17, fontWeight: '800' },
  headerSub: { color: '#D1D5DB', fontSize: 11.5, marginTop: 1 },
  searchWrap: { paddingHorizontal: SPACING.lg, paddingTop: SPACING.md },
  searchPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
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
    fontSize: 13.5,
    color: COLORS.textPrimary,
  },
  body: {
    padding: SPACING.lg,
    gap: 18,
    width: '100%',
    maxWidth: 760,
    alignSelf: 'center',
  },
  groupBlock: { gap: 10 },
  groupTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  grid3: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  subTile: {
    width: '31.8%',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 8,
    alignItems: 'center',
    gap: 7,
    ...SHADOWS.subtle,
  },
  iconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCircleEmergency: { backgroundColor: '#FEE2E2' },
  subName: {
    fontSize: 11.5,
    fontWeight: '700',
    color: COLORS.textPrimary,
    textAlign: 'center',
    lineHeight: 15,
  },
  grid2: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  districtCard: {
    width: '48.6%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 13,
    ...SHADOWS.subtle,
  },
  districtName: {
    flex: 1,
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  emptyBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    padding: 28,
    alignItems: 'center',
    gap: 6,
  },
  emptyTitle: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary },
  emptySub: { fontSize: 12.5, color: COLORS.textMuted },
  touristLocCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    overflow: 'hidden',
    ...SHADOWS.card,
  },
  touristLocCover: {
    width: '100%',
    height: 168,
    backgroundColor: '#E5E7EB',
  },
  touristLocBody: {
    padding: 14,
    gap: 6,
  },
  touristLocName: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  touristLocDesc: {
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 18,
  },
  touristActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginTop: 6,
  },
  exploreBtn: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  exploreBtnText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 13,
  },
  changeCoverBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#FED7AA',
    backgroundColor: '#FFF7ED',
  },
  changeCoverBtnText: {
    color: COLORS.primary,
    fontWeight: '700',
    fontSize: 12.5,
  },
  servicesTourismRow: {
    gap: 10,
  },
  servicesTourismCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1.2,
    borderColor: '#FED7AA',
    ...SHADOWS.subtle,
  },
  servicesTourismIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  servicesTourismTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  servicesTourismSub: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
});
