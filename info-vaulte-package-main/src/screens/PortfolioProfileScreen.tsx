import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Linking,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import {
  ArrowLeft,
  Award,
  Briefcase,
  Download,
  Edit3,
  Eye,
  FileText,
  GraduationCap,
  Mail,
  MapPin,
  Phone,
  Share2,
  User,
  X,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CircularLogoPicker } from '../components/CircularLogoPicker';
import { CareerHubCreateProfileModal } from '../components/CareerHubCreateProfileModal';
import {
  isCompanyCategory,
  isCouplesCategory,
  isFamilyCategory,
  isFitnessCategory,
  isFriendsOrTeamsCategory,
  isLawyerCategory,
} from '../utils/portfolioCategoryHelpers';
import { PlanPaymentModal } from '../components/PlanPaymentModal';
import { ProfileCatalogSection } from '../components/ProfileCatalogSection';
import { DynamicFieldsDisplay } from '../components/DynamicFormRenderer';
import {
  ProfileProjectItem,
  ProjectsDisplay,
  ProjectsEditor,
} from '../components/ProjectsSection';
import { ProfileSkeleton } from '../components/Skeleton';
import {
  UniversalProfileDetailLayout,
  UniversalSocialLink,
} from '../components/UniversalProfileDetailLayout';
import { SocialPlatform } from '../components/BrandSocialIcons';
import { buildSocialUrl } from '../utils/socialLinks';
import {
  sanitizeSocialLinks,
  SocialLinksDisplay,
  SocialLinksPicker,
} from '../components/SocialLinksSection';
import {
  BackendPortfolioProfile,
  clearApiReadCache,
  createPortfolioProfileApi,
  DynamicCategoryTreeDTO,
  getMyPortfolioProfileApi,
  getPublicPortfolioProfileApi,
  PublicationStatus,
  updateMyPortfolioProfileApi,
  updatePortfolioProfileByIdApi,
  uploadImageApi,
} from '../api/backendApi';
import {
  getInstantDynamicCategories,
  hydrateDynamicCategoriesFromStorage,
  loadAndCacheDynamicCategories,
} from '../services/categoryCacheService';
import { invalidateMyAccountsCache } from '../services/accountsCacheService';
import { useAuth } from '../context/AuthContext';
import { TAMIL_NADU_DISTRICTS } from '../data/districts';
import { COLORS, RADIUS, SHADOWS, SPACING } from '../theme/theme';

const PROFESSION_SUGGESTIONS = [
  'Software Developer',
  'Graphic Designer',
  'Driver',
  'Painter',
  'Electrician',
  'Plumber',
  'Photographer',
  'Other',
];

interface PortfolioProfileScreenProps {
  mode: 'view' | 'create' | 'edit';
  profileId?: string;
  onBack: () => void;
  onSaved?: () => void;
}

