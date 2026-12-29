import React, { useState } from 'react';
import {
  Animated,
  Image,
  Linking,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import { ChevronRight, Eye, Share2, Star } from 'lucide-react-native';
import Svg, {
  Circle,
  Defs,
  LinearGradient,
  Path,
  Rect,
  Stop,
} from 'react-native-svg';
import { COLORS, SHADOWS } from '../theme/theme';
import { BrandSocialIcon, SocialPlatform } from './BrandSocialIcons';
import { LikeButton } from './LikeButton';
import { buildSocialUrl } from '../utils/socialLinks';

export interface PremiumBusinessCardProps {
  id: string;
  name: string;
  accentNamePart?: string;
  description: string;
  imageUrl: string;
  location: string;
  mapQuery?: string;
  phone: string;
  averageRating?: number;
  reviewCount?: number;
  isPremium?: boolean;
  isNew?: boolean;
  youtubeUrl?: string;
  instagramUrl?: string;
  facebookUrl?: string;
  linkedinUrl?: string;
  xUrl?: string;
  telegramUrl?: string;
  whatsappUrl?: string;
  websiteUrl?: string;
  onPressView: (id: string) => void;
  onPressShare?: (id: string) => void;
}

function stripTamilNaduSuffix(raw: string): string {
  return raw
    .replace(/,\s*(TN|Tamil\s*Nadu)\b/gi, '')
    .replace(/\b(TN|Tamil\s*Nadu)\b/gi, '')
    .replace(/,\s*$/, '')
    .trim();
}

function splitBusinessName(
  fullName: string,
  explicitAccent?: string
): { main: string; accent: string } {
  const trimmed = fullName.trim();
  if (explicitAccent && trimmed.endsWith(explicitAccent)) {
    return {
      main: trimmed.slice(0, trimmed.length - explicitAccent.length),
      accent: explicitAccent,
    };
  }
  const camelMatch = trimmed.match(/^([A-Z][a-z]+)([A-Z][A-Za-z0-9]*)$/);
  if (camelMatch) {
    return { main: camelMatch[1], accent: camelMatch[2] };
  }
  const words = trimmed.split(/\s+/);
  if (words.length >= 2) {
    const last = words[words.length - 1];
    return {
      main: `${words.slice(0, -1).join(' ')} `,
      accent: last,
    };
  }
  return { main: trimmed, accent: '' };
}

const MapPinFilledIcon: React.FC<{ size?: number }> = ({ size = 16 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"
      fill="#FF6900"
    />
  </Svg>
);

const PhoneFilledIcon: React.FC<{ size?: number }> = ({ size = 15 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.61 21 3 13.39 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.46.57 3.58a1 1 0 0 1-.25 1.01l-2.2 2.2z"
      fill="#FF6900"
    />
  </Svg>
);

const YouTubeBrandIcon: React.FC<{ size?: number }> = ({ size = 30 }) => (
  <Svg width={size} height={size} viewBox="0 0 36 36" fill="none">
    <Circle cx="18" cy="18" r="18" fill="#FF0000" />
    <Path
      d="M25.6 14.3a2.1 2.1 0 0 0-1.48-1.48C22.81 12.46 18 12.46 18 12.46s-4.81 0-6.12.36a2.1 2.1 0 0 0-1.48 1.48c-.35 1.32-.35 4.06-.35 4.06s0 2.74.35 4.06a2.1 2.1 0 0 0 1.48 1.48c1.31.36 6.12.36 6.12.36s4.81 0 6.12-.36a2.1 2.1 0 0 0 1.48-1.48c.35-1.32.35-4.06.35-4.06s0-2.74-.35-4.06z"
      fill="#FFFFFF"
    />
    <Path d="M16.4 20.85V15.87l4.35 2.49-4.35 2.49z" fill="#FF0000" />
  </Svg>
);

const InstagramBrandIcon: React.FC<{ size?: number }> = ({ size = 30 }) => (
  <Svg width={size} height={size} viewBox="0 0 36 36" fill="none">
    <Defs>
      <LinearGradient id="igGrad" x1="0%" y1="100%" x2="100%" y2="0%">
        <Stop offset="0%" stopColor="#F58529" />
        <Stop offset="35%" stopColor="#DD2A7B" />
        <Stop offset="70%" stopColor="#8134AF" />
        <Stop offset="100%" stopColor="#515BD4" />
      </LinearGradient>
    </Defs>
    <Circle cx="18" cy="18" r="18" fill="url(#igGrad)" />
    <Rect
      x="10.5"
      y="10.5"
      width="15"
      height="15"
      rx="4.2"
      stroke="#FFFFFF"
      strokeWidth="1.9"
    />
    <Circle cx="18" cy="18" r="3.4" stroke="#FFFFFF" strokeWidth="1.9" />
    <Circle cx="22.4" cy="13.6" r="1.05" fill="#FFFFFF" />
  </Svg>
);

const FacebookBrandIcon: React.FC<{ size?: number }> = ({ size = 30 }) => (
  <Svg width={size} height={size} viewBox="0 0 36 36" fill="none">
    <Circle cx="18" cy="18" r="18" fill="#1877F2" />
    <Path
      d="M19.8 27v-8.1h2.7l.4-3.15h-3.1v-2.01c0-.91.25-1.53 1.56-1.53h1.67V9.4c-.29-.04-1.28-.12-2.43-.12-2.4 0-4.05 1.47-4.05 4.16v2.31H13.8v3.15h2.75V27h3.25z"
      fill="#FFFFFF"
    />
  </Svg>
);

const LinkedInBrandIcon: React.FC<{ size?: number }> = ({ size = 30 }) => (
  <Svg width={size} height={size} viewBox="0 0 36 36" fill="none">
    <Circle cx="18" cy="18" r="18" fill="#0A66C2" />
    <Path
      d="M13.2 15.2h-2.7v8.6h2.7v-8.6zm-1.35-4.3a1.57 1.57 0 1 0 0 3.14 1.57 1.57 0 0 0 0-3.14zM25.2 18.85c0-2.66-1.42-3.9-3.32-3.9-1.53 0-2.21.84-2.59 1.43v-1.23h-2.7c.04.8 0 8.65 0 8.65h2.7v-4.83c0-.26.02-.52.1-.7.2-.52.67-1.06 1.46-1.06 1.03 0 1.44.78 1.44 1.93v4.66h2.7v-4.95z"
      fill="#FFFFFF"
    />
  </Svg>
);

const WhatsAppBrandIcon: React.FC<{ size?: number }> = ({ size = 30 }) => (
  <Svg width={size} height={size} viewBox="0 0 36 36" fill="none">
    <Circle cx="18" cy="18" r="18" fill="#25D366" />
    <Path
      d="M24.6 11.4A9.2 9.2 0 0 0 10.1 22.5L9 27l4.6-1.2a9.2 9.2 0 0 0 11-14.4zm-6.6 14.3a7.6 7.6 0 0 1-3.9-1.1l-.3-.2-2.7.7.7-2.6-.2-.3a7.6 7.6 0 1 1 6.4 3.5zm4.2-5.7c-.2-.1-1.4-.7-1.6-.8-.2-.1-.4-.1-.5.1-.2.2-.6.8-.7.9-.1.2-.3.2-.5.1-.2-.1-1-.4-1.9-1.2-.7-.6-1.2-1.4-1.3-1.6-.1-.2 0-.4.1-.5l.4-.4c.1-.1.2-.3.3-.4.1-.2 0-.3 0-.4 0-.1-.5-1.3-.7-1.8-.2-.5-.4-.4-.5-.4h-.5c-.2 0-.4.1-.7.3-.2.2-.9.9-.9 2.1s.9 2.4 1 2.6c.1.2 1.8 2.8 4.4 3.9.6.3 1.1.4 1.5.5.6.2 1.2.2 1.6.1.5-.1 1.4-.6 1.6-1.1.2-.6.2-1 .1-1.1-.1-.1-.2-.2-.5-.3z"
      fill="#FFFFFF"
    />
  </Svg>
);

const XBrandIcon: React.FC<{ size?: number }> = ({ size = 30 }) => (
  <Svg width={size} height={size} viewBox="0 0 36 36" fill="none">
    <Circle cx="18" cy="18" r="18" fill="#080808" />
    <Path
      d="M19.55 16.67L24.8 10.6h-1.24l-4.56 5.27-3.64-5.27H11.2l5.5 7.98-5.5 6.37h1.24l4.81-5.57 3.84 5.57h4.18l-5.72-8.28zm-1.7 1.97l-.55-.79-4.43-6.31h1.9l3.57 5.09.56.79 4.64 6.62h-1.9l-3.79-5.4z"
      fill="#FFFFFF"
    />
  </Svg>
);

export const PremiumBusinessCard: React.FC<PremiumBusinessCardProps> = React.memo(({
  id,
  name,
  accentNamePart,
  description,
  imageUrl,
  location,
  mapQuery,
  phone,
  averageRating = 0,
  reviewCount = 0,
  isPremium: _isPremium = true,
  isNew = false,
  youtubeUrl,
  instagramUrl,
  facebookUrl,
  linkedinUrl,
  xUrl,
  telegramUrl,
  whatsappUrl,
  websiteUrl,
  onPressView,
  onPressShare,
}) => {
  const { width } = useWindowDimensions();
  const isVerySmall = width < 360;
  const isCompact = width < 560;
  const [scaleAnim] = useState(() => new Animated.Value(1));
  const [hovered, setHovered] = useState(false);

  const cleanLocation = stripTamilNaduSuffix(location) || 'Udumalpet';
  const nameParts = splitBusinessName(name, accentNamePart);

  const animateBtn = (toValue: number) => {
    Animated.spring(scaleAnim, {
      toValue,
      useNativeDriver: true,
      speed: 28,
      bounciness: 6,
    }).start();
  };

  const openExternal = (url?: string) => {
    if (!url) return;
    const normalized = url.startsWith('http') ? url : `https://${url}`;
    Linking.openURL(normalized).catch(() => {});
  };

  const handleCall = () => {
    const cleaned = phone.replace(/[^+\d]/g, '');
    if (!cleaned) return;
    Linking.openURL(`tel:${cleaned}`).catch(() => {});
  };

  const handleMap = () => {
    const query = encodeURIComponent(mapQuery || cleanLocation);
    Linking.openURL(
      `https://www.google.com/maps/search/?api=1&query=${query}`
    ).catch(() => {});
  };

  const iconSize = isCompact ? 26 : 30;

  return (
    <View style={[styles.card, isCompact && styles.cardCompact]}>
      {/* Decorative soft orange gradient diagonal streaks at top-right */}
      <View pointerEvents="none" style={styles.decorWrap}>
        <Svg width={96} height={72} viewBox="0 0 96 72" fill="none">
          <Defs>
            <LinearGradient id="streakGrad" x1="0%" y1="100%" x2="100%" y2="0%">
              <Stop offset="0%" stopColor="#FFEDD5" stopOpacity="0.1" />
              <Stop offset="100%" stopColor="#FB923C" stopOpacity="0.45" />
            </LinearGradient>
          </Defs>
          <Path
            d="M42 64L84 6c3-4 9 0 6 5L48 69c-3 4-9 0-6-5z"
            fill="url(#streakGrad)"
          />
          <Path
            d="M18 48L52 2c3-4 8 0 5 4L23 52c-3 4-8 0-5-4z"
            fill="url(#streakGrad)"
          />
        </Svg>
      </View>

      {/* Left Section: Business Image (clean, rounded, no website overlay) */}
      <Image
        source={{ uri: imageUrl }}
        style={[
          styles.image,
          isCompact && styles.imageCompact,
          isVerySmall && styles.imageVerySmall,
        ]}
        resizeMode="cover"
      />

      {/* Right Section: Business Information */}
      <View style={styles.rightSection}>
        {/* Header Row: Business Name + Dedicated Like Button (never overlaps text) */}
        <View style={styles.headerRow}>
          <Text
            style={[
              styles.businessName,
              styles.businessNameFlex,
              isCompact && styles.businessNameCompact,
              isVerySmall && styles.businessNameVerySmall,
            ]}
            numberOfLines={2}
          >
            <Text style={styles.businessNameMain}>{nameParts.main}</Text>
            {nameParts.accent ? (
              <Text style={styles.businessNameAccent}>{nameParts.accent}</Text>
            ) : null}
          </Text>
          <View style={styles.likeActionWrap}>
            <LikeButton cardId={id} cardType="business" variant="corner" toggleable />
          </View>
        </View>

        {/* 3. Rating Badge + Business Description */}
        <View style={styles.ratingRow}>
          <Star size={13} color="#F59E0B" fill={reviewCount > 0 ? '#F59E0B' : 'transparent'} />
          <Text style={styles.ratingValue}>
            {reviewCount > 0 ? Number(averageRating).toFixed(1) : '0.0'}
          </Text>
          <Text style={styles.ratingCount}>
            ({reviewCount} {reviewCount === 1 ? 'review' : 'reviews'})
          </Text>
          {isNew ? (
            <View style={styles.newBadge}>
              <Text style={styles.newBadgeText}>NEW</Text>
            </View>
          ) : null}
        </View>

        <Text
          style={[styles.description, isCompact && styles.descriptionCompact]}
        >
          {description}
        </Text>

        {/* 4. Original Social Media Brand Icons (ONLY selected platforms) */}
        {(() => {
          const candidates: { platform: SocialPlatform; raw?: string; label: string }[] = [
            { platform: 'whatsapp', raw: whatsappUrl, label: 'WhatsApp' },
            { platform: 'instagram', raw: instagramUrl, label: 'Instagram' },
            { platform: 'telegram', raw: telegramUrl, label: 'Telegram' },
            { platform: 'linkedin', raw: linkedinUrl, label: 'LinkedIn' },
            { platform: 'youtube', raw: youtubeUrl, label: 'YouTube' },
            { platform: 'facebook', raw: facebookUrl, label: 'Facebook' },
            { platform: 'x', raw: xUrl, label: 'X' },
            { platform: 'website', raw: websiteUrl, label: 'Website' },
          ];
          const validSocials = candidates
            .map((c) => {
              const built = buildSocialUrl(c.platform, c.raw);
              return built.valid && built.url ? { ...c, url: built.url } : null;
            })
            .filter((item): item is { platform: SocialPlatform; raw?: string; label: string; url: string } => Boolean(item));

          if (validSocials.length === 0) return null;

          return (
            <View style={styles.socialRow}>
              {validSocials.map((s) => (
                <TouchableOpacity
                  key={s.platform}
                  onPress={() => openExternal(s.url)}
                  activeOpacity={0.8}
                  accessibilityLabel={s.label}
                >
                  {s.platform === 'whatsapp' ? (
                    <WhatsAppBrandIcon size={iconSize} />
                  ) : s.platform === 'youtube' ? (
                    <YouTubeBrandIcon size={iconSize} />
                  ) : s.platform === 'instagram' ? (
                    <InstagramBrandIcon size={iconSize} />
                  ) : s.platform === 'facebook' ? (
                    <FacebookBrandIcon size={iconSize} />
                  ) : s.platform === 'linkedin' ? (
                    <LinkedInBrandIcon size={iconSize} />
                  ) : s.platform === 'x' ? (
                    <XBrandIcon size={iconSize} />
                  ) : (
                    <BrandSocialIcon platform={s.platform} size={iconSize} />
                  )}
                </TouchableOpacity>
              ))}
            </View>
          );
        })()}

        {/* 5. Bottom Row: Location + Clickable Phone + Compact View Button */}
        <View style={[styles.bottomRow, isCompact && styles.bottomRowCompact]}>
          <View style={styles.metaGroup}>
            <TouchableOpacity
              onPress={handleMap}
              activeOpacity={0.75}
              style={styles.metaItem}
            >
              <MapPinFilledIcon size={15} />
              <Text style={styles.locationText} numberOfLines={1}>
                {cleanLocation}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleCall}
              activeOpacity={0.75}
              style={styles.metaItem}
            >
              <PhoneFilledIcon size={14} />
              <Text style={styles.phoneText} numberOfLines={1}>
                {phone}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Compact Share + Orange Gradient View Button */}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            {onPressShare ? (
              <TouchableOpacity
                onPress={() => onPressShare(id)}
                activeOpacity={0.8}
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 17,
                  backgroundColor: '#FFF7ED',
                  borderWidth: 1,
                  borderColor: '#FED7AA',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
                accessibilityLabel={`Share ${name}`}
              >
                <Share2 size={15} color={COLORS.primary} />
              </TouchableOpacity>
            ) : null}
            <Animated.View
              style={[
                styles.viewBtnOuter,
                { transform: [{ scale: scaleAnim }] },
              ]}
            >
            <Pressable
              onPress={() => onPressView(id)}
              onPressIn={() => animateBtn(0.95)}
              onPressOut={() => animateBtn(hovered ? 1.03 : 1)}
              onHoverIn={() => {
                setHovered(true);
                animateBtn(1.03);
              }}
              onHoverOut={() => {
                setHovered(false);
                animateBtn(1);
              }}
              style={styles.viewBtnPressable}
              accessibilityRole="button"
              accessibilityLabel={`View ${name}`}
            >
              <Svg
                width="100%"
                height="100%"
                style={StyleSheet.absoluteFill}
                preserveAspectRatio="none"
              >
                <Defs>
                  <LinearGradient
                    id="viewBtnGrad"
                    x1="0%"
                    y1="0%"
                    x2="100%"
                    y2="100%"
                  >
                    <Stop offset="0%" stopColor="#FF8A00" />
                    <Stop offset="100%" stopColor="#FF5500" />
                  </LinearGradient>
                </Defs>
                <Rect
                  x="0"
                  y="0"
                  width="100%"
                  height="100%"
                  rx="16"
                  fill="url(#viewBtnGrad)"
                />
              </Svg>
              <View style={styles.viewBtnContent}>
                <Eye size={13} color="#FFFFFF" strokeWidth={2.4} />
                <Text style={styles.viewBtnText} numberOfLines={1}>View</Text>
                <ChevronRight size={13} color="#FFFFFF" strokeWidth={2.6} />
              </View>
            </Pressable>
          </Animated.View>
          </View>
        </View>
      </View>
    </View>
  );
});
PremiumBusinessCard.displayName = 'PremiumBusinessCard';

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 14,
    gap: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#F3F4F6',
    overflow: 'hidden',
    position: 'relative',
    ...SHADOWS.card,
  },
  cardCompact: {
    padding: 12,
    gap: 12,
    borderRadius: 20,
    alignItems: 'flex-start',
  },
  decorWrap: {
    position: 'absolute',
    top: 0,
    right: 0,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  businessNameFlex: {
    flex: 1,
    minWidth: 0,
  },
  likeActionWrap: {
    flexShrink: 0,
    alignSelf: 'flex-start',
    paddingTop: 1,
  },
  image: {
    width: 112,
    height: 112,
    borderRadius: 56,
    borderWidth: 2,
    borderColor: '#FED7AA',
    backgroundColor: COLORS.borderLight,
  },
  imageCompact: {
    width: 96,
    height: 96,
    borderRadius: 48,
  },
  imageVerySmall: {
    width: 82,
    height: 82,
    borderRadius: 41,
  },
  rightSection: {
    flex: 1,
    minWidth: 0,
    gap: 6,
  },
  premiumBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  premiumText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#111827',
  },
  businessName: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.4,
    marginTop: 1,
  },
  businessNameCompact: {
    fontSize: 17.5,
  },
  businessNameVerySmall: {
    fontSize: 15.5,
  },
  businessNameMain: {
    color: '#080808',
  },
  businessNameAccent: {
    color: '#FF6900',
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: -1,
    marginBottom: 2,
  },
  ratingValue: {
    fontSize: 12,
    fontWeight: '800',
    color: '#B45309',
  },
  ratingCount: {
    fontSize: 11.5,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  newBadge: {
    marginLeft: 6,
    backgroundColor: '#FFF7ED',
    borderColor: '#FF6B00',
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 1,
  },
  newBadgeText: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#EA580C',
    letterSpacing: 0.4,
  },
  description: {
    fontSize: 13.5,
    fontWeight: '500',
    color: '#4B5563',
    lineHeight: 19,
  },
  descriptionCompact: {
    fontSize: 12,
    lineHeight: 17,
  },
  socialRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 2,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginTop: 4,
    flexWrap: 'wrap',
  },
  bottomRowCompact: {
    alignItems: 'flex-start',
    gap: 8,
  },
  metaGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 10,
    flex: 1,
    minWidth: 0,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    flexShrink: 1,
    minWidth: 0,
  },
  locationText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#080808',
    flexShrink: 1,
  },
  phoneText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#080808',
    flexShrink: 1,
  },
  viewBtnOuter: {
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#FF6900',
    flexShrink: 0,
    minWidth: 84,
    minHeight: 36,
    ...SHADOWS.subtle,
  },
  viewBtnPressable: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    minHeight: 36,
    minWidth: 84,
    justifyContent: 'center',
    alignItems: 'center',
  },
  viewBtnContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  viewBtnText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
});
