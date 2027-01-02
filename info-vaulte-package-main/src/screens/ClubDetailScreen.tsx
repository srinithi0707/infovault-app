import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  Award,
  Calendar,
  Clock,
  Edit3,
  MapPin,
  Trophy,
  Users,
} from 'lucide-react-native';
import { ClubDTO, fetchClubById } from '../api/clubApi';
import { SocialPlatform } from '../components/BrandSocialIcons';
import { UniversalProfileDetailLayout } from '../components/UniversalProfileDetailLayout';
import { useAuth } from '../context/AuthContext';
import { getClubFieldsForType } from '../data/clubTypesConfig';
import { COLORS, RADIUS, SHADOWS, SPACING } from '../theme/theme';

interface ClubDetailScreenProps {
  clubId: string;
  onBack: () => void;
  onEditClub?: (clubId: string) => void;
}

function humanizeKey(key: string): string {
  return key
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (s) => s.toUpperCase())
    .trim();
}

export const ClubDetailScreen: React.FC<ClubDetailScreenProps> = ({
  clubId,
  onBack,
  onEditClub,
}) => {
  const { customerToken: token, user } = useAuth();
  const [club, setClub] = useState<ClubDTO | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    fetchClubById(clubId, token)
      .then((res) => {
        if (active) setClub(res.club);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Unable to load club profile');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [clubId, token]);

  const fieldLabelMap = useMemo(() => {
    const map: Record<string, string> = {};
    if (!club) return map;
    for (const f of getClubFieldsForType(club.requestedClubType || club.clubTypeName)) {
      map[f.key] = f.label;
    }
    return map;
  }, [club]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  if (!club || error) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>{error || 'Club not found'}</Text>
        <TouchableOpacity style={styles.backFallbackBtn} onPress={onBack}>
          <Text style={styles.backFallbackText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const isOwner = Boolean(user?.id && club.ownerUserId && user.id === club.ownerUserId);

  const socialEntries = Object.entries(club.socialLinks || {}).filter(
    ([, val]) => Boolean(val && String(val).trim())
  );

  const leadershipEntries = Object.entries(club.leadership || {}).filter(
    ([, val]) => Boolean(val && String(val).trim())
  );
  const meetingEntries = Object.entries(club.meetingInformation || {}).filter(
    ([, val]) => Boolean(val && String(val).trim())
  );
  const typeSpecificEntries = Object.entries(club.typeSpecificInformation || {}).filter(
    ([, val]) => Boolean(val && String(val).trim())
  );

  const membershipCount =
    club.typeSpecificInformation?.membershipCount ||
    club.typeSpecificInformation?.numberOfMembers ||
    '';

  const bannerImages = Array.from(
    new Set(
      [
        ...(club.coverImage ? [club.coverImage] : []),
        ...(club.media || []),
        ...(club.logo && !club.coverImage && (!club.media || club.media.length === 0)
          ? [club.logo]
          : []),
      ].filter(Boolean)
    )
  );

  const achievements = Array.isArray(club.achievements) ? club.achievements : [];
  const activitiesList = Array.isArray(club.activitiesList) ? club.activitiesList : [];

  return (
    <UniversalProfileDetailLayout
      targetId={club.id}
      profileType="business"
      name={club.clubName}
      categoryLabel={club.clubTypeName || club.requestedClubType}
      badgeText={
        club.registrationStatus === 'APPROVED'
          ? 'Verified Club'
          : club.registrationStatus.replace(/_/g, ' ')
      }
      bannerImages={bannerImages}
      avatarUrl={club.logo || null}
      about={club.description}
      infoRows={[
        ...(club.establishedYear
          ? [{ label: 'Established Year', value: String(club.establishedYear) }]
          : []),
        ...(club.contactPerson
          ? [{ label: 'Contact Person', value: club.contactPerson }]
          : []),
        ...(membershipCount
          ? [{ label: 'Members', value: membershipCount }]
          : []),
      ]}
      phone={club.phone}
      whatsapp={club.whatsapp || club.phone}
      email={club.email}
      address={[club.address, club.pinCode ? `PIN: ${club.pinCode}` : ''].filter(Boolean).join(', ')}
      locationText={[club.town || club.district, club.state].filter(Boolean).join(', ')}
      website={club.website}
      socialLinks={socialEntries
        .filter(([platform]) => platform !== 'other')
        .map(([platform, url]) => ({
          platform: (platform.toLowerCase() === 'twitter'
            ? 'x'
            : platform.toLowerCase()) as SocialPlatform,
          url: String(url),
        }))}
      onBack={onBack}
    >
      {isOwner && onEditClub ? (
        <TouchableOpacity
          style={styles.ownerEditBtn}
          onPress={() => onEditClub(club.id)}
        >
          <Edit3 size={16} color="#FFFFFF" />
          <Text style={styles.ownerEditBtnText}>Edit Club Profile</Text>
        </TouchableOpacity>
      ) : null}

      {/* Club Leadership */}
      {leadershipEntries.length > 0 ? (
        <View style={styles.sectionCard}>
          <View style={styles.titleWithIcon}>
            <Users size={16} color={COLORS.primary} />
            <Text style={styles.sectionTitle}>Club Leadership</Text>
          </View>
          {leadershipEntries.map(([key, val]) => (
            <View key={key} style={styles.kvRow}>
              <Text style={styles.kvLabel}>
                {fieldLabelMap[key] || humanizeKey(key)}
              </Text>
              <Text style={styles.kvValue}>{val}</Text>
            </View>
          ))}
        </View>
      ) : null}

      {/* Meeting Information */}
      {meetingEntries.length > 0 ? (
        <View style={styles.sectionCard}>
          <View style={styles.titleWithIcon}>
            <Clock size={16} color={COLORS.primary} />
            <Text style={styles.sectionTitle}>Meeting & Training Information</Text>
          </View>
          {meetingEntries.map(([key, val]) => (
            <View key={key} style={styles.kvRow}>
              <Text style={styles.kvLabel}>
                {fieldLabelMap[key] || humanizeKey(key)}
              </Text>
              <Text style={styles.kvValue}>{val}</Text>
            </View>
          ))}
        </View>
      ) : null}

      {/* Organization / Type-Specific Information */}
      {typeSpecificEntries.length > 0 ? (
        <View style={styles.sectionCard}>
          <View style={styles.titleWithIcon}>
            <Award size={16} color={COLORS.primary} />
            <Text style={styles.sectionTitle}>
              {club.clubTypeName || 'Club'} Information
            </Text>
          </View>
          {typeSpecificEntries.map(([key, val]) => (
            <View key={key} style={styles.kvRow}>
              <Text style={styles.kvLabel}>
                {fieldLabelMap[key] || humanizeKey(key)}
              </Text>
              <Text style={styles.kvValue}>{val}</Text>
            </View>
          ))}
        </View>
      ) : null}

      {/* Membership Details */}
      {club.membershipInfo ? (
        <View style={styles.sectionCard}>
          <View style={styles.titleWithIcon}>
            <Users size={16} color={COLORS.primary} />
            <Text style={styles.sectionTitle}>Membership Details</Text>
          </View>
          <Text style={styles.bodyText}>{club.membershipInfo}</Text>
        </View>
      ) : null}

      {/* Activities & Projects */}
      {activitiesList.length > 0 || club.activities ? (
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Activities & Projects</Text>
          {activitiesList.map((act) => (
            <View key={act.id} style={styles.subItemCard}>
              <View style={styles.subItemHeader}>
                <Text style={styles.subItemTitle}>{act.name}</Text>
                {act.status ? (
                  <View style={styles.statusTag}>
                    <Text style={styles.statusTagText}>{act.status}</Text>
                  </View>
                ) : null}
              </View>
              {act.category || act.date || act.location ? (
                <Text style={styles.subItemMeta}>
                  {[act.category, act.date, act.location].filter(Boolean).join(' • ')}
                </Text>
              ) : null}
              {act.description ? (
                <Text style={styles.bodyText}>{act.description}</Text>
              ) : null}
            </View>
          ))}
          {club.activities && activitiesList.length === 0 ? (
            <Text style={styles.bodyText}>{club.activities}</Text>
          ) : null}
        </View>
      ) : null}

      {/* Club Achievements (Max 5) */}
      {achievements.length > 0 ? (
        <View style={styles.sectionCard}>
          <View style={styles.titleWithIcon}>
            <Trophy size={16} color={COLORS.primary} />
            <Text style={styles.sectionTitle}>
              Club Achievements ({achievements.length})
            </Text>
          </View>
          {achievements.map((ach, idx) => (
            <View key={ach.id || idx} style={styles.achCard}>
              {ach.image ? (
                <Image source={{ uri: ach.image }} style={styles.achImg} />
              ) : (
                <View style={styles.achBadge}>
                  <Text style={styles.achBadgeText}>{idx + 1}</Text>
                </View>
              )}
              <View style={{ flex: 1 }}>
                <Text style={styles.subItemTitle}>{ach.title}</Text>
                {ach.dateOrYear ? (
                  <View style={styles.metaInline}>
                    <Calendar size={12} color={COLORS.textMuted} />
                    <Text style={styles.subItemMeta}>{ach.dateOrYear}</Text>
                  </View>
                ) : null}
                {ach.description ? (
                  <Text style={styles.bodyText}>{ach.description}</Text>
                ) : null}
              </View>
            </View>
          ))}
        </View>
      ) : null}

      {/* Gallery */}
      {club.media && club.media.length > 0 ? (
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Club Gallery</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 10 }}
          >
            {club.media.map((imgUrl, idx) => (
              <Image
                key={`${imgUrl.slice(0, 20)}-${idx}`}
                source={{ uri: imgUrl }}
                style={styles.galleryImg}
              />
            ))}
          </ScrollView>
        </View>
      ) : null}

      {club.socialLinks?.other ? (
        <View style={styles.sectionCard}>
          <View style={styles.titleWithIcon}>
            <MapPin size={15} color={COLORS.primary} />
            <Text style={styles.sectionTitle}>Additional Link</Text>
          </View>
          <Text style={styles.bodyText}>{club.socialLinks.other}</Text>
        </View>
      ) : null}
    </UniversalProfileDetailLayout>
  );
};

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: COLORS.background,
  },
  errorText: { fontSize: 15, color: COLORS.textSecondary, marginBottom: 12 },
  backFallbackBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: RADIUS.pill,
  },
  backFallbackText: { color: '#FFFFFF', fontWeight: '700' },
  ownerEditBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.primary,
    paddingVertical: 12,
    borderRadius: RADIUS.md,
  },
  ownerEditBtnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },
  sectionCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.subtle,
    gap: 8,
  },
  titleWithIcon: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  bodyText: {
    fontSize: 13.5,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },
  kvRow: {
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.background,
  },
  kvLabel: {
    fontSize: 11.5,
    fontWeight: '700',
    color: COLORS.textMuted,
    marginBottom: 2,
  },
  kvValue: {
    fontSize: 13.5,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  subItemCard: {
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.md,
    padding: 10,
    gap: 4,
  },
  subItemHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  subItemTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary,
    flex: 1,
  },
  subItemMeta: { fontSize: 12, color: COLORS.textSecondary },
  metaInline: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 2 },
  statusTag: {
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.pill,
  },
  statusTagText: { fontSize: 11, fontWeight: '700', color: COLORS.primary },
  achCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.md,
    padding: 10,
  },
  achImg: { width: 52, height: 52, borderRadius: 10 },
  achBadge: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  achBadgeText: { fontSize: 13, fontWeight: '800', color: COLORS.primary },
  galleryImg: {
    width: 170,
    height: 118,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.background,
  },
});
