import { API_BASE_URL as API_BASE } from '../config/api';
import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Image,
  Linking,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  ArrowLeft,
  Camera,
  MapPin,
  Navigation,
  Palmtree,
  Sparkles,
  X,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import {
  updateTouristPlaceMediaApi,
  uploadImageApi,
} from '../api/backendApi';
import { LikeButton } from '../components/LikeButton';
import { TouristImage, prefetchTouristImages } from '../components/TouristImage';
import { TouristPaidGallerySection } from '../components/TouristPaidGallerySection';
import { UniversalProfileDetailLayout } from '../components/UniversalProfileDetailLayout';
import { useAuth } from '../context/AuthContext';
import {
  TouristPlaceItem,
  VERIFIED_TOURIST_PLACES,
  getLocationLocalImage,
} from '../data/touristPlacesData';
import { COLORS, SHADOWS, SPACING } from '../theme/theme';

interface TouristPlacesScreenProps {
  district: string;
  onBack: () => void;
}

const LAUNCH_PLACE_FILTERS = ['All', 'Udumalpet', 'Palani', 'Pollachi', 'Madathukulam'] as const;

export const TouristPlacesScreen: React.FC<TouristPlacesScreenProps> = ({
  district,
  onBack,
}) => {
  const insets = useSafeAreaInsets();
  const { authStatus, accessToken } = useAuth();
  const isAuthenticated = authStatus === 'authenticated' && Boolean(accessToken);
  const token = accessToken;
  const [activeDistrict, setActiveDistrict] = useState<string>(
    district && district !== 'ALL' ? district : 'All'
  );
  const [dbPlaces, setDbPlaces] = useState<TouristPlaceItem[]>([]);
  const [selectedPlace, setSelectedPlace] = useState<TouristPlaceItem | null>(null);
  const [viewerImageUrl, setViewerImageUrl] = useState<string | null>(null);
  const [mediaBusy, setMediaBusy] = useState<'cover' | 'avatar' | null>(null);
  const [cardBusyId, setCardBusyId] = useState<string | null>(null);

  const handleUpdatePlaceMedia = async (
    targetPlace: TouristPlaceItem | null,
    mode: 'cover' | 'avatar'
  ) => {
    if (!targetPlace) return;
    if (!isAuthenticated || !token) {
      Alert.alert('Sign In Required', 'Please sign in to customize tourist place photos.');
      return;
    }
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert('Permission Needed', 'Please allow photo library access to upload images.');
        return;
      }
      const picked = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: mode === 'cover' ? [16, 9] : [1, 1],
        quality: 0.85,
      });
      if (picked.canceled || !picked.assets?.[0]) return;
      setMediaBusy(mode);
      setCardBusyId(targetPlace.id);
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
      const payload =
        mode === 'cover'
          ? { imageUrl: uploaded.url }
          : { profileImage: uploaded.url };
      await updateTouristPlaceMediaApi(targetPlace.id, payload, token);

      const updatedPlace: TouristPlaceItem = {
        ...targetPlace,
        imageUrl: mode === 'cover' ? uploaded.url : targetPlace.imageUrl,
        profileImage:
          mode === 'avatar' ? uploaded.url : targetPlace.profileImage,
      };
      if (selectedPlace?.id === updatedPlace.id) {
        setSelectedPlace(updatedPlace);
      }
      setDbPlaces((prev) => {
        const exists = prev.some((p) => p.id === updatedPlace.id);
        return exists
          ? prev.map((p) => (p.id === updatedPlace.id ? updatedPlace : p))
          : [...prev, updatedPlace];
      });
    } catch (err) {
      Alert.alert(
        'Update Failed',
        err instanceof Error ? err.message : 'Unable to update tourist place media.'
      );
    } finally {
      setMediaBusy(null);
      setCardBusyId(null);
    }
  };

  useEffect(() => {
    let active = true;
    const url =
      activeDistrict === 'All'
        ? `${API_BASE}/api/tourist-places`
        : `${API_BASE}/api/tourist-places?district=${encodeURIComponent(activeDistrict)}`;
    fetch(url)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active && Array.isArray(data?.places)) {
          setDbPlaces(data.places);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [activeDistrict]);

  const places = useMemo(() => {
    const staticMatches =
      activeDistrict === 'All'
        ? VERIFIED_TOURIST_PLACES
        : VERIFIED_TOURIST_PLACES.filter(
            (p) => p.district.toLowerCase() === activeDistrict.toLowerCase()
          );
    const seen = new Set(dbPlaces.map((p) => p.id));
    return [...dbPlaces, ...staticMatches.filter((p) => !seen.has(p.id))];
  }, [activeDistrict, dbPlaces]);

  useEffect(() => {
    prefetchTouristImages(places.map((p) => p.imageUrl));
  }, [places]);

  const openDirections = (place: TouristPlaceItem) => {
    const url = Platform.select({
      ios: `https://maps.apple.com/?daddr=${place.latitude},${place.longitude}`,
      default: `https://www.google.com/maps/dir/?api=1&destination=${place.latitude},${place.longitude}`,
    });
    if (url) Linking.openURL(url).catch(() => {});
  };

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 12) }]}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <ArrowLeft size={20} color={COLORS.textInverse} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {activeDistrict === 'All' ? 'Tourist Places' : `${activeDistrict} Tourist Places`}
          </Text>
          <Text style={styles.headerSub}>
            {activeDistrict === 'All'
              ? 'Udumalpet, Palani, Pollachi & Madathukulam'
              : `Verified destinations in ${activeDistrict}, Tamil Nadu`}
          </Text>
        </View>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={{ flexGrow: 0, backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: '#E5E7EB' }}
        contentContainerStyle={{ paddingHorizontal: SPACING.md, paddingVertical: 10, gap: 8 }}
      >
        {LAUNCH_PLACE_FILTERS.map((loc) => {
          const active = activeDistrict.toLowerCase() === loc.toLowerCase();
          return (
            <TouchableOpacity
              key={loc}
              onPress={() => setActiveDistrict(loc)}
              activeOpacity={0.8}
              style={{
                paddingHorizontal: 14,
                paddingVertical: 7,
                borderRadius: 999,
                backgroundColor: active ? COLORS.primary : '#F3F4F6',
              }}
            >
              <Text
                style={{
                  fontSize: 12.5,
                  fontWeight: '700',
                  color: active ? '#FFFFFF' : COLORS.textPrimary,
                }}
              >
                {loc === 'Udumalpet' ? 'Udumalai (Udumalpet)' : loc}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <ScrollView
        contentContainerStyle={[
          styles.body,
          { paddingBottom: Math.max(insets.bottom, 24) + 24 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {places.length === 0 ? (
          <View style={styles.emptyBox}>
            <Palmtree size={32} color={COLORS.primary} />
            <Text style={styles.emptyTitle}>
              No verified tourist destinations listed for {activeDistrict} yet.
            </Text>
            <Text style={styles.emptySub}>
              Administrators can add verified tourist places for {activeDistrict} from
              the Admin Dashboard.
            </Text>
          </View>
        ) : (
          places.map((place) => (
            <TouchableOpacity
              key={place.id}
              activeOpacity={0.92}
              onPress={() => setSelectedPlace(place)}
              style={styles.card}
            >
              <TouristImage
                key={`${place.id}-${place.imageUrl}`}
                uri={place.imageUrl}
                fallbackLocalSource={getLocationLocalImage(place.district)}
                style={styles.photo}
              />
              <View style={styles.cardBody}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>{place.district}</Text>
                  </View>
                  <LikeButton cardId={place.id} cardType="tourist_place" compact />
                </View>
                <Text style={styles.placeName}>{place.name}</Text>
                <Text style={styles.desc}>{place.shortDescription}</Text>

                <View style={styles.metaRow}>
                  <MapPin size={14} color={COLORS.primary} />
                  <Text style={styles.metaText}>{place.address}</Text>
                </View>

                {isAuthenticated ? (
                  <View style={styles.placeMediaActionsRow}>
                    <TouchableOpacity
                      style={styles.placeMediaBtn}
                      onPress={() => handleUpdatePlaceMedia(place, 'cover')}
                      disabled={cardBusyId === place.id}
                      activeOpacity={0.85}
                    >
                      <Camera size={13} color={COLORS.primary} />
                      <Text style={styles.placeMediaBtnText}>Change Cover</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.placeMediaBtn}
                      onPress={() => handleUpdatePlaceMedia(place, 'avatar')}
                      disabled={cardBusyId === place.id}
                      activeOpacity={0.85}
                    >
                      <Camera size={13} color={COLORS.primary} />
                      <Text style={styles.placeMediaBtnText}>Change Profile Photo</Text>
                    </TouchableOpacity>
                  </View>
                ) : null}

                <View style={{ flexDirection: 'row', gap: 8, marginTop: 6 }}>
                  <TouchableOpacity
                    style={[styles.dirBtn, { flex: 1, marginTop: 0, backgroundColor: COLORS.primaryLight }]}
                    onPress={() => setSelectedPlace(place)}
                  >
                    <Text style={[styles.dirBtnText, { color: COLORS.primary }]}>View Details</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.dirBtn, { flex: 1, marginTop: 0 }]}
                    onPress={() => openDirections(place)}
                  >
                    <Navigation size={15} color="#FFFFFF" />
                    <Text style={styles.dirBtnText}>Google Maps</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>

      {/* Tourist Place Full Detail Modal */}
      <Modal
        visible={Boolean(selectedPlace)}
        animationType="slide"
        onRequestClose={() => setSelectedPlace(null)}
      >
        {selectedPlace ? (
          <UniversalProfileDetailLayout
            targetId={selectedPlace.id}
            profileType="business"
            name={selectedPlace.name}
            categoryLabel={`${selectedPlace.district} • Tourist Destination`}
            badgeText={selectedPlace.district}
            bannerImages={
              selectedPlace.galleryImages?.length
                ? [
                    selectedPlace.imageUrl,
                    ...selectedPlace.galleryImages.filter(
                      (u) => u !== selectedPlace.imageUrl
                    ),
                  ]
                : [selectedPlace.imageUrl]
            }
            avatarUrl={selectedPlace.profileImage || selectedPlace.imageUrl}
            onEditCover={
              isAuthenticated
                ? () => handleUpdatePlaceMedia(selectedPlace, 'cover')
                : undefined
            }
            onEditAvatar={
              isAuthenticated
                ? () => handleUpdatePlaceMedia(selectedPlace, 'avatar')
                : undefined
            }
            editingCover={mediaBusy === 'cover'}
            editingAvatar={mediaBusy === 'avatar'}
            about={selectedPlace.fullDescription || selectedPlace.shortDescription}
            infoRows={[
              ...(selectedPlace.timings
                ? [{ label: 'Timings', value: selectedPlace.timings }]
                : []),
              ...(selectedPlace.entryFee
                ? [{ label: 'Entry Fee', value: selectedPlace.entryFee }]
                : []),
              ...(selectedPlace.visitorInfo
                ? [{ label: 'Visitor Information', value: selectedPlace.visitorInfo }]
                : []),
            ]}
            address={selectedPlace.address}
            locationText={selectedPlace.district}
            mapQuery={`${selectedPlace.latitude},${selectedPlace.longitude}`}
            onBack={() => setSelectedPlace(null)}
          >
            {selectedPlace.nearbyAttractions?.length > 0 ? (
              <View style={styles.detailSectionCard}>
                <View style={styles.detailSectionHeader}>
                  <View style={styles.detailSectionIcon}>
                    <Sparkles size={15} color={COLORS.primary} />
                  </View>
                  <Text style={styles.detailSectionTitle}>
                    Highlights &amp; Attractions
                  </Text>
                </View>
                <View style={styles.highlightsWrap}>
                  {selectedPlace.nearbyAttractions.map((attr, idx) => (
                    <View key={idx} style={styles.highlightChip}>
                      <MapPin size={13} color={COLORS.primary} />
                      <Text style={styles.highlightChipText}>{attr}</Text>
                    </View>
                  ))}
                </View>
              </View>
            ) : null}

            {(() => {
              const gallery =
                selectedPlace.galleryImages && selectedPlace.galleryImages.length > 0
                  ? selectedPlace.galleryImages
                  : [selectedPlace.imageUrl];
              return gallery.length > 0 ? (
                <View style={styles.detailSectionCard}>
                  <View style={styles.detailSectionHeader}>
                    <View style={styles.detailSectionIcon}>
                      <Palmtree size={15} color={COLORS.primary} />
                    </View>
                    <Text style={[styles.detailSectionTitle, { flex: 1 }]}>
                      Photo Gallery ({gallery.length})
                    </Text>
                  </View>
                  <View style={styles.galleryGrid}>
                    {gallery.map((imgUrl, idx) => (
                      <TouchableOpacity
                        key={`${imgUrl}-${idx}`}
                        style={styles.galleryTile}
                        activeOpacity={0.88}
                        onPress={() => setViewerImageUrl(imgUrl)}
                      >
                        <TouristImage
                          key={imgUrl}
                          uri={imgUrl}
                          style={styles.galleryTileImg}
                        />
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              ) : null;
            })()}

            <TouristPaidGallerySection
              placeId={selectedPlace.id}
              placeName={selectedPlace.name}
              locationName={selectedPlace.district}
            />
          </UniversalProfileDetailLayout>
        ) : null}
      </Modal>

      {/* Full-Screen Photo Gallery Viewer */}
      <Modal
        visible={Boolean(viewerImageUrl)}
        transparent
        animationType="fade"
        onRequestClose={() => setViewerImageUrl(null)}
      >
        <View style={styles.viewerBackdrop}>
          <TouchableOpacity
            onPress={() => setViewerImageUrl(null)}
            style={styles.viewerCloseBtn}
          >
            <X size={22} color="#FFFFFF" />
          </TouchableOpacity>
          {viewerImageUrl ? (
            <Image
              source={{ uri: viewerImageUrl }}
              style={styles.viewerFullImg}
              resizeMode="contain"
            />
          ) : null}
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
    gap: 14,
    width: '100%',
    maxWidth: 760,
    alignSelf: 'center',
  },
  emptyBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 28,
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
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    overflow: 'hidden',
    ...SHADOWS.card,
  },
  photo: { width: '100%', height: 190, backgroundColor: COLORS.borderLight },
  cardBody: { padding: 14, gap: 8 },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
  },
  badgeText: { fontSize: 11, fontWeight: '700', color: COLORS.primary },
  placeName: { fontSize: 17, fontWeight: '800', color: COLORS.textPrimary },
  desc: { fontSize: 13.5, lineHeight: 20, color: COLORS.textSecondary },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  metaText: { flex: 1, fontSize: 12.5, color: COLORS.textSecondary },
  coords: { fontSize: 11.5, color: COLORS.textMuted, fontWeight: '600' },
  nearbyWrap: { gap: 5, marginTop: 2 },
  nearbyLabel: { fontSize: 12, fontWeight: '700', color: COLORS.textPrimary },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: {
    backgroundColor: COLORS.background,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  chipText: { fontSize: 11.5, fontWeight: '600', color: COLORS.textPrimary },
  dirBtn: {
    marginTop: 6,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingVertical: 11,
  },
  dirBtnText: { color: '#FFFFFF', fontSize: 13.5, fontWeight: '800' },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    padding: 18,
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  modalTitle: {
    flex: 1,
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  detailHero: {
    width: '100%',
    height: 210,
    borderRadius: 16,
    backgroundColor: COLORS.borderLight,
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: '#FFF7ED',
    padding: 10,
    borderRadius: 12,
  },
  infoBoxText: {
    flex: 1,
    fontSize: 12.5,
    color: '#9A3412',
    lineHeight: 18,
  },
  detailSectionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    gap: 12,
    ...SHADOWS.subtle,
  },
  detailSectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  detailSectionIcon: {
    width: 30,
    height: 30,
    borderRadius: 10,
    backgroundColor: '#FFF7ED',
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailSectionTitle: {
    fontSize: 15.5,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  highlightsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  highlightChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFF7ED',
    borderWidth: 1,
    borderColor: '#FED7AA',
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 14,
  },
  highlightChipText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#9A3412',
    flexShrink: 1,
  },
  galleryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  placeMediaActionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  placeMediaBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFF7ED',
    borderWidth: 1,
    borderColor: '#FED7AA',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  placeMediaBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.primary,
  },
  galleryTile: {
    width: '48%',
    aspectRatio: 4 / 3,
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: '#F3F4F6',
  },
  galleryTileImg: {
    width: '100%',
    height: '100%',
  },
  viewerBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.94)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  viewerCloseBtn: {
    position: 'absolute',
    top: 44,
    right: 20,
    zIndex: 10,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  viewerFullImg: {
    width: '100%',
    height: '82%',
  },
});
