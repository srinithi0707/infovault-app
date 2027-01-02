import React from 'react';
import {
  Image,
  Linking,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  BadgeCheck,
  MapPin,
  Navigation,
  Phone,
  ShieldAlert,
} from 'lucide-react-native';
import {
  formatDistance,
  NearbyProviderResult,
} from '../services/nearbyService';
import { COLORS, RADIUS, SHADOWS } from '../theme/theme';
import { WhatsAppWhiteIcon } from './BrandSocialIcons';
import { FacebookIcon, InstagramIcon } from './SocialIcons';

interface NearbyProviderCardProps {
  provider: NearbyProviderResult;
  isEmergency?: boolean;
  onPressView: (provider: NearbyProviderResult) => void;
}

export const NearbyProviderCard: React.FC<NearbyProviderCardProps> = ({
  provider,
  isEmergency = false,
  onPressView,
}) => {
  const handleCall = () => {
    const cleaned = provider.phone.replace(/[^+\d]/g, '');
    Linking.openURL(`tel:${cleaned}`).catch(() => {});
  };

  const handleWhatsApp = () => {
    if (!provider.whatsapp) return;
    const cleaned = provider.whatsapp.replace(/[^\d]/g, '');
    Linking.openURL(`https://wa.me/${cleaned}`).catch(() => {});
  };

  const handleDirections = () => {
    const url = Platform.select({
      ios: `https://maps.apple.com/?daddr=${provider.latitude},${provider.longitude}`,
      default: `https://www.google.com/maps/dir/?api=1&destination=${provider.latitude},${provider.longitude}`,
    });
    if (url) {
      Linking.openURL(url).catch(() => {});
    }
  };

  const distanceLabel =
    provider.distanceKm >= 0 ? formatDistance(provider.distanceKm) : null;

  if (isEmergency) {
    return (
      <View style={[styles.card, styles.emergencyCard]}>
        <View style={styles.emergencyTop}>
          <View style={styles.emergencyBadgeRow}>
            <ShieldAlert size={14} color={COLORS.badgeRed} strokeWidth={2.4} />
            <Text style={styles.emergencyCategoryText}>
              {provider.categoryLabel}
            </Text>
            {provider.verified && (
              <View style={styles.verifiedPill}>
                <BadgeCheck size={12} color={COLORS.success} />
                <Text style={styles.verifiedText}>Verified</Text>
              </View>
            )}
          </View>

          {distanceLabel ? (
            <View style={styles.distanceBadge}>
              <Text style={styles.distanceBadgeText}>{distanceLabel}</Text>
            </View>
          ) : null}
        </View>

        <View style={styles.emergencyBody}>
          <Image
            source={{ uri: provider.imageUrl }}
            style={styles.emergencyImg}
            resizeMode="cover"
          />
          <View style={styles.emergencyInfo}>
            <Text style={styles.name} numberOfLines={2}>
              {provider.name}
            </Text>
            <Text style={styles.description} numberOfLines={2}>
              {provider.shortDescription}
            </Text>
            <View style={styles.locInline}>
              <MapPin size={12} color={COLORS.primary} />
              <Text style={styles.locInlineText} numberOfLines={1}>
                {provider.area}, {provider.district}
              </Text>
            </View>
            <View style={styles.phoneInline}>
              <Phone size={12} color={COLORS.textPrimary} />
              <Text style={styles.phoneInlineText}>{provider.phone}</Text>
            </View>
          </View>
        </View>

        <View style={styles.emergencyActions}>
          <TouchableOpacity
            onPress={handleCall}
            activeOpacity={0.85}
            style={styles.emergencyCallBtn}
          >
            <Phone size={15} color={COLORS.textInverse} />
            <Text style={styles.emergencyCallText}>Call Now</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleDirections}
            activeOpacity={0.85}
            style={styles.directionsBtn}
          >
            <Navigation size={14} color={COLORS.textPrimary} />
            <Text style={styles.directionsText}>Directions</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => onPressView(provider)}
            activeOpacity={0.85}
            style={styles.viewBtn}
          >
            <Text style={styles.viewBtnText}>
              {provider.ePageSlug ? 'E-Page' : 'View'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        {/* LEFT: Provider profile image */}
        <Image
          source={{ uri: provider.imageUrl }}
          style={styles.image}
          resizeMode="cover"
        />

        {/* MIDDLE: Business name, category, short description, verified */}
        <View style={styles.middle}>
          <View style={styles.nameRow}>
            <Text style={styles.name} numberOfLines={1}>
              {provider.name}
            </Text>
            {provider.verified && (
              <BadgeCheck size={15} color={COLORS.success} strokeWidth={2.4} />
            )}
          </View>

          <View style={styles.categoryBadge}>
            <Text style={styles.categoryText} numberOfLines={1}>
              {provider.categoryLabel}
            </Text>
          </View>

          <Text style={styles.description} numberOfLines={2}>
            {provider.shortDescription}
          </Text>
        </View>

        {/* RIGHT: Distance, area name, orange View button */}
        <View style={styles.right}>
          {distanceLabel ? (
            <View style={styles.distancePill}>
              <Text style={styles.distanceText}>{distanceLabel}</Text>
            </View>
          ) : null}

          <View style={styles.locationWrap}>
            <MapPin size={12} color={COLORS.primary} strokeWidth={2.3} />
            <Text style={styles.locationArea} numberOfLines={1}>
              {provider.area}
            </Text>
          </View>

          <TouchableOpacity
            onPress={() => onPressView(provider)}
            activeOpacity={0.85}
            style={styles.viewBtn}
          >
            <Text style={styles.viewBtnText}>
              {provider.ePageSlug ? 'E-Page' : 'View'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* BELOW DETAILS: Phone, WhatsApp, Directions, Social icons */}
      <View style={styles.bottomRow}>
        <TouchableOpacity
          onPress={handleCall}
          activeOpacity={0.75}
          style={styles.actionChip}
        >
          <Phone size={12} color={COLORS.primary} strokeWidth={2.4} />
          <Text style={styles.actionChipText} numberOfLines={1}>
            {provider.phone}
          </Text>
        </TouchableOpacity>

        <View style={styles.rightActionIcons}>
          {provider.whatsapp && (
            <TouchableOpacity
              onPress={handleWhatsApp}
              style={[styles.iconActionBtn, { backgroundColor: '#25D366', borderColor: '#25D366' }]}
              accessibilityLabel="WhatsApp"
            >
              <WhatsAppWhiteIcon size={15} />
            </TouchableOpacity>
          )}

          <TouchableOpacity
            onPress={handleDirections}
            style={styles.directionsChip}
            accessibilityLabel="Get Directions"
          >
            <Navigation size={12} color={COLORS.textPrimary} strokeWidth={2.3} />
            <Text style={styles.directionsChipText}>Directions</Text>
          </TouchableOpacity>

          {provider.instagram && (
            <TouchableOpacity
              onPress={() =>
                Linking.openURL(
                  `https://instagram.com/${provider.instagram}`
                ).catch(() => {})
              }
              style={styles.iconActionBtn}
              accessibilityLabel="Instagram"
            >
              <InstagramIcon size={13} color={COLORS.textPrimary} />
            </TouchableOpacity>
          )}

          {provider.facebook && (
            <TouchableOpacity
              onPress={() =>
                Linking.openURL(
                  `https://facebook.com/${provider.facebook}`
                ).catch(() => {})
              }
              style={styles.iconActionBtn}
              accessibilityLabel="Facebook"
            >
              <FacebookIcon size={13} color={COLORS.textPrimary} />
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 11,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 10,
    ...SHADOWS.subtle,
  },
  emergencyCard: {
    borderColor: '#FCA5A5',
    borderWidth: 1.2,
  },
  emergencyTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  emergencyBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  emergencyCategoryText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.badgeRed,
  },
  verifiedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: RADIUS.pill,
  },
  verifiedText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.success,
  },
  distanceBadge: {
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: RADIUS.pill,
  },
  distanceBadgeText: {
    color: COLORS.primary,
    fontSize: 11.5,
    fontWeight: '800',
  },
  emergencyBody: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
  },
  emergencyImg: {
    width: 70,
    height: 70,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.borderLight,
  },
  emergencyInfo: {
    flex: 1,
    gap: 3,
  },
  locInline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  locInlineText: {
    fontSize: 11.5,
    color: COLORS.textSecondary,
    fontWeight: '600',
    flex: 1,
  },
  phoneInline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  phoneInlineText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  emergencyActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
  },
  emergencyCallBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.badgeRed,
    paddingVertical: 9,
    borderRadius: RADIUS.pill,
  },
  emergencyCallText: {
    color: COLORS.textInverse,
    fontSize: 12.5,
    fontWeight: '800',
  },
  directionsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
  },
  directionsText: {
    color: COLORS.textPrimary,
    fontSize: 12,
    fontWeight: '700',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  image: {
    width: 74,
    height: 78,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.borderLight,
  },
  middle: {
    flex: 1,
    gap: 4,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  name: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.textPrimary,
    flexShrink: 1,
  },
  categoryBadge: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: RADIUS.sm,
  },
  categoryText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: COLORS.primary,
  },
  description: {
    fontSize: 11.5,
    color: COLORS.textSecondary,
    lineHeight: 15,
  },
  right: {
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    minHeight: 78,
    flexShrink: 0,
    gap: 6,
    maxWidth: 124,
  },
  distancePill: {
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: RADIUS.pill,
  },
  distanceText: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.primary,
  },
  locationWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  locationArea: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  viewBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 14,
    paddingVertical: 8,
    minHeight: 34,
    minWidth: 74,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  viewBtnText: {
    color: COLORS.textInverse,
    fontSize: 12,
    fontWeight: '800',
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
    gap: 8,
  },
  actionChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    flexShrink: 1,
  },
  actionChipText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  rightActionIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  iconActionBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  directionsChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
  },
  directionsChipText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
});
