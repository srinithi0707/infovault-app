import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Linking,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Location from 'expo-location';
import {
  AlertCircle,
  Ambulance,
  ArrowLeft,
  Check,
  CheckCircle2,
  Clock,
  Droplets,
  Flame,
  HeartPulse,
  Hospital,
  LocateFixed,
  MapPin,
  MessageCircle,
  Navigation,
  PhoneCall,
  RefreshCw,
  Search,
  ShieldAlert,
  X,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fetchHomeBusinessesApi } from '../api/backendApi';
import { useAuth } from '../context/AuthContext';
import { NearbyCategoryItem } from '../data/nearbyCategories';
import { REGISTERED_PROVIDERS } from '../data/providers';
import { useDebouncedValue } from '../hooks/useResponsiveLayout';
import {
  DistrictDTO,
  EmergencyCategoryDTO,
  EmergencyServiceDTO,
  fetchDistricts,
  fetchEmergencyCategories,
  fetchNearbyManualApi,
  fetchNearbyServiceDetail,
  fetchNearbyServicesApi,
  fetchStates,
  fetchTowns,
  getUserLocationApi,
  reverseGeocodeCoords,
  saveUserLocationApi,
  StateDTO,
  TownDTO,
} from '../services/locationService';
import {
  calculateDistanceKm,
  NearbyProviderResult,
  SavedAccountLocation,
} from '../services/nearbyService';
import {
  COLORS,
  getBottomNavPadding,
  getHeaderTopPadding,
  RADIUS,
  SHADOWS,
  SPACING,
} from '../theme/theme';

interface NearbyScreenProps {
  isLoading?: boolean;
  error?: string;
  onRetry?: () => void;
  savedAccountLocation?: SavedAccountLocation;
  unreadCount: number;
  onPressNotifications: () => void;
  onSelectNearbyCategory?: (category: NearbyCategoryItem) => void;
  onPressViewAllCategories?: () => void;
  onSelectProvider?: (provider: NearbyProviderResult) => void;
}

const GUEST_LOC_KEY = 'storemate_guest_nearby_location_v1';
const DISTANCE_OPTIONS = [1, 2, 5, 10, 15, 20, 25, 50] as const;

interface ActiveNearbyLocation {
  mode: 'gps' | 'manual';
  stateId?: string;
  stateName: string;
  districtId?: string;
  districtName: string;
  townId?: string;
  townName: string;
  locality?: string;
  latitude?: number | null;
  longitude?: number | null;
}

