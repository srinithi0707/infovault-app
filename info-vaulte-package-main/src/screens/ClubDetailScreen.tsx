import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Users } from 'lucide-react-native';
import { ClubDTO, fetchClubById } from '../api/clubApi';
import { SocialPlatform } from '../components/BrandSocialIcons';
import { UniversalProfileDetailLayout } from '../components/UniversalProfileDetailLayout';
import { useAuth } from '../context/AuthContext';
import { COLORS, RADIUS, SHADOWS, SPACING } from '../theme/theme';

interface ClubDetailScreenProps {
  clubId: string;
  onBack: () => void;
}

export const ClubDetailScreen: React.FC<ClubDetailScreenProps> = ({
  clubId,
  onBack,
}) => {
  const { customerToken: token } = useAuth();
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

  const socialEntries = Object.entries(club.socialLinks || {}).filter(
    ([, val]) => Boolean(val && String(val).trim())
  );

  return (
    <UniversalProfileDetailLayout
      targetId={club.id}
      profileType="business"
      name={club.clubName}
      categoryLabel={club.clubTypeName}
      badgeText={
        club.registrationStatus === 'APPROVED' ? 'Verified Club' : club.registrationStatus
      }
      bannerImages={club.media && club.media.length > 0 ? club.media : club.logo ? [club.logo] : []}
      avatarUrl={club.logo || null}
      about={club.description}
      infoRows={[
        ...(club.establishedYear
          ? [{ label: 'Established', value: String(club.establishedYear) }]
          : []),
        ...(club.contactPerson
          ? [{ label: 'Contact Person', value: club.contactPerson }]
          : []),
      ]}
      phone={club.phone}
      email={club.email}
      address={club.address}
      locationText={[club.locality, club.city, club.district].filter(Boolean).join(', ')}
      website={club.website}
      socialLinks={socialEntries.map(([platform, url]) => ({
        platform: (platform.toLowerCase() === 'twitter' ? 'x' : platform.toLowerCase()) as SocialPlatform,
        url: String(url),
      }))}
      onBack={onBack}
    >
      {club.activities ? (
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Club Activities</Text>
          <Text style={styles.bodyText}>{club.activities}</Text>
        </View>
      ) : null}

      {club.membershipInfo ? (
        <View style={styles.sectionCard}>
          <View style={styles.titleWithIcon}>
            <Users size={16} color={COLORS.primary} />
            <Text style={styles.sectionTitle}>Membership Details</Text>
          </View>
          <Text style={styles.bodyText}>{club.membershipInfo}</Text>
        </View>
      ) : null}

      {club.media && club.media.length > 0 ? (
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Photos &amp; Event Gallery</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 10 }}
          >
            {club.media.map((imgUrl, idx) => (
              <Image
                key={`${imgUrl}-${idx}`}
                source={{ uri: imgUrl }}
                style={styles.galleryImg}
              />
            ))}
          </ScrollView>
        </View>
      ) : null}
    </UniversalProfileDetailLayout>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: COLORS.surface,
    paddingHorizontal: SPACING.md,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  headerTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  scrollContent: { padding: SPACING.md, gap: 14, paddingBottom: 40 },
  heroCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.subtle,
  },
  logo: { width: 92, height: 92, borderRadius: 24, marginBottom: 12 },
  logoPlaceholder: {
    width: 92,
    height: 92,
    borderRadius: 24,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  logoPlaceholderText: {
    fontSize: 36,
    fontWeight: '800',
    color: COLORS.primary,
  },
  badgeRow: { flexDirection: 'row', gap: 8, marginBottom: 8 },
  typeBadge: {
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
  },
  typeBadgeText: { fontSize: 12, fontWeight: '700', color: COLORS.primary },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
  },
  verifiedText: { fontSize: 12, fontWeight: '700', color: '#166534' },
  clubName: {
    fontSize: 21,
    fontWeight: '800',
    color: COLORS.textPrimary,
    textAlign: 'center',
  },
  locLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 5,
  },
  locText: { fontSize: 13, color: COLORS.textSecondary },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 16,
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  primaryActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: RADIUS.pill,
  },
  primaryActionText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
  secondaryActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: RADIUS.pill,
  },
  secondaryActionText: {
    color: COLORS.primary,
    fontWeight: '700',
    fontSize: 13,
  },
  sectionCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 8,
  },
  titleWithIcon: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  sectionTitle: { fontSize: 15, fontWeight: '800', color: COLORS.textPrimary },
  bodyText: { fontSize: 14, color: COLORS.textSecondary, lineHeight: 21 },
  infoRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  infoText: { flex: 1, fontSize: 13, color: COLORS.textPrimary, lineHeight: 19 },
  socialWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  socialChip: {
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
  },
  socialChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
  },
  galleryImg: {
    width: 210,
    height: 140,
    borderRadius: RADIUS.lg,
    backgroundColor: '#F3F4F6',
  },
});
