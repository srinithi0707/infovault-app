import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Linking,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {
  ArrowLeft,
  Camera,
  Globe,
  Mail,
  MapPin,
  Phone,
  Star,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fetchProfileReviewsApi, ProfileReviewSummary } from '../api/backendApi';
import { useAuth } from '../context/AuthContext';
import { COLORS, RADIUS, SHADOWS, SPACING } from '../theme/theme';
import {
  BrandSocialIcon,
  GoogleMapsPinIcon,
  SOCIAL_PLATFORM_META,
  SocialPlatform,
  TelephoneHandsetIcon,
  WhatsAppWhiteIcon,
} from './BrandSocialIcons';
import { ReviewsSection } from './ReviewsSection';
import { LikeButton } from './LikeButton';

export interface ProfileInfoRow {
  label: string;
  value: string;
}

export interface UniversalSocialLink {
  platform: SocialPlatform;
  url: string;
}

interface UniversalProfileDetailLayoutProps {
  targetId: string;
  profileType: 'business' | 'portfolio' | 'emergency';
  name: string;
  categoryLabel?: string;
  subtitle?: string;
  badgeText?: string;
  bannerImages?: string[];
  avatarUrl?: string | null;
  about?: string | null;
  infoRows?: ProfileInfoRow[];
  phone?: string | null;
  whatsapp?: string | null;
  email?: string | null;
  address?: string | null;
  locationText?: string | null;
  mapQuery?: string | null;
  website?: string | null;
  socialLinks?: UniversalSocialLink[];
  headerRight?: React.ReactNode;
  onEditCover?: () => void;
  onEditAvatar?: () => void;
  editingCover?: boolean;
  editingAvatar?: boolean;
  onBack: () => void;
  children?: React.ReactNode;
}

export const UniversalProfileDetailLayout: React.FC<
  UniversalProfileDetailLayoutProps