export const NearbyScreen: React.FC<NearbyScreenProps> = ({
  unreadCount,
  onPressNotifications,
}) => {
  const insets = useSafeAreaInsets();
  const { customerToken, authStatus } = useAuth();

  // Screen stage: 'initial' -> 'gps_detected' -> 'services'
  const [stage, setStage] = useState<'initial' | 'gps_detected' | 'services'>('initial');
  const [activeLocation, setActiveLocation] = useState<ActiveNearbyLocation | null>(null);

  // GPS Detection state
  const [detectingGps, setDetectingGps] = useState(false);
  const [gpsError, setGpsError] = useState('');
  const [gpsDetectedLoc, setGpsDetectedLoc] = useState<ActiveNearbyLocation | null>(null);

  // Manual Location Modal state (Step 1 State -> Step 2 District -> Step 3 Town -> Step 4 Apply)
  const [manualModalOpen, setManualModalOpen] = useState(false);
  const [manualStep, setManualStep] = useState<1 | 2 | 3 | 4>(2);
  const [states, setStates] = useState<StateDTO[]>([]);
  const [selectedState, setSelectedState] = useState<StateDTO | null>(null);
  const [districts, setDistricts] = useState<DistrictDTO[]>([]);
  const [districtSearch, setDistrictSearch] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState<DistrictDTO | null>(null);
  const [towns, setTowns] = useState<TownDTO[]>([]);
  const [townSearch, setTownSearch] = useState('');
  const [selectedTown, setSelectedTown] = useState<TownDTO | null>(null);
  const [loadingLocations, setLoadingLocations] = useState(false);
  const [manualError, setManualError] = useState('');

  // Emergency Services Home state
  const [categories, setCategories] = useState<EmergencyCategoryDTO[]>([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [radiusKm, setRadiusKm] = useState<number>(10);
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearch = useDebouncedValue(searchQuery, 300);
  const [services, setServices] = useState<EmergencyServiceDTO[]>([]);
  const [loadingServices, setLoadingServices] = useState(false);
  const [servicesError, setServicesError] = useState('');

  // Service Detail Modal state
  const [detailService, setDetailService] = useState<EmergencyServiceDTO | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  // Restore saved manual location preference on mount (never overwrites manual with GPS)
  useEffect(() => {
    let active = true;
    const restore = async () => {
      try {
        if (authStatus === 'authenticated' && customerToken) {
          const res = await getUserLocationApi(customerToken);
          if (active && res.location) {
            const loc = res.location;
            const restored: ActiveNearbyLocation = {
              mode: loc.locationType === 'gps' ? 'gps' : 'manual',
              stateId: loc.stateId || undefined,
              stateName: loc.stateName || 'Tamil Nadu',
              districtId: loc.districtId || undefined,
              districtName: loc.district,
              townId: loc.townId || undefined,
              townName: loc.city || loc.locality || loc.district,
              locality: loc.locality || undefined,
              latitude: loc.latitude ?? null,
              longitude: loc.longitude ?? null,
            };
            setActiveLocation(restored);
            if (loc.locationType === 'manual') {
              setStage('services');
            }
            return;
          }
        }
        const raw = await AsyncStorage.getItem(GUEST_LOC_KEY);
        if (active && raw) {
          const parsed = JSON.parse(raw) as ActiveNearbyLocation;
          if (parsed?.districtName) {
            setActiveLocation(parsed);
            if (parsed.mode === 'manual') {
              setStage('services');
            }
          }
        }
      } catch {
        // Stay on initial screen if no saved preference
      }
    };
    restore();
    return () => {
      active = false;
    };
  }, [authStatus, customerToken]);

  const persistLocationPreference = useCallback(
    async (loc: ActiveNearbyLocation) => {
      await AsyncStorage.setItem(GUEST_LOC_KEY, JSON.stringify(loc)).catch(() => {});
      if (authStatus === 'authenticated' && customerToken) {
        await saveUserLocationApi(
          {
            locationType: loc.mode,
            stateId: loc.stateId,
            stateName: loc.stateName,
            districtId: loc.districtId,
            district: loc.districtName,
            townId: loc.townId,
            city: loc.townName,
            locality: loc.locality,
            latitude: loc.latitude ?? undefined,
            longitude: loc.longitude ?? undefined,
          },
          customerToken
        ).catch(() => {});
      }
    },
    [authStatus, customerToken]
  );

  // 1. Find Me (GPS Permission -> Coords -> Backend Reverse Geocode)
  const handleFindMe = async () => {
    setGpsError('');
    setDetectingGps(true);
    try {
      const enabled = await Location.hasServicesEnabledAsync();
      if (!enabled) {
        setGpsError(
          'Device location services are turned off. Please enable GPS / Location Services on your device and try again.'
        );
        return;
      }

      let { status } = await Location.getForegroundPermissionsAsync();
      if (status !== 'granted') {
        const req = await Location.requestForegroundPermissionsAsync();
        status = req.status;
      }

      if (status !== 'granted') {
        setGpsError(
          'Location permission was denied. Allow location access or choose your location manually.'
        );
        return;
      }

      const pos = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const resolved = await reverseGeocodeCoords(
        pos.coords.latitude,
        pos.coords.longitude
      );

      const detected: ActiveNearbyLocation = {
        mode: 'gps',
        stateId: resolved.state.id,
        stateName: resolved.state.name,
        districtId: resolved.district.id,
        districtName: resolved.district.name,
        townId: resolved.town.id,
        townName: resolved.town.name,
        locality: resolved.locality,
        latitude: resolved.latitude,
        longitude: resolved.longitude,
      };
      setGpsDetectedLoc(detected);
      setStage('gps_detected');
    } catch (err) {
      setGpsError(
        err instanceof Error
          ? err.message
          : 'Unable to detect your GPS location. Please retry or choose manually.'
      );
    } finally {
      setDetectingGps(false);
    }
  };

  const handleFindNowFromGps = async () => {
    if (!gpsDetectedLoc) return;
    setActiveLocation(gpsDetectedLoc);
    await persistLocationPreference(gpsDetectedLoc);
    setStage('services');
  };

  // 2. Manual Location Selector (Cascading State -> District -> Town -> Apply)
  const openManualSelector = async () => {
    setManualError('');
    setDistrictSearch('');
    setTownSearch('');
    setManualStep(2);
    setManualModalOpen(true);
    setLoadingLocations(true);
    try {
      const stRes = await fetchStates();
      const allStates = stRes.states || [];
      setStates(allStates);
      const tn =
        allStates.find((s) => s.code === 'TN' || s.name === 'Tamil Nadu') ||
        allStates[0] ||
        null;
      setSelectedState(tn);
      if (tn) {
        const distRes = await fetchDistricts(tn.id);
        setDistricts(distRes.districts || []);
      }
    } catch (err) {
      setManualError(
        err instanceof Error ? err.message : 'Unable to load locations from server.'
      );
    } finally {
      setLoadingLocations(false);
    }
  };

  const handleSelectDistrict = async (d: DistrictDTO) => {
    setSelectedDistrict(d);
    setSelectedTown(null);
    setTownSearch('');
    setManualStep(3);
    setLoadingLocations(true);
    setManualError('');
    try {
      const tRes = await fetchTowns(d.id);
      setTowns(tRes.towns || []);
    } catch (err) {
      setManualError(
        err instanceof Error ? err.message : 'Unable to load towns for district.'
      );
    } finally {
      setLoadingLocations(false);
    }
  };

  const handleApplyManualLocation = async () => {
    if (!selectedState || !selectedDistrict || !selectedTown) {
      setManualError('Please select State, District, and Town.');
      return;
    }
    const manualLoc: ActiveNearbyLocation = {
      mode: 'manual',
      stateId: selectedState.id,
      stateName: selectedState.name,
      districtId: selectedDistrict.id,
      districtName: selectedDistrict.name,
      townId: selectedTown.id,
      townName: selectedTown.name,
      locality: selectedTown.name,
      latitude: selectedTown.latitude,
      longitude: selectedTown.longitude,
    };
    setActiveLocation(manualLoc);
    await persistLocationPreference(manualLoc);
    setManualModalOpen(false);
    setStage('services');
  };

  // 3. Load Emergency Categories & Nearby Services (Backend + Local Fallback)
  const loadCategoriesAndServices = useCallback(async () => {
    if (stage !== 'services' || !activeLocation) return;
    setLoadingServices(true);
    setServicesError('');
    try {
      const defaultCats: EmergencyCategoryDTO[] = [
        { id: 'cat-emergency', name: 'Emergency', icon: 'ambulance', status: 'ACTIVE' },
        { id: 'cat-shops', name: 'Shops', icon: 'store', status: 'ACTIVE' },
        { id: 'cat-services', name: 'Services', icon: 'wrench', status: 'ACTIVE' },
      ];

      const [catRes, svcRes, dbRes] = await Promise.all([
        categories.length === 0
          ? fetchEmergencyCategories().catch(() => ({ categories: defaultCats }))
          : Promise.resolve({ categories }),
        (activeLocation.mode === 'gps' &&
        activeLocation.latitude != null &&
        activeLocation.longitude != null
          ? fetchNearbyServicesApi({
              latitude: activeLocation.latitude,
              longitude: activeLocation.longitude,
              radius: radiusKm,
              categoryId: selectedCategoryId || undefined,
              search: debouncedSearch || undefined,
            })
          : fetchNearbyManualApi({
              districtId: activeLocation.districtId,
              townId: activeLocation.townId,
              radius: radiusKm,
              categoryId: selectedCategoryId || undefined,
              search: debouncedSearch || undefined,
            })
        ).catch(() => ({ services: [] as EmergencyServiceDTO[] })),
        fetchHomeBusinessesApi({
          district:
            activeLocation.districtName &&
            activeLocation.districtName !== 'All Tamil Nadu'
              ? activeLocation.districtName
              : undefined,
          search: debouncedSearch || undefined,
        }).catch(() => ({ businesses: [] })),
      ]);

      const nextCats =
        catRes.categories && catRes.categories.length > 0 ? catRes.categories : defaultCats;
      if (categories.length === 0) {
        setCategories(nextCats);
      }

      const apiServices = svcRes.services || [];
      if (apiServices.length > 0) {
        setServices(apiServices);
        return;
      }

      const q = debouncedSearch.trim().toLowerCase();
      const targetDistrict = (activeLocation.districtName || '').trim().toLowerCase();
      const hasGps =
        activeLocation.mode === 'gps' &&
        activeLocation.latitude != null &&
        activeLocation.longitude != null;

      const dbMapped: EmergencyServiceDTO[] = (dbRes.businesses || []).map((b) => {
        const catId =
          b.category === 'shops'
            ? 'cat-shops'
            : b.category === 'services' || b.category === 'transport'
              ? 'cat-services'
              : 'cat-emergency';
        return {
          id: b.id,
          categoryId: catId,
          name: b.businessName,
          description: b.description,
          imageUrl: b.profileImage || b.galleryImages?.[0] || null,
          phone: b.contactNumber,
          whatsapp: b.whatsappNumber || b.contactNumber,
          address: [b.address, b.locality, b.district].filter(Boolean).join(', '),
          stateId: 'tn',
          districtId: b.district,
          latitude: activeLocation.latitude ?? 11.0168,
          longitude: activeLocation.longitude ?? 76.9558,
          operatingHours: 'Open Now',
          verificationStatus: 'VERIFIED',
          status: 'ACTIVE',
          distanceKm: 0.5,
          category: nextCats.find((c) => c.id === catId) || {
            id: catId,
            name: b.businessCategory,
            icon: 'store',
            status: 'ACTIVE',
          },
          district: { id: b.district, stateId: 'tn', name: b.district },
          town: b.locality
            ? { id: b.locality, districtId: b.district, name: b.locality, latitude: null, longitude: null }
            : null,
        };
      });

      const providerMapped: EmergencyServiceDTO[] = REGISTERED_PROVIDERS.filter((p) => {
        if (!p.active) return false;
        const matchesQuery =
          !q ||
          p.name.toLowerCase().includes(q) ||
          p.subcategory.toLowerCase().includes(q) ||
          p.area.toLowerCase().includes(q) ||
          p.district.toLowerCase().includes(q);
        if (!matchesQuery) return false;

        if (hasGps) {
          const d = calculateDistanceKm(
            activeLocation.latitude!,
            activeLocation.longitude!,
            p.latitude,
            p.longitude
          );
          return (
            d <= radiusKm ||
            (targetDistrict !== '' &&
              targetDistrict !== 'all tamil nadu' &&
              p.district.toLowerCase() === targetDistrict)
          );
        }
        return (
          !targetDistrict ||
          targetDistrict === 'all tamil nadu' ||
          p.district.toLowerCase() === targetDistrict
        );
      })
        .map((p) => {
          const d = hasGps
            ? calculateDistanceKm(
                activeLocation.latitude!,
                activeLocation.longitude!,
                p.latitude,
                p.longitude
              )
            : null;
          const catId =
            p.kind === 'emergency'
              ? 'cat-emergency'
              : p.kind === 'shop'
                ? 'cat-shops'
                : 'cat-services';
          return {
            id: p.id,
            categoryId: catId,
            name: p.name,
            description: p.fullDescription || p.shortDescription,
            imageUrl: p.imageUrl,
            phone: p.phone,
            whatsapp: p.whatsapp || p.phone,
            address: `${p.address}, ${p.area}, ${p.district}`,
            stateId: 'tn',
            districtId: p.district,
            latitude: p.latitude,
            longitude: p.longitude,
            operatingHours: p.openHours,
            verificationStatus: p.verified ? 'VERIFIED' : 'PENDING',
            status: 'ACTIVE',
            distanceKm: d,
            category: nextCats.find((c) => c.id === catId) || {
              id: catId,
              name: p.subcategory,
              icon: 'ambulance',
              status: 'ACTIVE',
            },
            district: { id: p.district, stateId: 'tn', name: p.district },
            town: { id: p.area, districtId: p.district, name: p.area, latitude: p.latitude, longitude: p.longitude },
          };
        })
        .sort((a, b) => (a.distanceKm ?? 999) - (b.distanceKm ?? 999));

      const combined = [...dbMapped, ...providerMapped].filter(
        (item) => !selectedCategoryId || item.categoryId === selectedCategoryId
      );
      setServices(combined);
    } catch (err) {
      setServicesError(
        err instanceof Error ? err.message : 'Unable to load nearby services.'
      );
    } finally {
      setLoadingServices(false);
    }
  }, [
    stage,
    activeLocation,
    radiusKm,
    selectedCategoryId,
    debouncedSearch,
    categories,
  ]);

  useEffect(() => {
    Promise.resolve().then(() => {
      loadCategoriesAndServices();
    });
  }, [loadCategoriesAndServices]);

  const handleOpenServiceDetail = async (svc: EmergencyServiceDTO) => {
    setDetailService(svc);
    setLoadingDetail(true);
    try {
      const res = await fetchNearbyServiceDetail(
        svc.id,
        activeLocation?.latitude,
        activeLocation?.longitude
      );
      setDetailService(res.service);
    } catch {
      // keep summary service if detail fetch fails
    } finally {
      setLoadingDetail(false);
    }
  };

  const renderCategoryIcon = (iconName: string, active: boolean) => {
    const color = active ? '#FFFFFF' : COLORS.primary;
    switch (iconName) {
      case 'ambulance':
        return <Ambulance size={20} color={color} />;
      case 'shield-alert':
        return <ShieldAlert size={20} color={color} />;
      case 'flame':
        return <Flame size={20} color={color} />;
      case 'heart-pulse':
        return <HeartPulse size={20} color={color} />;
      case 'droplets':
        return <Droplets size={20} color={color} />;
      case 'hospital':
      default:
        return <Hospital size={20} color={color} />;
    }
  };

  const filteredDistricts = useMemo(() => {
    const q = districtSearch.trim().toLowerCase();
    return q
      ? districts.filter((d) => d.name.toLowerCase().includes(q))
      : districts;
  }, [districts, districtSearch]);

  const filteredTowns = useMemo(() => {
    const q = townSearch.trim().toLowerCase();
    return q ? towns.filter((t) => t.name.toLowerCase().includes(q)) : towns;
  }, [towns, townSearch]);

  return (
    <View style={styles.screen}>
      {/* Fixed Header */}
      <View
        style={[
          styles.header,
          { paddingTop: getHeaderTopPadding(insets.top) },
        ]}
      >
        <View style={styles.headerTop}>
          <View style={{ flex: 1 }}>
            <Text style={styles.headerBrand}>
              <Text style={{ color: COLORS.primary }}>Store</Text>
              <Text style={{ color: '#FFFFFF' }}>Mate Nearby</Text>
            </Text>
            <Text style={styles.headerSub}>
              {stage === 'services' && activeLocation
                ? `${activeLocation.townName}, ${activeLocation.districtName}`
                : 'Emergency Services & Real-Time Distance Discovery'}
            </Text>
          </View>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.body,
          { paddingBottom: getBottomNavPadding(insets.bottom) },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* STAGE 1: INITIAL LOCATION-SELECTION SCREEN (No service cards shown!) */}
        {stage === 'initial' && (
          <View style={styles.initialCard}>
            <View style={styles.pinIllustration}>
              <MapPin size={44} color={COLORS.primary} strokeWidth={2.2} />
            </View>
            <Text style={styles.initialTitle}>Find Services Near You</Text>
            <Text style={styles.initialDesc}>
              Enable your location or choose your location manually to discover nearby emergency services.
            </Text>

            {gpsError ? (
              <View style={styles.errorBox}>
                <AlertCircle size={18} color="#DC2626" />
                <Text style={styles.errorText}>{gpsError}</Text>
              </View>
            ) : null}

            <TouchableOpacity
              style={styles.findMeBtn}
              onPress={handleFindMe}
              disabled={detectingGps}
              activeOpacity={0.85}
            >
              {detectingGps ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <>
                  <LocateFixed size={18} color="#FFFFFF" />
                  <Text style={styles.findMeBtnText}>
                    {gpsError ? 'Retry Find Me' : 'Find Me'}
                  </Text>
                </>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.manualBtn}
              onPress={openManualSelector}
              activeOpacity={0.85}
            >
              <MapPin size={17} color={COLORS.primary} />
              <Text style={styles.manualBtnText}>Choose Location Manually</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* STAGE 2: GPS LOCATION DETECTED CONFIRMATION */}
        {stage === 'gps_detected' && gpsDetectedLoc && (
          <View style={styles.initialCard}>
            <View style={[styles.pinIllustration, { backgroundColor: '#DCFCE7' }]}>
              <CheckCircle2 size={44} color="#16A34A" strokeWidth={2.2} />
            </View>
            <Text style={styles.initialTitle}>
              Your location has been detected successfully.
            </Text>

            <View style={styles.detectedBox}>
              <Text style={styles.detectedLine}>
                <Text style={styles.bold}>State:</Text> {gpsDetectedLoc.stateName}
              </Text>
              <Text style={styles.detectedLine}>
                <Text style={styles.bold}>District:</Text> {gpsDetectedLoc.districtName}
              </Text>
              <Text style={styles.detectedLine}>
                <Text style={styles.bold}>Town / City:</Text> {gpsDetectedLoc.townName}
              </Text>
              {gpsDetectedLoc.locality ? (
                <Text style={styles.detectedLine}>
                  <Text style={styles.bold}>Locality:</Text> {gpsDetectedLoc.locality}
                </Text>
              ) : null}
            </View>

            <TouchableOpacity
              style={styles.findMeBtn}
              onPress={handleFindNowFromGps}
              activeOpacity={0.85}
            >
              <Navigation size={18} color="#FFFFFF" />
              <Text style={styles.findMeBtnText}>Find Now</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.manualBtn}
              onPress={openManualSelector}
              activeOpacity={0.85}
            >
              <Text style={styles.manualBtnText}>Choose Location Manually</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* STAGE 3: EMERGENCY SERVICES HOME */}
        {stage === 'services' && activeLocation && (
          <View style={{ gap: 14 }}>
            {/* Current Selected Location Bar */}
            <View style={styles.locBanner}>
              <View style={{ flex: 1 }}>
                <Text style={styles.locBannerLabel}>Selected Location</Text>
                <Text style={styles.locBannerValue} numberOfLines={1}>
                  {activeLocation.townName}, {activeLocation.districtName}, {activeLocation.stateName}
                </Text>
              </View>
              <TouchableOpacity
                style={styles.changeLocBtn}
                onPress={() => setStage('initial')}
              >
                <Text style={styles.changeLocText}>Change Location</Text>
              </TouchableOpacity>
            </View>

            {/* Search Bar */}
            <View style={styles.searchPill}>
              <Search size={18} color={COLORS.primary} />
              <TextInput
                style={styles.searchInput}
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholder="Search hospitals, ambulance, police, blood banks..."
                placeholderTextColor={COLORS.textMuted}
              />
              {searchQuery ? (
                <TouchableOpacity onPress={() => setSearchQuery('')}>
                  <X size={16} color={COLORS.textMuted} />
                </TouchableOpacity>
              ) : null}
            </View>

            {/* Distance Filter */}
            <View>
              <Text style={styles.sectionHeading}>Distance Filter</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.distRow}
              >
                {DISTANCE_OPTIONS.map((km) => {
                  const active = radiusKm === km;
                  return (
                    <TouchableOpacity
                      key={km}
                      onPress={() => setRadiusKm(km)}
                      style={[styles.distChip, active && styles.distChipActive]}
                    >
                      <Text
                        style={[
                          styles.distChipText,
                          active && styles.distChipTextActive,
                        ]}
                      >
                        {km} KM
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>

            {/* Emergency Service Categories */}
            <View>
              <View style={styles.sectionHeaderRow}>
                <Text style={styles.sectionHeading}>Emergency Services</Text>
                {selectedCategoryId ? (
                  <TouchableOpacity onPress={() => setSelectedCategoryId(null)}>
                    <Text style={styles.clearFilterText}>All Categories</Text>
                  </TouchableOpacity>
                ) : null}
              </View>
              <View style={styles.catGrid}>
                {categories.map((cat) => {
                  const active = selectedCategoryId === cat.id;
                  return (
                    <TouchableOpacity
                      key={cat.id}
                      style={[styles.catCard, active && styles.catCardActive]}
                      onPress={() =>
                        setSelectedCategoryId((prev) =>
                          prev === cat.id ? null : cat.id
                        )
                      }
                      activeOpacity={0.85}
                    >
                      <View
                        style={[
                          styles.catIconWrap,
                          active && styles.catIconWrapActive,
                        ]}
                      >
                        {renderCategoryIcon(cat.icon, active)}
                      </View>
                      <Text
                        style={[
                          styles.catName,
                          active && { color: '#FFFFFF' },
                        ]}
                        numberOfLines={2}
                      >
                        {cat.name}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* Service Listings */}
            <View style={{ gap: 10 }}>
              <Text style={styles.sectionHeading}>
                Nearby Results ({services.length})
              </Text>

              {loadingServices ? (
                <View style={styles.centerBox}>
                  <ActivityIndicator size="large" color={COLORS.primary} />
                  <Text style={styles.mutedText}>
                    Searching verified emergency services within {radiusKm} KM...
                  </Text>
                </View>
              ) : servicesError ? (
                <View style={styles.centerBox}>
                  <AlertCircle size={28} color="#DC2626" />
                  <Text style={styles.errorText}>{servicesError}</Text>
                  <TouchableOpacity
                    style={styles.retryBtn}
                    onPress={loadCategoriesAndServices}
                  >
                    <RefreshCw size={15} color="#FFFFFF" />
                    <Text style={styles.retryBtnText}>Retry</Text>
                  </TouchableOpacity>
                </View>
              ) : services.length === 0 ? (
                <View style={styles.centerBox}>
                  <MapPin size={28} color={COLORS.primary} />
                  <Text style={styles.emptyTitle}>
                    No emergency services found within this distance.
                  </Text>
                  {radiusKm < 50 ? (
                    <TouchableOpacity
                      style={styles.retryBtn}
                      onPress={() => {
                        const next = DISTANCE_OPTIONS.find((d) => d > radiusKm) || 50;
                        setRadiusKm(next);
                      }}
                    >
                      <Text style={styles.retryBtnText}>
                        Increase Radius to {DISTANCE_OPTIONS.find((d) => d > radiusKm) || 50} KM
                      </Text>
                    </TouchableOpacity>
                  ) : null}
                </View>
              ) : (
                services.map((svc) => (
                  <TouchableOpacity
                    key={svc.id}
                    style={styles.serviceCard}
                    onPress={() => handleOpenServiceDetail(svc)}
                    activeOpacity={0.85}
                  >
                    {svc.imageUrl ? (
                      <Image
                        source={{ uri: svc.imageUrl }}
                        style={styles.svcLogo}
                        resizeMode="cover"
                      />
                    ) : (
                      <View style={styles.svcLogoFallback}>
                        {renderCategoryIcon(svc.category?.icon || 'hospital', false)}
                      </View>
                    )}
                    <View style={{ flex: 1, minWidth: 0, gap: 3 }}>
                      <Text style={styles.svcName} numberOfLines={1}>
                        {svc.name}
                      </Text>
                      <Text style={styles.svcCat} numberOfLines={1}>
                        {svc.category?.name || 'Emergency Service'}
                      </Text>
                      <Text style={styles.svcAddr} numberOfLines={1}>
                        {svc.address}
                      </Text>
                    </View>
                    <View style={styles.svcRight}>
                      {svc.distanceKm !== null ? (
                        <View style={styles.distBadge}>
                          <Text style={styles.distBadgeText}>
                            {svc.distanceKm.toFixed(1)} KM away
                          </Text>
                        </View>
                      ) : null}
                      <View style={styles.viewBtn}>
                        <Text style={styles.viewBtnText}>View</Text>
                      </View>
                    </View>
                  </TouchableOpacity>
                ))
              )}
            </View>
          </View>
        )}
      </ScrollView>

      {/* MANUAL LOCATION SELECTOR MODAL (Step 1 State -> Step 2 District -> Step 3 Town -> Step 4 Summary) */}
      <Modal
        visible={manualModalOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setManualModalOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {manualStep === 1
                  ? 'Step 1: Select State'
                  : manualStep === 2
                    ? 'Step 2: Select District'
                    : manualStep === 3
                      ? `Step 3: Select Town (${selectedDistrict?.name})`
                      : 'Step 4: Confirm Location'}
              </Text>
              <TouchableOpacity onPress={() => setManualModalOpen(false)}>
                <X size={20} color={COLORS.textPrimary} />
              </TouchableOpacity>
            </View>

            {manualError ? (
              <Text style={[styles.errorText, { marginBottom: 8 }]}>{manualError}</Text>
            ) : null}

            {loadingLocations ? (
              <ActivityIndicator size="large" color={COLORS.primary} style={{ marginVertical: 24 }} />
            ) : manualStep === 1 ? (
              <ScrollView style={styles.modalList}>
                {states.map((s) => (
                  <TouchableOpacity
                    key={s.id}
                    style={[
                      styles.modalRow,
                      selectedState?.id === s.id && styles.modalRowActive,
                    ]}
                    onPress={async () => {
                      setSelectedState(s);
                      setManualStep(2);
                      const dRes = await fetchDistricts(s.id);
                      setDistricts(dRes.districts || []);
                    }}
                  >
                    <Text style={styles.modalRowText}>{s.name}</Text>
                    {selectedState?.id === s.id ? <Check size={16} color={COLORS.primary} /> : null}
                  </TouchableOpacity>
                ))}
              </ScrollView>
            ) : manualStep === 2 ? (
              <>
                <View style={styles.modalSearchBox}>
                  <Search size={15} color={COLORS.textMuted} />
                  <TextInput
                    style={styles.modalSearchInput}
                    value={districtSearch}
                    onChangeText={setDistrictSearch}
                    placeholder="Search 38 Tamil Nadu districts..."
                  />
                </View>
                <ScrollView style={styles.modalList}>
                  {filteredDistricts.map((d) => (
                    <TouchableOpacity
                      key={d.id}
                      style={[
                        styles.modalRow,
                        selectedDistrict?.id === d.id && styles.modalRowActive,
                      ]}
                      onPress={() => handleSelectDistrict(d)}
                    >
                      <Text style={styles.modalRowText}>{d.name}</Text>
                      {selectedDistrict?.id === d.id ? (
                        <Check size={16} color={COLORS.primary} />
                      ) : null}
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </>
            ) : manualStep === 3 ? (
              <>
                <View style={styles.modalSearchBox}>
                  <Search size={15} color={COLORS.textMuted} />
                  <TextInput
                    style={styles.modalSearchInput}
                    value={townSearch}
                    onChangeText={setTownSearch}
                    placeholder="Search towns / cities..."
                  />
                </View>
                <ScrollView style={styles.modalList}>
                  {filteredTowns.map((t) => (
                    <TouchableOpacity
                      key={t.id}
                      style={[
                        styles.modalRow,
                        selectedTown?.id === t.id && styles.modalRowActive,
                      ]}
                      onPress={() => {
                        setSelectedTown(t);
                        setManualStep(4);
                      }}
                    >
                      <Text style={styles.modalRowText}>{t.name}</Text>
                      {selectedTown?.id === t.id ? (
                        <Check size={16} color={COLORS.primary} />
                      ) : null}
                    </TouchableOpacity>
                  ))}
                </ScrollView>
                <TouchableOpacity
                  style={styles.modalBackBtn}
                  onPress={() => setManualStep(2)}
                >
                  <Text style={styles.modalBackText}>Back to Districts</Text>
                </TouchableOpacity>
              </>
            ) : (
              <View style={{ gap: 12 }}>
                <View style={styles.detectedBox}>
                  <Text style={styles.detectedLine}>{selectedState?.name || 'Tamil Nadu'}</Text>
                  <Text style={styles.detectedLine}>{selectedDistrict?.name}</Text>
                  <Text style={[styles.detectedLine, { fontWeight: '800', color: COLORS.primary }]}>
                    {selectedTown?.name}
                  </Text>
                </View>
                <TouchableOpacity
                  style={styles.findMeBtn}
                  onPress={handleApplyManualLocation}
                >
                  <Check size={17} color="#FFFFFF" />
                  <Text style={styles.findMeBtnText}>Apply</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.modalBackBtn}
                  onPress={() => setManualStep(3)}
                >
                  <Text style={styles.modalBackText}>Change Town</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>
      </Modal>

      {/* EMERGENCY SERVICE DETAILS MODAL */}
      <Modal
        visible={Boolean(detailService)}
        transparent
        animationType="slide"
        onRequestClose={() => setDetailService(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            {detailService ? (
              <ScrollView showsVerticalScrollIndicator={false}>
                <View style={styles.modalHeader}>
                  <TouchableOpacity onPress={() => setDetailService(null)}>
                    <ArrowLeft size={20} color={COLORS.textPrimary} />
                  </TouchableOpacity>
                  <Text style={[styles.modalTitle, { flex: 1, marginLeft: 10 }]} numberOfLines={1}>
                    {detailService.name}
                  </Text>
                  <TouchableOpacity onPress={() => setDetailService(null)}>
                    <X size={20} color={COLORS.textPrimary} />
                  </TouchableOpacity>
                </View>

                {loadingDetail ? (
                  <ActivityIndicator size="small" color={COLORS.primary} style={{ marginBottom: 10 }} />
                ) : null}

                {detailService.imageUrl ? (
                  <Image
                    source={{ uri: detailService.imageUrl }}
                    style={styles.detailHeroImg}
                    resizeMode="cover"
                  />
                ) : null}

                <View style={{ gap: 6, marginTop: 8 }}>
                  <Text style={styles.detailCat}>
                    {detailService.category?.name || 'Emergency Service'} • {detailService.verificationStatus}
                  </Text>
                  {detailService.description ? (
                    <Text style={styles.detailDesc}>{detailService.description}</Text>
                  ) : null}
                  <Text style={styles.detailMeta}>
                    <Text style={styles.bold}>Address:</Text> {detailService.address}
                  </Text>
                  <Text style={styles.detailMeta}>
                    <Text style={styles.bold}>Location:</Text>{' '}
                    {[detailService.town?.name, detailService.district?.name].filter(Boolean).join(', ')}
                  </Text>
                  {detailService.distanceKm !== null ? (
                    <Text style={[styles.detailMeta, { color: COLORS.primary, fontWeight: '800' }]}>
                      {detailService.distanceKm.toFixed(1)} KM away from your location
                    </Text>
                  ) : null}
                  {detailService.operatingHours ? (
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                      <Clock size={14} color={COLORS.primary} />
                      <Text style={styles.detailMeta}>{detailService.operatingHours}</Text>
                    </View>
                  ) : null}
                </View>

                <View style={styles.detailActions}>
                  {detailService.phone ? (
                    <TouchableOpacity
                      style={styles.callNowBtn}
                      onPress={() =>
                        Linking.openURL(`tel:${detailService.phone!.replace(/[^\d+]/g, '')}`).catch(() => {})
                      }
                    >
                      <PhoneCall size={16} color="#FFFFFF" />
                      <Text style={styles.detailBtnText}>Call Now</Text>
                    </TouchableOpacity>
                  ) : null}

                  {detailService.whatsapp ? (
                    <TouchableOpacity
                      style={styles.waBtn}
                      onPress={() => {
                        const d = detailService.whatsapp!.replace(/\D/g, '');
                        const wa = d.length === 10 ? `91${d}` : d;
                        Linking.openURL(`https://wa.me/${wa}`).catch(() => {});
                      }}
                    >
                      <MessageCircle size={16} color="#FFFFFF" />
                      <Text style={styles.detailBtnText}>WhatsApp</Text>
                    </TouchableOpacity>
                  ) : null}

                  <TouchableOpacity
                    style={styles.dirBtn}
                    onPress={() => {
                      const coords = `${detailService.latitude},${detailService.longitude}`;
                      const url = Platform.select({
                        ios: `http://maps.apple.com/?ll=${coords}&q=${encodeURIComponent(detailService.name)}`,
                        default: `https://www.google.com/maps/search/?api=1&query=${coords}`,
                      });
                      if (url) Linking.openURL(url).catch(() => {});
                    }}
                  >
                    <Navigation size={16} color="#FFFFFF" />
                    <Text style={styles.detailBtnText}>Get Directions</Text>
                  </TouchableOpacity>
                </View>
              </ScrollView>
            ) : null}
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
  },
  headerTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  headerBrand: { fontSize: 19, fontWeight: '800' },
  headerSub: { color: '#D1D5DB', fontSize: 12, marginTop: 2 },
  bellBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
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
  body: { padding: SPACING.lg, maxWidth: 760, width: '100%', alignSelf: 'center' },
  initialCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    gap: 12,
    marginTop: 12,
    ...SHADOWS.card,
  },
  pinIllustration: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  initialTitle: { fontSize: 20, fontWeight: '800', color: COLORS.textPrimary, textAlign: 'center' },
  initialDesc: { fontSize: 13.5, color: COLORS.textSecondary, textAlign: 'center', lineHeight: 20 },
  findMeBtn: {
    marginTop: 6,
    width: '100%',
    height: 48,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  findMeBtnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },
  manualBtn: {
    width: '100%',
    height: 46,
    borderRadius: RADIUS.pill,
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primaryLight,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  manualBtnText: { color: COLORS.primary, fontSize: 14, fontWeight: '800' },
  detectedBox: {
    width: '100%',
    backgroundColor: '#F9FAFB',
    borderRadius: 14,
    padding: 14,
    gap: 5,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  detectedLine: { fontSize: 13.5, color: COLORS.textPrimary },
  bold: { fontWeight: '700' },
  locBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    ...SHADOWS.subtle,
  },
  locBannerLabel: { fontSize: 11, fontWeight: '700', color: COLORS.textMuted },
  locBannerValue: { fontSize: 14, fontWeight: '800', color: COLORS.textPrimary, marginTop: 2 },
  changeLocBtn: {
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
  },
  changeLocText: { color: COLORS.primary, fontSize: 12, fontWeight: '800' },
  searchPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    paddingHorizontal: 14,
    height: 46,
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    gap: 8,
  },
  searchInput: { flex: 1, fontSize: 13.5, color: COLORS.textPrimary },
  sectionHeading: { fontSize: 15.5, fontWeight: '800', color: COLORS.textPrimary, marginBottom: 8 },
  sectionHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  clearFilterText: { fontSize: 12.5, fontWeight: '700', color: COLORS.primary },
  distRow: { gap: 8, paddingRight: 12 },
  distChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  distChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  distChipText: { fontSize: 12.5, fontWeight: '700', color: COLORS.textPrimary },
  distChipTextActive: { color: '#FFFFFF' },
  catGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  catCard: {
    width: '31.5%',
    minWidth: 96,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 12,
    alignItems: 'center',
    gap: 8,
    ...SHADOWS.subtle,
  },
  catCardActive: { backgroundColor: COLORS.primary },
  catIconWrap: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  catIconWrapActive: { backgroundColor: 'rgba(255,255,255,0.22)' },
  catName: { fontSize: 12, fontWeight: '700', color: COLORS.textPrimary, textAlign: 'center' },
  centerBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 24,
    alignItems: 'center',
    gap: 10,
    ...SHADOWS.subtle,
  },
  emptyTitle: { fontSize: 14.5, fontWeight: '700', color: COLORS.textPrimary, textAlign: 'center' },
  mutedText: { fontSize: 13, color: COLORS.textSecondary, textAlign: 'center' },
  retryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: RADIUS.pill,
  },
  retryBtnText: { color: '#FFFFFF', fontSize: 13, fontWeight: '800' },
  serviceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 12,
    ...SHADOWS.subtle,
  },
  svcLogo: { width: 58, height: 58, borderRadius: 14 },
  svcLogoFallback: {
    width: 58,
    height: 58,
    borderRadius: 14,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  svcName: { fontSize: 14.5, fontWeight: '800', color: COLORS.textPrimary },
  svcCat: { fontSize: 12, fontWeight: '700', color: COLORS.primary },
  svcAddr: { fontSize: 12, color: COLORS.textSecondary },
  svcRight: { alignItems: 'flex-end', gap: 6, flexShrink: 0 },
  distBadge: { backgroundColor: COLORS.primaryLight, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999 },
  distBadgeText: { fontSize: 11, fontWeight: '800', color: COLORS.primary },
  viewBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 14,
    paddingVertical: 7,
    minHeight: 32,
    minWidth: 72,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: RADIUS.pill,
  },
  viewBtnText: { color: '#FFFFFF', fontSize: 12, fontWeight: '800' },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 12,
    padding: 12,
    width: '100%',
  },
  errorText: { flex: 1, color: '#DC2626', fontSize: 13, fontWeight: '600' },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(17,24,39,0.6)', justifyContent: 'flex-end' },
  modalSheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 18,
    maxHeight: '85%',
    width: '100%',
    maxWidth: 600,
    alignSelf: 'center',
  },
  modalHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  modalTitle: { fontSize: 16.5, fontWeight: '800', color: COLORS.textPrimary },
  modalSearchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 42,
    marginBottom: 10,
  },
  modalSearchInput: { flex: 1, fontSize: 13.5 },
  modalList: { maxHeight: 340 },
  modalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 10,
  },
  modalRowActive: { backgroundColor: '#FFF7ED' },
  modalRowText: { fontSize: 14.5, fontWeight: '600', color: COLORS.textPrimary },
  modalBackBtn: { alignItems: 'center', paddingVertical: 10 },
  modalBackText: { color: COLORS.primary, fontSize: 13.5, fontWeight: '700' },
  detailHeroImg: { width: '100%', height: 180, borderRadius: 14 },
  detailCat: { fontSize: 13, fontWeight: '800', color: COLORS.primary },
  detailDesc: { fontSize: 13.5, color: COLORS.textPrimary, lineHeight: 20 },
  detailMeta: { fontSize: 13, color: COLORS.textSecondary },
  detailActions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 16 },
  callNowBtn: {
    flex: 1,
    minWidth: 100,
    height: 42,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  waBtn: {
    flex: 1,
    minWidth: 100,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#16A34A',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  dirBtn: {
    flex: 1,
    minWidth: 120,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#1F2937',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  detailBtnText: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' },
});
