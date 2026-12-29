import React, { useEffect, useMemo, useState } from 'react';
import {
  DeviceEventEmitter,
  Image,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  Ambulance,
  Building2,
  Droplets,
  Eye,
  Flame,
  HeartPulse,
  Hospital,
  MapPin,
  Navigation,
  PhoneCall,
  Pill,
  Search,
  Shield,
  ShieldAlert,
  Smile,
  Star,
  Stethoscope,
  X,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  EmergencyCategoryItemDTO,
  EmergencyProviderDTO,
  fetchEmergencyCategoriesApi,
  searchEmergencyProvidersApi,
} from '../api/backendApi';
import { LikeButton } from '../components/LikeButton';
import { ListingCardsSkeleton } from '../components/Skeleton';
import { TopHeader } from '../components/TopHeader';
import { ALL_DISTRICTS_OPTION, LAUNCH_LOCATIONS } from '../data/districts';
import { COLORS, getBottomNavPadding, RADIUS, SHADOWS, SPACING } from '../theme/theme';

interface EmergencyScreenProps {
  selectedDistrict?: string;
  onSelectDistrict?: (district: string) => void;
  onSelectProvider?: (providerId: string) => void;
}

const EMERGENCY_CATEGORY_PHOTOS: Record<string, string> = {
  'ambulance services':
    'https://images.unsplash.com/photo-1587745416684-47953f16f02f?auto=format&fit=crop&w=400&q=80',
  hospitals:
    'https://images.unsplash.com/photo-1586773860418-d37222d8fce3?auto=format&fit=crop&w=400&q=80',
  'eye hospitals':
    'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=400&q=80',
  'dental hospitals & clinics':
    'https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=400&q=80',
  'general clinics':
    'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=400&q=80',
  'multi-speciality hospitals':
    'https://images.unsplash.com/photo-1538108149393-fbbd81895907?auto=format&fit=crop&w=400&q=80',
  'blood banks':
    'https://images.unsplash.com/photo-1615461066841-6116e61058f4?auto=format&fit=crop&w=400&q=80',
  'medical services':
    'https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=400&q=80',
  'pharmacy / medical shops':
    'https://images.unsplash.com/photo-1587854692152-cbe660dbde88?auto=format&fit=crop&w=400&q=80',
  'police stations':
    'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=400&q=80',
  'fire stations':
    'https://images.unsplash.com/photo-1599708153386-62bf3f035c78?auto=format&fit=crop&w=400&q=80',
  'other emergency services':
    'https://images.unsplash.com/photo-1504439468489-c8920d796a29?auto=format&fit=crop&w=400&q=80',
};

function getEmergencyServiceImage(categoryName?: string, imageUrl?: string | null): string {
  if (imageUrl && imageUrl.trim()) return imageUrl.trim();
  const key = (categoryName || '').trim().toLowerCase();
  return (
    EMERGENCY_CATEGORY_PHOTOS[key] ||
    EMERGENCY_CATEGORY_PHOTOS['other emergency services']
  );
}

const FALLBACK_CATEGORY_LIST: { id: string; name: string }[] = [
  { id: 'ambulance-services', name: 'Ambulance Services' },
  { id: 'hospitals', name: 'Hospitals' },
  { id: 'eye-hospitals', name: 'Eye Hospitals' },
  { id: 'dental-hospitals-clinics', name: 'Dental Hospitals & Clinics' },
  { id: 'general-clinics', name: 'General Clinics' },
  { id: 'multi-speciality-hospitals', name: 'Multi-Speciality Hospitals' },
  { id: 'blood-banks', name: 'Blood Banks' },
  { id: 'medical-services', name: 'Medical Services' },
  { id: 'pharmacy-medical-shops', name: 'Pharmacy / Medical Shops' },
  { id: 'police-stations', name: 'Police Stations' },
  { id: 'fire-stations', name: 'Fire Stations' },
  { id: 'other-emergency-services', name: 'Other Emergency Services' },
];

