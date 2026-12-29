import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  ArrowLeft,
  Edit3,
  Flag,
  X,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  EmergencyProviderDTO,
  fetchEmergencyProviderDetailApi,
  reportEmergencyProviderApi,
  updateMyEmergencyProviderApi,
} from '../api/backendApi';
import { DynamicFieldsDisplay } from '../components/DynamicFormRenderer';
import { UniversalProfileDetailLayout } from '../components/UniversalProfileDetailLayout';
import { useAuth } from '../context/AuthContext';
import { COLORS, SHADOWS } from '../theme/theme';

interface EmergencyDetailScreenProps {
  providerId: string;
  onBack: () => void;
}

export const EmergencyDetailScreen: React.FC<EmergencyDetailScreenProps> = ({
  providerId,
  onBack,
}) => {
  const insets = useSafeAreaInsets();
  const { accessToken, user } = useAuth();

  const [provider, setProvider] = useState<EmergencyProviderDTO | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Owner availability quick-update modal
  const [availModalOpen, setAvailModalOpen] = useState(false);
  const [operatingHours, setOperatingHours] = useState('');
  const [availAmb, setAvailAmb] = useState('');
  const [icuBeds, setIcuBeds] = useState('');
  const [genBeds, setGenBeds] = useState('');
  const [savingAvail, setSavingAvail] = useState(false);

  const loadDetail = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchEmergencyProviderDetailApi(providerId, accessToken);
      setProvider(res.provider);
      const av = (res.provider.availabilityJson || {}) as Record<string, unknown>;
      setOperatingHours(String(res.provider.operatingHours || av.operatingHours || '24/7'));
      setAvailAmb(av.availableAmbulances != null ? String(av.availableAmbulances) : '');
      setIcuBeds(av.icuBedCount != null ? String(av.icuBedCount) : '');
      setGenBeds(av.generalBedCount != null ? String(av.generalBedCount) : '');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to load emergency profile.'
      );
    } finally {
      setLoading(false);
    }
  }, [providerId, accessToken]);

  useEffect(() => {
    Promise.resolve().then(() => {
      void loadDetail();
    });
  }, [loadDetail]);

  const handleSaveAvailability = async () => {
    if (!accessToken || !provider) return;
    setSavingAvail(true);
    try {
      const currentAv = (provider.availabilityJson || {}) as Record<string, unknown>;
      const res = await updateMyEmergencyProviderApi(
        provider.id,
        {
          operatingHours: operatingHours.trim() || '24/7',
          availabilityJson: {
            ...currentAv,
            operatingHours: operatingHours.trim() || '24/7',
            availableAmbulances: availAmb.trim() || null,
            icuBedCount: icuBeds.trim() || null,
            generalBedCount: genBeds.trim() || null,
            updatedAt: new Date().toISOString(),
          },
        },
        accessToken
      );
      setProvider(res.provider);
      setAvailModalOpen(false);
    } catch (err) {
      Alert.alert(
        'Error',
        err instanceof Error ? err.message : 'Unable to update availability.'
      );
    } finally {
      setSavingAvail(false);
    }
  };

  const handleReport = async () => {
    if (!accessToken || !provider) {
      Alert.alert('Sign In Required', 'Please sign in to report a listing.');
      return;
    }
    try {
      await reportEmergencyProviderApi(provider.id, accessToken);
      Alert.alert('Reported', 'Thank you. Our admin team will review this profile.');
    } catch (err) {
      Alert.alert('Error', err instanceof Error ? err.message : 'Unable to report.');
    }
  };

  if (loading) {
    return (
      <View style={styles.screen}>
        <View style={[styles.header, { paddingTop: Math.max(insets.top, 14) }]}>
          <TouchableOpacity onPress={onBack} style={styles.backBtn}>
            <ArrowLeft size={20} color="#111827" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Emergency Profile</Text>
        </View>
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      </View>
    );
  }

  if (!provider) {
    return (
      <View style={styles.screen}>
        <View style={[styles.header, { paddingTop: Math.max(insets.top, 14) }]}>
          <TouchableOpacity onPress={onBack} style={styles.backBtn}>
            <ArrowLeft size={20} color="#111827" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Emergency Profile</Text>
        </View>
        <View style={styles.centerBox}>
          <Text style={styles.errorText}>{error || 'Profile not found.'}</Text>
        </View>
      </View>
    );
  }

  const isOwner = Boolean(user?.id && provider.ownerId === user.id);
  const av = (provider.availabilityJson || {}) as Record<string, unknown>;
  const mapQuery =
    provider.latitude != null && provider.longitude != null
      ? `${provider.latitude},${provider.longitude}`
      : [provider.name, provider.address, provider.town?.name, provider.district?.name]
          .filter(Boolean)
          .join(', ');

  const bannerList =
    provider.galleryImages && provider.galleryImages.length > 0
      ? provider.galleryImages
      : provider.imageUrl
        ? [provider.imageUrl]
        : [];

  return (
    <View style={styles.screen}>
      <UniversalProfileDetailLayout
        targetId={provider.id}
        profileType="emergency"
        name={provider.name}
        categoryLabel={provider.category?.name || 'Emergency Service'}
        badgeText={provider.isVerified ? 'Verified' : provider.verificationStatus}
        bannerImages={bannerList}
        avatarUrl={provider.imageUrl || provider.galleryImages?.[0] || null}
        about={provider.description}
        infoRows={[
          { label: 'Operating Hours', value: provider.operatingHours || '24/7' },
          ...(provider.contactPerson
            ? [{ label: 'Contact Person', value: provider.contactPerson }]
            : []),
        ]}
        phone={provider.phone}
        whatsapp={provider.whatsapp}
        address={provider.address}
        locationText={[provider.town?.name, provider.district?.name, provider.pincode]
          .filter(Boolean)
          .join(', ')}
        mapQuery={mapQuery}
        headerRight={
          <TouchableOpacity
            onPress={handleReport}
            style={{
              width: 38,
              height: 38,
              borderRadius: 19,
              backgroundColor: 'rgba(15,23,42,0.48)',
              alignItems: 'center',
              justifyContent: 'center',
            }}
            accessibilityLabel="Report Emergency Profile"
          >
            <Flag size={17} color="#FFFFFF" />
          </TouchableOpacity>
        }
        onBack={onBack}
      >
        {/* Availability Info */}
        <View style={styles.card}>
          <View style={styles.availHeader}>
            <Text style={styles.sectionTitle}>Service Availability</Text>
            {isOwner ? (
              <TouchableOpacity
                style={styles.editAvailBtn}
                onPress={() => setAvailModalOpen(true)}
              >
                <Edit3 size={14} color={COLORS.primary} />
                <Text style={styles.editAvailText}>Update</Text>
              </TouchableOpacity>
            ) : null}
          </View>

          {av.availableAmbulances != null ? (
            <Text style={styles.availLine}>
              Reported Available Ambulances: {String(av.availableAmbulances)}
              {av.totalAmbulances ? ` / ${String(av.totalAmbulances)} total` : ''}
            </Text>
          ) : null}
          {av.icuBedCount != null ? (
            <Text style={styles.availLine}>
              Reported ICU Beds: {String(av.icuBedCount)}
            </Text>
          ) : null}
          {av.generalBedCount != null ? (
            <Text style={styles.availLine}>
              Reported General Beds: {String(av.generalBedCount)}
            </Text>
          ) : null}
          {av.updatedAt ? (
            <Text style={styles.updatedAtText}>
              Last updated by provider:{' '}
              {new Date(String(av.updatedAt)).toLocaleString()}
            </Text>
          ) : (
            <Text style={styles.updatedAtText}>
              Contact {provider.phone} directly to confirm immediate availability.
            </Text>
          )}
        </View>

        {/* Gallery */}
        {provider.galleryImages && provider.galleryImages.length > 0 ? (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Photos</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={{ flexDirection: 'row', gap: 10 }}>
                {provider.galleryImages.map((uri, idx) => (
                  <Image
                    key={`${uri}_${idx}`}
                    source={{ uri }}
                    style={styles.galleryImg}
                    resizeMode="cover"
                  />
                ))}
              </View>
            </ScrollView>
          </View>
        ) : null}

        {/* Dynamic Details (never exposes verificationDocsJson) */}
        <DynamicFieldsDisplay dynamicFields={provider.detailsJson} />
      </UniversalProfileDetailLayout>

      {/* Owner Availability Modal */}
      <Modal
        visible={availModalOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setAvailModalOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Update Availability</Text>
              <TouchableOpacity onPress={() => setAvailModalOpen(false)}>
                <X size={20} color="#111827" />
              </TouchableOpacity>
            </View>

            <Text style={styles.modalLabel}>Operating Hours</Text>
            <TextInput
              style={styles.modalInput}
              value={operatingHours}
              onChangeText={setOperatingHours}
              placeholder="24/7"
            />

            <Text style={styles.modalLabel}>Available Ambulances (if applicable)</Text>
            <TextInput
              style={styles.modalInput}
              value={availAmb}
              onChangeText={setAvailAmb}
              keyboardType="numeric"
              placeholder="e.g. 3"
            />

            <Text style={styles.modalLabel}>ICU Beds Available (if Hospital)</Text>
            <TextInput
              style={styles.modalInput}
              value={icuBeds}
              onChangeText={setIcuBeds}
              keyboardType="numeric"
              placeholder="e.g. 8"
            />

            <Text style={styles.modalLabel}>General Beds Available (if Hospital)</Text>
            <TextInput
              style={styles.modalInput}
              value={genBeds}
              onChangeText={setGenBeds}
              keyboardType="numeric"
              placeholder="e.g. 25"
            />

            <TouchableOpacity
              style={styles.saveModalBtn}
              onPress={handleSaveAvailability}
              disabled={savingAvail}
            >
              {savingAvail ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Text style={styles.saveModalText}>Save Availability</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingBottom: 14,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { fontSize: 17, fontWeight: '800', color: '#111827' },
  headerSub: { fontSize: 12, color: '#6B7280' },
  centerBox: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 20 },
  errorText: { fontSize: 14, color: '#DC2626', fontWeight: '600' },
  scrollContent: { padding: 16, gap: 12 },
  priorityCallBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: '#DC2626',
    borderRadius: 14,
    paddingVertical: 15,
    ...SHADOWS.card,
  },
  priorityCallText: { fontSize: 16, fontWeight: '900', color: '#FFFFFF' },
  heroImg: { width: '100%', height: 185, borderRadius: 16 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 15,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 8,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  title: { flex: 1, fontSize: 18, fontWeight: '800', color: '#111827' },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#F0FDF4',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  verifiedText: { fontSize: 11.5, fontWeight: '700', color: '#16A34A' },
  pendingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FFFBEB',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  pendingText: { fontSize: 11.5, fontWeight: '700', color: '#D97706' },
  catText: { fontSize: 13, fontWeight: '700', color: COLORS.primary },
  descText: { fontSize: 13.5, color: '#374151', lineHeight: 20 },
  infoRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  infoText: { flex: 1, fontSize: 13, color: '#374151', lineHeight: 19 },
  actionRow: { flexDirection: 'row', gap: 10 },
  waBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#16A34A',
    borderRadius: 12,
    paddingVertical: 13,
  },
  actionWhiteText: { fontSize: 14, fontWeight: '800', color: '#FFFFFF' },
  mapBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#FFF7ED',
    borderWidth: 1,
    borderColor: '#FED7AA',
    borderRadius: 12,
    paddingVertical: 13,
  },
  mapBtnText: { fontSize: 14, fontWeight: '800', color: COLORS.primary },
  availHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: { fontSize: 15, fontWeight: '800', color: '#111827' },
  editAvailBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  editAvailText: { fontSize: 13, fontWeight: '700', color: COLORS.primary },
  availLine: { fontSize: 13.5, fontWeight: '600', color: '#111827' },
  updatedAtText: { fontSize: 11.5, color: '#6B7280', marginTop: 2 },
  galleryImg: { width: 160, height: 120, borderRadius: 12 },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(17, 24, 39, 0.5)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    gap: 8,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  modalTitle: { fontSize: 17, fontWeight: '800', color: '#111827' },
  modalLabel: { fontSize: 12.5, fontWeight: '700', color: '#374151' },
  modalInput: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 14,
    color: '#111827',
  },
  saveModalBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: 'center',
    marginTop: 6,
  },
  saveModalText: { fontSize: 14.5, fontWeight: '800', color: '#FFFFFF' },
});
