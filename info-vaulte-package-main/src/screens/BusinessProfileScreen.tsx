import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Linking,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import {
  ArrowLeft,
  Edit3,
  ImagePlus,
  Mail,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  Share2,
  Store,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SocialPlatform } from '../components/BrandSocialIcons';
import { buildSocialUrl } from '../utils/socialLinks';
import { CircularLogoPicker } from '../components/CircularLogoPicker';
import { PlanPaymentModal } from '../components/PlanPaymentModal';
import { DynamicFieldsDisplay } from '../components/DynamicFormRenderer';
import {
  DraftProductItem,
  isTaxiOrTransportCategory,
  ProductsEditor,
} from '../components/ProductsEditorSection';
import { SearchableCategoryDropdown } from '../components/SearchableCategoryDropdown';
import {
  SERVICE_CATEGORIES_57,
  SHOP_CATEGORIES_45,
  TRAVEL_TRANSPORT_CATEGORIES_40,
} from '../data/businessCategoriesData';
import { ProfileCatalogSection } from '../components/ProfileCatalogSection';
import { ReviewsSection } from '../components/ReviewsSection';
import { ProfileSkeleton } from '../components/Skeleton';
import {
  sanitizeSocialLinks,
  SocialLinksDisplay,
  SocialLinksPicker,
} from '../components/SocialLinksSection';
import {
  UniversalProfileDetailLayout,
  UniversalSocialLink,
} from '../components/UniversalProfileDetailLayout';
import {
  BackendBusinessProfile,
  clearApiReadCache,
  createBusinessProductApi,
  createBusinessProfileApi,
  DynamicCategoryTreeDTO,
  fetchDynamicCategoriesTreeApi,
  getMyBusinessProfileApi,
  getPublicBusinessProfileApi,
  PublicationStatus,
  updateBusinessProfileByIdApi,
  updateMyBusinessProfileApi,
  uploadImageApi,
} from '../api/backendApi';
import { useAuth } from '../context/AuthContext';
import { invalidateMyAccountsCache } from '../services/accountsCacheService';
import { LAUNCH_LOCATIONS } from '../data/districts';
import { resolveBusinessPricing } from '../data/pricingConfig';
import { COLORS, RADIUS, SHADOWS, SPACING } from '../theme/theme';

const BUSINESS_CATEGORIES = [
  'Shops',
  'Services',
  'Transport Services',
  'Clubs',
  'Education',
  'Real Estate & Construction',
  'Events & Functions',
  'Other Business',
];

interface BusinessProfileScreenProps {
  mode: 'view' | 'create' | 'edit';
  profileId?: string;
  onBack: () => void;
  onSaved?: () => void;
}

