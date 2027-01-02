import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Linking,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import {
  ArrowLeft,
  Camera,
  Check,
  Eye,
  MapPin,
  MessageCircle,
  Phone,
  Plus,
  Store,
  Trash2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  createShopProfile,
  fetchPublishedShops,
  fetchShopDetail,
  ShopProfileDTO,
  ShopSocialLinkDTO,
  updateShopProfile,
} from '../api/shopApi';
import {
  BrandSocialIcon,
  SOCIAL_PLATFORM_META,
  SocialPlatform,
} from '../components/BrandSocialIcons';
import { EliteBadge } from '../components/EliteBadge';
import { useAuth } from '../context/AuthContext';
import { COLORS, RADIUS, SHADOWS, SPACING } from '../theme/theme';

interface ShopCreateEditScreenProps {
  shopId?: string;
  onBack: () => void;
  onSaved: (savedShopId: string) => void;
}

const PLATFORMS: SocialPlatform[] = [
  'instagram',
  'whatsapp',
  'facebook',
  'x',
  'linkedin',
  'youtube',
  'website',
];

function isValidUrlOrEmpty(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true;
  return /^https?:\/\/.+/i.test(trimmed) || /^wa\.me\/.+/i.test(trimmed);
}

function isValidPhoneOrEmpty(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true;
  const digits = trimmed.replace(/\D/g, '');
  return digits.length >= 10 && digits.length <= 15;
}

