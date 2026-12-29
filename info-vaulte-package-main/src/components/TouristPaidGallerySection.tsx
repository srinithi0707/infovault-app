import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Linking,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import {
  Camera,
  Download,
  ImagePlus,
  Lock,
  Sparkles,
  Unlock,
  X,
} from 'lucide-react-native';
import {
  createTouristPhotoOrderApi,
  listPlaceGalleryPhotosApi,
  TouristGalleryPhotoDTO,
  uploadImageApi,
  uploadPlaceGalleryPhotoApi,
  verifyTouristPhotoOrderApi,
} from '../api/backendApi';
import { useAuth } from '../context/AuthContext';
import { COLORS, RADIUS, SHADOWS } from '../theme/theme';

interface TouristPaidGallerySectionProps {
  placeId: string;
  placeName: string;
  locationName: string;
}

export const TouristPaidGallerySection: React.FC<TouristPaidGallerySectionProps> = ({
  placeId,
  placeName,
  locationName,
}) => {
  const { accessToken } = useAuth();
  const [photos, setPhotos] = useState<TouristGalleryPhotoDTO[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedPhoto, setSelectedPhoto] = useState<TouristGalleryPhotoDTO | null>(null);
  const [purchasing, setPurchasing] = useState(false);

  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [previewUri, setPreviewUri] = useState<string | null>(null);
  const [uploadedUrl, setUploadedUrl] = useState<string | null>(null);
  const [descInput, setDescInput] = useState('');
  const [uploading, setUploading] = useState(false);

  const refreshGallery = () => {
    listPlaceGalleryPhotosApi(placeId, accessToken)
      .then((res) => setPhotos(res.photos || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    let active = true;
    listPlaceGalleryPhotosApi(placeId, accessToken)
      .then((res) => {
        if (active) setPhotos(res.photos || []);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [accessToken, placeId]);

  const handlePickPhoto = async () => {
    if (!accessToken) {
      Alert.alert('Sign In Required', 'Please sign in to upload tourist photographs.');
      return;
    }
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: false,
      quality: 0.9,
      base64: true,
    });
    if (res.canceled || !res.assets?.[0]) return;
    const asset = res.assets[0];
    setPreviewUri(asset.uri);
    setUploading(true);
    try {
      const up = await uploadImageApi(
        {
          uri: asset.uri,
          base64: asset.base64,
          fileName: asset.fileName,
          mimeType: asset.mimeType,
        },
        'business-profiles',
        accessToken
      );
      setUploadedUrl(up.url);
    } catch (e) {
      Alert.alert('Upload Failed', e instanceof Error ? e.message : 'Unable to upload photo.');
      setPreviewUri(null);
    } finally {
      setUploading(false);
    }
  };

  const handlePublishPhoto = async () => {
    if (!accessToken || !uploadedUrl) return;
    setUploading(true);
    try {
      await uploadPlaceGalleryPhotoApi(
        placeId,
        {
          placeName,
          locationName,
          description: descInput.trim() || null,
          previewUrl: uploadedUrl,
          fullImageUrl: uploadedUrl,
        },
        accessToken
      );
      setUploadModalOpen(false);
      setPreviewUri(null);
      setUploadedUrl(null);
      setDescInput('');
      refreshGallery();
    } catch (e) {
      Alert.alert('Error', e instanceof Error ? e.message : 'Unable to publish photo.');
    } finally {
      setUploading(false);
    }
  };

  const handleBuyPhoto = async (photo: TouristGalleryPhotoDTO) => {
    if (!accessToken) {
      Alert.alert('Sign In Required', 'Please sign in to purchase this photo for ₹10.');
      return;
    }
    setPurchasing(true);
    try {
      const ord = await createTouristPhotoOrderApi(photo.id, accessToken);
      const ver = await verifyTouristPhotoOrderApi(
        photo.id,
        {
          orderId: ord.order.orderId,
          paymentId: `pay_tp_${Date.now()}`,
          signature: ord.order.mode === 'sandbox' ? 'verified_test_mode' : undefined,
        },
        accessToken
      );
      if (ver.unlocked && ver.fullImageUrl) {
        setPhotos((prev) =>
          prev.map((p) =>
            p.id === photo.id ? { ...p, isUnlocked: true, fullImageUrl: ver.fullImageUrl } : p
          )
        );
        setSelectedPhoto((prev) =>
          prev && prev.id === photo.id
            ? { ...prev, isUnlocked: true, fullImageUrl: ver.fullImageUrl }
            : prev
        );
        Alert.alert('Photo Unlocked', 'Full-resolution photo is now unlocked for download!');
      }
    } catch (e) {
      Alert.alert('Payment Failed', e instanceof Error ? e.message : 'Unable to complete ₹10 purchase.');
    } finally {
      setPurchasing(false);
    }
  };

  return (
    <View style={styles.sectionCard}>
      <View style={styles.headerRow}>
        <View style={styles.titleBlock}>
          <View style={styles.iconBadge}>
            <Camera size={16} color={COLORS.primary} />
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <View style={styles.titleLine}>
              <Text style={styles.title}>Photos &amp; Premium Gallery</Text>
              <View style={styles.premiumPill}>
                <Sparkles size={10} color="#FFFFFF" />
                <Text style={styles.premiumPillText}>PREMIUM ₹10</Text>
              </View>
            </View>
            <Text style={styles.subtitleText}>
              Unlock full-resolution community photographs
            </Text>
          </View>
        </View>
        {accessToken ? (
          <TouchableOpacity style={styles.addBtn} onPress={() => setUploadModalOpen(true)}>
            <ImagePlus size={13} color="#FFFFFF" />
            <Text style={styles.addBtnText}>Upload</Text>
          </TouchableOpacity>
        ) : null}
      </View>

      {loading ? (
        <ActivityIndicator size="small" color={COLORS.primary} style={{ marginVertical: 12 }} />
      ) : photos.length === 0 ? (
        <Text style={styles.emptyText}>
          No community photos uploaded for {placeName} yet. Upload a photo to earn ₹10 per download!
        </Text>
      ) : (
        <View style={styles.grid}>
          {photos.map((p) => (
            <TouchableOpacity
              key={p.id}
              style={styles.thumbCard}
              onPress={() => setSelectedPhoto(p)}
              activeOpacity={0.85}
            >
              <Image source={{ uri: p.previewUrl }} style={styles.thumbImg} resizeMode="cover" />
              <View
                style={[
                  styles.lockPill,
                  p.isUnlocked ? styles.unlockedPill : styles.lockedPill,
                ]}
              >
                {p.isUnlocked ? (
                  <>
                    <Unlock size={11} color="#FFFFFF" />
                    <Text style={styles.lockPillText}>Unlocked</Text>
                  </>
                ) : (
                  <>
                    <Lock size={11} color="#FFFFFF" />
                    <Text style={styles.lockPillText}>₹{p.priceInr}</Text>
                  </>
                )}
              </View>
              <Text style={styles.uploaderText} numberOfLines={1}>
                by {p.uploaderName}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Photo Preview & Purchase Modal */}
      <Modal
        visible={Boolean(selectedPhoto)}
        transparent
        animationType="slide"
        onRequestClose={() => setSelectedPhoto(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{placeName} Photo</Text>
              <TouchableOpacity onPress={() => setSelectedPhoto(null)}>
                <X size={20} color="#4B5563" />
              </TouchableOpacity>
            </View>
            {selectedPhoto ? (
              <>
                <Image
                  source={{
                    uri:
                      selectedPhoto.isUnlocked && selectedPhoto.fullImageUrl
                        ? selectedPhoto.fullImageUrl
                        : selectedPhoto.previewUrl,
                  }}
                  style={styles.previewLarge}
                  resizeMode="contain"
                />
                <Text style={styles.metaText}>
                  Uploaded by {selectedPhoto.uploaderName} • {selectedPhoto.purchaseCount} purchases
                </Text>
                {selectedPhoto.description ? (
                  <Text style={styles.descText}>{selectedPhoto.description}</Text>
                ) : null}

                {selectedPhoto.isUnlocked && selectedPhoto.fullImageUrl ? (
                  <TouchableOpacity
                    style={styles.downloadBtn}
                    onPress={() =>
                      Linking.openURL(selectedPhoto.fullImageUrl!).catch(() => {})
                    }
                  >
                    <Download size={16} color="#FFFFFF" />
                    <Text style={styles.btnText}>Download Full-Resolution Image</Text>
                  </TouchableOpacity>
                ) : (
                  <TouchableOpacity
                    style={styles.buyBtn}
                    onPress={() => handleBuyPhoto(selectedPhoto)}
                    disabled={purchasing}
                  >
                    {purchasing ? (
                      <ActivityIndicator size="small" color="#FFFFFF" />
                    ) : (
                      <>
                        <Lock size={15} color="#FFFFFF" />
                        <Text style={styles.btnText}>
                          Unlock &amp; Download (₹{selectedPhoto.priceInr})
                        </Text>
                      </>
                    )}
                  </TouchableOpacity>
                )}
              </>
            ) : null}
          </View>
        </View>
      </Modal>

      {/* Upload Photo Modal */}
      <Modal
        visible={uploadModalOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setUploadModalOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Upload Tourist Photo (₹10)</Text>
              <TouchableOpacity onPress={() => setUploadModalOpen(false)}>
                <X size={20} color="#4B5563" />
              </TouchableOpacity>
            </View>
            <TouchableOpacity style={styles.pickerBox} onPress={handlePickPhoto} disabled={uploading}>
              {previewUri ? (
                <Image source={{ uri: previewUri }} style={styles.pickedPreview} resizeMode="cover" />
              ) : uploading ? (
                <ActivityIndicator size="small" color={COLORS.primary} />
              ) : (
                <View style={{ alignItems: 'center', gap: 6 }}>
                  <ImagePlus size={24} color={COLORS.primary} />
                  <Text style={styles.pickerText}>Select Photograph from Gallery</Text>
                </View>
              )}
            </TouchableOpacity>
            <TextInput
              style={styles.input}
              value={descInput}
              onChangeText={setDescInput}
              placeholder="Photo description (optional)"
              placeholderTextColor="#9CA3AF"
            />
            <TouchableOpacity
              style={[styles.buyBtn, !uploadedUrl && { opacity: 0.5 }]}
              onPress={handlePublishPhoto}
              disabled={!uploadedUrl || uploading}
            >
              <Text style={styles.btnText}>
                {uploading ? 'Uploading...' : 'Publish Photo (₹10 per Download)'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  sectionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: '#FED7AA',
    gap: 12,
    ...SHADOWS.subtle,
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 },
  titleBlock: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  iconBadge: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: '#FFF7ED',
    borderWidth: 1,
    borderColor: '#FED7AA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleLine: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 6 },
  title: { fontSize: 15, fontWeight: '800', color: COLORS.textPrimary },
  premiumPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  premiumPillText: { fontSize: 10, fontWeight: '800', color: '#FFFFFF', letterSpacing: 0.3 },
  subtitleText: { fontSize: 11.5, color: COLORS.textMuted, fontWeight: '600' },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 9,
  },
  addBtnText: { fontSize: 11.5, fontWeight: '800', color: '#FFFFFF' },
  emptyText: { fontSize: 13, color: COLORS.textSecondary },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  thumbCard: { width: '48%', borderRadius: 12, overflow: 'hidden', backgroundColor: '#F3F4F6' },
  thumbImg: { width: '100%', height: 110 },
  lockPill: {
    position: 'absolute',
    top: 8,
    right: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
  },
  lockedPill: { backgroundColor: 'rgba(17, 24, 39, 0.8)' },
  unlockedPill: { backgroundColor: '#16A34A' },
  lockPillText: { fontSize: 11, fontWeight: '800', color: '#FFFFFF' },
  uploaderText: { fontSize: 11, fontWeight: '700', color: '#374151', padding: 6 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(17,24,39,0.55)', justifyContent: 'flex-end' },
  modalCard: { backgroundColor: '#FFFFFF', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, gap: 12 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  modalTitle: { fontSize: 17, fontWeight: '800', color: '#111827' },
  previewLarge: { width: '100%', height: 220, borderRadius: 12, backgroundColor: '#111827' },
  metaText: { fontSize: 12, color: '#6B7280', fontWeight: '600' },
  descText: { fontSize: 13, color: '#374151' },
  buyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingVertical: 13,
  },
  downloadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#16A34A',
    borderRadius: 12,
    paddingVertical: 13,
  },
  btnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },
  pickerBox: {
    height: 140,
    borderRadius: 12,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#FDBA74',
    backgroundColor: '#FFF7ED',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  pickedPreview: { width: '100%', height: '100%' },
  pickerText: { fontSize: 13, fontWeight: '700', color: COLORS.primary },
  input: { borderWidth: 1, borderColor: '#D1D5DB', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, fontSize: 14 },
  earningsBanner: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#DCFCE7', padding: 10, borderRadius: 10 },
  earningsText: { fontSize: 13, fontWeight: '800', color: '#15803D' },
  purchaseRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  purchaseThumb: { width: 48, height: 48, borderRadius: 8 },
  purchaseTitle: { fontSize: 13.5, fontWeight: '800', color: '#111827' },
  purchaseMeta: { fontSize: 11.5, color: '#6B7280' },
  smallDlBtn: { backgroundColor: '#16A34A', padding: 8, borderRadius: 8 },
});