export const BusinessProfileScreen: React.FC<BusinessProfileScreenProps> = ({
  mode: initialMode,
  profileId,
  onBack,
  onSaved,
}) => {
  const insets = useSafeAreaInsets();
  const { accessToken, user, refreshUser } = useAuth();

  const [mode, setMode] = useState<'view' | 'create' | 'edit'>(initialMode);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [profile, setProfile] = useState<BackendBusinessProfile | null>(null);

  // Form fields
  const [businessName, setBusinessName] = useState('');
  const [businessCategory, setBusinessCategory] = useState('Shops');
  const [subCategory, setSubCategory] = useState('');
  const [dynamicCatTree, setDynamicCatTree] = useState<DynamicCategoryTreeDTO[]>([]);
  const [description, setDescription] = useState('');
  const [contactNumber, setContactNumber] = useState(user?.phoneNumber || '');
  const [whatsappNumber, setWhatsappNumber] = useState(user?.phoneNumber || '');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [district, setDistrict] = useState('Palani');
  const [locality, setLocality] = useState('');
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [coverImage, setCoverImage] = useState<string | null>(null);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [draftProducts, setDraftProducts] = useState<DraftProductItem[]>([]);
  const [socialLinks, setSocialLinks] = useState<Record<string, string>>({});
  const [payModalOpen, setPayModalOpen] = useState(false);
  const [publicationStatus, setPublicationStatus] =
    useState<PublicationStatus>('PUBLISHED');

  useEffect(() => {
    let active = true;
    fetchDynamicCategoriesTreeApi('business')
      .then((res) => {
        if (!active) return;
        const cats = (res.categories || []).filter((c) => c.key !== 'emergency');
        setDynamicCatTree(cats);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const populateForm = useCallback((p: BackendBusinessProfile) => {
    setBusinessName(p.businessName);
    setBusinessCategory(p.businessCategory || 'Shop');
    setSubCategory(p.subCategory || '');
    setDescription(p.description || '');
    setContactNumber(p.contactNumber || '');
    setWhatsappNumber(p.whatsappNumber || '');
    setEmail(p.email || '');
    setAddress(p.address || '');
    setDistrict(
      p.district &&
        LAUNCH_LOCATIONS.some((l) => l.toLowerCase() === p.district.toLowerCase())
        ? p.district
        : 'Palani'
    );
    setLocality(p.locality || '');
    setProfileImage(p.profileImage || null);
    setCoverImage(
      p.galleryImages?.[0] ||
        (typeof p.dynamicFields?.coverImage === 'string'
          ? p.dynamicFields.coverImage
          : null)
    );
    setSocialLinks(p.socialLinks || {});
    setPublicationStatus(p.publicationStatus || 'PUBLISHED');
  }, []);

  const loadProfile = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      if (profileId && initialMode === 'view') {
        if (accessToken) {
          const mine = await getMyBusinessProfileApi(accessToken).catch(() => ({
            businessProfile: null,
          }));
          if (mine.businessProfile && mine.businessProfile.id === profileId) {
            setProfile(mine.businessProfile);
            populateForm(mine.businessProfile);
            setLoading(false);
            return;
          }
        }
        const pub = await getPublicBusinessProfileApi(profileId);
        setProfile(pub.businessProfile);
        populateForm(pub.businessProfile);
        setLoading(false);
        return;
      }

      if (!accessToken) {
        setError('Please login to manage your Business Profile.');
        setLoading(false);
        return;
      }

      const mine = await getMyBusinessProfileApi(accessToken);
      if (mine.businessProfile) {
        setProfile(mine.businessProfile);
        populateForm(mine.businessProfile);
        // Prevent duplicate creation: if user already has one, show existing profile
        if (initialMode === 'create') {
          setMode('view');
        }
      } else {
        setProfile(null);
        setMode('create');
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to load Business Profile.'
      );
    } finally {
      setLoading(false);
    }
  }, [accessToken, initialMode, populateForm, profileId]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadProfile();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadProfile]);

  const pickAndUpload = async (
    onDone: (url: string) => void,
    setBusy: (v: boolean) => void
  ) => {
    if (!accessToken) return;
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        quality: 0.7,
        base64: true,
      });
      if (result.canceled || !result.assets?.[0]) return;
      const asset = result.assets[0];
      setBusy(true);
      setError('');
      const uploaded = await uploadImageApi(
        {
          uri: asset.uri,
          base64: asset.base64,
          fileName: asset.fileName,
          mimeType: asset.mimeType,
        },
        'business-profiles',
        accessToken
      );
      onDone(uploaded.url);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to upload image.'
      );
    } finally {
      setBusy(false);
    }
  };

  const handlePickCoverImage = () => void pickAndUpload(setCoverImage, setUploadingCover);

  const buildPayload = () => ({
    businessName: businessName.trim(),
    businessCategory,
    subCategory: subCategory.trim() || null,
    description: description.trim(),
    contactNumber: contactNumber.trim(),
    whatsappNumber: whatsappNumber.trim() || contactNumber.trim(),
    email: email.trim() || null,
    address: address.trim() || null,
    district,
    locality: locality.trim() || null,
    profileImage,
    galleryImages: coverImage ? [coverImage] : [],
    dynamicFields: {
      ...(profile?.dynamicFields || {}),
      coverImage: coverImage || null,
    },
    socialLinks: sanitizeSocialLinks(socialLinks),
    publicationStatus,
  });

  const executeCreateOrUpdate = async () => {
    if (!accessToken) throw new Error('Please sign in first.');
    const payload = buildPayload();
    const res =
      mode === 'create'
        ? await createBusinessProfileApi(payload, accessToken)
        : profile?.id
          ? await updateBusinessProfileByIdApi(profile.id, payload, accessToken)
          : await updateMyBusinessProfileApi(payload, accessToken);

    if (mode === 'create' && draftProducts.length > 0) {
      for (const prod of draftProducts.slice(0, 5)) {
        const parsedPrice = Number(prod.priceInr);
        if (prod.name.trim() && Number.isFinite(parsedPrice) && parsedPrice >= 0) {
          await createBusinessProductApi(
            res.businessProfile.id,
            {
              name: prod.name.trim(),
              priceInr: parsedPrice,
              description: prod.description.trim() || null,
              imageUrl: prod.imageUrl || null,
            },
            accessToken
          ).catch(() => {});
        }
      }
    }

    setProfile(res.businessProfile);
    populateForm(res.businessProfile);
    invalidateMyAccountsCache(user?.id);
    clearApiReadCache();
    await refreshUser().catch(() => {});
    onSaved?.();
  };

  const handleSave = async () => {
    if (!accessToken) return;
    setError('');
    if (businessName.trim().length < 2) {
      setError('Business name is required.');
      return;
    }
    if (description.trim().length < 10) {
      setError('Description must be at least 10 characters.');
      return;
    }
    if (!/^[+]?[0-9\s-]{8,15}$/.test(contactNumber.trim())) {
      setError('Please enter a valid contact number.');
      return;
    }

    if (mode === 'create') {
      setPayModalOpen(true);
      return;
    }

    setSaving(true);
    try {
      await executeCreateOrUpdate();
      setMode('view');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to save Business Profile.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleShare = async () => {
    if (!profile) return;
    await Share.share({
      message: `${profile.businessName} (${profile.businessCategory}) - ${profile.district}. Contact: ${profile.contactNumber}`,
    }).catch(() => {});
  };

  const isOwner = Boolean(profile && user?.id && profile.userId === user.id);

  if (loading) {
    return (
      <View style={styles.screen}>
        <View style={[styles.header, { paddingTop: Math.max(insets.top, 14) }]}>
          <TouchableOpacity onPress={onBack} style={styles.backBtn}>
            <ArrowLeft size={20} color={COLORS.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Business Profile</Text>
        </View>
        <ProfileSkeleton />
      </View>
    );
  }

  if (mode === 'view' && profile) {
    const dynCover =
      typeof profile.dynamicFields?.coverImage === 'string' &&
      profile.dynamicFields.coverImage
        ? profile.dynamicFields.coverImage
        : null;
    const bannerList = Array.from(
      new Set(
        [
          ...(profile.galleryImages || []),
          ...(dynCover ? [dynCover] : []),
          ...(profile.profileImage ? [profile.profileImage] : []),
        ].filter(Boolean)
      )
    );

    const socialObj = (profile.socialLinks || {}) as Record<string, string>;
    const mappedSocials: UniversalSocialLink[] = [];
    const platformMap: [string, SocialPlatform][] = [
      ['instagram', 'instagram'],
      ['telegram', 'telegram'],
      ['facebook', 'facebook'],
      ['youtube', 'youtube'],
      ['linkedin', 'linkedin'],
      ['x', 'x'],
      ['twitter', 'x'],
      ['whatsapp', 'whatsapp'],
      ['website', 'website'],
    ];
    for (const [k, platform] of platformMap) {
      const built = buildSocialUrl(platform, socialObj[k]);
      if (built.valid && built.url) {
        mappedSocials.push({ platform, url: built.url });
      }
    }

    const locText = [profile.locality, profile.district]
      .filter(Boolean)
      .join(', ');
    const mapQuery = [
      profile.businessName,
      profile.address,
      profile.locality,
      profile.district,
    ]
      .filter(Boolean)
      .join(', ');

    return (
      <UniversalProfileDetailLayout
        targetId={profile.id}
        profileType="business"
        name={profile.businessName}
        categoryLabel={
          profile.subCategory
            ? `${profile.businessCategory} • ${profile.subCategory}`
            : profile.businessCategory
        }
        badgeText={profile.publicationStatus || 'PUBLISHED'}
        bannerImages={bannerList}
        avatarUrl={profile.profileImage || profile.galleryImages?.[0] || null}
        about={profile.description}
        phone={profile.contactNumber}
        whatsapp={profile.whatsappNumber}
        email={profile.email}
        address={profile.address}
        locationText={locText}
        mapQuery={mapQuery}
        socialLinks={mappedSocials}
        headerRight={
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <TouchableOpacity
              onPress={handleShare}
              style={{
                width: 38,
                height: 38,
                borderRadius: 19,
                backgroundColor: 'rgba(15,23,42,0.48)',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Share2 size={17} color="#FFFFFF" />
            </TouchableOpacity>
            {isOwner ? (
              <TouchableOpacity
                onPress={() => setMode('edit')}
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 19,
                  backgroundColor: 'rgba(15,23,42,0.48)',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Edit3 size={17} color="#FFFFFF" />
              </TouchableOpacity>
            ) : null}
          </View>
        }
        onBack={onBack}
      >
        {(profile.category || '').toLowerCase().includes('shop') ? (
          <ProfileCatalogSection
            mode="products"
            profileId={profile.id}
            isOwner={isOwner}
            accessToken={accessToken}
            whatsappNumber={
              profile.whatsappNumber ||
              (profile.socialLinks as Record<string, string> | null)?.whatsapp ||
              null
            }
            businessName={profile.businessName}
          />
        ) : (profile.category || '').toLowerCase().includes('service') &&
          !isTaxiOrTransportCategory(
            profile.category,
            profile.subCategory,
            profile.businessCategory
          ) ? (
          <ProfileCatalogSection
            mode="services"
            profileId={profile.id}
            isOwner={isOwner}
            accessToken={accessToken}
            whatsappNumber={
              profile.whatsappNumber ||
              (profile.socialLinks as Record<string, string> | null)?.whatsapp ||
              null
            }
            businessName={profile.businessName}
          />
        ) : null}

        <DynamicFieldsDisplay
          dynamicFields={profile.dynamicFields}
          portfolioVideos={profile.portfolioVideos}
        />
      </UniversalProfileDetailLayout>
    );
  }

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 14) }]}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <ArrowLeft size={20} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {mode === 'create'
              ? 'Create Business Profile'
              : mode === 'edit'
                ? 'Edit Business Profile'
                : profile?.businessName || 'Business Profile'}
          </Text>
          <Text style={styles.headerSub}>
            {mode === 'view'
              ? `${profile?.businessCategory || ''} • ${profile?.publicationStatus || ''}`
              : 'One Business Profile per UPM App account'}
          </Text>
        </View>
        {mode === 'view' && profile ? (
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <TouchableOpacity onPress={handleShare} style={styles.backBtn}>
              <Share2 size={18} color={COLORS.primary} />
            </TouchableOpacity>
            {isOwner ? (
              <TouchableOpacity
                onPress={() => setMode('edit')}
                style={styles.backBtn}
              >
                <Edit3 size={18} color={COLORS.primary} />
              </TouchableOpacity>
            ) : null}
          </View>
        ) : null}
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, 24) + 20 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {error ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        {mode === 'view' && profile ? (
          <>
            {profile.galleryImages?.[0] ||
            (typeof profile.dynamicFields?.coverImage === 'string' &&
              profile.dynamicFields.coverImage) ||
            profile.profileImage ? (
              <Image
                source={{
                  uri: (profile.galleryImages?.[0] ||
                    (profile.dynamicFields?.coverImage as string | undefined) ||
                    profile.profileImage)!,
                }}
                style={styles.coverImage}
                resizeMode="cover"
              />
            ) : (
              <View style={styles.coverFallback}>
                <Store size={42} color={COLORS.primary} />
              </View>
            )}

            <View style={styles.card}>
              <View style={styles.heroInfoRow}>
                {profile.profileImage || profile.galleryImages?.[0] ? (
                  <Image
                    source={{ uri: (profile.profileImage || profile.galleryImages?.[0])! }}
                    style={styles.heroThumb}
                    resizeMode="cover"
                  />
                ) : (
                  <View style={styles.heroThumbFallback}>
                    <Store size={24} color={COLORS.primary} />
                  </View>
                )}
                <View style={{ flex: 1 }}>
                  <Text style={styles.detailTitle}>{profile.businessName}</Text>
                  <Text style={styles.detailCategory}>
                    {profile.businessCategory}
                    {profile.subCategory ? ` • ${profile.subCategory}` : ''}
                  </Text>
                  <View style={styles.heroLocRow}>
                    <MapPin size={13} color={COLORS.primary} />
                    <Text style={styles.heroLocText} numberOfLines={2}>
                      {[profile.locality, profile.district]
                        .filter(Boolean)
                        .join(', ')}
                    </Text>
                  </View>
                </View>
              </View>

              <Text style={styles.detailBody}>{profile.description}</Text>

              {profile.address || profile.email ? (
                <View style={styles.extraContactWrap}>
                  {profile.address ? (
                    <View style={styles.infoRow}>
                      <MapPin size={14} color="#6B7280" />
                      <Text style={styles.infoText}>{profile.address}</Text>
                    </View>
                  ) : null}
                  {profile.email ? (
                    <TouchableOpacity
                      style={styles.infoRow}
                      onPress={() =>
                        Linking.openURL(`mailto:${profile.email}`).catch(() => {})
                      }
                    >
                      <Mail size={14} color={COLORS.primary} />
                      <Text style={[styles.infoText, styles.linkText]}>
                        {profile.email}
                      </Text>
                    </TouchableOpacity>
                  ) : null}
                </View>
              ) : null}

              <SocialLinksDisplay links={profile.socialLinks} />
            </View>

            {/* Primary Action Buttons: WhatsApp, Call, Get Direction */}
            <View style={styles.actionsStack}>
              <TouchableOpacity
                style={styles.whatsappBtn}
                onPress={() => {
                  const wa = (profile.whatsappNumber || profile.contactNumber || '').replace(/[^\d]/g, '');
                  const target = wa.length === 10 ? `91${wa}` : wa;
                  Linking.openURL(`https://wa.me/${target}`).catch(() => {});
                }}
                activeOpacity={0.85}
              >
                <MessageCircle size={18} color="#FFFFFF" />
                <Text style={styles.actionBtnWhiteText}>WhatsApp</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.callBtn}
                onPress={() =>
                  Linking.openURL(`tel:${profile.contactNumber}`).catch(() => {})
                }
                activeOpacity={0.85}
              >
                <Phone size={18} color="#FFFFFF" />
                <Text style={styles.actionBtnWhiteText}>Call</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.directionBtn}
                onPress={() => {
                  const q = [
                    profile.businessName,
                    profile.address,
                    profile.locality,
                    profile.district,
                  ]
                    .filter(Boolean)
                    .join(', ');
                  Linking.openURL(
                    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`
                  ).catch(() => {});
                }}
                activeOpacity={0.85}
              >
                <Navigation size={17} color="#EA580C" />
                <Text style={styles.directionBtnText}>Get Direction</Text>
              </TouchableOpacity>
            </View>

            {(profile.category || '').toLowerCase().includes('shop') ? (
              <ProfileCatalogSection
                mode="products"
                profileId={profile.id}
                isOwner={isOwner}
                accessToken={accessToken}
                whatsappNumber={profile.whatsappNumber}
                businessName={profile.businessName}
              />
            ) : (profile.category || '').toLowerCase().includes('service') &&
              !isTaxiOrTransportCategory(
                profile.category,
                profile.subCategory,
                profile.businessCategory
              ) ? (
              <ProfileCatalogSection
                mode="services"
                profileId={profile.id}
                isOwner={isOwner}
                accessToken={accessToken}
                whatsappNumber={profile.whatsappNumber}
                businessName={profile.businessName}
              />
            ) : null}

            <DynamicFieldsDisplay
              dynamicFields={profile.dynamicFields}
              portfolioVideos={profile.portfolioVideos}
            />

            {isOwner ? (
              <TouchableOpacity
                style={styles.saveBtn}
                onPress={() => setMode('edit')}
              >
                <Edit3 size={16} color="#FFFFFF" />
                <Text style={styles.saveBtnText}>Edit Business Profile</Text>
              </TouchableOpacity>
            ) : null}

            <ReviewsSection
              targetId={profile.id}
              targetName={profile.businessName}
            />
          </>
        ) : (
          <>
            <View style={styles.card}>
              <Text style={styles.sectionTitle}>Store Front Image (Logo / Card)</Text>
              <CircularLogoPicker
                imageUri={profileImage}
                accessToken={accessToken}
                uploadFolder="business-profiles"
                onChange={setProfileImage}
                onError={setError}
                label={
                  profileImage
                    ? 'Tap to change or adjust logo'
                    : 'Tap to upload business logo'
                }
              />
            </View>

            <View style={styles.card}>
              <Text style={styles.sectionTitle}>Detail Page Cover Image (Banner)</Text>
              <TouchableOpacity
                style={styles.imagePickerBox}
                onPress={handlePickCoverImage}
                disabled={uploadingCover}
              >
                {uploadingCover ? (
                  <ActivityIndicator size="small" color={COLORS.primary} />
                ) : coverImage ? (
                  <Image
                    source={{ uri: coverImage }}
                    style={styles.coverImage}
                    resizeMode="cover"
                  />
                ) : (
                  <View style={styles.uploadPlaceholder}>
                    <ImagePlus size={24} color={COLORS.primary} />
                    <Text style={styles.uploadText}>
                      Tap to upload detail page cover image
                    </Text>
                  </View>
                )}
              </TouchableOpacity>
            </View>

            {businessCategory.toLowerCase().includes('shop') ? (
              mode === 'edit' && profile?.id ? (
                <ProfileCatalogSection
                  mode="products"
                  profileId={profile.id}
                  isOwner={true}
                  accessToken={accessToken}
                  whatsappNumber={
                    profile.whatsappNumber ||
                    (profile.socialLinks as Record<string, string> | null)?.whatsapp ||
                    null
                  }
                  businessName={profile.businessName}
                />
              ) : (
                <View style={styles.card}>
                  <ProductsEditor
                    value={draftProducts}
                    onChange={setDraftProducts}
                    accessToken={accessToken}
                  />
                </View>
              )
            ) : businessCategory.toLowerCase().includes('service') &&
              !isTaxiOrTransportCategory(
                businessCategory,
                subCategory,
                profile?.category
              ) &&
              mode === 'edit' &&
              profile?.id ? (
              <ProfileCatalogSection
                mode="services"
                profileId={profile.id}
                isOwner={true}
                accessToken={accessToken}
                whatsappNumber={
                  profile.whatsappNumber ||
                  (profile.socialLinks as Record<string, string> | null)?.whatsapp ||
                  null
                }
                businessName={profile.businessName}
              />
            ) : null}

            <View style={styles.card}>
              <Text style={styles.sectionTitle}>Business Information</Text>

              <Text style={styles.label}>Business Name *</Text>
              <TextInput
                style={styles.input}
                value={businessName}
                onChangeText={setBusinessName}
                placeholder="e.g. Sri Murugan Textiles"
                placeholderTextColor="#9CA3AF"
              />

              <Text style={styles.label}>Main Category *</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.chipRow}
              >
                {(dynamicCatTree.length > 0
                  ? dynamicCatTree.map((c) => c.name)
                  : BUSINESS_CATEGORIES
                ).map((cat) => {
                  const active =
                    businessCategory.toLowerCase() === cat.toLowerCase() ||
                    (cat === 'Shops' && businessCategory.toLowerCase() === 'shop') ||
                    (cat === 'Services' && businessCategory.toLowerCase() === 'service');
                  return (
                    <TouchableOpacity
                      key={cat}
                      style={[styles.chip, active && styles.chipActive]}
                      onPress={() => {
                        setBusinessCategory(cat);
                        setSubCategory('');
                      }}
                    >
                      <Text
                        style={[
                          styles.chipText,
                          active && styles.chipTextActive,
                        ]}
                      >
                        {cat}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>

              {(() => {
                const bcLower = businessCategory.toLowerCase();
                const matchedCat = dynamicCatTree.find(
                  (c) =>
                    c.name.toLowerCase() === bcLower ||
                    (c.key === 'shops' && bcLower.includes('shop')) ||
                    (c.key === 'services' && bcLower.includes('service'))
                );
                const dropdownOptions = bcLower.includes('shop')
                  ? SHOP_CATEGORIES_45
                  : bcLower.includes('transport') || bcLower.includes('travel')
                    ? TRAVEL_TRANSPORT_CATEGORIES_40
                    : bcLower.includes('service')
                      ? SERVICE_CATEGORIES_57
                      : (matchedCat?.subcategories || []).map((s) => s.name);

                if (dropdownOptions.length > 0) {
                  return (
                    <SearchableCategoryDropdown
                      label={`Subcategory (${matchedCat?.name || businessCategory}) *`}
                      placeholder="Tap to search & select category..."
                      modalTitle={`Select ${matchedCat?.name || businessCategory} Category`}
                      options={dropdownOptions}
                      value={subCategory || null}
                      onSelect={(val) => setSubCategory(val)}
                    />
                  );
                }
                return (
                  <>
                    <Text style={styles.label}>Subcategory</Text>
                    <TextInput
                      style={styles.input}
                      value={subCategory}
                      onChangeText={setSubCategory}
                      placeholder="e.g. Electronics, Silk Sarees"
                      placeholderTextColor="#9CA3AF"
                    />
                  </>
                );
              })()}

              <Text style={styles.label}>Description *</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={description}
                onChangeText={setDescription}
                placeholder="Describe your business products or services..."
                placeholderTextColor="#9CA3AF"
                multiline
              />
            </View>

            <View style={styles.card}>
              <Text style={styles.sectionTitle}>Contact & Location</Text>

              <Text style={styles.label}>Contact Number *</Text>
              <TextInput
                style={styles.input}
                value={contactNumber}
                onChangeText={setContactNumber}
                placeholder="+91 98765 43210"
                keyboardType="phone-pad"
                placeholderTextColor="#9CA3AF"
              />

              <Text style={styles.label}>WhatsApp Number</Text>
              <TextInput
                style={styles.input}
                value={whatsappNumber}
                onChangeText={setWhatsappNumber}
                placeholder="WhatsApp number"
                keyboardType="phone-pad"
                placeholderTextColor="#9CA3AF"
              />

              <Text style={styles.label}>Email</Text>
              <TextInput
                style={styles.input}
                value={email}
                onChangeText={setEmail}
                placeholder="business@example.com"
                keyboardType="email-address"
                autoCapitalize="none"
                placeholderTextColor="#9CA3AF"
              />

              <Text style={styles.label}>Launch Location *</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.chipRow}
              >
                {LAUNCH_LOCATIONS.map((d) => {
                  const active = district.toLowerCase() === d.toLowerCase();
                  return (
                    <TouchableOpacity
                      key={d}
                      style={[styles.chip, active && styles.chipActive]}
                      onPress={() => setDistrict(d)}
                    >
                      <Text
                        style={[
                          styles.chipText,
                          active && styles.chipTextActive,
                        ]}
                      >
                        {d}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>

              <Text style={styles.label}>Locality / Town</Text>
              <TextInput
                style={styles.input}
                value={locality}
                onChangeText={setLocality}
                placeholder="e.g. RS Puram"
                placeholderTextColor="#9CA3AF"
              />

              <Text style={styles.label}>Address</Text>
              <TextInput
                style={styles.input}
                value={address}
                onChangeText={setAddress}
                placeholder="Street & landmark"
                placeholderTextColor="#9CA3AF"
              />

              <Text style={styles.label}>Social Media Accounts (optional)</Text>
              <SocialLinksPicker value={socialLinks} onChange={setSocialLinks} />

              <Text style={styles.label}>Publication Status</Text>
              <View style={styles.chipRow}>
                {(['PUBLISHED', 'DRAFT', 'INACTIVE'] as PublicationStatus[]).map(
                  (st) => (
                    <TouchableOpacity
                      key={st}
                      style={[
                        styles.chip,
                        publicationStatus === st && styles.chipActive,
                      ]}
                      onPress={() => setPublicationStatus(st)}
                    >
                      <Text
                        style={[
                          styles.chipText,
                          publicationStatus === st && styles.chipTextActive,
                        ]}
                      >
                        {st}
                      </Text>
                    </TouchableOpacity>
                  )
                )}
              </View>
            </View>

            <View style={styles.formActions}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => (profile ? setMode('view') : onBack())}
                disabled={saving}
              >
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.saveBtn}
                onPress={handleSave}
                disabled={saving}
              >
                {saving ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text style={styles.saveBtnText}>
                    {mode === 'create'
                      ? `Continue to Pay ₹${resolveBusinessPricing(businessCategory).priceInr}`
                      : 'Save Business Profile'}
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          </>
        )}
      </ScrollView>

      <PlanPaymentModal
        visible={payModalOpen}
        planType="business"
        amountInr={resolveBusinessPricing(businessCategory).priceInr}
        categoryLabel={resolveBusinessPricing(businessCategory).label}
        onClose={() => setPayModalOpen(false)}
        onConfirmPay={executeCreateOrUpdate}
        onSuccessDone={() => {
          setPayModalOpen(false);
          setMode('view');
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F8F9FA' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingBottom: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    gap: 10,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { fontSize: 17, fontWeight: '800', color: COLORS.textPrimary },
  headerSub: { fontSize: 12, color: COLORS.textSecondary, marginTop: 1 },
  centerBox: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  scrollContent: { padding: SPACING.md, gap: 14 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    ...SHADOWS.subtle,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginBottom: 8,
  },
  label: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#374151',
    marginTop: 10,
    marginBottom: 5,
  },
  input: {
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: COLORS.textPrimary,
  },
  textArea: { minHeight: 84, textAlignVertical: 'top' },
  chipRow: { flexDirection: 'row', gap: 8, paddingVertical: 4 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  chipActive: {
    backgroundColor: COLORS.primaryLight,
    borderColor: COLORS.primary,
  },
  chipText: { fontSize: 12.5, fontWeight: '600', color: '#374151' },
  chipTextActive: { color: COLORS.primary, fontWeight: '800' },
  imagePickerBox: {
    height: 150,
    borderRadius: 12,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#FDBA74',
    backgroundColor: '#FFF7ED',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  uploadPlaceholder: { alignItems: 'center', gap: 8 },
  uploadText: { fontSize: 13, fontWeight: '700', color: COLORS.primary },
  coverImage: { width: '100%', height: 185, borderRadius: RADIUS.lg },
  coverFallback: {
    width: '100%',
    height: 130,
    borderRadius: RADIUS.lg,
    backgroundColor: '#FFF7ED',
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  badgeIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailTitle: { fontSize: 19, fontWeight: '800', color: COLORS.textPrimary },
  detailCategory: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
    marginTop: 2,
  },
  detailBody: {
    fontSize: 14,
    color: '#4B5563',
    lineHeight: 21,
    marginTop: 12,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 6,
  },
  infoText: { fontSize: 13.5, color: '#374151', flex: 1 },
  linkText: { color: COLORS.primary, fontWeight: '700' },
  errorBox: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 12,
    padding: 12,
  },
  errorText: { color: '#DC2626', fontSize: 13, fontWeight: '600' },
  formActions: { flexDirection: 'row', gap: 10, marginTop: 4 },
  cancelBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelBtnText: { fontSize: 14, fontWeight: '700', color: '#374151' },
  saveBtn: {
    flex: 2,
    flexDirection: 'row',
    gap: 8,
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtnText: { fontSize: 14, fontWeight: '800', color: '#FFFFFF' },
  galleryHint: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 10,
  },
  galleryScroll: {
    gap: 10,
    paddingVertical: 4,
  },
  galleryThumbWrap: {
    width: 104,
    height: 104,
    borderRadius: 12,
    overflow: 'hidden',
    position: 'relative',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  galleryThumb: {
    width: '100%',
    height: '100%',
  },
  galleryRemoveBtn: {
    position: 'absolute',
    top: 5,
    right: 5,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: 'rgba(17, 24, 39, 0.78)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  galleryAddBtn: {
    width: 104,
    height: 104,
    borderRadius: 12,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#FDBA74',
    backgroundColor: '#FFF7ED',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  galleryAddText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FF6B00',
  },
  galleryViewImg: {
    width: 170,
    height: 130,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  heroInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  heroThumb: {
    width: 64,
    height: 64,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  heroThumbFallback: {
    width: 64,
    height: 64,
    borderRadius: 14,
    backgroundColor: '#FFF7ED',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroLocRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  heroLocText: {
    fontSize: 12.5,
    color: '#6B7280',
    fontWeight: '600',
    flex: 1,
  },
  extraContactWrap: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  actionsStack: {
    gap: 10,
  },
  whatsappBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#16A34A',
    borderRadius: 14,
    paddingVertical: 14,
  },
  callBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    paddingVertical: 14,
  },
  actionBtnWhiteText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  directionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#FFF7ED',
    borderWidth: 1,
    borderColor: '#FED7AA',
    borderRadius: 14,
    paddingVertical: 14,
  },
  directionBtnText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#EA580C',
  },
});