export const ShopCreateEditScreen: React.FC<ShopCreateEditScreenProps> = ({
  shopId,
  onBack,
  onSaved,
}) => {
  const insets = useSafeAreaInsets();
  const { customerToken, membership } = useAuth();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [existingShop, setExistingShop] = useState<ShopProfileDTO | null>(null);

  const [shopName, setShopName] = useState('');
  const [shopCategory, setShopCategory] = useState('Retail & General');
  const [description, setDescription] = useState('');
  const [logoUrl, setLogoUrl] = useState('');
  const [logoZoom, setLogoZoom] = useState(1);
  const [logoModalVisible, setLogoModalVisible] = useState(false);

  const [phoneNumber, setPhoneNumber] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');

  const [address, setAddress] = useState('');
  const [district, setDistrict] = useState('');
  const [city, setCity] = useState('');
  const [area, setArea] = useState('');
  const [mapUrl, setMapUrl] = useState('');

  const [socialState, setSocialState] = useState<
    Record<SocialPlatform, { url: string; isVisible: boolean }>
  >(() => ({
    instagram: { url: '', isVisible: true },
    whatsapp: { url: '', isVisible: true },
    facebook: { url: '', isVisible: false },
    x: { url: '', isVisible: false },
    linkedin: { url: '', isVisible: false },
    youtube: { url: '', isVisible: false },
    telegram: { url: '', isVisible: false },
    snapchat: { url: '', isVisible: false },
    pinterest: { url: '', isVisible: false },
    threads: { url: '', isVisible: false },
    website: { url: '', isVisible: true },
  }));

  const [previewVisible, setPreviewVisible] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      if (!customerToken) {
        setLoading(false);
        return;
      }
      try {
        let target: ShopProfileDTO | null = null;
        if (shopId) {
          target = await fetchShopDetail(shopId, customerToken);
        } else {
          const mine = await fetchPublishedShops({
            mine: true,
            token: customerToken,
          });
          if (mine.length > 0) {
            target = mine[0];
          }
        }
        if (mounted && target) {
          setExistingShop(target);
          setShopName(target.shopName || '');
          setShopCategory(target.shopCategory || 'Retail & General');
          setDescription(target.description || '');
          setLogoUrl(target.logoUrl || '');
          setPhoneNumber(target.phoneNumber || '');
          setWhatsappNumber(target.whatsappNumber || '');
          setAddress(target.address || '');
          setDistrict(target.district || '');
          setCity(target.city || '');
          setArea(target.area || '');
          setMapUrl(target.mapUrl || '');
          if (target.socialLinks?.length) {
            setSocialState((prev) => {
              const next = { ...prev };
              for (const link of target!.socialLinks) {
                if (next[link.platform]) {
                  next[link.platform] = {
                    url: link.url || '',
                    isVisible: link.isVisible,
                  };
                }
              }
              return next;
            });
          }
        }
      } catch {
        // Start with fresh form if no shop exists yet
      } finally {
        if (mounted) setLoading(false);
      }
    };
    load();
    return () => {
      mounted = false;
    };
  }, [shopId, customerToken]);

  const handlePickLogo = async () => {
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted && Platform.OS !== 'web') {
        Alert.alert(
          'Permission Needed',
          'Please allow photo library access to upload your shop logo.'
        );
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.55,
        base64: true,
      });
      if (!result.canceled && result.assets[0]) {
        const asset = result.assets[0];
        if (asset.base64) {
          const mime = asset.mimeType || 'image/jpeg';
          setLogoUrl(`data:${mime};base64,${asset.base64}`);
        } else if (asset.uri) {
          setLogoUrl(asset.uri);
        }
        setLogoZoom(1);
      }
    } catch {
      Alert.alert('Upload Failed', 'Unable to pick image right now.');
    }
  };

  const buildSocialLinksPayload = (): ShopSocialLinkDTO[] =>
    PLATFORMS.map((platform) => ({
      platform,
      url: socialState[platform].url.trim(),
      isVisible: socialState[platform].isVisible,
    })).filter((item) => item.url.length > 0);

  const validateForm = (): string | null => {
    if (!logoUrl.trim()) {
      return 'Shop Logo / Shop Image is required.';
    }
    if (!shopName.trim()) {
      return 'Shop Name is required.';
    }
    if (!description.trim()) {
      return 'Shop Description is required.';
    }
    if (!isValidPhoneOrEmpty(phoneNumber)) {
      return 'Enter a valid 10–15 digit Phone Number or leave it blank.';
    }
    if (!isValidPhoneOrEmpty(whatsappNumber)) {
      return 'Enter a valid 10–15 digit WhatsApp Number or leave it blank.';
    }
    if (!isValidUrlOrEmpty(mapUrl)) {
      return 'Google Maps URL must start with http:// or https://.';
    }
    for (const p of PLATFORMS) {
      const val = socialState[p].url.trim();
      if (val && !isValidUrlOrEmpty(val)) {
        return `${SOCIAL_PLATFORM_META[p].label} link must start with https:// or http://.`;
      }
    }
    return null;
  };

  const handleSave = async (publish: boolean) => {
    setErrorMsg(null);
    if (!customerToken) {
      setErrorMsg('Please log in to save your shop profile.');
      return;
    }
    const validationError = validateForm();
    if (validationError) {
      setErrorMsg(validationError);
      return;
    }

    setSaving(true);
    try {
      const payload = {
        shopName: shopName.trim(),
        shopCategory: shopCategory.trim() || null,
        description: description.trim(),
        logoUrl: logoUrl.trim(),
        phoneNumber: phoneNumber.trim() || null,
        whatsappNumber: whatsappNumber.trim() || null,
        address: address.trim() || null,
        district: district.trim() || null,
        city: city.trim() || null,
        area: area.trim() || null,
        mapUrl: mapUrl.trim() || null,
        isPublished: publish,
        socialLinks: buildSocialLinksPayload(),
      };

      let targetId = existingShop?.id;
      if (targetId) {
        await updateShopProfile(targetId, payload, customerToken);
      } else {
        const created = await createShopProfile(payload, customerToken);
        targetId = created.id;
      }
      setPreviewVisible(false);
      onSaved(targetId);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Failed to save shop profile.'
      );
    } finally {
      setSaving(false);
    }
  };

  const visiblePreviewLinks = buildSocialLinksPayload().filter(
    (s) => s.isVisible && s.url
  );
  const isUserElite =
    existingShop?.isElite || membership?.planType === 'elite';

  if (loading) {
    return (
      <View style={[styles.root, { paddingTop: insets.top }]}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onBack} style={styles.backBtn}>
            <ArrowLeft size={20} color={COLORS.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Shop Profile Setup</Text>
          <View style={styles.headerSpacer} />
        </View>
        <View style={styles.centerLoader}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loaderText}>Loading your shop details...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={onBack}
          style={styles.backBtn}
          accessibilityLabel="Go back"
        >
          <ArrowLeft size={20} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>
            {existingShop ? 'Manage Shop Profile' : 'Create Shop Profile'}
          </Text>
          <Text style={styles.headerSub}>
            {isUserElite
              ? 'Elite Shop Membership • Unlimited Portfolio'
              : 'Shop Membership • Up to 5 Portfolio Files'}
          </Text>
        </View>
        <TouchableOpacity
          onPress={() => setPreviewVisible(true)}
          style={styles.previewChip}
        >
          <Eye size={14} color={COLORS.primary} />
          <Text style={styles.previewChipText}>Preview</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 36 },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {errorMsg ? (
          <View style={styles.errorBanner}>
            <Text style={styles.errorBannerText}>{errorMsg}</Text>
          </View>
        ) : null}

        {/* Section 1: Shop Logo / Image */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>1. Shop Logo / Image *</Text>
          <Text style={styles.sectionHint}>
            Upload a square logo or storefront photo. Tap the image to zoom or
            adjust preview.
          </Text>

          <View style={styles.logoRow}>
            <TouchableOpacity
              style={styles.logoFrame}
              onPress={() =>
                logoUrl ? setLogoModalVisible(true) : handlePickLogo()
              }
              activeOpacity={0.85}
            >
              {logoUrl ? (
                <Image
                  source={{ uri: logoUrl }}
                  style={[
                    styles.logoImage,
                    { transform: [{ scale: logoZoom }] },
                  ]}
                  resizeMode="cover"
                />
              ) : (
                <View style={styles.logoPlaceholder}>
                  <Store size={30} color={COLORS.primary} />
                  <Text style={styles.logoPlaceholderText}>Add Logo</Text>
                </View>
              )}
            </TouchableOpacity>

            <View style={styles.logoActions}>
              <TouchableOpacity
                style={styles.primaryOutlineBtn}
                onPress={handlePickLogo}
              >
                <Camera size={15} color={COLORS.primary} />
                <Text style={styles.primaryOutlineBtnText}>
                  {logoUrl ? 'Replace Image' : 'Upload & Crop'}
                </Text>
              </TouchableOpacity>

              {logoUrl ? (
                <View style={styles.logoMiniRow}>
                  <TouchableOpacity
                    style={styles.iconActionBtn}
                    onPress={() => setLogoModalVisible(true)}
                  >
                    <ZoomIn size={14} color={COLORS.textPrimary} />
                    <Text style={styles.iconActionText}>Zoom / Preview</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.deleteBtn}
                    onPress={() => {
                      setLogoUrl('');
                      setLogoZoom(1);
                    }}
                  >
                    <Trash2 size={14} color="#DC2626" />
                  </TouchableOpacity>
                </View>
              ) : null}

              <TextInput
                style={styles.compactInput}
                value={logoUrl.startsWith('data:') ? '' : logoUrl}
                onChangeText={setLogoUrl}
                placeholder="Or paste logo image URL (https://...)"
                placeholderTextColor={COLORS.textMuted}
                autoCapitalize="none"
              />
            </View>
          </View>
        </View>

        {/* Section 2: Core Business Details */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>2. Business Identity *</Text>

          <Text style={styles.fieldLabel}>Shop Name *</Text>
          <TextInput
            style={styles.input}
            value={shopName}
            onChangeText={setShopName}
            placeholder="e.g. Sri Murugan Textiles & Tailors"
            placeholderTextColor={COLORS.textMuted}
          />

          <Text style={styles.fieldLabel}>Shop Category</Text>
          <TextInput
            style={styles.input}
            value={shopCategory}
            onChangeText={setShopCategory}
            placeholder="e.g. Textiles, Electronics, Grocery, Jewellery"
            placeholderTextColor={COLORS.textMuted}
          />

          <Text style={styles.fieldLabel}>Shop Description *</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={description}
            onChangeText={setDescription}
            placeholder="Describe your products, services, specialties, and timings..."
            placeholderTextColor={COLORS.textMuted}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </View>

        {/* Section 3: Contact */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>3. Contact Details (Optional)</Text>
          <Text style={styles.sectionHint}>
            Used for the Call Now and WhatsApp Message buttons on your shop page.
          </Text>

          <Text style={styles.fieldLabel}>Phone Number</Text>
          <TextInput
            style={styles.input}
            value={phoneNumber}
            onChangeText={setPhoneNumber}
            placeholder="+91 98422 12345"
            placeholderTextColor={COLORS.textMuted}
            keyboardType="phone-pad"
          />

          <Text style={styles.fieldLabel}>WhatsApp Number</Text>
          <TextInput
            style={styles.input}
            value={whatsappNumber}
            onChangeText={setWhatsappNumber}
            placeholder="+91 98422 12345"
            placeholderTextColor={COLORS.textMuted}
            keyboardType="phone-pad"
          />
        </View>

        {/* Section 4: Social Media with Visibility Controls */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>4. Social Media Links (Optional)</Text>
          <Text style={styles.sectionHint}>
            Add links and toggle which brand icons appear on your public business
            page.
          </Text>

          {PLATFORMS.map((platform) => {
            const meta = SOCIAL_PLATFORM_META[platform];
            const item = socialState[platform];
            return (
              <View key={platform} style={styles.socialRow}>
                <View style={styles.socialHeader}>
                  <View style={styles.socialLabelWrap}>
                    <BrandSocialIcon platform={platform} size={18} />
                    <Text style={styles.socialName}>{meta.label}</Text>
                  </View>
                  <View style={styles.switchWrap}>
                    <Text style={styles.switchText}>
                      {item.isVisible ? 'Visible' : 'Hidden'}
                    </Text>
                    <Switch
                      value={item.isVisible}
                      onValueChange={(val) =>
                        setSocialState((prev) => ({
                          ...prev,
                          [platform]: { ...prev[platform], isVisible: val },
                        }))
                      }
                      trackColor={{ false: '#D1D5DB', true: '#FDBA74' }}
                      thumbColor={item.isVisible ? COLORS.primary : '#F3F4F6'}
                    />
                  </View>
                </View>
                <TextInput
                  style={styles.input}
                  value={item.url}
                  onChangeText={(text) =>
                    setSocialState((prev) => ({
                      ...prev,
                      [platform]: { ...prev[platform], url: text },
                    }))
                  }
                  placeholder={meta.placeholder}
                  placeholderTextColor={COLORS.textMuted}
                  autoCapitalize="none"
                  keyboardType="url"
                />
              </View>
            );
          })}
        </View>

        {/* Section 5: Location */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>5. Location (Optional)</Text>

          <Text style={styles.fieldLabel}>Street Address</Text>
          <TextInput
            style={styles.input}
            value={address}
            onChangeText={setAddress}
            placeholder="Door No, Street, Landmark"
            placeholderTextColor={COLORS.textMuted}
          />

          <View style={styles.twoCol}>
            <View style={styles.col}>
              <Text style={styles.fieldLabel}>District</Text>
              <TextInput
                style={styles.input}
                value={district}
                onChangeText={setDistrict}
                placeholder="e.g. Coimbatore"
                placeholderTextColor={COLORS.textMuted}
              />
            </View>
            <View style={styles.col}>
              <Text style={styles.fieldLabel}>City / Town</Text>
              <TextInput
                style={styles.input}
                value={city}
                onChangeText={setCity}
                placeholder="e.g. Pollachi"
                placeholderTextColor={COLORS.textMuted}
              />
            </View>
          </View>

          <Text style={styles.fieldLabel}>Area / Locality</Text>
          <TextInput
            style={styles.input}
            value={area}
            onChangeText={setArea}
            placeholder="e.g. Gandhipuram"
            placeholderTextColor={COLORS.textMuted}
          />

          <Text style={styles.fieldLabel}>Google Maps Location URL</Text>
          <TextInput
            style={styles.input}
            value={mapUrl}
            onChangeText={setMapUrl}
            placeholder="https://maps.google.com/?q=..."
            placeholderTextColor={COLORS.textMuted}
            autoCapitalize="none"
            keyboardType="url"
          />
        </View>

        {/* Action Buttons */}
        <View style={styles.bottomActions}>
          <TouchableOpacity
            style={styles.previewFullBtn}
            onPress={() => setPreviewVisible(true)}
            disabled={saving}
          >
            <Eye size={17} color={COLORS.textPrimary} />
            <Text style={styles.previewFullBtnText}>Preview Business Page</Text>
          </TouchableOpacity>

          <View style={styles.publishRow}>
            <TouchableOpacity
              style={styles.draftBtn}
              onPress={() => handleSave(false)}
              disabled={saving}
            >
              <Text style={styles.draftBtnText}>Save Draft</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.publishBtn}
              onPress={() => handleSave(true)}
              disabled={saving}
            >
              {saving ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <>
                  <Check size={17} color="#FFFFFF" />
                  <Text style={styles.publishBtnText}>
                    {existingShop ? 'Update & Publish' : 'Publish Shop'}
                  </Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      {/* Logo Zoom / Preview Modal */}
      <Modal
        visible={logoModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setLogoModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.zoomModalCard}>
            <Text style={styles.zoomTitle}>Shop Logo Preview</Text>
            <View style={styles.zoomFrame}>
              {logoUrl ? (
                <Image
                  source={{ uri: logoUrl }}
                  style={[
                    styles.zoomImage,
                    { transform: [{ scale: logoZoom }] },
                  ]}
                  resizeMode="cover"
                />
              ) : null}
            </View>
            <View style={styles.zoomControls}>
              <TouchableOpacity
                style={styles.zoomBtn}
                onPress={() =>
                  setLogoZoom((z) => Math.max(1, Number((z - 0.15).toFixed(2))))
                }
              >
                <ZoomOut size={16} color={COLORS.textPrimary} />
                <Text style={styles.zoomBtnText}>Zoom Out</Text>
              </TouchableOpacity>
              <Text style={styles.zoomFactor}>{Math.round(logoZoom * 100)}%</Text>
              <TouchableOpacity
                style={styles.zoomBtn}
                onPress={() =>
                  setLogoZoom((z) => Math.min(2, Number((z + 0.15).toFixed(2))))
                }
              >
                <ZoomIn size={16} color={COLORS.textPrimary} />
                <Text style={styles.zoomBtnText}>Zoom In</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.zoomFooter}>
              <TouchableOpacity
                style={styles.draftBtn}
                onPress={() => {
                  setLogoModalVisible(false);
                  handlePickLogo();
                }}
              >
                <Text style={styles.draftBtnText}>Replace</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.publishBtn}
                onPress={() => setLogoModalVisible(false)}
              >
                <Text style={styles.publishBtnText}>Done</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Customer Business View Preview Modal */}
      <Modal
        visible={previewVisible}
        animationType="slide"
        onRequestClose={() => setPreviewVisible(false)}
      >
        <View style={[styles.previewRoot, { paddingTop: insets.top }]}>
          <View style={styles.header}>
            <TouchableOpacity
              onPress={() => setPreviewVisible(false)}
              style={styles.backBtn}
            >
              <ArrowLeft size={20} color={COLORS.textPrimary} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Customer View Preview</Text>
            <View style={styles.headerSpacer} />
          </View>

          <ScrollView contentContainerStyle={styles.previewBody}>
            <View style={styles.previewCard}>
              <View style={styles.previewTopRow}>
                {logoUrl ? (
                  <Image
                    source={{ uri: logoUrl }}
                    style={styles.previewLogo}
                    resizeMode="cover"
                  />
                ) : (
                  <View style={[styles.previewLogo, styles.logoPlaceholder]}>
                    <Store size={26} color={COLORS.primary} />
                  </View>
                )}
                <View style={styles.previewNameWrap}>
                  <Text style={styles.previewShopName}>
                    {shopName.trim() || 'Your Shop Name'}
                  </Text>
                  {isUserElite ? <EliteBadge /> : null}
                </View>
              </View>

              <Text style={styles.previewDesc}>
                {description.trim() || 'Your shop description will appear here.'}
              </Text>

              {visiblePreviewLinks.length > 0 ? (
                <View style={styles.previewSocialRow}>
                  {visiblePreviewLinks.map((item) => (
                    <TouchableOpacity
                      key={item.platform}
                      style={styles.previewSocialPill}
                      onPress={() => Linking.openURL(item.url).catch(() => {})}
                    >
                      <BrandSocialIcon platform={item.platform} size={18} />
                    </TouchableOpacity>
                  ))}
                </View>
              ) : null}

              <View style={styles.previewCtaRow}>
                {phoneNumber.trim() ? (
                  <View style={styles.callPreviewBtn}>
                    <Phone size={16} color="#FFFFFF" />
                    <Text style={styles.ctaPreviewText}>CALL NOW</Text>
                  </View>
                ) : null}
                {whatsappNumber.trim() ? (
                  <View style={styles.waPreviewBtn}>
                    <MessageCircle size={16} color="#FFFFFF" />
                    <Text style={styles.ctaPreviewText}>WHATSAPP MESSAGE</Text>
                  </View>
                ) : null}
              </View>

              {address || area || city || district ? (
                <View style={styles.previewLocationBox}>
                  <MapPin size={16} color={COLORS.primary} />
                  <Text style={styles.previewLocationText}>
                    {[address, area, city, district]
                      .filter(Boolean)
                      .join(', ')}
                  </Text>
                </View>
              ) : null}
            </View>

            <View style={styles.previewActions}>
              <TouchableOpacity
                style={styles.draftBtn}
                onPress={() => setPreviewVisible(false)}
              >
                <Text style={styles.draftBtnText}>Back to Edit</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.publishBtn}
                onPress={() => handleSave(true)}
                disabled={saving}
              >
                {saving ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <>
                    <Plus size={16} color="#FFFFFF" />
                    <Text style={styles.publishBtnText}>Publish Now</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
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
  headerCenter: {
    flex: 1,
    marginHorizontal: SPACING.md,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  headerSub: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  headerSpacer: {
    width: 38,
  },
  previewChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
  },
  previewChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
  },
  centerLoader: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  loaderText: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  scrollContent: {
    padding: SPACING.lg,
    gap: SPACING.md,
  },
  errorBanner: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FCA5A5',
    borderRadius: RADIUS.md,
    padding: SPACING.md,
  },
  errorBannerText: {
    color: '#B91C1C',
    fontSize: 13,
    fontWeight: '600',
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    ...SHADOWS.subtle,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  sectionHint: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginBottom: SPACING.md,
  },
  logoRow: {
    flexDirection: 'row',
    gap: SPACING.md,
    alignItems: 'center',
  },
  logoFrame: {
    width: 92,
    height: 92,
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: COLORS.border,
    backgroundColor: COLORS.primaryLight,
  },
  logoImage: {
    width: '100%',
    height: '100%',
  },
  logoPlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  logoPlaceholderText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.primary,
  },
  logoActions: {
    flex: 1,
    gap: 8,
  },
  primaryOutlineBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primaryLight,
    borderRadius: RADIUS.md,
    paddingVertical: 9,
  },
  primaryOutlineBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
  },
  logoMiniRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  iconActionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.sm,
    paddingVertical: 6,
    backgroundColor: COLORS.background,
  },
  iconActionText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  deleteBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADIUS.sm,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  compactInput: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 10,
    paddingVertical: 7,
    fontSize: 12,
    color: COLORS.textPrimary,
    backgroundColor: COLORS.background,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginTop: SPACING.sm,
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: COLORS.textPrimary,
    backgroundColor: COLORS.background,
  },
  textArea: {
    minHeight: 92,
  },
  socialRow: {
    marginTop: SPACING.md,
    paddingTop: SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
  },
  socialHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  socialLabelWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  socialName: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  switchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  switchText: {
    fontSize: 11,
    color: COLORS.textMuted,
    fontWeight: '600',
  },
  twoCol: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  col: {
    flex: 1,
  },
  bottomActions: {
    gap: SPACING.md,
    marginTop: SPACING.xs,
  },
  previewFullBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingVertical: 13,
  },
  previewFullBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  publishRow: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  draftBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    paddingVertical: 13,
  },
  draftBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  publishBtn: {
    flex: 1.5,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    paddingVertical: 13,
  },
  publishBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.65)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.xl,
  },
  zoomModalCard: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    gap: SPACING.md,
  },
  zoomTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
    textAlign: 'center',
  },
  zoomFrame: {
    width: 210,
    height: 210,
    alignSelf: 'center',
    borderRadius: RADIUS.xl,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: COLORS.primary,
    backgroundColor: COLORS.background,
  },
  zoomImage: {
    width: '100%',
    height: '100%',
  },
  zoomControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  zoomBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  zoomBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  zoomFactor: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
  },
  zoomFooter: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  previewRoot: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  previewBody: {
    padding: SPACING.lg,
    gap: SPACING.lg,
  },
  previewCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    gap: SPACING.md,
    ...SHADOWS.card,
  },
  previewTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  previewLogo: {
    width: 70,
    height: 70,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.primaryLight,
  },
  previewNameWrap: {
    flex: 1,
    gap: 6,
  },
  previewShopName: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  previewDesc: {
    fontSize: 13,
    lineHeight: 20,
    color: COLORS.textSecondary,
  },
  previewSocialRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  previewSocialPill: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewCtaRow: {
    gap: 10,
  },
  callPreviewBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    paddingVertical: 13,
  },
  waPreviewBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#16A34A',
    borderRadius: RADIUS.md,
    paddingVertical: 13,
  },
  ctaPreviewText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  previewLocationBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
  },
  previewLocationText: {
    flex: 1,
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  previewActions: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
});
