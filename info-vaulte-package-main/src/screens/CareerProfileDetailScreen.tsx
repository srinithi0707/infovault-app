import React, { useState } from 'react';
import {
  Alert,
  Image,
  Linking,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  Award,
  Briefcase,
  Building2,
  Calendar,
  Download,
  Dumbbell,
  Edit3,
  Eye,
  FileText,
  GraduationCap,
  Heart,
  Lock,
  Scale,
  Sparkles,
  Trash2,
  Users,
  X,
} from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import {
  updatePortfolioProfileByIdApi,
  uploadImageApi,
} from '../api/backendApi';
import { CareerProfilePostsSection } from '../components/CareerProfilePostsSection';
import { ProfileCatalogSection } from '../components/ProfileCatalogSection';
import {
  UniversalProfileDetailLayout,
  UniversalSocialLink,
} from '../components/UniversalProfileDetailLayout';
import { SocialPlatform } from '../components/BrandSocialIcons';
import { buildSocialUrl } from '../utils/socialLinks';
import { useAuth } from '../context/AuthContext';
import {
  CareerProfile,
  CareerProfilePost,
  MembershipTier,
} from '../data/careerProfiles';
import { COLORS, RADIUS, SHADOWS, SPACING } from '../theme/theme';
import {
  calculateDurationFromStart,
  CompanyServiceItem,
  isCompanyCategory,
  isCouplesCategory,
  isFamilyCategory,
  isFitnessCategory,
  isFriendsOrTeamsCategory,
  isLawyerCategory,
  PortfolioMemoryItem,
} from '../utils/portfolioCategoryHelpers';

interface CareerProfileDetailScreenProps {
  profile: CareerProfile;
  isOwner: boolean;
  viewerMembership: MembershipTier;
  onBack: () => void;
  onEdit: (profile: CareerProfile) => void;
  onDelete: (profile: CareerProfile) => void;
}

export const CareerProfileDetailScreen: React.FC<
  CareerProfileDetailScreenProps
