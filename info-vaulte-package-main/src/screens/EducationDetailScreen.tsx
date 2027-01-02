import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  BookOpen,
  Building2,
  Calendar,
  Clock,
  Edit3,
  GraduationCap,
  MapPin,
  Trophy,
} from 'lucide-react-native';
import {
  EducationInstitutionDTO,
  fetchEducationInstitutionById,
} from '../api/eduAccomApi';
import { SocialPlatform } from '../components/BrandSocialIcons';
import { UniversalProfileDetailLayout } from '../components/UniversalProfileDetailLayout';
import { useAuth } from '../context/AuthContext';
import {
  getEducationFieldsForType,
  resolveEducationTypeKey,
} from '../data/educationCategoriesConfig';
import { COLORS, RADIUS, SHADOWS, SPACING } from '../theme/theme';

interface EducationDetailScreenProps {
  institutionId: string;
  onBack: () => void;
  onEdit?: (institutionId: string) => void;
}

export const EducationDetailScreen: React.FC<EducationDetailScreenProps> = ({
  institutionId,
  onBack,
  onEdit,
}) => {
  const { user } = useAuth();
  const [inst, setInst] = useState<EducationInstitutionDTO | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    fetchEducationInstitutionById(institutionId)
      .then((res) => {
        if (active) setInst(res.institution);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Unable to load institution');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [institutionId]);

  const fieldMetaMap = useMemo(() => {
    const map: Record<string, { label: string; section: string }> = {};
    if (!inst) return map;
    const typeKey = resolveEducationTypeKey(inst.institutionType);
    for (const f of getEducationFieldsForType(typeKey)) {
      map[f.key] = { label: f.label, section: f.section };
    }
    return map;
  }, [inst]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  if (!inst || error) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>{error || 'Institution not found'}</Text>
        <TouchableOpacity style={styles.backFallbackBtn} onPress={onBack}>
          <Text style={styles.backFallbackText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const isOwner = Boolean(user?.id && inst.ownerId === user.id);

  const specificEntries = Object.entries(
    inst.institutionSpecificInformation || {}
  ).filter(([, v]) => Boolean(v && String(v).trim()));

  const timingEntries = specificEntries.filter(
    ([k]) => fieldMetaMap[k]?.section === 'timings'
  );
  const admissionEntries = specificEntries.filter(
    ([k]) => fieldMetaMap[k]?.section === 'admission'
  );
  const courseEntries = specificEntries.filter(
    ([k]) => fieldMetaMap[k]?.section === 'courses'
  );
  const generalSpecEntries = specificEntries.filter(
    ([k]) =>
      !['timings', 'admission', 'courses'].includes(
        fieldMetaMap[k]?.section || ''
      )
  );
  const facilityEntries = Object.entries(inst.facilities || {}).filter(
    ([, v]) => Boolean(v && String(v).trim())
  );

  const bannerImages = Array.from(
    new Set(
      [
        ...(inst.coverImage ? [inst.coverImage] : []),
        ...(inst.gallery || []),
        ...(inst.logo && !inst.coverImage && (!inst.gallery || inst.gallery.length === 0)
          ? [inst.logo]
          : []),
      ].filter(Boolean)
    )
  );

  const socialLinks = Object.entries(inst.socialMedia || {})
    .filter(([k, v]) => k !== 'other' && Boolean(v && String(v).trim()))
    .map(([platform, url]) => ({
      platform: platform.toLowerCase() as SocialPlatform,
      url: String(url),
    }));

  return (
    <UniversalProfileDetailLayout
      targetId={inst.id}
      profileType="business"
      name={inst.institutionName}
      categoryLabel={`${inst.institutionType} • ${inst.institutionSubcategory}`}
      badgeText={
        inst.approvalStatus === 'APPROVED'
          ? 'Verified Institution'
          : inst.approvalStatus
      }
      bannerImages={bannerImages}
      avatarUrl={inst.logo || null}
      about={inst.description}
      infoRows={[
        ...(inst.establishedYear
          ? [{ label: 'Established Year', value: inst.establishedYear }]
          : []),
        ...(inst.contactInformation?.altPhone
          ? [{ label: 'Alt. Phone', value: inst.contactInformation.altPhone }]
          : []),
      ]}
      phone={inst.contactInformation?.phone}
      whatsapp={inst.contactInformation?.whatsapp || inst.contactInformation?.phone}
      email={inst.contactInformation?.email}
      address={[inst.address, inst.pinCode ? `PIN: ${inst.pinCode}` : '']
        .filter(Boolean)
        .join(', ')}
      locationText={[inst.town, inst.district, inst.state]
        .filter(Boolean)
        .join(', ')}
      mapQuery={inst.googleMapsLocation || `${inst.institutionName} ${inst.town}`}
      website={inst.contactInformation?.website}
      socialLinks={socialLinks}
      onBack={onBack}
    >
      {isOwner && onEdit ? (
        <TouchableOpacity
          style={styles.ownerEditBtn}
          onPress={() => onEdit(inst.id)}
        >
          <Edit3 size={16} color="#FFFFFF" />
          <Text style={styles.ownerEditBtnText}>Edit Institution Profile</Text>
        </TouchableOpacity>
      ) : null}

      {inst.googleMapsLocation ? (
        <TouchableOpacity
          style={styles.mapLinkBtn}
          onPress={() => Linking.openURL(inst.googleMapsLocation)}
        >
          <MapPin size={16} color={COLORS.primary} />
          <Text style={styles.mapLinkText}>Open Google Maps Location</Text>
        </TouchableOpacity>
      ) : null}

      {/* Courses / Classes Offered */}
      {(inst.courses && inst.courses.length > 0) || courseEntries.length > 0 ? (
        <View style={styles.sectionCard}>
          <View style={styles.titleRow}>
            <BookOpen size={16} color={COLORS.primary} />
            <Text style={styles.sectionTitle}>Courses & Classes Offered</Text>
          </View>
          {inst.courses && inst.courses.length > 0 ? (
            <View style={styles.chipWrap}>
              {inst.courses.map((c, idx) => (
                <View key={idx} style={styles.coursePill}>
                  <Text style={styles.coursePillText}>{c}</Text>
                </View>
              ))}
            </View>
          ) : null}
          {courseEntries.map(([k, v]) => (
            <View key={k} style={styles.kvRow}>
              <Text style={styles.kvLabel}>{fieldMetaMap[k]?.label || k}</Text>
              <Text style={styles.kvValue}>{v}</Text>
            </View>
          ))}
        </View>
      ) : null}

      {/* Institution-Specific Details */}
      {generalSpecEntries.length > 0 ? (
        <View style={styles.sectionCard}>
          <View style={styles.titleRow}>
            <GraduationCap size={16} color={COLORS.primary} />
            <Text style={styles.sectionTitle}>{inst.institutionType} Details</Text>
          </View>
          {generalSpecEntries.map(([k, v]) => (
            <View key={k} style={styles.kvRow}>
              <Text style={styles.kvLabel}>{fieldMetaMap[k]?.label || k}</Text>
              <Text style={styles.kvValue}>{v}</Text>
            </View>
          ))}
        </View>
      ) : null}

      {/* Timings */}
      {timingEntries.length > 0 ? (
        <View style={styles.sectionCard}>
          <View style={styles.titleRow}>
            <Clock size={16} color={COLORS.primary} />
            <Text style={styles.sectionTitle}>Timings</Text>
          </View>
          {timingEntries.map(([k, v]) => (
            <View key={k} style={styles.kvRow}>
              <Text style={styles.kvLabel}>{fieldMetaMap[k]?.label || k}</Text>
              <Text style={styles.kvValue}>{v}</Text>
            </View>
          ))}
        </View>
      ) : null}

      {/* Admission Information */}
      {admissionEntries.length > 0 ? (
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Admission Information</Text>
          {admissionEntries.map(([k, v]) => (
            <View key={k} style={styles.kvRow}>
              <Text style={styles.kvLabel}>{fieldMetaMap[k]?.label || k}</Text>
              <Text style={styles.kvValue}>{v}</Text>
            </View>
          ))}
        </View>
      ) : null}

      {/* Facilities */}
      {facilityEntries.length > 0 ? (
        <View style={styles.sectionCard}>
          <View style={styles.titleRow}>
            <Building2 size={16} color={COLORS.primary} />
            <Text style={styles.sectionTitle}>Facilities</Text>
          </View>
          {facilityEntries.map(([k, v]) => (
            <View key={k} style={styles.kvRow}>
              <Text style={styles.kvLabel}>{fieldMetaMap[k]?.label || k}</Text>
              <Text style={styles.kvValue}>{v}</Text>
            </View>
          ))}
        </View>
      ) : null}

      {/* Achievements (Max 5) */}
      {inst.achievements && inst.achievements.length > 0 ? (
        <View style={styles.sectionCard}>
          <View style={styles.titleRow}>
            <Trophy size={16} color={COLORS.primary} />
            <Text style={styles.sectionTitle}>
              Institution Achievements ({inst.achievements.length})
            </Text>
          </View>
          {inst.achievements.map((ach, idx) => (
            <View key={ach.id || idx} style={styles.achCard}>
              {ach.image ? (
                <Image source={{ uri: ach.image }} style={styles.achImg} />
              ) : (
                <View style={styles.achBadge}>
                  <Text style={styles.achBadgeText}>{idx + 1}</Text>
                </View>
              )}
              <View style={{ flex: 1 }}>
                <Text style={styles.achTitle}>{ach.title}</Text>
                {ach.dateOrYear ? (
                  <View style={styles.metaInline}>
                    <Calendar size={12} color={COLORS.textMuted} />
                    <Text style={styles.achMeta}>{ach.dateOrYear}</Text>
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
      {inst.gallery && inst.gallery.length > 0 ? (
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Campus Gallery</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 10 }}
          >
            {inst.gallery.map((img, idx) => (
              <Image key={idx} source={{ uri: img }} style={styles.galleryImg} />
            ))}
          </ScrollView>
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
  mapLinkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.primaryLight,
    paddingVertical: 10,
    borderRadius: RADIUS.md,
  },
  mapLinkText: { color: COLORS.primary, fontSize: 13, fontWeight: '700' },
  sectionCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.subtle,
    gap: 8,
  },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  sectionTitle: { fontSize: 15, fontWeight: '800', color: COLORS.textPrimary },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  coursePill: {
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
  },
  coursePillText: { fontSize: 12, fontWeight: '700', color: COLORS.primary },
  kvRow: {
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.background,
  },
  kvLabel: { fontSize: 11.5, fontWeight: '700', color: COLORS.textMuted },
  kvValue: { fontSize: 13.5, fontWeight: '600', color: COLORS.textPrimary, marginTop: 2 },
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
  achTitle: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary },
  metaInline: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 2 },
  achMeta: { fontSize: 12, color: COLORS.textSecondary },
  bodyText: { fontSize: 13, color: COLORS.textSecondary, marginTop: 3, lineHeight: 19 },
  galleryImg: {
    width: 170,
    height: 118,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.background,
  },
});
