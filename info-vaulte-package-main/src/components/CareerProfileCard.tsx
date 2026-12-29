import React from 'react';
import {
  Linking,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  Edit3,
  MapPin,
  Share2,
  Star,
  Trash2,
} from 'lucide-react-native';
import { API_BASE_URL } from '../config/api';
import { CareerProfile } from '../data/careerProfiles';
import { COLORS, RADIUS, SHADOWS } from '../theme/theme';
import { buildSocialUrl } from '../utils/socialLinks';
import { BrandSocialIcon, SocialPlatform } from './BrandSocialIcons';
import { LikeButton } from './LikeButton';
import { LocalImage } from './LocalImage';

interface CareerProfileCardProps {
  profile: CareerProfile;
  isOwner: boolean;
  isFeatured?: boolean;
  onPressViewProfile: (profile: CareerProfile) => void;
  onPressEdit?: (profile: CareerProfile) => void;
  onPressDelete?: (profile: CareerProfile) => void;
}

export const CareerProfileCard: React.FC<CareerProfileCardProps> = React.memo(({
  profile,
  isOwner,
  isFeatured = false,
  onPressViewProfile,
  onPressEdit,
  onPressDelete,
}) => {
  return (
    <View style={styles.card}>
      <View style={styles.topRightLikeWrap}>
        <LikeButton
          cardId={profile.id}
          cardType="career_profile"
          variant="corner"
          toggleable
        />
      </View>

      <View style={styles.mainRow}>
        {/* LEFT: Professional profile image */}
        <LocalImage
          uri={profile.imageUrl}
          style={styles.avatar}
          resizeMode="cover"
          fallback={
            <View
              style={[
                styles.avatar,
                {
                  backgroundColor: COLORS.primaryLight,
                  alignItems: 'center',
                  justifyContent: 'center',
                },
              ]}
            >
              <Text style={{ fontSize: 20, fontWeight: '800', color: COLORS.primary }}>
                {(profile.fullName || 'U').charAt(0).toUpperCase()}
              </Text>
            </View>
          }
        />

        {/* MIDDLE: Name, profession, qualification, experience, skills, location */}
        <View style={styles.middle}>
          <Text style={styles.fullName} numberOfLines={1}>
            {profile.fullName}
          </Text>
          <Text style={styles.profession} numberOfLines={1}>
            {profile.profession}
          </Text>
          <Text style={styles.metaText} numberOfLines={1}>
            {profile.qualification} • {profile.experienceLabel}
          </Text>

          <View style={styles.skillsRow}>
            {profile.mainSkills.slice(0, 3).map((skill) => (
              <View key={skill} style={styles.skillChip}>
                <Text style={styles.skillChipText}>{skill}</Text>
              </View>
            ))}
          </View>

          <View style={styles.locationRow}>
            <MapPin size={12} color={COLORS.primary} strokeWidth={2.3} />
            <Text style={styles.locationText} numberOfLines={1}>
              {profile.preferredLocation}
            </Text>
          </View>
          <View style={styles.ratingRow}>
            <Star
              size={12}
              color="#F59E0B"
              fill={(profile.reviewCount ?? 0) > 0 ? '#F59E0B' : 'transparent'}
            />
            <Text style={styles.ratingValue}>
              {(profile.reviewCount ?? 0) > 0
                ? Number(profile.averageRating ?? 0).toFixed(1)
                : '0.0'}
            </Text>
            <Text style={styles.ratingCount}>
              ({profile.reviewCount ?? 0}{' '}
              {(profile.reviewCount ?? 0) === 1 ? 'review' : 'reviews'})
            </Text>
          </View>
        </View>
      </View>

      {/* BELOW: Social icons + View Profile button (+ owner Edit/Delete) */}
      <View style={styles.footerRow}>
        <View style={styles.socialRow}>
          {(() => {
            const candidates: { platform: SocialPlatform; raw?: string; label: string }[] = [
              { platform: 'instagram', raw: profile.instagram, label: 'Instagram' },
              { platform: 'telegram', raw: profile.telegram, label: 'Telegram' },
              { platform: 'linkedin', raw: profile.linkedin, label: 'LinkedIn' },
              { platform: 'youtube', raw: profile.youtube, label: 'YouTube' },
              { platform: 'facebook', raw: profile.facebook, label: 'Facebook' },
              { platform: 'x', raw: profile.x, label: 'X' },
              { platform: 'website', raw: profile.website || profile.portfolioUrl, label: 'Website' },
              {
                platform: 'whatsapp',
                raw:
                  profile.whatsapp && (profile.showWhatsapp ?? profile.showContactPublicly)
                    ? profile.whatsapp
                    : undefined,
                label: 'WhatsApp',
              },
            ];
            return candidates
              .map((c) => {
                const built = buildSocialUrl(c.platform, c.raw);
                if (!built.valid || !built.url) return null;
                return (
                  <TouchableOpacity
                    key={c.platform}
                    onPress={() => Linking.openURL(built.url).catch(() => {})}
                    style={styles.socialBtn}
                    accessibilityLabel={c.label}
                  >
                    <BrandSocialIcon platform={c.platform} size={14} />
                  </TouchableOpacity>
                );
              })
              .filter(Boolean);
          })()}
        </View>

        <View style={styles.rightActions}>
          {isOwner && onPressEdit && (
            <TouchableOpacity
              onPress={() => onPressEdit(profile)}
              style={styles.ownerBtn}
              accessibilityLabel="Edit Profile"
            >
              <Edit3 size={14} color={COLORS.textPrimary} />
            </TouchableOpacity>
          )}
          {isOwner && onPressDelete && (
            <TouchableOpacity
              onPress={() => onPressDelete(profile)}
              style={styles.ownerBtn}
              accessibilityLabel="Delete Profile"
            >
              <Trash2 size={14} color={COLORS.badgeRed} />
            </TouchableOpacity>
          )}
          <TouchableOpacity
            onPress={() => {
              const encodedId = encodeURIComponent(profile.id);
              const webUrl = `${API_BASE_URL}/portfolio/${encodedId}`;
              const deepLink = `infovault://portfolio/${encodedId}`;
              void Share.share({
                title: `${profile.fullName} — InfoVault Portfolio`,
                message: `${profile.fullName} (${profile.profession}) • ${profile.preferredLocation}\n\nView Portfolio: ${webUrl}\nOpen in InfoVault: ${deepLink}`,
                url: webUrl,
              }).catch(() => {});
            }}
            activeOpacity={0.8}
            style={styles.shareBtn}
            accessibilityLabel="Share Portfolio"
          >
            <Share2 size={14} color={COLORS.primary} strokeWidth={2.2} />
            <Text style={styles.shareBtnText}>Share</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => onPressViewProfile(profile)}
            activeOpacity={0.85}
            style={styles.viewBtn}
          >
            <Text style={styles.viewBtnText} numberOfLines={1}>View Profile</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
});
CareerProfileCard.displayName = 'CareerProfileCard';

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 10,
    position: 'relative',
    ...SHADOWS.subtle,
  },
  topRightLikeWrap: {
    position: 'absolute',
    top: 10,
    right: 10,
    zIndex: 5,
  },
  vipCard: {
    borderColor: COLORS.primary,
    borderWidth: 1.5,
  },
  vipBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  vipBadgeText: {
    color: COLORS.primary,
    fontSize: 10,
    fontWeight: '800',
  },
  mainRow: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  avatar: {
    width: 74,
    height: 74,
    borderRadius: 37,
    borderWidth: 2,
    borderColor: '#FED7AA',
    backgroundColor: COLORS.borderLight,
  },
  middle: {
    flex: 1,
    gap: 3,
  },
  fullName: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.textPrimary,
    paddingRight: 64,
  },
  profession: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
  },
  metaText: {
    fontSize: 11.5,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  skillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 5,
    marginTop: 2,
  },
  skillChip: {
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: RADIUS.sm,
  },
  skillChipText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.primaryDark,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  locationText: {
    fontSize: 11.5,
    fontWeight: '600',
    color: COLORS.textMuted,
    flex: 1,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  ratingValue: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#B45309',
  },
  ratingCount: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
    gap: 8,
  },
  socialRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    flex: 1,
    minWidth: 0,
    gap: 6,
  },
  socialBtn: {
    width: 27,
    height: 27,
    borderRadius: 14,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 0,
    gap: 6,
  },
  ownerBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shareBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    backgroundColor: '#FFF7ED',
    borderWidth: 1,
    borderColor: '#FED7AA',
    paddingHorizontal: 11,
    paddingVertical: 7,
    minHeight: 34,
    borderRadius: RADIUS.pill,
  },
  shareBtnText: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: '700',
  },
  viewBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 14,
    paddingVertical: 8,
    minHeight: 34,
    minWidth: 88,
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
});
