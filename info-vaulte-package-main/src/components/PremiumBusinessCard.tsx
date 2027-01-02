import React, { useState } from 'react';
import {
  Alert,
  Animated,
  Image,
  Linking,
  Platform,
  Pressable,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import { Eye, Share2, Star } from 'lucide-react-native';
import Svg, {
  Defs,
  LinearGradient,
  Path,
  Rect,
  Stop,
} from 'react-native-svg';
import { COLORS, SHADOWS } from '../theme/theme';
import { LikeButton } from './LikeButton';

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
  isPremium = false,
  isNew = false,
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

  const handleShare = async () => {
    if (onPressShare) {
      onPressShare(id);
      return;
    }
    const shareUrl = `https://app.infovaulte.in/?business=${encodeURIComponent(id)}`;
    const shareText = `${name} — ${cleanLocation}\n${description}\n${shareUrl}`;
    try {
      if (Platform.OS === 'web' && typeof navigator !== 'undefined') {
        if (typeof navigator.share === 'function') {
          await navigator.share({
            title: name,
            text: `${name} (${cleanLocation})`,
            url: shareUrl,
          });
          return;
        }
        if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(shareUrl);
          Alert.alert('Copied', 'Business profile link copied to clipboard.');
          return;
        }
      }
      await Share.share({
        title: name,
        message: shareText,
        url: shareUrl,
      });
    } catch {
      // User cancelled share or clipboard unavailable
    }
  };

  return (
    <Pressable
      onPress={() => onPressView(id)}
      style={[styles.card, isCompact && styles.cardCompact]}
      accessibilityRole="button"
      accessibilityLabel={`Open ${name} details`}
    >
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

      {/* Left Section: Business Image */}
      <TouchableOpacity
        onPress={() => onPressView(id)}
        activeOpacity={0.85}
        style={{ alignItems: 'center', gap: 5 }}
      >
        <Image
          source={{ uri: imageUrl }}
          style={[
            styles.image,
            isCompact && styles.imageCompact,
            isVerySmall && styles.imageVerySmall,
          ]}
          resizeMode="cover"
        />
      </TouchableOpacity>

      {/* Right Section: Business Information */}
      <View style={styles.rightSection}>
        {/* Header Row: Business Name */}
        <View style={styles.headerRow}>
          <TouchableOpacity
            onPress={() => onPressView(id)}
            activeOpacity={0.8}
            style={styles.businessNameFlex}
          >
            <Text
              style={[
                styles.businessName,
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
          </TouchableOpacity>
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
          {isPremium ? (
            <View
              style={{
                backgroundColor: '#111827',
                paddingHorizontal: 7,
                paddingVertical: 2,
                borderRadius: 999,
              }}
            >
              <Text style={{ color: '#FBBF24', fontSize: 10, fontWeight: '800', letterSpacing: 0.3 }}>
                PREMIUM
              </Text>
            </View>
          ) : null}
          {isNew ? (
            <View style={styles.newBadge}>
              <Text style={styles.newBadgeText}>NEW</Text>
            </View>
          ) : null}
        </View>

        <Text
          style={[styles.description, isCompact && styles.descriptionCompact]}
          numberOfLines={3}
        >
          {description}
        </Text>

        {/* 4. Separate Location & Call Action Pills */}
        <View style={styles.metaGroup}>
          {(cleanLocation || mapQuery) ? (
            <TouchableOpacity
              onPress={handleMap}
              activeOpacity={0.75}
              style={styles.actionPillBtn}
              accessibilityRole="button"
              accessibilityLabel={`Open ${name} location in Google Maps`}
            >
              <MapPinFilledIcon size={14} />
              <Text style={styles.locationText} numberOfLines={1}>
                {cleanLocation || 'Location'}
              </Text>
            </TouchableOpacity>
          ) : null}

          {phone && phone.trim() ? (
            <TouchableOpacity
              onPress={handleCall}
              activeOpacity={0.75}
              style={styles.actionPillBtn}
              accessibilityRole="button"
              accessibilityLabel={`Call ${name}`}
            >
              <PhoneFilledIcon size={13} />
              <Text style={styles.phoneText} numberOfLines={1}>
                Call
              </Text>
            </TouchableOpacity>
          ) : null}
        </View>

        {/* 5. Bottom Row: Like + Compact Share on left, Prominent View pushed right */}
        <View style={[styles.bottomRow, isCompact && styles.bottomRowCompact]}>
          <View style={styles.bottomLeftActions}>
            <LikeButton
              cardId={id}
              cardType="business"
              variant="corner"
              inline
              toggleable
            />
            <TouchableOpacity
              onPress={handleShare}
              activeOpacity={0.8}
              style={styles.shareOutlineBtn}
              accessibilityRole="button"
              accessibilityLabel={`Share ${name}`}
            >
              <Share2 size={12} color="#FF6900" strokeWidth={2.4} />
              <Text style={styles.shareOutlineText} numberOfLines={1}>
                Share
              </Text>
            </TouchableOpacity>
          </View>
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
              accessibilityLabel={`View ${name} details`}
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
                  rx="17"
                  fill="url(#viewBtnGrad)"
                />
              </Svg>
              <View style={styles.viewBtnContent}>
                <Eye size={15} color="#FFFFFF" strokeWidth={2.4} />
                <Text style={styles.viewBtnText} numberOfLines={1}>View</Text>
              </View>
            </Pressable>
          </Animated.View>
        </View>
      </View>
    </Pressable>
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
    flexWrap: 'nowrap',
    gap: 8,
    marginTop: 2,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    gap: 12,
    marginTop: 6,
    flexWrap: 'wrap',
  },
  bottomRowCompact: {
    alignItems: 'center',
    gap: 10,
  },
  bottomLeftActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flexShrink: 0,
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
  actionPillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: '#FFF7ED',
    borderWidth: 1,
    borderColor: '#FED7AA',
    flexShrink: 1,
    minWidth: 0,
  },
  shareOutlineBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 4,
    minHeight: 28,
    borderRadius: 14,
    borderWidth: 1.2,
    borderColor: '#FF6900',
    backgroundColor: '#FFFFFF',
  },
  shareOutlineText: {
    color: '#FF6900',
    fontSize: 11.5,
    fontWeight: '800',
  },
  viewBtnOuter: {
    borderRadius: 17,
    overflow: 'hidden',
    backgroundColor: '#FF6900',
    flexShrink: 0,
    marginLeft: 'auto',
    minWidth: 88,
    minHeight: 34,
  },
  viewBtnPressable: {
    paddingHorizontal: 16,
    paddingVertical: 7,
    minHeight: 34,
    minWidth: 88,
    justifyContent: 'center',
    alignItems: 'center',
  },
  viewBtnContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  viewBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
});
