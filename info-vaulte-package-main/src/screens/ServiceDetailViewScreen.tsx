import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  ArrowLeft,
  Edit3,
  Plus,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  fetchServiceDetail,
  ServiceProfileDTO,
  uploadProfileMedia,
} from '../api/categoryProfileApi';
import { SocialPlatform } from '../components/BrandSocialIcons';
import { UniversalProfileDetailLayout } from '../components/UniversalProfileDetailLayout';
import { useAuth } from '../context/AuthContext';
import { COLORS, RADIUS, SHADOWS, SPACING } from '../theme/theme';

interface ServiceDetailViewScreenProps {
  profileId: string;
  onBack: () => void;
  onEdit: (profileId: string) => void;
}

export const ServiceDetailViewScreen: React.FC<
  ServiceDetailViewScreenProps
> = ({ profileId, onBack, onEdit }) => {
  const insets = useSafeAreaInsets();
  const { user, customerToken } = useAuth();
  const [service, setService] = useState<ServiceProfileDTO | null>(null);
  const [loading, setLoading] = useState(true);
  const [mediaUrlInput, setMediaUrlInput] = useState('');
  const [addingMedia, setAddingMedia] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await fetchServiceDetail(profileId, customerToken);
      setService(res.service);
    } catch {
      setService(null);
    } finally {
      setLoading(false);
    }
  }, [profileId, customerToken]);

  useEffect(() => {
    let active = true;
    fetchServiceDetail(profileId, customerToken)
      .then((res) => {
        if (active) setService(res.service);
      })
      .catch(() => {
        if (active) setService(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [profileId, customerToken]);

  const handleAddMedia = async () => {
    if (!customerToken || !mediaUrlInput.trim()) return;
    setAddingMedia(true);
    try {
      await uploadProfileMedia(
        profileId,
        { mediaUrl: mediaUrlInput.trim(), mediaType: 'image' },
        customerToken
      );
      setMediaUrlInput('');
      await load();
    } catch (err) {
      Alert.alert(
        'Upload Blocked',
        err instanceof Error ? err.message : 'Unable to upload media'
      );
    } finally {
      setAddingMedia(false);
    }
  };

  if (loading) {
    return (
      <View style={[styles.root, { paddingTop: insets.top }]}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onBack} style={styles.backBtn}>
            <ArrowLeft size={20} color={COLORS.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Service Details</Text>
          <View style={styles.spacer} />
        </View>
        <View style={styles.center}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      </View>
    );
  }

  if (!service) {
    return (
      <View style={[styles.root, { paddingTop: insets.top }]}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onBack} style={styles.backBtn}>
            <ArrowLeft size={20} color={COLORS.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Service Details</Text>
          <View style={styles.spacer} />
        </View>
        <View style={styles.center}>
          <Text style={styles.muted}>Service profile unavailable.</Text>
        </View>
      </View>
    );
  }

  const isOwner = Boolean(user?.id && service.ownerId === user.id);
  const offeredList = service.servicesOffered
    .split(/[\n,]/)
    .map((s) => s.trim())
    .filter(Boolean);

  const mediaImages = (service.media || [])
    .map((m) => m.mediaUrl)
    .filter(Boolean);
  const bannerImages =
    mediaImages.length > 0
      ? mediaImages
      : service.imageUrl
        ? [service.imageUrl]
        : [];
  const locationText = [service.area, service.city, service.district]
    .filter(Boolean)
    .join(', ');

  return (
    <UniversalProfileDetailLayout
      targetId={service.id}
      profileType="business"
      name={service.businessName}
      categoryLabel={service.serviceCategory}
      bannerImages={bannerImages}
      avatarUrl={service.imageUrl || null}
      about={service.description}
      infoRows={[
        ...(service.workingHours
          ? [{ label: 'Working Hours', value: service.workingHours }]
          : []),
        ...(service.pricing ? [{ label: 'Pricing', value: service.pricing }] : []),
      ]}
      phone={service.phoneNumber}
      whatsapp={service.whatsappNumber}
      address={service.fullAddress}
      locationText={locationText}
      mapQuery={service.mapUrl || [service.businessName, service.fullAddress, locationText].filter(Boolean).join(', ')}
      socialLinks={(service.socialLinks || []).map((s) => ({
        platform: s.platform as SocialPlatform,
        url: s.url,
      }))}
      headerRight={
        isOwner ? (
          <TouchableOpacity
            onPress={() => onEdit(profileId)}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 5,
              backgroundColor: 'rgba(255,255,255,0.92)',
              paddingHorizontal: 12,
              paddingVertical: 8,
              borderRadius: 999,
            }}
          >
            <Edit3 size={14} color={COLORS.primary} />
            <Text style={{ fontSize: 12.5, fontWeight: '800', color: COLORS.primary }}>
              Edit
            </Text>
          </TouchableOpacity>
        ) : null
      }
      onBack={onBack}
    >
      {offeredList.length > 0 ? (
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Services Offered</Text>
          <View style={styles.chipWrap}>
            {offeredList.map((item, i) => (
              <View key={i} style={styles.offeredChip}>
                <Text style={styles.offeredText}>{item}</Text>
              </View>
            ))}
          </View>
        </View>
      ) : null}

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>
          Portfolio ({service.media?.length || 0}
          {service.isElite ? ' • Unlimited' : ' / 5'})
        </Text>
        {isOwner ? (
          <View style={styles.addRow}>
            <TextInput
              style={styles.mediaInput}
              value={mediaUrlInput}
              onChangeText={setMediaUrlInput}
              placeholder="Paste portfolio image URL..."
              placeholderTextColor={COLORS.textMuted}
              autoCapitalize="none"
            />
            <TouchableOpacity
              style={styles.addBtn}
              onPress={handleAddMedia}
              disabled={addingMedia}
            >
              <Plus size={16} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        ) : null}
        <View style={styles.grid}>
          {(service.media || []).map((m) => (
            <Image
              key={m.id}
              source={{ uri: m.mediaUrl }}
              style={styles.tileImg}
            />
          ))}
        </View>
      </View>
    </UniversalProfileDetailLayout>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    flex: 1,
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginHorizontal: 8,
  },
  spacer: { width: 38 },
  editBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
  },
  editText: { fontSize: 12, fontWeight: '700', color: COLORS.primary },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  muted: { fontSize: 14, color: COLORS.textMuted },
  body: { padding: SPACING.lg, gap: SPACING.md },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    gap: 10,
    ...SHADOWS.subtle,
  },
  topRow: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.primaryLight,
  },
  avatarFallback: { alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 19, fontWeight: '800', color: COLORS.textPrimary },
  catBadge: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: RADIUS.pill,
  },
  catBadgeText: { fontSize: 11, fontWeight: '700', color: COLORS.primary },
  desc: { fontSize: 14, lineHeight: 20, color: COLORS.textSecondary },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  offeredChip: {
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
  },
  offeredText: { fontSize: 12, fontWeight: '600', color: COLORS.textPrimary },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  metaText: { flex: 1, fontSize: 13, color: COLORS.textSecondary },
  socialPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.background,
  },
  socialText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textPrimary,
    textTransform: 'capitalize',
  },
  ctaCol: { gap: 10 },
  callBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.lg,
    paddingVertical: 14,
  },
  waBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#16A34A',
    borderRadius: RADIUS.lg,
    paddingVertical: 14,
  },
  ctaText: { fontSize: 15, fontWeight: '800', color: '#FFFFFF' },
  mapBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.primaryLight,
    paddingVertical: 10,
    borderRadius: RADIUS.md,
  },
  mapBtnText: { fontSize: 13, fontWeight: '700', color: COLORS.primary },
  addRow: { flexDirection: 'row', gap: 8 },
  mediaInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 13,
    backgroundColor: COLORS.background,
  },
  addBtn: {
    width: 40,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tileImg: {
    width: '48%',
    aspectRatio: 1,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.background,
  },
});
