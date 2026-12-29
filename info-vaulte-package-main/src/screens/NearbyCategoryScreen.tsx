import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Linking,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  ArrowLeft,
  ChevronDown,
  LocateFixed,
  MapPin,
  PhoneCall,
  X,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GpsPermissionBanner } from '../components/GpsPermissionBanner';
import { NearbyProviderCard } from '../components/NearbyProviderCard';
import { ListingCardsSkeleton } from '../components/Skeleton';
import { TamilNaduLocationPicker } from '../components/TamilNaduLocationPicker';
import { NearbyCategoryItem } from '../data/nearbyCategories';
import {
  detectDeviceLocation,
  fetchNearbyProvidersFromBackend,
  NearbyProviderResult,
  queryNearbyProviders,
  SavedAccountLocation,
  UserLocationState,
} from '../services/nearbyService';
import { COLORS, SHADOWS, SPACING } from '../theme/theme';

interface NearbyCategoryScreenProps {
  category: NearbyCategoryItem;
  savedAccountLocation: SavedAccountLocation;
  onBack: () => void;
  onSelectProvider: (provider: NearbyProviderResult) => void;
}

export const NearbyCategoryScreen: React.FC<NearbyCategoryScreenProps> = ({
  category,
  savedAccountLocation,
  onBack,
  onSelectProvider,
}) => {
  const insets = useSafeAreaInsets();
  const radiusKm: number | null = null; // City-wide filtering (no km radius)
  const [cityModalOpen, setCityModalOpen] = useState(false);
  const [loadingProviders, setLoadingProviders] = useState(true);
  const [backendProviders, setBackendProviders] = useState<
    NearbyProviderResult[]
  >([]);
  const [locState, setLocState] = useState<UserLocationState>({
    status: 'saved_fallback',
    latitude: savedAccountLocation.latitude,
    longitude: savedAccountLocation.longitude,
    area: savedAccountLocation.area,
    city: savedAccountLocation.area,
    locality: savedAccountLocation.area,
    district: savedAccountLocation.district,
    label: `${savedAccountLocation.area}, ${savedAccountLocation.district}`,
    isFallback: true,
  });

  const loadForLocation = useCallback(
    async (loc: UserLocationState, rad: number | null) => {
      setLoadingProviders(true);
      const list = await fetchNearbyProvidersFromBackend({
        categoryId: category.id,
        categoryName: category.name,
        district: loc.district,
        city: loc.city,
        locality: loc.locality,
        lat: !loc.isFallback ? loc.latitude : null,
        lng: !loc.isFallback ? loc.longitude : null,
        radiusKm: !loc.isFallback ? rad : null,
      });
      setBackendProviders(list);
      setLoadingProviders(false);
    },
    [category.id, category.name]
  );

  const handleFindNearby = useCallback(async () => {
    setLocState((prev) => ({ ...prev, status: 'loading' }));
    const detected = await detectDeviceLocation(savedAccountLocation);
    setLocState(detected);
    await loadForLocation(detected, radiusKm);
  }, [savedAccountLocation, loadForLocation, radiusKm]);

  useEffect(() => {
    let active = true;
    fetchNearbyProvidersFromBackend({
      categoryId: category.id,
      categoryName: category.name,
      district: locState.district,
      city: locState.city,
      locality: locState.locality,
      lat: !locState.isFallback ? locState.latitude : null,
      lng: !locState.isFallback ? locState.longitude : null,
      radiusKm: !locState.isFallback ? radiusKm : null,
    })
      .then((list) => {
        if (active) setBackendProviders(list);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingProviders(false);
      });
    return () => {
      active = false;
    };
  }, [category.id, category.name, locState, radiusKm]);

  const providers = useMemo(() => {
    const localMatches = queryNearbyProviders({
      userLat: locState.latitude,
      userLng: locState.longitude,
      useGpsDistance: !locState.isFallback,
      district: locState.district,
      city: locState.city,
      locality: locState.locality,
      category,
      radiusKm,
    });
    const seen = new Set(backendProviders.map((b) => b.id));
    return [
      ...backendProviders,
      ...localMatches.filter((l) => !seen.has(l.id)),
    ];
  }, [backendProviders, locState, category, radiusKm]);

  return (
    <View style={styles.screen}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 12) }]}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <ArrowLeft size={20} color={COLORS.textInverse} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {category.name}
          </Text>
          <Text style={styles.headerSub} numberOfLines={1}>
            {locState.label}
          </Text>
        </View>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.body,
          { paddingBottom: Math.max(insets.bottom, 24) + 24 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* GPS Location Enable / Status Banner */}
        <GpsPermissionBanner
          status={locState.status}
          detectedLabel={locState.label}
          permissionMessage={locState.permissionMessage}
          onEnableGps={handleFindNearby}
          onSelectManual={() => setCityModalOpen(true)}
        />

        {/* City-Wide Boundary Indicator (Replaces KM Radius Filters) */}
        <TouchableOpacity
          onPress={() => setCityModalOpen(true)}
          activeOpacity={0.82}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            backgroundColor: '#FFF7ED',
            borderWidth: 1,
            borderColor: '#FED7AA',
            borderRadius: 12,
            paddingHorizontal: 12,
            paddingVertical: 10,
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 }}>
            <MapPin size={16} color={COLORS.primary} />
            <Text style={{ fontSize: 13, fontWeight: '700', color: COLORS.textPrimary, flex: 1 }} numberOfLines={1}>
              City-Wide: {locState.city || locState.area}, {locState.district}
            </Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
            <Text style={{ fontSize: 12, fontWeight: '800', color: COLORS.primary }}>
              Change City
            </Text>
            <ChevronDown size={14} color={COLORS.primary} />
          </View>
        </TouchableOpacity>

        {/* Results */}
        {loadingProviders ? (
          <ListingCardsSkeleton count={3} />
        ) : providers.length === 0 ? (
          <View style={styles.emptyBox}>
            <LocateFixed size={30} color={COLORS.textMuted} />
            <Text style={styles.emptyTitle}>
              No registered {category.name.toLowerCase()} services found in this
              area.
            </Text>
            <Text style={styles.emptySub}>
              Try switching to another Tamil Nadu city or town.
            </Text>
            <TouchableOpacity
              style={styles.expandBtn}
              onPress={() => setCityModalOpen(true)}
            >
              <Text style={styles.expandBtnText}>Change City</Text>
            </TouchableOpacity>

            {category.officialEmergencyNumber ? (
              <View style={styles.emergencyHelpBox}>
                <Text style={styles.emergencyDisclaimer}>
                  Official Emergency Contact (StoreMate is a directory, not an
                  emergency dispatch service):
                </Text>
                <TouchableOpacity
                  style={styles.emergencyCallBtn}
                  onPress={() =>
                    Linking.openURL(
                      `tel:${category.officialEmergencyNumber}`
                    ).catch(() => {})
                  }
                >
                  <PhoneCall size={15} color="#FFFFFF" />
                  <Text style={styles.emergencyCallText}>
                    Call {category.officialEmergencyLabel}
                  </Text>
                </TouchableOpacity>
              </View>
            ) : null}
          </View>
        ) : (
          <View style={{ gap: 10 }}>
            {providers.map((provider) => (
              <NearbyProviderCard
                key={provider.id}
                provider={provider}
                isEmergency={Boolean(category.isEmergency)}
                onPressView={onSelectProvider}
              />
            ))}
          </View>
        )}
      </ScrollView>

      <Modal
        visible={cityModalOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setCityModalOpen(false)}
      >
        <View
          style={{
            flex: 1,
            backgroundColor: 'rgba(15, 23, 42, 0.55)',
            justifyContent: 'flex-end',
          }}
        >
          <View
            style={{
              backgroundColor: '#FFFFFF',
              borderTopLeftRadius: 24,
              borderTopRightRadius: 24,
              padding: 20,
              maxHeight: '82%',
            }}
          >
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 14,
              }}
            >
              <Text style={{ fontSize: 17, fontWeight: '800', color: COLORS.textPrimary }}>
                Select City (City-Wide Listings)
              </Text>
              <TouchableOpacity
                onPress={() => setCityModalOpen(false)}
                style={{ padding: 6 }}
              >
                <X size={20} color={COLORS.textPrimary} />
              </TouchableOpacity>
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              <TamilNaduLocationPicker
                selectedDistrictName={locState.district}
                selectedCityName={locState.city || locState.area}
                onSelectLocation={(picked) => {
                  const nextLoc: UserLocationState = {
                    status: 'saved_fallback',
                    latitude: locState.latitude,
                    longitude: locState.longitude,
                    area: picked.cityName,
                    city: picked.cityName,
                    locality: picked.cityName,
                    district: picked.districtName,
                    label: `${picked.cityName}, ${picked.districtName}`,
                    isFallback: true,
                  };
                  setLocState(nextLoc);
                  setCityModalOpen(false);
                  loadForLocation(nextLoc, null);
                }}
              />
            </ScrollView>
          </View>
        </View>
      </Modal>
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
  body: {
    padding: SPACING.lg,
    gap: 12,
    width: '100%',
    maxWidth: 760,
    alignSelf: 'center',
  },
  gpsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 13,
    gap: 6,
    ...SHADOWS.subtle,
  },
  gpsRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  gpsTitle: { fontSize: 12, fontWeight: '700', color: COLORS.primary },
  gpsSub: { fontSize: 13, fontWeight: '700', color: COLORS.textPrimary },
  findNearbyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 999,
  },
  findNearbyText: { color: '#FFFFFF', fontSize: 12, fontWeight: '800' },
  permMsg: { fontSize: 11.5, color: '#B45309' },
  radiusRow: { gap: 8, paddingVertical: 2 },
  radiusChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  radiusChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  radiusText: { fontSize: 12, fontWeight: '700', color: COLORS.textSecondary },
  radiusTextActive: { color: '#FFFFFF' },
  emptyBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 24,
    alignItems: 'center',
    gap: 8,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
    textAlign: 'center',
  },
  emptySub: { fontSize: 12.5, color: COLORS.textMuted, textAlign: 'center' },
  expandBtn: {
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 10,
    marginTop: 4,
  },
  expandBtnText: { color: COLORS.primary, fontWeight: '700', fontSize: 13 },
  emergencyHelpBox: {
    width: '100%',
    marginTop: 12,
    padding: 12,
    borderRadius: 14,
    backgroundColor: '#FEF2F2',
    gap: 8,
    alignItems: 'center',
  },
  emergencyDisclaimer: {
    fontSize: 11.5,
    color: '#7F1D1D',
    textAlign: 'center',
  },
  emergencyCallBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.badgeRed,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
  },
  emergencyCallText: { color: '#FFFFFF', fontSize: 12.5, fontWeight: '800' },
});