> = ({
  targetId,
  profileType,
  name,
  categoryLabel,
  subtitle,
  badgeText,
  bannerImages = [],
  avatarUrl,
  about,
  infoRows = [],
  phone,
  whatsapp,
  email,
  address,
  locationText,
  mapQuery,
  website,
  socialLinks = [],
  headerRight,
  onEditCover,
  onEditAvatar,
  editingCover = false,
  editingAvatar = false,
  onBack,
  children,
}) => {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { accessToken } = useAuth();

  const [bannerIndex, setBannerIndex] = useState(0);
  const [aboutExpanded, setAboutExpanded] = useState(false);
  const [reviewSummary, setReviewSummary] = useState<ProfileReviewSummary | null>(
    null
  );

  const validBanners = bannerImages.filter((u) => Boolean(u && u.trim()));

  useEffect(() => {
    let active = true;
    if (!targetId) return;
    fetchProfileReviewsApi(targetId, accessToken)
      .then((res) => {
        if (active && res?.summary) {
          setReviewSummary(res.summary);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [targetId, accessToken]);

  const handleBannerScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const x = e.nativeEvent.contentOffset.x;
    const idx = Math.round(x / Math.max(width, 1));
    if (idx !== bannerIndex) setBannerIndex(idx);
  };

  const openPhone = () => {
    if (!phone) return;
    Linking.openURL(`tel:${phone.trim()}`).catch(() => {});
  };

  const openWhatsapp = () => {
    const numRaw = whatsapp || phone;
    if (!numRaw) return;
    const digits = numRaw.replace(/[^\d]/g, '');
    const formatted = digits.length === 10 ? `91${digits}` : digits;
    Linking.openURL(`https://wa.me/${formatted}`).catch(() => {});
  };

  const openLocation = () => {
    const query = mapQuery || [name, address, locationText].filter(Boolean).join(', ');
    if (!query) return;
    const url = Platform.select({
      ios: `https://maps.apple.com/?q=${encodeURIComponent(query)}`,
      default: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`,
    });
    if (url) Linking.openURL(url).catch(() => {});
  };

  const openExternalUrl = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;
    const target = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    Linking.openURL(target).catch(() => {});
  };

  const visibleInfoRows = infoRows.filter((r) => Boolean(r.value && r.value.trim()));
  const visibleSocials = socialLinks.filter((s) => Boolean(s.url && s.url.trim()));
  const totalReviews = reviewSummary?.totalReviews ?? 0;
  const avgRating = reviewSummary?.averageRating ?? 0;

  return (
    <View style={styles.screen}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingBottom: Math.max(insets.bottom, 24) + 28,
        }}
      >
        {/* 1. TOP BANNER SECTION */}
        <View style={styles.bannerContainer}>
          {validBanners.length > 0 ? (
            <ScrollView
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              onMomentumScrollEnd={handleBannerScroll}
            >
              {validBanners.map((uri, idx) => (
                <Image
                  key={`${uri}_${idx}`}
                  source={{ uri }}
                  style={[styles.bannerImage, { width }]}
                  resizeMode="cover"
                />
              ))}
            </ScrollView>
          ) : (
            <LinearGradient
              colors={['#F97316', '#EA580C', '#1E293B']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.bannerFallback}
            />
          )}

          {/* Subtle top & bottom gradient overlays for button visibility */}
          <LinearGradient
            colors={['rgba(0,0,0,0.52)', 'rgba(0,0,0,0)']}
            style={styles.topGradient}
            pointerEvents="none"
          />
          <LinearGradient
            colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0.35)']}
            style={styles.bottomGradient}
            pointerEvents="none"
          />

          {/* Top Controls */}
          <View
            style={[
              styles.bannerTopBar,
              { paddingTop: Math.max(insets.top, 12) + 4 },
            ]}
          >
            <TouchableOpacity
              onPress={onBack}
              style={styles.bannerIconBtn}
              activeOpacity={0.8}
              accessibilityLabel="Go Back"
            >
              <ArrowLeft size={20} color="#FFFFFF" />
            </TouchableOpacity>
            {headerRight ? (
              <View style={styles.bannerRightGroup}>{headerRight}</View>
            ) : null}
          </View>

          {/* Carousel dots */}
          {validBanners.length > 1 ? (
            <View style={styles.dotsRow}>
              {validBanners.map((_, i) => (
                <View
                  key={i}
                  style={[styles.dot, i === bannerIndex && styles.dotActive]}
                />
              ))}
            </View>
          ) : null}

          {onEditCover ? (
            <TouchableOpacity
              onPress={onEditCover}
              disabled={editingCover}
              activeOpacity={0.85}
              style={styles.editCoverBtn}
            >
              {editingCover ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <>
                  <Camera size={14} color="#FFFFFF" />
                  <Text style={styles.editCoverBtnText}>Change Cover</Text>
                </>
              )}
            </TouchableOpacity>
          ) : null}
        </View>

        {/* WHITE CONTENT BODY */}
        <View style={styles.bodySheet}>
          {/* 2. OVERLAPPING PROFILE LOGO / IMAGE (LEFT) */}
          <View style={styles.avatarOverlapRow}>
            <View style={styles.avatarLeftGroup}>
              {avatarUrl ? (
                <View style={styles.avatarWrap}>
                  <Image
                    source={{ uri: avatarUrl }}
                    style={styles.avatarImg}
                    resizeMode="cover"
                  />
                </View>
              ) : (
                <View style={styles.avatarFallback}>
                  <Text style={styles.avatarInitial}>
                    {(name || 'I').charAt(0).toUpperCase()}
                  </Text>
                </View>
              )}
              {onEditAvatar ? (
                <TouchableOpacity
                  onPress={onEditAvatar}
                  disabled={editingAvatar}
                  activeOpacity={0.85}
                  style={styles.editAvatarBtn}
                >
                  {editingAvatar ? (
                    <ActivityIndicator size="small" color={COLORS.primary} />
                  ) : (
                    <>
                      <Camera size={13} color={COLORS.primary} />
                      <Text style={styles.editAvatarBtnText}>Change Profile Photo</Text>
                    </>
                  )}
                </TouchableOpacity>
              ) : null}
            </View>
          </View>

          {/* 3. PROFILE NAME, CATEGORY & CLEAN LIKE BUTTON */}
          <View style={styles.identityBlock}>
            <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={styles.profileName}>{name}</Text>
                {categoryLabel ? (
                  <Text style={styles.categoryLabel}>{categoryLabel}</Text>
                ) : null}
                {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
                {badgeText ? (
                  <View style={[styles.badgePill, { alignSelf: 'flex-start', marginTop: 6 }]}>
                    <Text style={styles.badgeText}>{badgeText}</Text>
                  </View>
                ) : null}
              </View>
              <View style={{ paddingTop: 2, flexShrink: 0 }}>
                <LikeButton cardId={targetId} cardType={profileType} variant="corner" inline toggleable />
              </View>
            </View>

            {/* 4. RATING AND REVIEW SUMMARY */}
            <View style={styles.ratingRow}>
              <View style={styles.starsCluster}>
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star
                    key={s}
                    size={15}
                    color={
                      totalReviews > 0 && s <= Math.round(avgRating)
                        ? '#F59E0B'
                        : '#CBD5E1'
                    }
                    fill={
                      totalReviews > 0 && s <= Math.round(avgRating)
                        ? '#F59E0B'
                        : 'transparent'
                    }
                  />
                ))}
              </View>
              {totalReviews > 0 ? (
                <Text style={styles.ratingText}>
                  {avgRating.toFixed(1)} ({totalReviews}{' '}
                  {totalReviews === 1 ? 'Review' : 'Reviews'})
                </Text>
              ) : (
                <Text style={styles.ratingEmptyText}>No reviews yet</Text>
              )}
            </View>
          </View>

          {/* 5. ABOUT / PROFILE INFORMATION */}
          {about || visibleInfoRows.length > 0 ? (
            <View style={styles.sectionCard}>
              <Text style={styles.sectionTitle}>About</Text>
              {about ? (
                <View style={{ gap: 6 }}>
                  <Text
                    style={styles.aboutText}
                    numberOfLines={aboutExpanded ? undefined : 4}
                  >
                    {about}
                  </Text>
                  {about.trim().length > 220 ? (
                    <TouchableOpacity
                      onPress={() => setAboutExpanded((prev) => !prev)}
                      activeOpacity={0.75}
                      style={styles.readMoreBtn}
                      accessibilityRole="button"
                      accessibilityLabel={aboutExpanded ? 'Read less' : 'Read more'}
                    >
                      <Text style={styles.readMoreText}>
                        {aboutExpanded ? 'Read Less' : 'Read More'}
                      </Text>
                    </TouchableOpacity>
                  ) : null}
                </View>
              ) : null}
              {visibleInfoRows.length > 0 ? (
                <View style={styles.infoGrid}>
                  {visibleInfoRows.map((row, idx) => (
                    <View key={`${row.label}_${idx}`} style={styles.infoRow}>
                      <Text style={styles.infoLabel}>{row.label}</Text>
                      <Text style={styles.infoValue}>{row.value}</Text>
                    </View>
                  ))}
                </View>
              ) : null}
            </View>
          ) : null}

          {/* 6. CONTACT DETAILS & THREE PROMINENT ACTION BUTTONS */}
          {phone || whatsapp || email || address || locationText || website ? (
            <View style={styles.sectionCard}>
              <Text style={styles.sectionTitle}>Contact Details</Text>

              {phone ? (
                <View style={styles.contactLine}>
                  <Phone size={15} color={COLORS.primary} />
                  <Text style={styles.contactText}>{phone}</Text>
                </View>
              ) : null}

              {email ? (
                <TouchableOpacity
                  style={styles.contactLine}
                  onPress={() =>
                    Linking.openURL(`mailto:${email.trim()}`).catch(() => {})
                  }
                >
                  <Mail size={15} color={COLORS.primary} />
                  <Text style={[styles.contactText, styles.linkText]}>
                    {email}
                  </Text>
                </TouchableOpacity>
              ) : null}

              {address || locationText ? (
                <View style={styles.contactLine}>
                  <MapPin size={15} color={COLORS.primary} />
                  <Text style={styles.contactText}>
                    {[address, locationText].filter(Boolean).join(' • ')}
                  </Text>
                </View>
              ) : null}

              {website ? (
                <TouchableOpacity
                  style={styles.contactLine}
                  onPress={() => openExternalUrl(website)}
                >
                  <Globe size={15} color={COLORS.primary} />
                  <Text style={[styles.contactText, styles.linkText]}>
                    {website}
                  </Text>
                </TouchableOpacity>
              ) : null}

              {/* THREE PROMINENT BUTTONS: WhatsApp, Call, Location */}
              {whatsapp || phone || address || locationText || mapQuery ? (
                <View style={styles.prominentRow}>
                  {whatsapp || phone ? (
                    <TouchableOpacity
                      style={[styles.prominentBtn, styles.whatsappBtn]}
                      onPress={openWhatsapp}
                      activeOpacity={0.85}
                    >
                      <WhatsAppWhiteIcon size={20} />
                      <Text style={styles.prominentBtnText}>WhatsApp</Text>
                    </TouchableOpacity>
                  ) : null}

                  {phone ? (
                    <TouchableOpacity
                      style={[styles.prominentBtn, styles.callBtn]}
                      onPress={openPhone}
                      activeOpacity={0.85}
                    >
                      <TelephoneHandsetIcon size={19} color="#FFFFFF" />
                      <Text style={styles.prominentBtnText}>Call</Text>
                    </TouchableOpacity>
                  ) : null}

                  {address || locationText || mapQuery ? (
                    <TouchableOpacity
                      style={[styles.prominentBtn, styles.locationBtn]}
                      onPress={openLocation}
                      activeOpacity={0.85}
                    >
                      <GoogleMapsPinIcon size={19} />
                      <Text style={styles.prominentBtnText}>Location</Text>
                    </TouchableOpacity>
                  ) : null}
                </View>
              ) : null}
            </View>
          ) : null}

          {/* 7. SOCIAL MEDIA ACCOUNTS SECTION */}
          {visibleSocials.length > 0 ? (
            <View style={styles.sectionCard}>
              <Text style={styles.sectionTitle}>Social Media Accounts</Text>
              <View style={styles.socialRow}>
                {visibleSocials.map((s) => {
                  const meta = SOCIAL_PLATFORM_META[s.platform];
                  const label = meta?.label || s.platform;
                  const brandStyleMap: Record<
                    SocialPlatform,
                    { bg: string; fg: string; border?: string }
                  > = {
                    instagram: { bg: '#E1306C', fg: '#FFFFFF' },
                    facebook: { bg: '#1877F2', fg: '#FFFFFF' },
                    youtube: { bg: '#FF0000', fg: '#FFFFFF' },
                    whatsapp: { bg: '#25D366', fg: '#FFFFFF' },
                    x: { bg: '#111827', fg: '#FFFFFF' },
                    linkedin: { bg: '#0A66C2', fg: '#FFFFFF' },
                    telegram: { bg: '#229ED9', fg: '#FFFFFF' },
                    snapchat: { bg: '#FFFC00', fg: '#111827', border: '#EAB308' },
                    threads: { bg: '#111827', fg: '#FFFFFF' },
                    pinterest: { bg: '#E60023', fg: '#FFFFFF' },
                    website: { bg: '#F3F4F6', fg: '#1F2937', border: '#D1D5DB' },
                  };
                  const theme = brandStyleMap[s.platform] || {
                    bg: '#F3F4F6',
                    fg: '#1F2937',
                    border: '#D1D5DB',
                  };

                  if (s.platform === 'instagram') {
                    return (
                      <TouchableOpacity
                        key={`${s.platform}_${s.url}`}
                        onPress={() => openExternalUrl(s.url)}
                        activeOpacity={0.82}
                        accessibilityLabel={label}
                        style={styles.socialGradientWrap}
                      >
                        <LinearGradient
                          colors={['#833AB4', '#E1306C', '#F77737']}
                          start={{ x: 0, y: 0 }}
                          end={{ x: 1, y: 1 }}
                          style={styles.socialBtn}
                        >
                          <BrandSocialIcon platform="instagram" size={19} color="#FFFFFF" />
                          <Text style={[styles.socialLabel, { color: '#FFFFFF' }]}>
                            {label}
                          </Text>
                        </LinearGradient>
                      </TouchableOpacity>
                    );
                  }

                  return (
                    <TouchableOpacity
                      key={`${s.platform}_${s.url}`}
                      style={[
                        styles.socialBtn,
                        {
                          backgroundColor: theme.bg,
                          borderColor: theme.border || theme.bg,
                        },
                      ]}
                      onPress={() => openExternalUrl(s.url)}
                      activeOpacity={0.82}
                      accessibilityLabel={label}
                    >
                      <BrandSocialIcon platform={s.platform} size={19} color={theme.fg} />
                      <Text style={[styles.socialLabel, { color: theme.fg }]}>
                        {label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          ) : null}

          {/* 8. ADDITIONAL PROFILE-SPECIFIC DETAILS */}
          {children}

          {/* 9. REVIEWS & RATINGS AT THE BOTTOM */}
          <ReviewsSection
            targetId={targetId}
            targetName={name}
            targetType={profileType}
          />
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  bannerContainer: {
    height: 240,
    width: '100%',
    backgroundColor: '#1E293B',
    position: 'relative',
  },
  bannerImage: {
    height: 240,
  },
  bannerFallback: {
    width: '100%',
    height: '100%',
  },
  topGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 96,
  },
  bottomGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 70,
  },
  bannerTopBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
  },
  bannerIconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(15, 23, 42, 0.48)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bannerRightGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dotsRow: {
    position: 'absolute',
    bottom: 34,
    right: 16,
    flexDirection: 'row',
    gap: 5,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 999,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.45)',
  },
  dotActive: {
    width: 14,
    backgroundColor: '#FFFFFF',
  },
  bodySheet: {
    marginTop: -24,
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    backgroundColor: COLORS.background,
    paddingHorizontal: SPACING.md,
    gap: 14,
  },
  avatarOverlapRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginTop: -44,
    marginBottom: 2,
    gap: 8,
  },
  avatarLeftGroup: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 10,
    flexShrink: 1,
  },
  editCoverBtn: {
    position: 'absolute',
    right: 14,
    bottom: 34,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(15, 23, 42, 0.78)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.28)',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
  },
  editCoverBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  editAvatarBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#FFF7ED',
    borderWidth: 1,
    borderColor: '#FED7AA',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    marginBottom: 6,
  },
  editAvatarBtnText: {
    color: COLORS.primary,
    fontSize: 11.5,
    fontWeight: '700',
  },
  avatarWrap: {
    width: 92,
    height: 92,
    borderRadius: 46,
    borderWidth: 4,
    borderColor: '#FFFFFF',
    backgroundColor: COLORS.surface,
    overflow: 'hidden',
    ...SHADOWS.card,
  },
  avatarImg: {
    width: '100%',
    height: '100%',
  },
  avatarFallback: {
    width: 92,
    height: 92,
    borderRadius: 46,
    borderWidth: 4,
    borderColor: '#FFFFFF',
    backgroundColor: '#FFF7ED',
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.card,
  },
  avatarInitial: {
    fontSize: 34,
    fontWeight: '800',
    color: COLORS.primary,
  },
  badgePill: {
    backgroundColor: '#FFF7ED',
    borderWidth: 1,
    borderColor: '#FED7AA',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
    marginBottom: 6,
  },
  badgeText: {
    fontSize: 11.5,
    fontWeight: '800',
    color: COLORS.primary,
  },
  identityBlock: {
    gap: 4,
    paddingHorizontal: 2,
  },
  profileName: {
    fontSize: 21,
    fontWeight: '800',
    color: COLORS.textPrimary,
    lineHeight: 27,
    flexShrink: 1,
  },
  categoryLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.primary,
  },
  subtitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  starsCluster: {
    flexDirection: 'row',
    gap: 2,
  },
  ratingText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  ratingEmptyText: {
    fontSize: 12.5,
    color: COLORS.textMuted,
    fontWeight: '600',
  },
  sectionCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 10,
    ...SHADOWS.subtle,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  aboutText: {
    fontSize: 14,
    lineHeight: 21,
    color: COLORS.textSecondary,
  },
  readMoreBtn: {
    alignSelf: 'flex-start',
    paddingVertical: 2,
  },
  readMoreText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
  },
  infoGrid: {
    gap: 8,
    marginTop: 4,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
  },
  infoRow: {
    gap: 2,
  },
  infoLabel: {
    fontSize: 11.5,
    fontWeight: '700',
    color: COLORS.textMuted,
    textTransform: 'uppercase',
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  contactLine: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 9,
  },
  contactText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    color: COLORS.textPrimary,
    fontWeight: '500',
  },
  linkText: {
    color: COLORS.primary,
    textDecorationLine: 'underline',
  },
  prominentRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 6,
  },
  prominentBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    minHeight: 48,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 10,
    ...SHADOWS.subtle,
  },
  whatsappBtn: {
    backgroundColor: '#25D366',
  },
  callBtn: {
    backgroundColor: COLORS.primary,
  },
  locationBtn: {
    backgroundColor: '#111827',
  },
  prominentBtnText: {
    color: '#FFFFFF',
    fontSize: 13.5,
    fontWeight: '800',
  },
  socialRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  socialGradientWrap: {
    borderRadius: 14,
    overflow: 'hidden',
    ...SHADOWS.subtle,
  },
  socialBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    minHeight: 40,
    borderRadius: 14,
    borderWidth: 1,
    ...SHADOWS.subtle,
  },
  socialLabel: {
    fontSize: 13,
    fontWeight: '800',
  },
});
