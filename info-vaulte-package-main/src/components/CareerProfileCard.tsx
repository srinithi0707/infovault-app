import React from 'react';
import {
  Alert,
  Platform,
  Pressable,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  Edit3,
  Eye,
  MapPin,
  Share2,
  Star,
  Trash2,
} from 'lucide-react-native';
import { API_BASE_URL } from '../config/api';
import { CareerProfile } from '../data/careerProfiles';
import { COLORS, RADIUS, SHADOWS } from '../theme/theme';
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
  const handleShare = async () => {
    const encodedId = encodeURIComponent(profile.id);
    const webUrl = `${API_BASE_URL}/portfolio/${encodedId}`;
    const deepLink = `infovault://portfolio/${encodedId}`;
    try {
      if (Platform.OS === 'web' && typeof navigator !== 'undefined') {
        if (typeof navigator.share === 'function') {
          await navigator.share({
            title: `${profile.fullName} — UPM App Portfolio`,
            text: `${profile.fullName} (${profile.profession}) • ${profile.preferredLocation}`,
            url: webUrl,
          });
          return;
        }
        if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(webUrl);
          Alert.alert('Copied', 'Portfolio URL copied to clipboard.');
          return;
        }
      }
      await Share.share({
        title: `${profile.fullName} — UPM App Portfolio`,
        message: `${profile.fullName} (${profile.profession}) • ${profile.preferredLocation}\n\nView Portfolio: ${webUrl}\nOpen in UPM App: ${deepLink}`,
        url: webUrl,
      });
    } catch {
      // User cancelled share
    }
  };

  return (
    <Pressable
      onPress={() => onPressViewProfile(profile)}
      style={styles.card}
      accessibilityRole="button"
      accessibilityLabel={`Open ${profile.fullName} portfolio`}
    >
      <View style={styles.mainRow}>
        {/* LEFT: Profile image */}
        <View style={styles.avatarWrap}>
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
        </View>

        {/* MIDDLE: Name, profession, qualification, experience, skills, location */}
        <View style={styles.middle}>
          <Text style={[styles.fullName, { paddingRight: 0 }]} numberOfLines={2}>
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
            {(isFeatured || profile.membershipTier === 'vip') ? (
              <View
                style={{
                  backgroundColor: '#111827',
                  paddingHorizontal: 7,
                  paddingVertical: 2,
                  borderRadius: 999,
                  marginLeft: 4,
                }}
              >
                <Text style={{ color: '#FBBF24', fontSize: 10, fontWeight: '800', letterSpacing: 0.3 }}>
                  PREMIUM
                </Text>
              </View>
            ) : null}
          </View>
        </View>
      </View>

      {/* BELOW: Like + Owner actions on left, Share & View on right */}
      <View style={styles.footerRow}>
        <View style={styles.leftActions}>
          <LikeButton
            cardId={profile.id}
            cardType="career_profile"
            variant="corner"
            inline
            toggleable
          />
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
        </View>

        <View style={styles.rightActions}>
          <TouchableOpacity
            onPress={handleShare}
            activeOpacity={0.8}
            style={styles.shareBtn}
            accessibilityLabel="Share Portfolio"
          >
            <Share2 size={12} color="#FF6900" strokeWidth={2.4} />
            <Text style={styles.shareBtnText}>Share</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => onPressViewProfile(profile)}
            activeOpacity={0.85}
            style={styles.viewBtn}
            accessibilityLabel={`View ${profile.fullName} Portfolio`}
          >
            <Eye size={15} color="#FFFFFF" strokeWidth={2.4} />
            <Text style={styles.viewBtnText}>View</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Pressable>
  );
});
CareerProfileCard.displayName = 'CareerProfileCard';

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 16,
    minHeight: 136,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 12,
    position: 'relative',
    ...SHADOWS.subtle,
  },
  topRightLikeWrap: {
    position: 'absolute',
    top: 12,
    right: 12,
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
    gap: 14,
    alignItems: 'flex-start',
  },
  avatarWrap: {
    alignItems: 'center',
    gap: 5,
    width: 80,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 2,
    borderColor: '#FED7AA',
    backgroundColor: COLORS.borderLight,
  },
  middle: {
    flex: 1,
    minWidth: 0,
    gap: 4,
  },
  fullName: {
    fontSize: 15.5,
    fontWeight: '800',
    color: COLORS.textPrimary,
    paddingRight: 64,
    lineHeight: 21,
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
  leftActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  rightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 10,
    marginLeft: 'auto',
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
    gap: 4,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.2,
    borderColor: '#FF6900',
    paddingHorizontal: 9,
    paddingVertical: 4,
    minHeight: 28,
    borderRadius: RADIUS.pill,
  },
  shareBtnText: {
    color: '#FF6900',
    fontSize: 11.5,
    fontWeight: '800',
  },
  viewBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#FF6900',
    paddingHorizontal: 16,
    paddingVertical: 7,
    minHeight: 34,
    minWidth: 86,
    borderRadius: RADIUS.pill,
  },
  viewBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
});