> = ({ profile, isOwner, viewerMembership, onBack, onEdit, onDelete }) => {
  const { accessToken } = useAuth();
  const [posts, setPosts] = useState<CareerProfilePost[]>(profile.posts || []);
  const [avatarOverride, setAvatarOverride] = useState<string | null>(null);
  const [coverOverride, setCoverOverride] = useState<string | null>(null);
  const [editingMedia, setEditingMedia] = useState<'cover' | 'avatar' | null>(null);
  const [viewingMemory, setViewingMemory] = useState<PortfolioMemoryItem | null>(null);
  const custom = (profile.customFields || {}) as Record<string, unknown>;

  const isCouples = isCouplesCategory(profile.categoryFilter);
  const isFriendsOrTeams = isFriendsOrTeamsCategory(
    profile.categoryFilter,
    profile.subProfileType
  );
  const isCompany = isCompanyCategory(profile.categoryFilter);
  const isFamily = isFamilyCategory(profile.categoryFilter);
  const isFitness = isFitnessCategory(profile.categoryFilter);
  const isLawyer = isLawyerCategory(profile.categoryFilter);
  const useCustomLayout =
    isCouples || isFriendsOrTeams || isCompany || isFamily || isFitness || isLawyer;

  const memories: PortfolioMemoryItem[] = Array.isArray(custom.memories)
    ? (custom.memories as PortfolioMemoryItem[])
    : [];
  const companyServices: CompanyServiceItem[] = Array.isArray(custom.companyServices)
    ? typeof custom.companyServices[0] === 'object'
      ? (custom.companyServices as CompanyServiceItem[])
      : (custom.companyServices as string[]).map((name, idx) => ({
          id: `csvc-${idx}`,
          name: String(name),
        }))
    : [];

  const handleQuickMediaUpdate = async (kind: 'cover' | 'avatar') => {
    if (!isOwner || !accessToken) return;
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        Alert.alert('Permission Needed', 'Please allow photo library access to upload images.');
        return;
      }
      const picked = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: kind === 'cover' ? [16, 9] : [1, 1],
        quality: 0.85,
      });
      if (picked.canceled || !picked.assets?.[0]) return;
      setEditingMedia(kind);
      const asset = picked.assets[0];
      const uploaded = await uploadImageApi(
        {
          uri: asset.uri,
          fileName: asset.fileName,
          mimeType: asset.mimeType,
        },
        'portfolio-profiles',
        accessToken
      );
      if (kind === 'avatar') {
        await updatePortfolioProfileByIdApi(
          profile.id,
          { profileImage: uploaded.url },
          accessToken
        );
        setAvatarOverride(uploaded.url);
      } else {
        await updatePortfolioProfileByIdApi(
          profile.id,
          {
            portfolioDetails: {
              ...(profile.customFields || {}),
              bannerImage: uploaded.url,
            },
          },
          accessToken
        );
        setCoverOverride(uploaded.url);
      }
    } catch (err) {
      Alert.alert(
        'Update Failed',
        err instanceof Error ? err.message : 'Unable to update photo.'
      );
    } finally {
      setEditingMedia(null);
    }
  };

  const hasDetailAccess =
    isOwner ||
    viewerMembership === 'detail_access' ||
    viewerMembership === 'unlimited' ||
    viewerMembership === 'vip';

  const canViewPhone =
    isOwner || Boolean(profile.showPhone && profile.phone);
  const canViewWhatsapp =
    isOwner || Boolean(profile.showWhatsapp && profile.whatsapp);
  const canViewResume =
    isOwner || (profile.showResumePublicly && hasDetailAccess) || profile.showResumePublicly;

  const socialLinks: UniversalSocialLink[] = [];
  const seenSocialPlatforms = new Set<string>();
  const addSocial = (platformRaw: string, rawVal?: string | null) => {
    const pKey = (platformRaw.trim().toLowerCase() === 'twitter'
      ? 'x'
      : platformRaw.trim().toLowerCase()) as SocialPlatform;
    if (!rawVal || seenSocialPlatforms.has(pKey)) return;
    const built = buildSocialUrl(pKey, rawVal);
    if (built.valid && built.url) {
      seenSocialPlatforms.add(pKey);
      socialLinks.push({ platform: pKey, url: built.url });
    }
  };

  addSocial('instagram', profile.instagram);
  addSocial('facebook', profile.facebook);
  addSocial('youtube', profile.youtube);
  addSocial('whatsapp', canViewWhatsapp ? profile.whatsapp : undefined);
  addSocial('telegram', profile.telegram);
  addSocial('x', profile.x);
  addSocial('linkedin', profile.linkedin);
  addSocial('website', profile.website || profile.portfolioUrl);

  const customSocials = (custom.socialLinks && typeof custom.socialLinks === 'object'
    ? custom.socialLinks
    : {}) as Record<string, string>;
  Object.entries(customSocials).forEach(([k, v]) => {
    if (k === 'whatsapp' && !canViewWhatsapp) return;
    addSocial(k, v);
  });

  return (
    <UniversalProfileDetailLayout
      targetId={profile.id}
      profileType="portfolio"
      name={profile.fullName}
      categoryLabel={profile.profession}
      subtitle={
        profile.expectedSalary ? `Expected: ${profile.expectedSalary}` : undefined
      }
      badgeText={profile.categoryFilter || 'Portfolio'}
      about={profile.aboutMe}
      infoRows={[
        ...(profile.age !== undefined
          ? [{ label: 'Age', value: `${profile.age} years` }]
          : []),
        ...(profile.careerObjective
          ? [{ label: 'Career Objective', value: profile.careerObjective }]
          : []),
        ...(profile.shortDescription
          ? [{ label: 'Professional Description', value: profile.shortDescription }]
          : []),
      ]}
      phone={canViewPhone ? profile.phone : undefined}
      whatsapp={canViewWhatsapp ? profile.whatsapp : undefined}
      locationText={profile.preferredLocation}
      bannerImages={
        coverOverride
          ? [coverOverride]
          : typeof custom.bannerImage === 'string' && custom.bannerImage
            ? [custom.bannerImage]
            : avatarOverride || profile.imageUrl
              ? [avatarOverride || profile.imageUrl!]
              : []
      }
      avatarUrl={avatarOverride || profile.imageUrl || null}
      onEditCover={isOwner ? () => handleQuickMediaUpdate('cover') : undefined}
      onEditAvatar={isOwner ? () => handleQuickMediaUpdate('avatar') : undefined}
      editingCover={editingMedia === 'cover'}
      editingAvatar={editingMedia === 'avatar'}
      socialLinks={socialLinks}
      headerRight={
        isOwner ? (
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <TouchableOpacity
              onPress={() => onEdit(profile)}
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
            <TouchableOpacity
              onPress={() => onDelete(profile)}
              style={{
                width: 38,
                height: 38,
                borderRadius: 19,
                backgroundColor: 'rgba(15,23,42,0.48)',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Trash2 size={17} color="#FCA5A5" />
            </TouchableOpacity>
          </View>
        ) : null
      }
      onBack={onBack}
    >
      {/* LOVE / COUPLES CUSTOM SECTIONS */}
      {isCouples && (
        <>
          <View style={styles.card}>
            <View style={styles.cardHeaderRow}>
              <Heart size={18} color={COLORS.primary} />
              <Text style={styles.cardTitle}>Our Love Story</Text>
            </View>
            <Text style={styles.bodyText}>
              {typeof custom.loveStory === 'string' && custom.loveStory.trim()
                ? custom.loveStory
                : profile.aboutMe || 'Sharing our journey together.'}
            </Text>
          </View>

          <View style={styles.card}>
            <View style={styles.cardHeaderRow}>
              <Calendar size={18} color={COLORS.primary} />
              <Text style={styles.cardTitle}>Our Journey</Text>
            </View>
            {typeof custom.relationshipStartDate === 'string' &&
            custom.relationshipStartDate.trim() ? (
              <>
                <Text style={styles.boldText}>
                  Relationship Start Date: {custom.relationshipStartDate}
                </Text>
                {calculateDurationFromStart(custom.relationshipStartDate) ? (
                  <Text style={styles.orangeSubText}>
                    Total Years Together:{' '}
                    {calculateDurationFromStart(custom.relationshipStartDate)}
                  </Text>
                ) : null}
              </>
            ) : null}
            {typeof custom.journeyDescription === 'string' &&
            custom.journeyDescription.trim() ? (
              <Text style={styles.bodyText}>{custom.journeyDescription}</Text>
            ) : null}
            {typeof custom.partner1Name === 'string' ||
            typeof custom.partner2Name === 'string' ? (
              <Text style={styles.mutedText}>
                Partners: {[custom.partner1Name, custom.partner2Name].filter(Boolean).join(' & ')}
              </Text>
            ) : null}
          </View>

          {memories.length > 0 && (
            <View style={styles.card}>
              <View style={styles.cardHeaderRow}>
                <Sparkles size={18} color={COLORS.primary} />
                <Text style={styles.cardTitle}>Our Memories ({memories.length})</Text>
              </View>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
                {memories.map((mem) => (
                  <TouchableOpacity
                    key={mem.id}
                    activeOpacity={0.9}
                    onPress={() => setViewingMemory(mem)}
                    style={{
                      width: '47%',
                      borderRadius: RADIUS.md,
                      overflow: 'hidden',
                      borderWidth: 1,
                      borderColor: COLORS.border,
                      backgroundColor: COLORS.background,
                    }}
                  >
                    <Image
                      source={{ uri: mem.imageUrl }}
                      style={{ width: '100%', height: 120 }}
                      resizeMode="cover"
                    />
                    {mem.title || mem.description ? (
                      <View style={{ padding: 8, gap: 2 }}>
                        {mem.title ? (
                          <Text style={styles.boldText} numberOfLines={1}>
                            {mem.title}
                          </Text>
                        ) : null}
                        {mem.description ? (
                          <Text style={styles.mutedText} numberOfLines={2}>
                            {mem.description}
                          </Text>
                        ) : null}
                      </View>
                    ) : null}
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}
        </>
      )}

      {/* TEAM / FRIENDS CUSTOM SECTIONS */}
      {isFriendsOrTeams && (
        <>
          <View style={styles.card}>
            <View style={styles.cardHeaderRow}>
              <Users size={18} color={COLORS.primary} />
              <Text style={styles.cardTitle}>Our Friendship Story</Text>
            </View>
            {typeof custom.friendshipStartDate === 'string' &&
            custom.friendshipStartDate.trim() ? (
              <>
                <Text style={styles.boldText}>
                  Since: {custom.friendshipStartDate}
                </Text>
                {calculateDurationFromStart(custom.friendshipStartDate) ? (
                  <Text style={styles.orangeSubText}>
                    Total Years of Friendship:{' '}
                    {calculateDurationFromStart(custom.friendshipStartDate)}
                  </Text>
                ) : null}
              </>
            ) : null}
            {typeof custom.howWeMet === 'string' && custom.howWeMet.trim() ? (
              <>
                <Text style={styles.subLabel}>How We Met</Text>
                <Text style={styles.bodyText}>{custom.howWeMet}</Text>
              </>
            ) : null}
            {typeof custom.friendshipStory === 'string' &&
            custom.friendshipStory.trim() ? (
              <>
                <Text style={styles.subLabel}>Our Story</Text>
                <Text style={styles.bodyText}>{custom.friendshipStory}</Text>
              </>
            ) : null}
            {Array.isArray(custom.members) && custom.members.length > 0 ? (
              <>
                <Text style={styles.subLabel}>Members ({custom.members.length})</Text>
                <View style={styles.chipsWrap}>
                  {(custom.members as Array<{ name?: string } | string>).map((m, i) => {
                    const mName = typeof m === 'string' ? m : m?.name || `Member ${i + 1}`;
                    return (
                      <View key={`${mName}-${i}`} style={styles.skillChip}>
                        <Text style={styles.skillChipText}>{mName}</Text>
                      </View>
                    );
                  })}
                </View>
              </>
            ) : null}
          </View>

          {typeof custom.lifeStory === 'string' && custom.lifeStory.trim() ? (
            <View style={styles.card}>
              <View style={styles.cardHeaderRow}>
                <Heart size={18} color={COLORS.primary} />
                <Text style={styles.cardTitle}>Our Life Story</Text>
              </View>
              <Text style={styles.bodyText}>{custom.lifeStory}</Text>
            </View>
          ) : null}

          {memories.length > 0 && (
            <View style={styles.card}>
              <View style={styles.cardHeaderRow}>
                <Sparkles size={18} color={COLORS.primary} />
                <Text style={styles.cardTitle}>Our Memories ({memories.length})</Text>
              </View>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
                {memories.map((mem) => (
                  <TouchableOpacity
                    key={mem.id}
                    activeOpacity={0.9}
                    onPress={() => setViewingMemory(mem)}
                    style={{
                      width: '47%',
                      borderRadius: RADIUS.md,
                      overflow: 'hidden',
                      borderWidth: 1,
                      borderColor: COLORS.border,
                      backgroundColor: COLORS.background,
                    }}
                  >
                    <Image
                      source={{ uri: mem.imageUrl }}
                      style={{ width: '100%', height: 120 }}
                      resizeMode="cover"
                    />
                    {mem.title || mem.description ? (
                      <View style={{ padding: 8, gap: 2 }}>
                        {mem.title ? (
                          <Text style={styles.boldText} numberOfLines={1}>
                            {mem.title}
                          </Text>
                        ) : null}
                        {mem.description ? (
                          <Text style={styles.mutedText} numberOfLines={2}>
                            {mem.description}
                          </Text>
                        ) : null}
                      </View>
                    ) : null}
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}
        </>
      )}

      {/* COMPANY CUSTOM SECTIONS */}
      {isCompany && (
        <>
          <View style={styles.card}>
            <View style={styles.cardHeaderRow}>
              <Building2 size={18} color={COLORS.primary} />
              <Text style={styles.cardTitle}>Company Details</Text>
            </View>
            <Text style={styles.boldText}>
              {typeof custom.companyName === 'string' && custom.companyName.trim()
                ? custom.companyName
                : profile.fullName}
            </Text>
            {typeof custom.companyDescription === 'string' &&
            custom.companyDescription.trim() ? (
              <Text style={styles.bodyText}>{custom.companyDescription}</Text>
            ) : null}
            {typeof custom.companyEstablishedDate === 'string' &&
            custom.companyEstablishedDate.trim() ? (
              <Text style={styles.orangeSubText}>
                Established: {custom.companyEstablishedDate}
                {calculateDurationFromStart(custom.companyEstablishedDate)
                  ? ` • ${calculateDurationFromStart(custom.companyEstablishedDate)} in Business`
                  : ''}
              </Text>
            ) : null}
            {typeof custom.companyType === 'string' && custom.companyType.trim() ? (
              <Text style={styles.bodyText}>Company Type: {custom.companyType}</Text>
            ) : null}
            {typeof custom.industryCategory === 'string' &&
            custom.industryCategory.trim() ? (
              <Text style={styles.bodyText}>Industry: {custom.industryCategory}</Text>
            ) : null}
            {typeof custom.companySize === 'string' && custom.companySize.trim() ? (
              <Text style={styles.bodyText}>Company Size: {custom.companySize}</Text>
            ) : null}
            {typeof custom.headquarters === 'string' && custom.headquarters.trim() ? (
              <Text style={styles.bodyText}>Headquarters: {custom.headquarters}</Text>
            ) : null}
            {typeof custom.additionalCompanyInfo === 'string' &&
            custom.additionalCompanyInfo.trim() ? (
              <Text style={styles.bodyText}>{custom.additionalCompanyInfo}</Text>
            ) : null}
          </View>

          {companyServices.length > 0 && (
            <View style={styles.card}>
              <View style={styles.cardHeaderRow}>
                <Briefcase size={18} color={COLORS.primary} />
                <Text style={styles.cardTitle}>
                  Services Provided ({companyServices.length})
                </Text>
              </View>
              <View style={{ gap: 10 }}>
                {companyServices.map((svc) => (
                  <View
                    key={svc.id}
                    style={{
                      flexDirection: 'row',
                      gap: 10,
                      padding: 10,
                      borderRadius: RADIUS.md,
                      backgroundColor: COLORS.background,
                      borderWidth: 1,
                      borderColor: COLORS.border,
                      alignItems: 'center',
                    }}
                  >
                    {svc.imageUrl ? (
                      <Image
                        source={{ uri: svc.imageUrl }}
                        style={{
                          width: 56,
                          height: 56,
                          borderRadius: RADIUS.sm,
                          backgroundColor: COLORS.borderLight,
                        }}
                        resizeMode="cover"
                      />
                    ) : null}
                    <View style={{ flex: 1, gap: 2 }}>
                      <Text style={styles.boldText}>{svc.name}</Text>
                      {svc.description ? (
                        <Text style={styles.bodyText}>{svc.description}</Text>
                      ) : null}
                    </View>
                  </View>
                ))}
              </View>
            </View>
          )}

          {(custom.companyIntro ||
            custom.companyHistory ||
            custom.missionVision ||
            custom.additionalCompanyDescription) && (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>About Our Company</Text>
              {typeof custom.companyIntro === 'string' && custom.companyIntro.trim() ? (
                <>
                  <Text style={styles.subLabel}>Introduction</Text>
                  <Text style={styles.bodyText}>{custom.companyIntro}</Text>
                </>
              ) : null}
              {typeof custom.companyHistory === 'string' &&
              custom.companyHistory.trim() ? (
                <>
                  <Text style={styles.subLabel}>Company History</Text>
                  <Text style={styles.bodyText}>{custom.companyHistory}</Text>
                </>
              ) : null}
              {typeof custom.missionVision === 'string' &&
              custom.missionVision.trim() ? (
                <>
                  <Text style={styles.subLabel}>Mission & Vision</Text>
                  <Text style={styles.bodyText}>{custom.missionVision}</Text>
                </>
              ) : null}
              {typeof custom.additionalCompanyDescription === 'string' &&
              custom.additionalCompanyDescription.trim() ? (
                <>
                  <Text style={styles.subLabel}>More Details</Text>
                  <Text style={styles.bodyText}>
                    {custom.additionalCompanyDescription}
                  </Text>
                </>
              ) : null}
            </View>
          )}
        </>
      )}

      {/* FAMILY CUSTOM SECTIONS */}
      {isFamily && (
        <>
          <View style={styles.card}>
            <View style={styles.cardHeaderRow}>
              <Heart size={18} color={COLORS.primary} />
              <Text style={styles.cardTitle}>Our Family Story</Text>
            </View>
            <Text style={styles.bodyText}>
              {typeof custom.familyStory === 'string' && custom.familyStory.trim()
                ? custom.familyStory
                : profile.aboutMe || 'Sharing our family story and values.'}
            </Text>
            {typeof custom.familyHeadName === 'string' && custom.familyHeadName.trim() ? (
              <Text style={styles.boldText}>Family Head: {custom.familyHeadName}</Text>
            ) : null}
            {typeof custom.familyMembersCount === 'string' &&
            custom.familyMembersCount.trim() ? (
              <Text style={styles.mutedText}>
                Members: {custom.familyMembersCount}
              </Text>
            ) : null}
          </View>

          {memories.length > 0 && (
            <View style={styles.card}>
              <View style={styles.cardHeaderRow}>
                <Sparkles size={18} color={COLORS.primary} />
                <Text style={styles.cardTitle}>Family Memories ({memories.length}/5)</Text>
              </View>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
                {memories.map((mem) => (
                  <TouchableOpacity
                    key={mem.id}
                    style={{
                      width: '47%',
                      borderRadius: RADIUS.md,
                      overflow: 'hidden',
                      borderWidth: 1,
                      borderColor: COLORS.border,
                      backgroundColor: COLORS.background,
                    }}
                    activeOpacity={0.9}
                    onPress={() => setViewingMemory(mem)}
                  >
                    <Image
                      source={{ uri: mem.imageUrl }}
                      style={{ width: '100%', height: 120 }}
                      resizeMode="cover"
                    />
                    {mem.title || mem.description ? (
                      <View style={{ padding: 8, gap: 2 }}>
                        {mem.title ? (
                          <Text style={styles.boldText} numberOfLines={1}>
                            {mem.title}
                          </Text>
                        ) : null}
                        {mem.description ? (
                          <Text style={styles.mutedText} numberOfLines={2}>
                            {mem.description}
                          </Text>
                        ) : null}
                      </View>
                    ) : null}
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}
        </>
      )}

      {/* FITNESS PERSONS CUSTOM SECTIONS */}
      {isFitness && (
        <>
          <View style={styles.card}>
            <View style={styles.cardHeaderRow}>
              <Dumbbell size={18} color={COLORS.primary} />
              <Text style={styles.cardTitle}>Fitness Profile &amp; Specialty</Text>
            </View>
            {typeof custom.fitnessSpecialty === 'string' &&
            custom.fitnessSpecialty.trim() ? (
              <Text style={styles.boldText}>Specialty: {custom.fitnessSpecialty}</Text>
            ) : null}
            {typeof custom.gymStudioName === 'string' && custom.gymStudioName.trim() ? (
              <Text style={styles.bodyText}>Gym / Studio: {custom.gymStudioName}</Text>
            ) : null}
            {typeof custom.fitnessCertifications === 'string' &&
            custom.fitnessCertifications.trim() ? (
              <Text style={styles.bodyText}>
                Certifications: {custom.fitnessCertifications}
              </Text>
            ) : null}
            {typeof custom.fitnessFocus === 'string' && custom.fitnessFocus.trim() ? (
              <Text style={styles.bodyText}>{custom.fitnessFocus}</Text>
            ) : profile.aboutMe ? (
              <Text style={styles.bodyText}>{profile.aboutMe}</Text>
            ) : null}
          </View>

          {memories.length > 0 && (
            <View style={styles.card}>
              <View style={styles.cardHeaderRow}>
                <Dumbbell size={18} color={COLORS.primary} />
                <Text style={styles.cardTitle}>Fitness Gallery ({memories.length}/5)</Text>
              </View>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
                {memories.map((mem) => (
                  <TouchableOpacity
                    key={mem.id}
                    style={{
                      width: '47%',
                      borderRadius: RADIUS.md,
                      overflow: 'hidden',
                      borderWidth: 1,
                      borderColor: COLORS.border,
                      backgroundColor: COLORS.background,
                    }}
                    activeOpacity={0.9}
                    onPress={() => setViewingMemory(mem)}
                  >
                    <Image
                      source={{ uri: mem.imageUrl }}
                      style={{ width: '100%', height: 120 }}
                      resizeMode="cover"
                    />
                    {mem.title || mem.description ? (
                      <View style={{ padding: 8, gap: 2 }}>
                        {mem.title ? (
                          <Text style={styles.boldText} numberOfLines={1}>
                            {mem.title}
                          </Text>
                        ) : null}
                        {mem.description ? (
                          <Text style={styles.mutedText} numberOfLines={2}>
                            {mem.description}
                          </Text>
                        ) : null}
                      </View>
                    ) : null}
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}
        </>
      )}

      {/* LAWYER CUSTOM SECTIONS */}
      {isLawyer && (
        <View style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <Scale size={18} color={COLORS.primary} />
            <Text style={styles.cardTitle}>Legal Practice Details</Text>
          </View>
          {typeof custom.barCouncilId === 'string' && custom.barCouncilId.trim() ? (
            <Text style={styles.boldText}>
              Bar Council Enrollment No: {custom.barCouncilId}
            </Text>
          ) : null}
          {typeof custom.practiceAreas === 'string' && custom.practiceAreas.trim() ? (
            <Text style={styles.bodyText}>Practice Areas: {custom.practiceAreas}</Text>
          ) : null}
          {typeof custom.courtName === 'string' && custom.courtName.trim() ? (
            <Text style={styles.bodyText}>Court / Location: {custom.courtName}</Text>
          ) : null}
          {profile.experienceLabel ? (
            <Text style={styles.bodyText}>Experience: {profile.experienceLabel}</Text>
          ) : null}
          {typeof custom.consultationDetails === 'string' &&
          custom.consultationDetails.trim() ? (
            <Text style={styles.orangeSubText}>
              Consultation: {custom.consultationDetails}
            </Text>
          ) : null}
          {profile.aboutMe ? (
            <Text style={[styles.bodyText, { marginTop: 6 }]}>{profile.aboutMe}</Text>
          ) : null}
        </View>
      )}

      {/* STANDARD PORTFOLIO SECTIONS (HIDDEN FOR COUPLES, FRIENDS/TEAMS, COMPANY) */}
      {!useCustomLayout && (
        <>
        {/* SKILLS */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Skills & Specialization</Text>
          <Text style={styles.subLabel}>Main Skills</Text>
          <View style={styles.chipsWrap}>
            {profile.mainSkills.map((s) => (
              <View key={s} style={styles.skillChip}>
                <Text style={styles.skillChipText}>{s}</Text>
              </View>
            ))}
          </View>

          {profile.additionalSkills.length > 0 && (
            <>
              <Text style={styles.subLabel}>Additional & Technical Skills</Text>
              <View style={styles.chipsWrap}>
                {[...profile.additionalSkills, ...profile.technicalSkills].map(
                  (s, idx) => (
                    <View key={`${s}-${idx}`} style={styles.neutralChip}>
                      <Text style={styles.neutralChipText}>{s}</Text>
                    </View>
                  )
                )}
              </View>
            </>
          )}

          <Text style={styles.subLabel}>Specialization</Text>
          <Text style={styles.bodyText}>{profile.specialization}</Text>
        </View>

        {/* EDUCATION */}
        <View style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <GraduationCap size={18} color={COLORS.primary} />
            <Text style={styles.cardTitle}>Education</Text>
          </View>
          <Text style={styles.boldText}>{profile.qualification}</Text>
          <Text style={styles.bodyText}>
            {profile.collegeOrSchool} • {profile.course}
          </Text>
          <Text style={styles.mutedText}>
            Completed: {profile.completionYear}
          </Text>
        </View>

        {/* WORK EXPERIENCE */}
        <View style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <Briefcase size={18} color={COLORS.primary} />
            <Text style={styles.cardTitle}>Work Experience</Text>
          </View>
          <Text style={styles.boldText}>
            {profile.previousRole} — {profile.previousCompany}
          </Text>
          <Text style={styles.orangeSubText}>{profile.experienceLabel}</Text>
          <Text style={styles.bodyText}>{profile.workDescription}</Text>
        </View>

        {/* RESUME / BIODATA */}
        <View style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <FileText size={18} color={COLORS.primary} />
            <Text style={styles.cardTitle}>Resume & Biodata</Text>
          </View>

          {canViewResume ? (
            <>
              <Text style={styles.bodyText}>
                {profile.resumeFileName ?? 'Standard StoreMate Biodata'}
              </Text>
              <View style={styles.resumeActions}>
                <TouchableOpacity
                  onPress={() => {
                    if (profile.resumeUri) {
                      Linking.openURL(profile.resumeUri).catch(() => {});
                    } else {
                      Alert.alert(
                        'Resume Preview',
                        'Resume PDF preview is available once uploaded.'
                      );
                    }
                  }}
                  style={styles.resumeActionBtn}
                >
                  <Eye size={14} color={COLORS.textInverse} />
                  <Text style={styles.resumeActionText}>Preview Resume</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => {
                    if (profile.resumeUri) {
                      Linking.openURL(profile.resumeUri).catch(() => {});
                    } else {
                      Alert.alert(
                        'Download PDF',
                        'Resume PDF download is available once uploaded.'
                      );
                    }
                  }}
                  style={styles.resumeOutlineBtn}
                >
                  <Download size={14} color={COLORS.textPrimary} />
                  <Text style={styles.resumeOutlineText}>Download PDF</Text>
                </TouchableOpacity>
              </View>

              {profile.certificates && profile.certificates.length > 0 && (
                <View style={styles.certsWrap}>
                  <Text style={styles.subLabel}>Certificates</Text>
                  {profile.certificates.map((cert) => (
                    <View key={cert} style={styles.certRow}>
                      <Award size={14} color={COLORS.primary} />
                      <Text style={styles.bodyText}>{cert}</Text>
                    </View>
                  ))}
                </View>
              )}
            </>
          ) : (
            <View style={styles.lockedBox}>
              <Lock size={16} color={COLORS.primary} />
              <Text style={styles.lockedText}>
                Resume & contact details are protected by the profile owner’s
                privacy settings.
              </Text>
            </View>
          )}
        </View>

        {/* CATEGORY-SPECIFIC DETAILS */}
        {Object.keys(custom).length > 0 && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>{profile.categoryFilter} Details</Text>
            {Array.isArray(custom.technologies) && custom.technologies.length > 0 && (
              <Text style={styles.bodyText}>Technologies: {(custom.technologies as string[]).join(', ')}</Text>
            )}
            {Array.isArray(custom.programmingLanguages) && custom.programmingLanguages.length > 0 && (
              <Text style={styles.bodyText}>Languages: {(custom.programmingLanguages as string[]).join(', ')}</Text>
            )}
            {typeof custom.contentCategory === 'string' && custom.contentCategory ? (
              <Text style={styles.bodyText}>Content Category: {custom.contentCategory}</Text>
            ) : null}
            {Array.isArray(custom.marketingServices) && custom.marketingServices.length > 0 && (
              <Text style={styles.bodyText}>Services: {(custom.marketingServices as string[]).join(', ')}</Text>
            )}
            {typeof custom.sportName === 'string' && custom.sportName ? (
              <Text style={styles.bodyText}>Sport: {custom.sportName}{custom.playingPosition ? ` • ${String(custom.playingPosition)}` : ''}</Text>
            ) : null}
            {typeof custom.clubsTeams === 'string' && custom.clubsTeams ? (
              <Text style={styles.bodyText}>Clubs / Teams: {custom.clubsTeams}</Text>
            ) : null}
            {typeof custom.achievements === 'string' && custom.achievements ? (
              <Text style={styles.bodyText}>Achievements: {custom.achievements}</Text>
            ) : null}
            {typeof custom.awards === 'string' && custom.awards ? (
              <Text style={styles.bodyText}>Awards: {custom.awards}</Text>
            ) : null}
            {Array.isArray(custom.photographyGenres) && custom.photographyGenres.length > 0 && (
              <Text style={styles.bodyText}>Genres: {(custom.photographyGenres as string[]).join(', ')}</Text>
            )}
            {Array.isArray(custom.editingTools) && custom.editingTools.length > 0 && (
              <Text style={styles.bodyText}>Editing Tools: {(custom.editingTools as string[]).join(', ')}</Text>
            )}
            {Array.isArray(custom.editingServices) && custom.editingServices.length > 0 && (
              <Text style={styles.bodyText}>Editing Services: {(custom.editingServices as string[]).join(', ')}</Text>
            )}
            {typeof custom.gameName === 'string' && custom.gameName ? (
              <Text style={styles.bodyText}>
                Game: {custom.gameName}
                {custom.gamingUsername ? ` • IGN: ${String(custom.gamingUsername)}` : ''}
                {custom.gameId ? ` • Game ID / UID: ${String(custom.gameId)}` : ''}
              </Text>
            ) : custom.gameId || custom.gamingUsername ? (
              <Text style={styles.bodyText}>
                {custom.gamingUsername ? `IGN: ${String(custom.gamingUsername)}` : ''}
                {custom.gamingUsername && custom.gameId ? ' • ' : ''}
                {custom.gameId ? `Game ID / UID: ${String(custom.gameId)}` : ''}
              </Text>
            ) : null}
            {typeof custom.teamLeader === 'string' && custom.teamLeader ? (
              <Text style={styles.bodyText}>Team Leader: {custom.teamLeader}</Text>
            ) : null}
            {Array.isArray(custom.teamMembers) && custom.teamMembers.length > 0 && (
              <Text style={styles.bodyText}>Team Members: {(custom.teamMembers as string[]).join(', ')}</Text>
            )}
            {typeof custom.tournamentDetails === 'string' && custom.tournamentDetails ? (
              <Text style={styles.bodyText}>Tournaments: {custom.tournamentDetails}</Text>
            ) : null}
            {typeof custom.collegeName === 'string' && custom.collegeName ? (
              <Text style={styles.bodyText}>College: {custom.collegeName}{custom.yearOfStudy ? ` • ${String(custom.yearOfStudy)}` : ''}</Text>
            ) : null}
            {Array.isArray(custom.facilities) && custom.facilities.length > 0 && (
              <Text style={styles.bodyText}>Facilities: {(custom.facilities as string[]).join(', ')}</Text>
            )}
            {typeof custom.businessTimings === 'string' && custom.businessTimings ? (
              <Text style={styles.bodyText}>Timings: {custom.businessTimings}</Text>
            ) : null}
            {custom.customFields && typeof custom.customFields === 'object'
              ? Object.entries(custom.customFields as Record<string, unknown>).map(([k, v]) => (
                  <Text key={k} style={styles.bodyText}>{k}: {String(v)}</Text>
                ))
              : null}
          </View>
        )}

        {/* ACHIEVEMENTS (MAX 5, PRESERVES LEGACY PROJECTS) */}
        <ProfileCatalogSection
          mode="achievements"
          profileId={profile.id}
          isOwner={isOwner}
          accessToken={accessToken}
        />
        </>
      )}

        {/* PORTRAIT 4:5 SOCIAL POSTS (MAX 5) */}
        <CareerProfilePostsSection
          profileId={profile.id}
          profileName={profile.fullName}
          profileAvatar={profile.imageUrl}
          posts={posts}
          isOwner={isOwner}
          accessToken={accessToken}
          onPostsUpdated={setPosts}
        />

      {/* FULL-SIZE MEMORY VIEWER */}
      <Modal
        visible={Boolean(viewingMemory)}
        transparent
        animationType="fade"
        onRequestClose={() => setViewingMemory(null)}
      >
        <View
          style={{
            flex: 1,
            backgroundColor: 'rgba(0,0,0,0.9)',
            justifyContent: 'center',
            alignItems: 'center',
            padding: 16,
          }}
        >
          <TouchableOpacity
            onPress={() => setViewingMemory(null)}
            style={{
              position: 'absolute',
              top: 44,
              right: 20,
              width: 38,
              height: 38,
              borderRadius: 19,
              backgroundColor: 'rgba(255,255,255,0.2)',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 10,
            }}
          >
            <X size={20} color="#FFFFFF" />
          </TouchableOpacity>
          {viewingMemory ? (
            <View style={{ width: '100%', maxWidth: 520, alignItems: 'center', gap: 10 }}>
              {viewingMemory.imageUrl ? (
                <Image
                  source={{ uri: viewingMemory.imageUrl }}
                  style={{ width: '100%', height: 380, borderRadius: RADIUS.lg }}
                  resizeMode="contain"
                />
              ) : null}
              {viewingMemory.title ? (
                <Text style={{ color: '#FFFFFF', fontSize: 16, fontWeight: '800', textAlign: 'center' }}>
                  {viewingMemory.title}{viewingMemory.year ? ` (${viewingMemory.year})` : ''}
                </Text>
              ) : null}
              {viewingMemory.description ? (
                <Text style={{ color: '#E2E8F0', fontSize: 13.5, textAlign: 'center' }}>
                  {viewingMemory.description}
                </Text>
              ) : null}
            </View>
          ) : null}
        </View>
      </Modal>
    </UniversalProfileDetailLayout>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    backgroundColor: COLORS.secondary,
    paddingHorizontal: SPACING.lg,
    paddingBottom: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#1F2937',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    flex: 1,
    color: COLORS.textInverse,
    fontSize: 17,
    fontWeight: '800',
  },
  headerRight: {
    flexDirection: 'row',
    gap: 8,
  },
  headerIconBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#1F2937',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    padding: SPACING.lg,
    gap: 12,
    paddingBottom: 96,
  },
  heroCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    flexDirection: 'row',
    gap: 14,
    alignItems: 'center',
    ...SHADOWS.card,
  },
  avatar: {
    width: 82,
    height: 92,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.borderLight,
  },
  heroInfo: {
    flex: 1,
    gap: 3,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  fullName: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.textPrimary,
    flexShrink: 1,
  },
  vipPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: COLORS.secondary,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: RADIUS.pill,
  },
  vipPillText: {
    color: COLORS.primary,
    fontSize: 10,
    fontWeight: '800',
  },
  profession: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.primary,
  },
  metaText: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  locRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  locText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textMuted,
    flex: 1,
  },
  salaryText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginTop: 2,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 6,
    ...SHADOWS.subtle,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  subLabel: {
    fontSize: 11.5,
    fontWeight: '800',
    color: COLORS.textMuted,
    marginTop: 4,
    textTransform: 'uppercase',
  },
  boldText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  orangeSubText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.primary,
  },
  bodyText: {
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 19,
  },
  mutedText: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  skillChip: {
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
  },
  skillChipText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: COLORS.primaryDark,
  },
  neutralChip: {
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
  },
  neutralChipText: {
    fontSize: 11.5,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  resumeActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 6,
  },
  resumeActionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.primary,
    paddingVertical: 9,
    borderRadius: RADIUS.pill,
  },
  resumeActionText: {
    color: COLORS.textInverse,
    fontSize: 12.5,
    fontWeight: '800',
  },
  resumeOutlineBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 9,
    borderRadius: RADIUS.pill,
  },
  resumeOutlineText: {
    color: COLORS.textPrimary,
    fontSize: 12.5,
    fontWeight: '700',
  },
  certsWrap: {
    marginTop: 6,
    gap: 4,
  },
  certRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  lockedBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.primaryLight,
    padding: 10,
    borderRadius: RADIUS.md,
  },
  lockedText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  socialRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  socialPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
  },
  socialText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  noticeBox: {
    backgroundColor: COLORS.primaryLight,
    borderWidth: 1,
    borderColor: '#FDBA74',
    padding: 10,
    borderRadius: RADIUS.md,
  },
  noticeText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textPrimary,
    lineHeight: 17,
  },
  plansList: {
    gap: 8,
  },
  planRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.background,
    padding: 10,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  planTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  planDesc: {
    fontSize: 11.5,
    color: COLORS.textSecondary,
    marginTop: 1,
  },
  planPriceBadge: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
  },
  planPriceText: {
    color: COLORS.textInverse,
    fontSize: 11.5,
    fontWeight: '800',
  },
  bottomBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: SPACING.lg,
    paddingTop: 12,
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  callBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    backgroundColor: COLORS.primary,
    paddingVertical: 13,
    borderRadius: RADIUS.pill,
  },
  callBtnText: {
    color: COLORS.textInverse,
    fontSize: 14.5,
    fontWeight: '800',
  },
  waBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    backgroundColor: COLORS.secondary,
    paddingVertical: 13,
    borderRadius: RADIUS.pill,
  },
  waBtnText: {
    color: COLORS.textInverse,
    fontSize: 14.5,
    fontWeight: '800',
  },
});