export const PortfolioProfileScreen: React.FC<PortfolioProfileScreenProps> = ({
  mode: initialMode,
  profileId,
  onBack,
  onSaved,
}) => {
  const insets = useSafeAreaInsets();
  const { accessToken, user, refreshUser } = useAuth();

  const [mode, setMode] = useState<'view' | 'create' | 'edit'>(initialMode);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [profile, setProfile] = useState<BackendPortfolioProfile | null>(null);

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [category, setCategory] = useState('IT Professionals');
  const [subCategory, setSubCategory] = useState('');
  const [portfolioCatTree, setPortfolioCatTree] = useState<DynamicCategoryTreeDTO[]>(() =>
    getInstantDynamicCategories('professional')
  );
  const [profession, setProfession] = useState('Software Developer');
  const [description, setDescription] = useState('');
  const [contactNumber, setContactNumber] = useState(user?.phoneNumber || '');
  const [whatsappNumber, setWhatsappNumber] = useState(user?.phoneNumber || '');
  const [email, setEmail] = useState('');
  const [district, setDistrict] = useState('Coimbatore');
  const [locality, setLocality] = useState('');
  const [location, setLocation] = useState('Coimbatore');
  const [skillsText, setSkillsText] = useState('');
  const [additionalSkillsText, setAdditionalSkillsText] = useState('');
  const [specialization, setSpecialization] = useState('');
  const [age, setAge] = useState('');
  const [expectedSalary, setExpectedSalary] = useState('');
  const [gamingUsername, setGamingUsername] = useState('');
  const [gameId, setGameId] = useState('');
  const [gameName, setGameName] = useState('');
  const [playingPosition, setPlayingPosition] = useState('');
  const [careerObjective, setCareerObjective] = useState('');
  const [professionalDescription, setProfessionalDescription] = useState('');
  const [experience, setExperience] = useState('');
  const [experienceYears, setExperienceYears] = useState('');
  const [experienceSummary, setExperienceSummary] = useState('');
  const [education, setEducation] = useState('');
  const [educationInstitution, setEducationInstitution] = useState('');
  const [educationYear, setEducationYear] = useState('');
  const [certificatesText, setCertificatesText] = useState('');
  const [socialLinks, setSocialLinks] = useState<Record<string, string>>({});
  const [resumeUrl, setResumeUrl] = useState<string | null>(null);
  const [resumeFileName, setResumeFileName] = useState<string | null>(null);
  const [projects, setProjects] = useState<ProfileProjectItem[]>([]);
  const [uploadingResume, setUploadingResume] = useState(false);
  const [payModalOpen, setPayModalOpen] = useState(false);
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [publicationStatus, setPublicationStatus] =
    useState<PublicationStatus>('PUBLISHED');

  const populateForm = useCallback((p: BackendPortfolioProfile) => {
    setFullName(p.fullName);
    setCategory(p.category || 'IT Professionals');
    setSubCategory(p.subCategory || '');
    setProfession(p.profession);
    setDescription(p.description || '');
    setContactNumber(p.contactNumber || '');
    setWhatsappNumber(p.whatsappNumber || '');
    setEmail(p.email || '');
    setDistrict(p.district || 'Coimbatore');
    setLocality(p.locality || '');
    setLocation(p.location || p.district || '');
    setAge(p.portfolioDetails?.age || '');
    setExpectedSalary(p.portfolioDetails?.expectedSalary || '');
    setGamingUsername(String(p.portfolioDetails?.gamingUsername || ''));
    setGameId(String(p.portfolioDetails?.gameId || ''));
    setGameName(String(p.portfolioDetails?.gameName || ''));
    setPlayingPosition(String(p.portfolioDetails?.playingPosition || ''));
    setCareerObjective(p.portfolioDetails?.careerObjective || '');
    setProfessionalDescription(p.portfolioDetails?.professionalDescription || '');
    setSkillsText((p.portfolioDetails?.skills || []).join(', '));
    setAdditionalSkillsText((p.portfolioDetails?.additionalSkills || []).join(', '));
    setSpecialization(p.portfolioDetails?.specialization || '');
    setExperience(p.portfolioDetails?.experience || '');
    setExperienceYears(p.portfolioDetails?.experienceYears || '');
    setExperienceSummary(p.portfolioDetails?.experienceSummary || '');
    setEducation(p.portfolioDetails?.education || '');
    setEducationInstitution(p.portfolioDetails?.educationInstitution || '');
    setEducationYear(p.portfolioDetails?.educationYear || '');
    setCertificatesText((p.portfolioDetails?.certificates || []).join(', '));
    setSocialLinks(p.portfolioDetails?.socialLinks || {});
    setResumeUrl(p.portfolioDetails?.resumeUrl || null);
    setResumeFileName(p.portfolioDetails?.resumeFileName || null);
    setProjects(Array.isArray(p.portfolioDetails?.projects) ? p.portfolioDetails.projects.slice(0, 5) : []);
    setProfileImage(p.profileImage || null);
    setPublicationStatus(p.publicationStatus || 'PUBLISHED');
  }, []);

  const loadProfile = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      if (profileId && initialMode === 'view') {
        if (accessToken) {
          const mine = await getMyPortfolioProfileApi(accessToken).catch(() => ({
            portfolioProfile: null,
          }));
          if (mine.portfolioProfile && mine.portfolioProfile.id === profileId) {
            setProfile(mine.portfolioProfile);
            populateForm(mine.portfolioProfile);
            setLoading(false);
            return;
          }
        }
        const pub = await getPublicPortfolioProfileApi(profileId);
        setProfile(pub.portfolioProfile);
        populateForm(pub.portfolioProfile);
        setLoading(false);
        return;
      }

      if (!accessToken) {
        setError('Please login to manage your Portfolio Profile.');
        setLoading(false);
        return;
      }

      if (initialMode === 'create') {
        setProfile(null);
        setMode('create');
        setLoading(false);
        return;
      }

      const mine = await getMyPortfolioProfileApi(accessToken);
      if (mine.portfolioProfile) {
        setProfile(mine.portfolioProfile);
        populateForm(mine.portfolioProfile);
      } else {
        setProfile(null);
        setMode('create');
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to load Portfolio Profile.'
      );
    } finally {
      setLoading(false);
    }
  }, [accessToken, initialMode, populateForm, profileId]);

  useEffect(() => {
    let active = true;
    hydrateDynamicCategoriesFromStorage('professional').then((cached) => {
      if (active && cached.length > 0) setPortfolioCatTree(cached);
    });
    loadAndCacheDynamicCategories('professional')
      .then((fresh) => {
        if (active && fresh.length > 0) setPortfolioCatTree(fresh);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadProfile();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadProfile]);

  const handlePickResume = async () => {
    if (!accessToken) return;
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'image/*'],
        copyToCacheDirectory: true,
      });
      if (result.canceled || !result.assets?.[0]) return;
      const asset = result.assets[0];
      setUploadingResume(true);
      setError('');
      const uploaded = await uploadImageApi(
        {
          uri: asset.uri,
          fileName: asset.name || `resume_${Date.now()}.pdf`,
          mimeType: asset.mimeType || 'application/pdf',
        },
        'documents',
        accessToken
      );
      setResumeUrl(uploaded.url);
      setResumeFileName(asset.name || 'Resume.pdf');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to upload resume.'
      );
    } finally {
      setUploadingResume(false);
    }
  };

  const splitCommaList = (raw: string) =>
    raw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

  const buildPayload = () => ({
    fullName: fullName.trim(),
    profession: profession.trim(),
    category: category.trim() || 'IT Professionals',
    subCategory: subCategory.trim() || null,
    description: description.trim(),
    contactNumber: contactNumber.trim(),
    whatsappNumber: whatsappNumber.trim() || contactNumber.trim(),
    email: email.trim() || null,
    location: (location.trim() || [locality, district].filter(Boolean).join(', ')).trim(),
    district,
    locality: locality.trim() || null,
    profileImage,
    portfolioDetails: {
      age: age.trim() || undefined,
      expectedSalary: expectedSalary.trim() || undefined,
      careerObjective: careerObjective.trim() || undefined,
      professionalDescription: professionalDescription.trim() || undefined,
      skills: splitCommaList(skillsText),
      additionalSkills: splitCommaList(additionalSkillsText),
      specialization: specialization.trim() || undefined,
      experience: experience.trim() || undefined,
      experienceYears: experienceYears.trim() || undefined,
      experienceSummary: experienceSummary.trim() || undefined,
      education: education.trim() || undefined,
      educationInstitution: educationInstitution.trim() || undefined,
      educationYear: educationYear.trim() || undefined,
      certificates: splitCommaList(certificatesText),
      socialLinks: sanitizeSocialLinks(socialLinks),
      resumeUrl: resumeUrl || null,
      resumeFileName: resumeFileName || null,
      projects: projects.slice(0, 5),
      ...(category === 'E-sports Players'
        ? {
            gamingUsername: gamingUsername.trim() || undefined,
            gameId: gameId.trim() || undefined,
            gameName: gameName.trim() || undefined,
            playingPosition: playingPosition.trim() || undefined,
          }
        : {}),
    },
    publicationStatus,
  });

  const executeCreateOrUpdate = async () => {
    if (!accessToken) throw new Error('Please sign in first.');
    const payload = buildPayload();
    const res =
      mode === 'create'
        ? await createPortfolioProfileApi(payload, accessToken)
        : profile?.id
          ? await updatePortfolioProfileByIdApi(profile.id, payload, accessToken)
          : await updateMyPortfolioProfileApi(payload, accessToken);

    setProfile(res.portfolioProfile);
    populateForm(res.portfolioProfile);
    invalidateMyAccountsCache(user?.id);
    clearApiReadCache();
    await refreshUser().catch(() => {});
    onSaved?.();
  };

  const handleSave = async () => {
    if (!accessToken) return;
    setError('');
    if (fullName.trim().length < 2) {
      setError('Full name is required.');
      return;
    }
    if (profession.trim().length < 2) {
      setError('Profession is required.');
      return;
    }
    if (description.trim().length < 10) {
      setError('About Me / Summary must be at least 10 characters.');
      return;
    }
    if (!/^[+]?[0-9\s-]{8,15}$/.test(contactNumber.trim())) {
      setError('Please enter a valid contact number.');
      return;
    }
    if (category === 'E-sports Players') {
      if (gamingUsername.trim().length < 2) {
        setError('User Name (Gaming Username) is required for E-sports profiles.');
        return;
      }
      if (gameId.trim().length < 3 || !/^[a-zA-Z0-9#._-]{3,40}$/.test(gameId.trim())) {
        setError('Please enter a valid Game ID / UID (3-40 characters).');
        return;
      }
    }

    if (mode === 'create') {
      setPayModalOpen(true);
      return;
    }

    setSaving(true);
    try {
      await executeCreateOrUpdate();
      setMode('view');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to save Portfolio Profile.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleShare = async () => {
    if (!profile) return;
    await Share.share({
      message: `${profile.fullName} - ${profile.profession} (${profile.district}). Contact: ${profile.contactNumber}`,
    }).catch(() => {});
  };

  const isOwner = Boolean(profile && user?.id && profile.userId === user.id);

  if (loading) {
    return (
      <View style={styles.screen}>
        <View style={[styles.header, { paddingTop: Math.max(insets.top, 14) }]}>
          <TouchableOpacity onPress={onBack} style={styles.backBtn}>
            <ArrowLeft size={20} color={COLORS.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Portfolio Profile</Text>
        </View>
        <ProfileSkeleton />
      </View>
    );
  }

  if (mode === 'view' && profile) {
    const socialObj = (profile.portfolioDetails?.socialLinks || {}) as Record<
      string,
      string
    >;
    const mappedSocials: UniversalSocialLink[] = [];
    const platformMap: [string, SocialPlatform][] = [
      ['instagram', 'instagram'],
      ['telegram', 'telegram'],
      ['facebook', 'facebook'],
      ['youtube', 'youtube'],
      ['linkedin', 'linkedin'],
      ['x', 'x'],
      ['twitter', 'x'],
      ['whatsapp', 'whatsapp'],
      ['website', 'website'],
    ];
    for (const [k, platform] of platformMap) {
      const built = buildSocialUrl(platform, socialObj[k]);
      if (built.valid && built.url) {
        mappedSocials.push({ platform, url: built.url });
      }
    }

    const achievementMedia = (
      profile.portfolioDetails as Record<string, unknown> | undefined
    )?.achievementMedia as string[] | undefined;
    const bannerList =
      Array.isArray(achievementMedia) && achievementMedia.length > 0
        ? achievementMedia
        : profile.profileImage
          ? [profile.profileImage]
          : [];

    const locText =
      [profile.locality, profile.district].filter(Boolean).join(', ') ||
      profile.location;

    return (
      <UniversalProfileDetailLayout
        targetId={profile.id}
        profileType="portfolio"
        name={profile.fullName}
        categoryLabel={profile.profession}
        subtitle={
          profile.portfolioDetails?.expectedSalary
            ? `Expected: ${profile.portfolioDetails.expectedSalary}`
            : undefined
        }
        badgeText={
          [profile.category, profile.subCategory].filter(Boolean).join(' • ') ||
          'Portfolio'
        }
        bannerImages={bannerList}
        avatarUrl={profile.profileImage || null}
        about={profile.description}
        infoRows={[
          ...(profile.portfolioDetails?.age
            ? [{ label: 'Age', value: `${profile.portfolioDetails.age} years` }]
            : []),
          ...(profile.portfolioDetails?.careerObjective
            ? [
                {
                  label: 'Career Objective',
                  value: profile.portfolioDetails.careerObjective,
                },
              ]
            : []),
          ...(profile.portfolioDetails?.professionalDescription
            ? [
                {
                  label: 'Professional Description',
                  value: profile.portfolioDetails.professionalDescription,
                },
              ]
            : []),
          ...(profile.portfolioDetails?.gamingUsername
            ? [
                {
                  label: 'User Name (IGN)',
                  value: String(profile.portfolioDetails.gamingUsername),
                },
              ]
            : []),
          ...(profile.portfolioDetails?.gameId
            ? [
                {
                  label: 'Game ID / UID',
                  value: String(profile.portfolioDetails.gameId),
                },
              ]
            : []),
          ...(profile.portfolioDetails?.gameName
            ? [
                {
                  label: 'Game Name',
                  value: String(profile.portfolioDetails.gameName),
                },
              ]
            : []),
          ...(profile.portfolioDetails?.playingPosition
            ? [
                {
                  label: 'In-Game Role',
                  value: String(profile.portfolioDetails.playingPosition),
                },
              ]
            : []),
        ]}
        phone={profile.contactNumber}
        whatsapp={profile.whatsappNumber}
        email={profile.email}
        locationText={locText}
        website={
          typeof profile.portfolioDetails?.portfolioUrl === 'string'
            ? profile.portfolioDetails.portfolioUrl
            : typeof profile.portfolioDetails?.website === 'string'
              ? profile.portfolioDetails.website
              : undefined
        }
        socialLinks={mappedSocials}
        headerRight={
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <TouchableOpacity
              onPress={handleShare}
              style={{
                width: 38,
                height: 38,
                borderRadius: 19,
                backgroundColor: 'rgba(15,23,42,0.48)',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Share2 size={17} color="#FFFFFF" />
            </TouchableOpacity>
            {isOwner ? (
              <TouchableOpacity
                onPress={() => setMode('edit')}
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
            ) : null}
          </View>
        }
        onBack={onBack}
      >
        {profile.portfolioDetails?.skills?.length ||
        profile.portfolioDetails?.additionalSkills?.length ||
        profile.portfolioDetails?.specialization ? (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Skills &amp; Specialization</Text>

            {profile.portfolioDetails?.skills?.length ? (
              <>
                <Text style={styles.subSectionLabel}>MAIN SKILLS</Text>
                <View style={styles.skillsWrap}>
                  {profile.portfolioDetails.skills.map((skill) => (
                    <View key={skill} style={styles.skillChip}>
                      <Text style={styles.skillChipText}>{skill}</Text>
                    </View>
                  ))}
                </View>
              </>
            ) : null}

            {profile.portfolioDetails?.additionalSkills?.length ? (
              <>
                <Text style={[styles.subSectionLabel, { marginTop: 12 }]}>
                  ADDITIONAL &amp; TECHNICAL SKILLS
                </Text>
                <View style={styles.skillsWrap}>
                  {profile.portfolioDetails.additionalSkills.map((skill) => (
                    <View key={skill} style={styles.addSkillChip}>
                      <Text style={styles.addSkillChipText}>{skill}</Text>
                    </View>
                  ))}
                </View>
              </>
            ) : null}

            {profile.portfolioDetails?.specialization ? (
              <>
                <Text style={[styles.subSectionLabel, { marginTop: 12 }]}>
                  SPECIALIZATION
                </Text>
                <Text style={styles.summaryText}>
                  {profile.portfolioDetails.specialization}
                </Text>
              </>
            ) : null}
          </View>
        ) : null}

        {profile.portfolioDetails?.education ||
        profile.portfolioDetails?.educationInstitution ? (
          <View style={styles.card}>
            <View style={styles.cardTitleRow}>
              <GraduationCap size={17} color={COLORS.primary} />
              <Text style={styles.sectionTitleNoMargin}>Education</Text>
            </View>
            {profile.portfolioDetails.education ? (
              <Text style={styles.eduHeading}>
                {profile.portfolioDetails.education}
              </Text>
            ) : null}
            {profile.portfolioDetails.educationInstitution ? (
              <Text style={styles.eduSub}>
                {profile.portfolioDetails.educationInstitution}
              </Text>
            ) : null}
            {profile.portfolioDetails.educationYear ? (
              <Text style={styles.eduYear}>
                Completed: {profile.portfolioDetails.educationYear}
              </Text>
            ) : null}
          </View>
        ) : null}

        {profile.portfolioDetails?.experience ||
        profile.portfolioDetails?.experienceYears ||
        profile.portfolioDetails?.experienceSummary ? (
          <View style={styles.card}>
            <View style={styles.cardTitleRow}>
              <Briefcase size={17} color={COLORS.primary} />
              <Text style={styles.sectionTitleNoMargin}>Work Experience</Text>
            </View>
            {profile.portfolioDetails.experience ? (
              <Text style={styles.eduHeading}>
                {profile.portfolioDetails.experience}
              </Text>
            ) : null}
            {profile.portfolioDetails.experienceYears ? (
              <Text style={styles.expYearsText}>
                {profile.portfolioDetails.experienceYears}
              </Text>
            ) : null}
            {profile.portfolioDetails.experienceSummary ? (
              <Text style={styles.summaryText}>
                {profile.portfolioDetails.experienceSummary}
              </Text>
            ) : null}
          </View>
        ) : null}

        {profile.portfolioDetails?.resumeUrl ||
        profile.portfolioDetails?.certificates?.length ? (
          <View style={styles.card}>
            <View style={styles.cardTitleRow}>
              <FileText size={17} color={COLORS.primary} />
              <Text style={styles.sectionTitleNoMargin}>Resume &amp; Biodata</Text>
            </View>
            {profile.portfolioDetails?.resumeUrl ? (
              <TouchableOpacity
                style={styles.resumeOrangeBtn}
                onPress={() =>
                  Linking.openURL(profile.portfolioDetails!.resumeUrl!).catch(
                    () => {}
                  )
                }
              >
                <FileText size={16} color="#FFFFFF" />
                <Text style={styles.resumeOrangeBtnText}>
                  {profile.portfolioDetails.resumeFileName || 'Download Resume'}
                </Text>
              </TouchableOpacity>
            ) : null}
          </View>
        ) : null}

        <DynamicFieldsDisplay dynamicFields={profile.dynamicFields} />

        {(() => {
          const dyn = (
            profile.portfolioDetails as Record<string, unknown> | undefined
          )?.dynamicDetails as Record<string, string> | undefined;
          const entries = dyn
            ? Object.entries(dyn).filter(
                ([, v]) => String(v || '').trim().length > 0
              )
            : [];
          if (entries.length === 0) return null;
          return (
            <View style={styles.card}>
              <Text style={styles.sectionTitle}>Specialization Details</Text>
              {entries.map(([k, v]) => (
                <View key={k} style={{ marginTop: 8 }}>
                  <Text
                    style={{
                      fontSize: 11.5,
                      fontWeight: '700',
                      color: COLORS.textMuted,
                    }}
                  >
                    {k
                      .replace(/([A-Z])/g, ' $1')
                      .replace(/^./, (c) => c.toUpperCase())}
                  </Text>
                  <Text
                    style={{
                      fontSize: 14,
                      color: COLORS.textPrimary,
                      marginTop: 2,
                    }}
                  >
                    {v}
                  </Text>
                </View>
              ))}
            </View>
          );
        })()}

        {Array.isArray(achievementMedia) && achievementMedia.length > 0 ? (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>
              Achievements &amp; Certificates ({achievementMedia.length})
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={{ marginTop: 10 }}
            >
              <View style={{ flexDirection: 'row', gap: 10 }}>
                {achievementMedia.map((url, idx) => (
                  <Image
                    key={`${url}_${idx}`}
                    source={{ uri: url }}
                    style={{ width: 130, height: 96, borderRadius: 12 }}
                    resizeMode="cover"
                  />
                ))}
              </View>
            </ScrollView>
          </View>
        ) : null}

        <ProjectsDisplay
          projects={
            (profile.portfolioDetails?.projects as
              | ProfileProjectItem[]
              | undefined) ||
            ((profile.dynamicFields?.values as Record<string, unknown> | undefined)
              ?.projects as ProfileProjectItem[] | undefined)
          }
        />

        <ProfileCatalogSection
          mode="achievements"
          profileId={profile.id}
          isOwner={Boolean(user?.id && profile.userId === user.id)}
          accessToken={accessToken}
        />
      </UniversalProfileDetailLayout>
    );
  }

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 14) }]}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <ArrowLeft size={20} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {mode === 'create'
              ? 'Create Portfolio Profile'
              : mode === 'edit'
                ? 'Edit Portfolio Profile'
                : profile?.fullName || 'Portfolio Profile'}
          </Text>
          <Text style={styles.headerSub}>
            {mode === 'view'
              ? `${profile?.profession || ''} • ${profile?.publicationStatus || ''}`
              : 'One Portfolio Profile per UPM App account'}
          </Text>
        </View>
        {mode === 'view' && profile ? (
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <TouchableOpacity onPress={handleShare} style={styles.backBtn}>
              <Share2 size={18} color={COLORS.primary} />
            </TouchableOpacity>
            {isOwner ? (
              <TouchableOpacity
                onPress={() => setMode('edit')}
                style={styles.backBtn}
              >
                <Edit3 size={18} color={COLORS.primary} />
              </TouchableOpacity>
            ) : null}
          </View>
        ) : null}
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, 24) + 20 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {error ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        {mode === 'view' && profile ? (
          <>
            {/* HERO CARD */}
            <View style={styles.card}>
              <View style={styles.avatarHeaderRow}>
                {profile.profileImage ? (
                  <Image
                    source={{ uri: profile.profileImage }}
                    style={styles.detailAvatar}
                    resizeMode="cover"
                  />
                ) : (
                  <View style={styles.detailAvatarFallback}>
                    <User size={30} color={COLORS.primary} />
                  </View>
                )}
                <View style={{ flex: 1 }}>
                  <Text style={styles.detailTitle}>{profile.fullName}</Text>
                  <Text style={styles.detailCategory}>{profile.profession}</Text>
                  {profile.portfolioDetails?.age ? (
                    <Text style={styles.heroMetaLine}>
                      Age: {profile.portfolioDetails.age} years
                    </Text>
                  ) : null}
                  <View style={styles.heroLocRow}>
                    <MapPin size={13} color={COLORS.primary} />
                    <Text style={styles.heroMetaLine} numberOfLines={1}>
                      {[profile.locality, profile.district].filter(Boolean).join(', ') ||
                        profile.location}
                    </Text>
                  </View>
                  {profile.portfolioDetails?.expectedSalary ? (
                    <Text style={styles.expectedSalaryText}>
                      Expected: {profile.portfolioDetails.expectedSalary}
                    </Text>
                  ) : null}
                </View>
              </View>
            </View>

            {/* PROFESSIONAL SUMMARY CARD */}
            <View style={styles.card}>
              <Text style={styles.sectionTitle}>Professional Summary</Text>
              <Text style={styles.subSectionLabel}>ABOUT ME</Text>
              <Text style={styles.summaryText}>{profile.description}</Text>

              {profile.portfolioDetails?.careerObjective ? (
                <>
                  <Text style={styles.subSectionLabel}>CAREER OBJECTIVE</Text>
                  <Text style={styles.summaryText}>
                    {profile.portfolioDetails.careerObjective}
                  </Text>
                </>
              ) : null}

              {profile.portfolioDetails?.professionalDescription ? (
                <>
                  <Text style={styles.subSectionLabel}>PROFESSIONAL DESCRIPTION</Text>
                  <Text style={styles.summaryText}>
                    {profile.portfolioDetails.professionalDescription}
                  </Text>
                </>
              ) : null}
            </View>

            {/* SKILLS & SPECIALIZATION CARD */}
            {profile.portfolioDetails?.skills?.length ||
            profile.portfolioDetails?.additionalSkills?.length ||
            profile.portfolioDetails?.specialization ? (
              <View style={styles.card}>
                <Text style={styles.sectionTitle}>Skills & Specialization</Text>

                {profile.portfolioDetails?.skills?.length ? (
                  <>
                    <Text style={styles.subSectionLabel}>MAIN SKILLS</Text>
                    <View style={styles.skillsWrap}>
                      {profile.portfolioDetails.skills.map((skill) => (
                        <View key={skill} style={styles.skillChip}>
                          <Text style={styles.skillChipText}>{skill}</Text>
                        </View>
                      ))}
                    </View>
                  </>
                ) : null}

                {profile.portfolioDetails?.additionalSkills?.length ? (
                  <>
                    <Text style={[styles.subSectionLabel, { marginTop: 12 }]}>
                      ADDITIONAL & TECHNICAL SKILLS
                    </Text>
                    <View style={styles.skillsWrap}>
                      {profile.portfolioDetails.additionalSkills.map((skill) => (
                        <View key={skill} style={styles.addSkillChip}>
                          <Text style={styles.addSkillChipText}>{skill}</Text>
                        </View>
                      ))}
                    </View>
                  </>
                ) : null}

                {profile.portfolioDetails?.specialization ? (
                  <>
                    <Text style={[styles.subSectionLabel, { marginTop: 12 }]}>
                      SPECIALIZATION
                    </Text>
                    <Text style={styles.summaryText}>
                      {profile.portfolioDetails.specialization}
                    </Text>
                  </>
                ) : null}
              </View>
            ) : null}

            {/* EDUCATION CARD */}
            {profile.portfolioDetails?.education ||
            profile.portfolioDetails?.educationInstitution ? (
              <View style={styles.card}>
                <View style={styles.cardTitleRow}>
                  <GraduationCap size={17} color={COLORS.primary} />
                  <Text style={styles.sectionTitleNoMargin}>Education</Text>
                </View>
                {profile.portfolioDetails.education ? (
                  <Text style={styles.eduHeading}>
                    {profile.portfolioDetails.education}
                  </Text>
                ) : null}
                {profile.portfolioDetails.educationInstitution ? (
                  <Text style={styles.eduSub}>
                    {profile.portfolioDetails.educationInstitution}
                  </Text>
                ) : null}
                {profile.portfolioDetails.educationYear ? (
                  <Text style={styles.eduYear}>
                    Completed: {profile.portfolioDetails.educationYear}
                  </Text>
                ) : null}
              </View>
            ) : null}

            {/* WORK EXPERIENCE CARD */}
            {profile.portfolioDetails?.experience ||
            profile.portfolioDetails?.experienceYears ||
            profile.portfolioDetails?.experienceSummary ? (
              <View style={styles.card}>
                <View style={styles.cardTitleRow}>
                  <Briefcase size={17} color={COLORS.primary} />
                  <Text style={styles.sectionTitleNoMargin}>Work Experience</Text>
                </View>
                {profile.portfolioDetails.experience ? (
                  <Text style={styles.eduHeading}>
                    {profile.portfolioDetails.experience}
                  </Text>
                ) : null}
                {profile.portfolioDetails.experienceYears ? (
                  <Text style={styles.expYearsText}>
                    {profile.portfolioDetails.experienceYears}
                  </Text>
                ) : null}
                {profile.portfolioDetails.experienceSummary ? (
                  <Text style={styles.summaryText}>
                    {profile.portfolioDetails.experienceSummary}
                  </Text>
                ) : null}
              </View>
            ) : null}

            {/* RESUME & BIODATA CARD */}
            {profile.portfolioDetails?.resumeUrl ||
            profile.portfolioDetails?.certificates?.length ? (
              <View style={styles.card}>
                <View style={styles.cardTitleRow}>
                  <FileText size={17} color={COLORS.primary} />
                  <Text style={styles.sectionTitleNoMargin}>Resume & Biodata</Text>
                </View>
                {profile.portfolioDetails?.resumeUrl ? (
                  <>
                    <Text style={styles.eduSub}>
                      {profile.portfolioDetails.resumeFileName || 'Professional_Resume.pdf'}
                    </Text>
                    <View style={styles.resumeActionRow}>
                      <TouchableOpacity
                        style={styles.resumeOrangeBtn}
                        onPress={() =>
                          Linking.openURL(
                            profile.portfolioDetails!.resumeUrl!
                          ).catch(() => {})
                        }
                      >
                        <Eye size={15} color="#FFFFFF" />
                        <Text style={styles.resumeOrangeBtnText}>Preview Resume</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={styles.resumeOutlineBtn}
                        onPress={() =>
                          Linking.openURL(
                            profile.portfolioDetails!.resumeUrl!
                          ).catch(() => {})
                        }
                      >
                        <Download size={15} color="#111827" />
                        <Text style={styles.resumeOutlineBtnText}>Download PDF</Text>
                      </TouchableOpacity>
                    </View>
                  </>
                ) : null}
                {profile.portfolioDetails?.certificates?.length ? (
                  <View style={{ marginTop: 12 }}>
                    <Text style={styles.subSectionLabel}>CERTIFICATES</Text>
                    {profile.portfolioDetails.certificates.map((cert) => (
                      <View key={cert} style={styles.certRow}>
                        <Award size={14} color={COLORS.primary} />
                        <Text style={styles.certText}>{cert}</Text>
                      </View>
                    ))}
                  </View>
                ) : null}
              </View>
            ) : null}

            {/* SOCIAL MEDIA & CONTACT CARD */}
            <View style={styles.card}>
              <Text style={styles.sectionTitle}>Contact & Social Media</Text>
              <TouchableOpacity
                style={styles.infoRow}
                onPress={() =>
                  Linking.openURL(`tel:${profile.contactNumber}`).catch(() => {})
                }
              >
                <Phone size={16} color={COLORS.primary} />
                <Text style={[styles.infoText, styles.linkText]}>
                  {profile.contactNumber}
                </Text>
              </TouchableOpacity>
              {profile.email ? (
                <TouchableOpacity
                  style={styles.infoRow}
                  onPress={() =>
                    Linking.openURL(`mailto:${profile.email}`).catch(() => {})
                  }
                >
                  <Mail size={16} color={COLORS.primary} />
                  <Text style={[styles.infoText, styles.linkText]}>
                    {profile.email}
                  </Text>
                </TouchableOpacity>
              ) : null}
              <SocialLinksDisplay links={profile.portfolioDetails?.socialLinks} />
            </View>

            <DynamicFieldsDisplay dynamicFields={profile.dynamicFields} />

            <ProjectsDisplay
              projects={
                (profile.portfolioDetails?.projects as ProfileProjectItem[] | undefined) ||
                ((profile.dynamicFields?.values as Record<string, unknown> | undefined)
                  ?.projects as ProfileProjectItem[] | undefined)
              }
            />

            {isOwner ? (
              <TouchableOpacity
                style={styles.saveBtn}
                onPress={() => setMode('edit')}
              >
                <Edit3 size={16} color="#FFFFFF" />
                <Text style={styles.saveBtnText}>Edit Portfolio Profile</Text>
              </TouchableOpacity>
            ) : null}
          </>
        ) : profile &&
          (isCouplesCategory(profile.category) ||
            isFriendsOrTeamsCategory(
              profile.category,
              profile.portfolioDetails?.subProfileType
            ) ||
            isCompanyCategory(profile.category) ||
            isFamilyCategory(profile.category) ||
            isFitnessCategory(profile.category) ||
            isLawyerCategory(profile.category)) ? (
          <CareerHubCreateProfileModal
            visible
            editingProfile={profile}
            accessToken={accessToken}
            onClose={onBack}
            onSaved={(updated) => {
              setProfile(updated);
              clearApiReadCache();
              onSaved?.();
              onBack();
            }}
          />
        ) : (
          <>
            <View style={styles.card}>
              <Text style={styles.sectionTitle}>Profile Image</Text>
              <CircularLogoPicker
                imageUri={profileImage}
                accessToken={accessToken}
                uploadFolder="portfolio-profiles"
                onChange={setProfileImage}
                onError={setError}
                label={
                  profileImage
                    ? 'Tap to change or adjust photo'
                    : 'Tap to upload profile photo'
                }
              />
            </View>

            <View style={styles.card}>
              <Text style={styles.sectionTitle}>Professional Details</Text>

              <Text style={styles.label}>Full Name *</Text>
              <TextInput
                style={styles.input}
                value={fullName}
                onChangeText={setFullName}
                placeholder="Your full name"
                placeholderTextColor="#9CA3AF"
              />

              {portfolioCatTree.length > 0 ? (
                <>
                  <Text style={styles.label}>Portfolio Category *</Text>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.chipRow}
                  >
                    {portfolioCatTree.map((cat) => {
                      const active =
                        category.toLowerCase() === cat.name.toLowerCase() ||
                        category.toLowerCase() === cat.key.toLowerCase();
                      return (
                        <TouchableOpacity
                          key={cat.id}
                          style={[styles.chip, active && styles.chipActive]}
                          onPress={() => {
                            setCategory(cat.name);
                            const firstSub = cat.subcategories?.[0]?.name || '';
                            setSubCategory(firstSub);
                          }}
                        >
                          <Text
                            style={[
                              styles.chipText,
                              active && styles.chipTextActive,
                            ]}
                          >
                            {cat.name}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </ScrollView>

                  {(() => {
                    const matched = portfolioCatTree.find(
                      (c) =>
                        c.name.toLowerCase() === category.toLowerCase() ||
                        c.key.toLowerCase() === category.toLowerCase()
                    );
                    const subs = matched?.subcategories || [];
                    if (subs.length === 0) return null;
                    return (
                      <>
                        <Text style={styles.label}>Subcategory *</Text>
                        <ScrollView
                          horizontal
                          showsHorizontalScrollIndicator={false}
                          contentContainerStyle={styles.chipRow}
                        >
                          {subs.map((sub) => {
                            const active =
                              subCategory.toLowerCase() === sub.name.toLowerCase();
                            return (
                              <TouchableOpacity
                                key={sub.id}
                                style={[styles.chip, active && styles.chipActive]}
                                onPress={() => setSubCategory(sub.name)}
                              >
                                <Text
                                  style={[
                                    styles.chipText,
                                    active && styles.chipTextActive,
                                  ]}
                                >
                                  {sub.name}
                                </Text>
                              </TouchableOpacity>
                            );
                          })}
                        </ScrollView>
                      </>
                    );
                  })()}
                </>
              ) : null}

              <Text style={styles.label}>Profession *</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.chipRow}
              >
                {PROFESSION_SUGGESTIONS.map((prof) => {
                  const active = profession === prof;
                  return (
                    <TouchableOpacity
                      key={prof}
                      style={[styles.chip, active && styles.chipActive]}
                      onPress={() => setProfession(prof)}
                    >
                      <Text
                        style={[
                          styles.chipText,
                          active && styles.chipTextActive,
                        ]}
                      >
                        {prof}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
              <TextInput
                style={styles.input}
                value={profession}
                onChangeText={setProfession}
                placeholder="Or type custom profession"
                placeholderTextColor="#9CA3AF"
              />

              {category === 'E-sports Players' ? (
                <>
                  <Text style={styles.label}>User Name (Gaming Username / IGN) *</Text>
                  <TextInput
                    style={styles.input}
                    value={gamingUsername}
                    onChangeText={setGamingUsername}
                    placeholder="e.g. ShadowX_TN"
                    placeholderTextColor="#9CA3AF"
                  />

                  <Text style={styles.label}>Game ID / UID *</Text>
                  <TextInput
                    style={styles.input}
                    value={gameId}
                    onChangeText={setGameId}
                    placeholder="e.g. 5123456789 or ShadowX#1234"
                    autoCapitalize="none"
                    placeholderTextColor="#9CA3AF"
                  />

                  <Text style={styles.label}>Game Name</Text>
                  <TextInput
                    style={styles.input}
                    value={gameName}
                    onChangeText={setGameName}
                    placeholder="e.g. BGMI, Free Fire, Valorant"
                    placeholderTextColor="#9CA3AF"
                  />

                  <Text style={styles.label}>Role / Position</Text>
                  <TextInput
                    style={styles.input}
                    value={playingPosition}
                    onChangeText={setPlayingPosition}
                    placeholder="e.g. IGL, Assaulter, Sniper"
                    placeholderTextColor="#9CA3AF"
                  />
                </>
              ) : (
                <>
                  <Text style={styles.label}>Age (years)</Text>
                  <TextInput
                    style={styles.input}
                    value={age}
                    onChangeText={setAge}
                    placeholder="e.g. 29"
                    keyboardType="numeric"
                    placeholderTextColor="#9CA3AF"
                  />
                </>
              )}

              <Text style={styles.label}>Expected Salary</Text>
              <TextInput
                style={styles.input}
                value={expectedSalary}
                onChangeText={setExpectedSalary}
                placeholder="e.g. ₹28,000 / month"
                placeholderTextColor="#9CA3AF"
              />

              <Text style={styles.label}>About Me / Summary *</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={description}
                onChangeText={setDescription}
                placeholder="Describe your experience, services, and strengths..."
                placeholderTextColor="#9CA3AF"
                multiline
              />

              <Text style={styles.label}>Career Objective</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={careerObjective}
                onChangeText={setCareerObjective}
                placeholder="Your career objective..."
                placeholderTextColor="#9CA3AF"
                multiline
              />

              <Text style={styles.label}>Professional Description</Text>
              <TextInput
                style={styles.input}
                value={professionalDescription}
                onChangeText={setProfessionalDescription}
                placeholder="e.g. Licensed residential & industrial wiring specialist"
                placeholderTextColor="#9CA3AF"
              />

              <Text style={styles.label}>Main Skills (comma separated)</Text>
              <TextInput
                style={styles.input}
                value={skillsText}
                onChangeText={setSkillsText}
                placeholder="e.g. React Native, Node.js, UI Design"
                placeholderTextColor="#9CA3AF"
              />

              <Text style={styles.label}>Additional & Technical Skills (comma separated)</Text>
              <TextInput
                style={styles.input}
                value={additionalSkillsText}
                onChangeText={setAdditionalSkillsText}
                placeholder="e.g. CCTV Cabling, Solar Hybrid, Load Balancing"
                placeholderTextColor="#9CA3AF"
              />

              <Text style={styles.label}>Specialization</Text>
              <TextInput
                style={styles.input}
                value={specialization}
                onChangeText={setSpecialization}
                placeholder="e.g. Commercial & Residential Electrical Systems"
                placeholderTextColor="#9CA3AF"
              />

              <Text style={styles.label}>Education / Qualification</Text>
              <TextInput
                style={styles.input}
                value={education}
                onChangeText={setEducation}
                placeholder="e.g. ITI Electrician & Wireman License / B.E. CS"
                placeholderTextColor="#9CA3AF"
              />

              <Text style={styles.label}>Institution & Trade</Text>
              <TextInput
                style={styles.input}
                value={educationInstitution}
                onChangeText={setEducationInstitution}
                placeholder="e.g. Govt ITI, Coimbatore • Electrician Trade"
                placeholderTextColor="#9CA3AF"
              />

              <Text style={styles.label}>Completion Year</Text>
              <TextInput
                style={styles.input}
                value={educationYear}
                onChangeText={setEducationYear}
                placeholder="e.g. 2019"
                keyboardType="numeric"
                placeholderTextColor="#9CA3AF"
              />

              <Text style={styles.label}>Work Experience (Role & Company)</Text>
              <TextInput
                style={styles.input}
                value={experience}
                onChangeText={setExperience}
                placeholder="e.g. Lead Site Electrician — Kovai Power Solutions"
                placeholderTextColor="#9CA3AF"
              />

              <Text style={styles.label}>Years of Experience</Text>
              <TextInput
                style={styles.input}
                value={experienceYears}
                onChangeText={setExperienceYears}
                placeholder="e.g. 5 Years Experience"
                placeholderTextColor="#9CA3AF"
              />

              <Text style={styles.label}>Experience Details</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={experienceSummary}
                onChangeText={setExperienceSummary}
                placeholder="Describe your previous responsibilities and projects..."
                placeholderTextColor="#9CA3AF"
                multiline
              />

              <Text style={styles.label}>Certificates (comma separated)</Text>
              <TextInput
                style={styles.input}
                value={certificatesText}
                onChangeText={setCertificatesText}
                placeholder="e.g. NCVT Wireman Certificate, TN Permit"
                placeholderTextColor="#9CA3AF"
              />
            </View>

            <View style={styles.card}>
              <Text style={styles.sectionTitle}>Contact & Location</Text>

              <Text style={styles.label}>Contact Number *</Text>
              <TextInput
                style={styles.input}
                value={contactNumber}
                onChangeText={setContactNumber}
                placeholder="+91 98765 43210"
                keyboardType="phone-pad"
                placeholderTextColor="#9CA3AF"
              />

              <Text style={styles.label}>WhatsApp Number</Text>
              <TextInput
                style={styles.input}
                value={whatsappNumber}
                onChangeText={setWhatsappNumber}
                placeholder="WhatsApp number"
                keyboardType="phone-pad"
                placeholderTextColor="#9CA3AF"
              />

              <Text style={styles.label}>Email</Text>
              <TextInput
                style={styles.input}
                value={email}
                onChangeText={setEmail}
                placeholder="you@example.com"
                keyboardType="email-address"
                autoCapitalize="none"
                placeholderTextColor="#9CA3AF"
              />

              <Text style={styles.label}>District *</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.chipRow}
              >
                {TAMIL_NADU_DISTRICTS.map((d) => {
                  const active = district === d;
                  return (
                    <TouchableOpacity
                      key={d}
                      style={[styles.chip, active && styles.chipActive]}
                      onPress={() => {
                        setDistrict(d);
                        if (!location || location === district) setLocation(d);
                      }}
                    >
                      <Text
                        style={[
                          styles.chipText,
                          active && styles.chipTextActive,
                        ]}
                      >
                        {d}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>

              <Text style={styles.label}>Locality / Town</Text>
              <TextInput
                style={styles.input}
                value={locality}
                onChangeText={setLocality}
                placeholder="e.g. Peelamedu"
                placeholderTextColor="#9CA3AF"
              />

              <Text style={styles.label}>Location *</Text>
              <TextInput
                style={styles.input}
                value={location}
                onChangeText={setLocation}
                placeholder="e.g. Peelamedu, Coimbatore"
                placeholderTextColor="#9CA3AF"
              />

              <Text style={styles.label}>Resume / CV (PDF or Image, optional)</Text>
              <View style={styles.resumePickerRow}>
                <TouchableOpacity
                  style={styles.resumeUploadBtn}
                  onPress={handlePickResume}
                  disabled={uploadingResume}
                >
                  {uploadingResume ? (
                    <ActivityIndicator size="small" color={COLORS.primary} />
                  ) : (
                    <>
                      <FileText size={18} color={COLORS.primary} />
                      <Text style={styles.resumeUploadText} numberOfLines={1}>
                        {resumeFileName || (resumeUrl ? 'Resume Uploaded' : 'Upload Resume (PDF)')}
                      </Text>
                    </>
                  )}
                </TouchableOpacity>
                {resumeUrl ? (
                  <TouchableOpacity
                    style={styles.resumeRemoveBtn}
                    onPress={() => {
                      setResumeUrl(null);
                      setResumeFileName(null);
                    }}
                  >
                    <X size={16} color="#DC2626" />
                  </TouchableOpacity>
                ) : null}
              </View>

              <Text style={styles.label}>Social Media Accounts (optional)</Text>
              <SocialLinksPicker value={socialLinks} onChange={setSocialLinks} />
            </View>

            <View style={styles.card}>
              <ProjectsEditor
                value={projects}
                onChange={setProjects}
                accessToken={accessToken}
                uploadFolder="portfolio-profiles"
                title="Projects"
              />
            </View>

            <View style={styles.card}>
              <Text style={styles.label}>Publication Status</Text>
              <View style={styles.chipRow}>
                {(['PUBLISHED', 'DRAFT', 'INACTIVE'] as PublicationStatus[]).map(
                  (st) => (
                    <TouchableOpacity
                      key={st}
                      style={[
                        styles.chip,
                        publicationStatus === st && styles.chipActive,
                      ]}
                      onPress={() => setPublicationStatus(st)}
                    >
                      <Text
                        style={[
                          styles.chipText,
                          publicationStatus === st && styles.chipTextActive,
                        ]}
                      >
                        {st}
                      </Text>
                    </TouchableOpacity>
                  )
                )}
              </View>
            </View>

            <View style={styles.formActions}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => (profile ? setMode('view') : onBack())}
                disabled={saving}
              >
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.saveBtn}
                onPress={handleSave}
                disabled={saving}
              >
                {saving ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text style={styles.saveBtnText}>
                    {mode === 'create' ? 'Continue to Pay ₹105' : 'Save Portfolio Profile'}
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          </>
        )}
      </ScrollView>

      <PlanPaymentModal
        visible={payModalOpen}
        planType="portfolio"
        onClose={() => setPayModalOpen(false)}
        onConfirmPay={executeCreateOrUpdate}
        onSuccessDone={() => {
          setPayModalOpen(false);
          setMode('view');
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F8F9FA' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingBottom: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    gap: 10,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { fontSize: 17, fontWeight: '800', color: COLORS.textPrimary },
  headerSub: { fontSize: 12, color: COLORS.textSecondary, marginTop: 1 },
  centerBox: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  scrollContent: { padding: SPACING.md, gap: 14 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    ...SHADOWS.subtle,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginBottom: 8,
  },
  label: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#374151',
    marginTop: 10,
    marginBottom: 5,
  },
  input: {
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: COLORS.textPrimary,
  },
  textArea: { minHeight: 84, textAlignVertical: 'top' },
  chipRow: { flexDirection: 'row', gap: 8, paddingVertical: 4 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  chipActive: {
    backgroundColor: COLORS.primaryLight,
    borderColor: COLORS.primary,
  },
  chipText: { fontSize: 12.5, fontWeight: '600', color: '#374151' },
  chipTextActive: { color: COLORS.primary, fontWeight: '800' },
  avatarUploadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  uploadText: { fontSize: 13.5, fontWeight: '700', color: COLORS.primary },
  avatarHeaderRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  detailAvatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    borderWidth: 2.5,
    borderColor: COLORS.primary,
    backgroundColor: '#F3F4F6',
  },
  detailAvatarFallback: {
    width: 88,
    height: 88,
    borderRadius: 44,
    borderWidth: 2,
    borderColor: '#FED7AA',
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailTitle: { fontSize: 19, fontWeight: '800', color: COLORS.textPrimary },
  detailCategory: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.primary,
    marginTop: 2,
  },
  detailSubCat: { fontSize: 12.5, color: COLORS.textSecondary, marginTop: 2 },
  detailBody: {
    fontSize: 14,
    color: '#4B5563',
    lineHeight: 21,
    marginTop: 12,
  },
  skillsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  skillChip: {
    backgroundColor: '#FFF7ED',
    borderWidth: 1,
    borderColor: '#FED7AA',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
  },
  skillChipText: { fontSize: 12, fontWeight: '700', color: COLORS.primary },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 6,
  },
  infoText: { fontSize: 13.5, color: '#374151', flex: 1 },
  linkText: { color: COLORS.primary, fontWeight: '700' },
  errorBox: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 12,
    padding: 12,
  },
  errorText: { color: '#DC2626', fontSize: 13, fontWeight: '600' },
  formActions: { flexDirection: 'row', gap: 10, marginTop: 4 },
  cancelBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelBtnText: { fontSize: 14, fontWeight: '700', color: '#374151' },
  saveBtn: {
    flex: 2,
    flexDirection: 'row',
    gap: 8,
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtnText: { fontSize: 14, fontWeight: '800', color: '#FFFFFF' },
  resumePickerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  resumeUploadBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#FDBA74',
    backgroundColor: '#FFF7ED',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 11,
  },
  resumeUploadText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#9A3412',
    flex: 1,
  },
  resumeRemoveBtn: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  resumeViewBtn: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#111827',
    borderRadius: 10,
    paddingVertical: 11,
    paddingHorizontal: 14,
  },
  resumeViewBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  heroMetaLine: {
    fontSize: 12.5,
    color: '#6B7280',
    fontWeight: '500',
    marginTop: 2,
  },
  heroLocRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  expectedSalaryText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#111827',
    marginTop: 4,
  },
  subSectionLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: '#6B7280',
    letterSpacing: 0.6,
    marginTop: 8,
    marginBottom: 4,
  },
  summaryText: {
    fontSize: 13.5,
    color: '#374151',
    lineHeight: 20,
  },
  addSkillChip: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
  },
  addSkillChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#374151',
  },
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  sectionTitleNoMargin: {
    fontSize: 15,
    fontWeight: '800',
    color: '#111827',
  },
  eduHeading: {
    fontSize: 14.5,
    fontWeight: '800',
    color: '#111827',
  },
  eduSub: {
    fontSize: 13,
    color: '#4B5563',
    marginTop: 3,
  },
  eduYear: {
    fontSize: 12.5,
    color: '#6B7280',
    marginTop: 3,
  },
  expYearsText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
    marginTop: 3,
    marginBottom: 4,
  },
  resumeActionRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 10,
  },
  resumeOrangeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.primary,
    borderRadius: 10,
    paddingVertical: 10,
  },
  resumeOrangeBtnText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  resumeOutlineBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#F3F4F6',
    borderRadius: 10,
    paddingVertical: 10,
  },
  resumeOutlineBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#111827',
  },
  certRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginTop: 4,
  },
  certText: {
    fontSize: 13,
    color: '#374151',
    fontWeight: '500',
  },
});