export const EmergencyScreen: React.FC<EmergencyScreenProps> = ({
  selectedDistrict = ALL_DISTRICTS_OPTION,
  onSelectDistrict,
  onSelectProvider,
}) => {
  const insets = useSafeAreaInsets();
  const [categories, setCategories] = useState<EmergencyCategoryItemDTO[]>([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('');
  const [selectedCategoryName, setSelectedCategoryName] = useState<string>('');
  const [loadingCats, setLoadingCats] = useState(true);
  const [searching, setSearching] = useState(false);
  const [providers, setProviders] = useState<EmergencyProviderDTO[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const sub = DeviceEventEmitter.addListener(
      'infovault:reviewsUpdated',
      (payload: { targetId: string; averageRating: number; reviewCount: number }) => {
        setProviders((prev) =>
          prev.map((p) =>
            p.id === payload.targetId
              ? { ...p, averageRating: payload.averageRating, reviewCount: payload.reviewCount }
              : p
          )
        );
      }
    );
    return () => sub.remove();
  }, []);

  const activeLocationLabel = useMemo(() => {
    if (
      selectedDistrict &&
      LAUNCH_LOCATIONS.some(
        (loc) => loc.toLowerCase() === selectedDistrict.trim().toLowerCase()
      )
    ) {
      return selectedDistrict;
    }
    return 'Palani, Madathukulam, Udumalpet & Pollachi';
  }, [selectedDistrict]);

  useEffect(() => {
    let active = true;
    fetchEmergencyCategoriesApi()
      .then((res) => {
        if (!active) return;
        const list = res.categories || [];
        setCategories(list);
        if (list.length > 0 && !selectedCategoryId) {
          setSelectedCategoryId(list[0].id);
          setSelectedCategoryName(list[0].name);
        }
      })
      .catch(() => {
        if (active && !selectedCategoryId) {
          setSelectedCategoryId(FALLBACK_CATEGORY_LIST[0].id);
          setSelectedCategoryName(FALLBACK_CATEGORY_LIST[0].name);
        }
      })
      .finally(() => {
        if (active) setLoadingCats(false);
      });
    return () => {
      active = false;
    };
  }, [selectedCategoryId]);

  useEffect(() => {
    if (!selectedCategoryId) return;
    let active = true;
    const isBackendUuid = /^[0-9a-f-]{36}$/i.test(selectedCategoryId);
    Promise.resolve()
      .then(() => {
        if (active) {
          setSearching(true);
          setError('');
        }
        return searchEmergencyProvidersApi({
          categoryId: isBackendUuid ? selectedCategoryId : undefined,
          location: selectedDistrict,
        });
      })
      .then((res) => {
        if (active) setProviders(res.providers || []);
      })
      .catch((err) => {
        if (active) {
          setProviders([]);
          setError(
            err instanceof Error ? err.message : 'Unable to load emergency services.'
          );
        }
      })
      .finally(() => {
        if (active) setSearching(false);
      });
    return () => {
      active = false;
    };
  }, [selectedCategoryId, selectedDistrict]);

  const displayCategories = useMemo(() => {
    if (categories.length > 0) return categories;
    return FALLBACK_CATEGORY_LIST.map((c) => ({
      id: c.id,
      name: c.name,
      icon: 'siren',
      status: 'ACTIVE',
    }));
  }, [categories]);

  const renderCategoryIcon = (name: string, active: boolean) => {
    const color = active ? '#FFFFFF' : COLORS.primary;
    const lower = name.toLowerCase();
    if (lower.includes('ambulance')) return <Ambulance size={20} color={color} />;
    if (lower.includes('eye')) return <Eye size={20} color={color} />;
    if (lower.includes('dental')) return <Smile size={20} color={color} />;
    if (lower.includes('clinic')) return <Stethoscope size={20} color={color} />;
    if (lower.includes('multi-speciality')) return <Building2 size={20} color={color} />;
    if (lower.includes('hospital')) return <Hospital size={20} color={color} />;
    if (lower.includes('blood')) return <Droplets size={20} color={color} />;
    if (lower.includes('pharmacy')) return <Pill size={20} color={color} />;
    if (lower.includes('medical')) return <HeartPulse size={20} color={color} />;
    if (lower.includes('police')) return <Shield size={20} color={color} />;
    if (lower.includes('fire')) return <Flame size={20} color={color} />;
    return <ShieldAlert size={20} color={color} />;
  };

  const filteredProviders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return providers;
    return providers.filter((item) => {
      const details = (item.detailsJson || {}) as Record<string, unknown>;
      const customCat = String(details.customCategory || '');
      const vehicle = String(details.vehicleNumberPlate || '');
      const hay = [
        item.name,
        item.address,
        item.town?.name,
        item.district?.name,
        item.description,
        customCat,
        vehicle,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [providers, searchQuery]);

  const handleOpenMaps = (item: EmergencyProviderDTO) => {
    const lat = item.latitude;
    const lng = item.longitude;
    if (
      typeof lat === 'number' &&
      typeof lng === 'number' &&
      Number.isFinite(lat) &&
      Number.isFinite(lng) &&
      (lat !== 0 || lng !== 0)
    ) {
      Linking.openURL(
        `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`
      ).catch(() => {});
      return;
    }
    const query = encodeURIComponent(
      [item.name, item.address, item.town?.name, item.district?.name]
        .filter(Boolean)
        .join(', ')
    );
    Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${query}`).catch(
      () => {}
    );
  };

  return (
    <View style={styles.screen}>
      {/* Reuse Main App Header Location Selector (Udumalpet, Palani, Pollachi) */}
      <TopHeader
        selectedDistrict={selectedDistrict}
        onSelectDistrict={onSelectDistrict}
      />

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: getBottomNavPadding(insets.bottom) },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Title Banner */}
        <View style={styles.bannerCard}>
          <View style={styles.bannerIconWrap}>
            <ShieldAlert size={22} color="#FFFFFF" />
          </View>
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={styles.bannerTitle}>Emergency Services</Text>
            <Text style={styles.bannerSub}>
              Find trusted emergency services near your location.
            </Text>
            <View style={styles.locationPill}>
              <MapPin size={12} color={COLORS.primary} />
              <Text style={styles.locationPillText} numberOfLines={1}>
                {selectedDistrict === ALL_DISTRICTS_OPTION
                  ? 'All Locations'
                  : activeLocationLabel}
              </Text>
            </View>
          </View>
        </View>

        {/* 8 Clickable Emergency Categories */}
        <Text style={styles.sectionTitle}>Select Emergency Category</Text>
        {loadingCats ? (
          <ListingCardsSkeleton count={2} />
        ) : (
          <View style={styles.catGrid}>
            {displayCategories.map((cat) => {
              const active = selectedCategoryId === cat.id;
              return (
                <TouchableOpacity
                  key={cat.id}
                  activeOpacity={0.85}
                  onPress={() => {
                    setSelectedCategoryId(cat.id);
                    setSelectedCategoryName(cat.name);
                  }}
                  style={[styles.catCard, active && styles.catCardActive]}
                >
                  <View style={[styles.catIconBox, active && styles.catIconBoxActive]}>
                    {renderCategoryIcon(cat.name, active)}
                  </View>
                  <Text
                    style={[styles.catName, active && styles.catNameActive]}
                    numberOfLines={2}
                  >
                    {cat.name}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        {/* Search Emergency Services */}
        <View style={styles.searchBox}>
          <Search size={17} color={COLORS.primary} />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search by service name, area, or vehicle..."
            placeholderTextColor={COLORS.textMuted}
            style={styles.searchInput}
          />
          {searchQuery ? (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <X size={16} color={COLORS.textMuted} />
            </TouchableOpacity>
          ) : null}
        </View>

        {/* Results for Selected Category + Header Location */}
        <View style={styles.resultsHeader}>
          <Text style={styles.sectionTitle}>
            {selectedCategoryName || 'Emergency Services'}
          </Text>
          <Text style={styles.resultCountText}>
            {filteredProviders.length}{' '}
            {filteredProviders.length === 1 ? 'service' : 'services'}
          </Text>
        </View>

        {error ? (
          <View style={styles.emptyBox}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : searching ? (
          <ListingCardsSkeleton count={3} />
        ) : filteredProviders.length === 0 ? (
          <View style={styles.emptyBox}>
            <ShieldAlert size={30} color={COLORS.textMuted} />
            <Text style={styles.emptyTitle}>No Services Registered</Text>
            <Text style={styles.emptySub}>
              No {selectedCategoryName || 'emergency'} services are registered in{' '}
              {activeLocationLabel} yet.
            </Text>
          </View>
        ) : (
          <View style={styles.listGap}>
            {filteredProviders.map((item) => {
              const locName = [item.town?.name, item.district?.name]
                .filter(Boolean)
                .join(', ');
              const details = (item.detailsJson || {}) as Record<string, unknown>;
              const badgeParts = [
                typeof details.ambulanceType === 'string' ? details.ambulanceType : '',
                typeof details.vehicleNumberPlate === 'string'
                  ? details.vehicleNumberPlate
                  : '',
                typeof details.hospitalType === 'string' ? details.hospitalType : '',
                typeof details.customCategory === 'string' ? details.customCategory : '',
              ].filter(Boolean);

              return (
                <TouchableOpacity
                  key={item.id}
                  activeOpacity={0.92}
                  onPress={() => onSelectProvider?.(item.id)}
                  style={styles.serviceCard}
                >
                  <View style={styles.serviceTop}>
                    <Image
                      source={{
                        uri: getEmergencyServiceImage(
                          item.category?.name || selectedCategoryName,
                          item.imageUrl
                        ),
                      }}
                      style={styles.serviceImg}
                      resizeMode="cover"
                    />
                    <View style={{ flex: 1 }}>
                      <Text style={styles.serviceName}>{item.name}</Text>
                      {badgeParts.length > 0 ? (
                        <Text style={styles.badgeSub} numberOfLines={1}>
                          {badgeParts.join(' • ')}
                        </Text>
                      ) : null}
                      <View style={styles.locRow}>
                        <MapPin size={13} color={COLORS.primary} />
                        <Text style={styles.locText}>
                          {locName || activeLocationLabel}
                        </Text>
                      </View>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 3 }}>
                        <Star
                          size={12}
                          color="#F59E0B"
                          fill={(item.reviewCount ?? 0) > 0 ? '#F59E0B' : 'transparent'}
                        />
                        <Text style={{ fontSize: 11.5, fontWeight: '800', color: '#B45309' }}>
                          {(item.reviewCount ?? 0) > 0
                            ? Number(item.averageRating ?? 0).toFixed(1)
                            : '0.0'}
                        </Text>
                        <Text style={{ fontSize: 11, fontWeight: '600', color: COLORS.textMuted }}>
                          ({item.reviewCount ?? 0}{' '}
                          {(item.reviewCount ?? 0) === 1 ? 'review' : 'reviews'})
                        </Text>
                      </View>
                    </View>
                  </View>

                  <Text style={styles.addressText}>{item.address}</Text>

                  {item.description ? (
                    <Text style={styles.descText} numberOfLines={2}>
                      {item.description}
                    </Text>
                  ) : null}

                  {item.phone ? (
                    <Text style={styles.phoneText}>Phone: {item.phone}</Text>
                  ) : null}

                  <View style={styles.actionsRow}>
                    <LikeButton cardId={item.id} cardType="emergency" compact />

                    {item.phone ? (
                      <TouchableOpacity
                        onPress={() =>
                          Linking.openURL(`tel:${item.phone}`).catch(() => {})
                        }
                        style={styles.callBtn}
                      >
                        <PhoneCall size={14} color="#FFFFFF" />
                        <Text style={styles.callBtnText}>Call</Text>
                      </TouchableOpacity>
                    ) : null}

                    <TouchableOpacity
                      onPress={() => handleOpenMaps(item)}
                      style={styles.mapBtn}
                    >
                      <Navigation size={14} color={COLORS.primary} />
                      <Text style={styles.mapBtnText}>Directions</Text>
                    </TouchableOpacity>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  scrollContent: {
    padding: SPACING.md,
    gap: 12,
  },
  bannerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FFF7ED',
    borderWidth: 1,
    borderColor: '#FED7AA',
    borderRadius: RADIUS.lg,
    padding: 14,
  },
  bannerIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 13,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bannerTitle: {
    color: COLORS.textPrimary,
    fontSize: 16.5,
    fontWeight: '800',
  },
  bannerSub: {
    color: COLORS.textSecondary,
    fontSize: 12.5,
    lineHeight: 17,
  },
  locationPill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#FED7AA',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  locationPillText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: COLORS.primary,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  catGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  catCard: {
    width: '48.5%',
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.md,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    ...SHADOWS.subtle,
  },
  catCardActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  catIconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  catIconBoxActive: {
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  catName: {
    flex: 1,
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  catNameActive: {
    color: '#FFFFFF',
  },
  resultsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  resultCountText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.primary,
  },
  listGap: { gap: 12 },
  serviceCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 8,
    ...SHADOWS.card,
  },
  serviceTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  serviceIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  serviceName: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  locRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  locText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.primary,
  },
  addressText: {
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 18,
  },
  phoneText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  callBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    paddingVertical: 10,
  },
  callBtnText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 13,
  },
  mapBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    backgroundColor: COLORS.primaryLight,
    borderWidth: 1,
    borderColor: '#FED7AA',
    borderRadius: RADIUS.md,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  mapBtnText: {
    color: COLORS.primary,
    fontWeight: '800',
    fontSize: 13,
  },
  emptyBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    padding: 28,
    alignItems: 'center',
    gap: 8,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  emptySub: {
    fontSize: 13,
    color: COLORS.textMuted,
    textAlign: 'center',
    lineHeight: 19,
  },
  errorText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#DC2626',
    textAlign: 'center',
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.pill,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  searchInput: {
    flex: 1,
    fontSize: 13.5,
    color: COLORS.textPrimary,
    paddingVertical: 0,
  },
  serviceImg: {
    width: 52,
    height: 52,
    borderRadius: 12,
    backgroundColor: COLORS.borderLight,
  },
  badgeSub: {
    fontSize: 11.5,
    fontWeight: '700',
    color: COLORS.primary,
    marginTop: 2,
  },
  descText: {
    fontSize: 12.5,
    color: COLORS.textSecondary,
    lineHeight: 18,
  },
});
