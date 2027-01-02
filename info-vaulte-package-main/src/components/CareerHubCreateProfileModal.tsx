import React, { useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import {
  Check,
  Eye,
  Plus,
  Trash2,
  X,
} from 'lucide-react-native';
import {
  BackendPortfolioProfile,
  createCustomDynamicCategoryApi,
  createPortfolioProfileApi,
  updatePortfolioProfileByIdApi,
  uploadImageApi,
} from '../api/backendApi';
import { notifyModal } from '../context/NotificationModalContext';
import {
  CareerDynamicFieldDef,
  getITProfessionFields,
  getSportDynamicFields,
  IT_PROFESSION_GROUPS,
  SPORTS_CATEGORY_GROUPS,
} from '../data/careerDynamicConfig';
import {
  CAREER_HUB_MAIN_CATEGORIES,
  PHOTOGRAPHY_GENRES,
} from '../data/careerHubCategories';
import { TAMIL_NADU_DISTRICTS } from '../data/districts';
import { resolvePortfolioPricing } from '../data/pricingConfig';
import { COLORS, RADIUS } from '../theme/theme';
import { CircularLogoPicker } from './CircularLogoPicker';
import { CompanyServicesEditor } from './CompanyServicesEditor';
import { CategoryPaymentModal } from './CategoryPaymentModal';
import { PortfolioMemoriesEditor } from './PortfolioMemoriesEditor';
import { ProfileProjectItem, ProjectsEditor } from './ProjectsSection';
import { SearchableCategoryDropdown } from './SearchableCategoryDropdown';
import { sanitizeSocialLinks } from './SocialLinksSection';
import {
  calculateDurationFromStart,
  CompanyServiceItem,
  PortfolioMemoryItem,
} from '../utils/portfolioCategoryHelpers';

interface CareerHubCreateProfileModalProps {
  visible: boolean;
  initialCategory?: string;
  editingProfile?: BackendPortfolioProfile | null;
  accessToken: string | null;
  defaultPhone?: string;
  onClose: () => void;
  onSaved: (profile: BackendPortfolioProfile) => void;
}

const TN_DISTRICTS_ONLY = TAMIL_NADU_DISTRICTS.filter((d) => d !== 'ALL');

function splitTags(val: string): string[] {
  return val
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

export const CareerHubCreateProfileModal: React.FC<
  CareerHubCreateProfileModalProps
> = (props) => {
  if (!props.visible) return null;
  const modalKey = `${props.editingProfile?.id || 'new'}-${props.initialCategory || 'default'}`;
  return <CareerHubCreateProfileModalInner key={modalKey} {...props} />;
};

const CareerHubCreateProfileModalInner: React.FC<
  CareerHubCreateProfileModalProps
> = ({
  visible,
  initialCategory,
  editingProfile,
  accessToken,
  defaultPhone = '',
  onClose,
  onSaved,
}) => {
  const ed = (editingProfile?.portfolioDetails || {}) as Record<string, unknown>;
  const edSocial = (ed.socialLinks || {}) as Record<string, string>;
  const edSubType = String(ed.subProfileType || '');
  const matchedInit = CAREER_HUB_MAIN_CATEGORIES.find((c) => c.name === initialCategory);

  const [selectedCategory, setSelectedCategory] = useState<string>(
    editingProfile?.category || matchedInit?.name || CAREER_HUB_MAIN_CATEGORIES[0].name
  );
  const [photoVideoType, setPhotoVideoType] = useState<'photography' | 'video-editing'>(
    edSubType === 'video-editing' ? 'video-editing' : 'photography'
  );
  const [esportsType, setEsportsType] = useState<'player' | 'team'>(
    edSubType === 'team' ? 'team' : 'player'
  );
  const [sportsProfileType, setSportsProfileType] = useState<
    'individual' | 'team' | 'club' | 'esports_player' | 'esports_team'
  >(
    edSubType === 'team' ||
    edSubType === 'club' ||
    edSubType === 'esports_player' ||
    edSubType === 'esports_team'
      ? edSubType
      : 'individual'
  );
  const [studentCollegeType, setStudentCollegeType] = useState<'student' | 'college'>(
    edSubType === 'college' ? 'college' : 'student'
  );

  // Common fields
  const [username, setUsername] = useState(String(ed.username || ''));
  const [fullName, setFullName] = useState(editingProfile?.fullName || '');
  const [draftProfile, setDraftProfile] = useState<BackendPortfolioProfile | null>(null);
  const [payOpen, setPayOpen] = useState(false);
  const [profession, setProfession] = useState(editingProfile?.profession || '');
  const [profileImage, setProfileImage] = useState<string | null>(
    editingProfile?.profileImage || null
  );
  const [district, setDistrict] = useState(editingProfile?.district || 'Udumalpet');
  const [locality, setLocality] = useState(
    editingProfile?.locality || editingProfile?.location || ''
  );
  const [contactNumber, setContactNumber] = useState(
    editingProfile?.contactNumber || defaultPhone
  );
  const [whatsappNumber, setWhatsappNumber] = useState(
    editingProfile?.whatsappNumber || defaultPhone
  );
  const [email] = useState(editingProfile?.email || '');
  const [description, setDescription] = useState(editingProfile?.description || '');
  const [experience, setExperience] = useState(String(ed.experience || ''));

  // Social links
  const [instagram, setInstagram] = useState(edSocial.instagram || '');
  const [youtube, setYoutube] = useState(edSocial.youtube || '');
  const [facebook, setFacebook] = useState(edSocial.facebook || '');
  const [linkedin, setLinkedin] = useState(edSocial.linkedin || '');
  const [github, setGithub] = useState(edSocial.github || String(ed.githubUrl || ''));
  const [website, setWebsite] = useState(edSocial.website || String(ed.website || ''));
  const [portfolioUrl, setPortfolioUrl] = useState(String(ed.portfolioUrl || ''));

  // IT Professionals dynamic state & Project Store
  const [selectedITProfession, setSelectedITProfession] = useState(
    String(ed.itProfession || editingProfile?.profession || '')
  );
  const [itProjects, setItProjects] = useState<ProfileProjectItem[]>(
    Array.isArray(ed.projects) ? (ed.projects as ProfileProjectItem[]) : []
  );

  // YouTubers & Instagram Influencers (User-entered stats)
  const [creatorRealName, setCreatorRealName] = useState(String(ed.creatorRealName || ''));
  const [youtubeChannelUrl, setYoutubeChannelUrl] = useState(String(ed.youtubeChannelUrl || edSocial.youtube || ''));
  const [subscriberCount, setSubscriberCount] = useState(String(ed.subscriberCount || ''));
  const [totalVideos, setTotalVideos] = useState(String(ed.totalVideos || ''));
  const [igUsername, setIgUsername] = useState(String(ed.igUsername || ''));
  const [igProfileUrl, setIgProfileUrl] = useState(String(ed.igProfileUrl || edSocial.instagram || ''));
  const [followerCount, setFollowerCount] = useState(String(ed.followerCount || ''));
  const [followingCount, setFollowingCount] = useState(String(ed.followingCount || ''));

  // Couples
  const [partner1Name, setPartner1Name] = useState(String(ed.partner1Name || ''));
  const [partner2Name, setPartner2Name] = useState(String(ed.partner2Name || ''));
  const [partner1Photo, setPartner1Photo] = useState<string | null>(
    typeof ed.partner1Photo === 'string' ? ed.partner1Photo : null
  );
  const [partner2Photo, setPartner2Photo] = useState<string | null>(
    typeof ed.partner2Photo === 'string' ? ed.partner2Photo : null
  );
  const [partner1Social, setPartner1Social] = useState(String(ed.partner1Social || ''));
  const [partner2Social, setPartner2Social] = useState(String(ed.partner2Social || ''));

  // Friends (max 5) & Teams (max 15)
  const [membersList, setMembersList] = useState<{ name: string; photoUrl?: string | null }[]>(
    Array.isArray(ed.members)
      ? (ed.members as { name?: string; photoUrl?: string | null }[])
          .filter((m) => m && typeof m.name === 'string')
          .map((m) => ({ name: String(m.name), photoUrl: m.photoUrl || null }))
      : []
  );
  const [memberNameInput, setMemberNameInput] = useState('');
  const [memberLimitWarning, setMemberLimitWarning] = useState('');

  // Teams & Companies cover + company details
  const [coverImage, setCoverImage] = useState<string | null>(
    typeof ed.coverImage === 'string' ? ed.coverImage : null
  );
  const [establishedYear, setEstablishedYear] = useState(String(ed.establishedYear || ''));
  const [companyServicesText, setCompanyServicesText] = useState(
    Array.isArray(ed.companyServices) ? ed.companyServices.join(', ') : String(ed.companyServices || '')
  );

  // Sports Players dynamic state & achievement media
  const [selectedSportOption, setSelectedSportOption] = useState(
    String(ed.sportName || '')
  );
  const [achievementMedia, setAchievementMedia] = useState<string[]>(
    Array.isArray(ed.achievementMedia) ? ed.achievementMedia.map(String) : []
  );
  const [uploadingMedia, setUploadingMedia] = useState(false);

  const initialDynamicDetails = (
    ed.dynamicDetails && typeof ed.dynamicDetails === 'object'
      ? ed.dynamicDetails
      : {}
  ) as Record<string, string>;
  const [dynamicCareerValues, setDynamicCareerValues] = useState<Record<string, string>>(
    Object.fromEntries(
      Object.entries(initialDynamicDetails).map(([k, v]) => [k, String(v ?? '')])
    )
  );

  // Category-specific fields
  const [skillsText, setSkillsText] = useState(
    Array.isArray(ed.skills) ? ed.skills.join(', ') : ''
  );
  const [technologiesText, setTechnologiesText] = useState(
    Array.isArray(ed.technologies) ? ed.technologies.join(', ') : ''
  );
  const [languagesText, setLanguagesText] = useState(
    Array.isArray(ed.programmingLanguages) ? ed.programmingLanguages.join(', ') : ''
  );
  const [certificationsText, setCertificationsText] = useState(
    Array.isArray(ed.certificates) ? ed.certificates.join(', ') : ''
  );
  const [educationText, setEducationText] = useState(String(ed.education || ''));
  const [wizardStep, setWizardStep] = useState<1 | 2 | 3 | 4 | 5>(
    editingProfile ? 2 : 1
  );

  // Influencers & Digital Marketing
  const [contentCategory, setContentCategory] = useState(String(ed.contentCategory || ''));
  const [marketingServicesText, setMarketingServicesText] = useState(
    Array.isArray(ed.marketingServices) ? ed.marketingServices.join(', ') : ''
  );
  const [audienceDetails, setAudienceDetails] = useState(String(ed.audienceDetails || ''));

  // Sports Players
  const [sportName, setSportName] = useState(String(ed.sportName || ''));
  const [playingPosition, setPlayingPosition] = useState(String(ed.playingPosition || ''));
  const [achievementsText, setAchievementsText] = useState(String(ed.achievements || ''));
  const [awardsText, setAwardsText] = useState(String(ed.awards || ''));
  const [clubsTeamsText] = useState(String(ed.clubsTeams || ''));

  // Photography & Video Editing
  const [selectedGenres, setSelectedGenres] = useState<string[]>(
    Array.isArray(ed.photographyGenres) ? ed.photographyGenres.map(String) : []
  );
  const [customGenreInput, setCustomGenreInput] = useState('');
  const [editingToolsText, setEditingToolsText] = useState(
    Array.isArray(ed.editingTools) ? ed.editingTools.join(', ') : ''
  );
  const [editingServicesText, setEditingServicesText] = useState(
    Array.isArray(ed.editingServices) ? ed.editingServices.join(', ') : ''
  );
  const [sampleWorkText, setSampleWorkText] = useState(
    Array.isArray(ed.sampleWork) ? ed.sampleWork.join(', ') : ''
  );

  // E-sports Players & Teams
  const [gamingUsername, setGamingUsername] = useState(String(ed.gamingUsername || ''));
  const [gameId, setGameId] = useState(String(ed.gameId || ''));
  const [gameName, setGameName] = useState(String(ed.gameName || ''));
  const [teamName, setTeamName] = useState(String(ed.teamName || ''));
  const [teamLeader, setTeamLeader] = useState(String(ed.teamLeader || ''));
  const [teamMembers, setTeamMembers] = useState<string[]>(
    Array.isArray(ed.teamMembers) ? ed.teamMembers.map(String) : []
  );
  const [newMemberInput, setNewMemberInput] = useState('');
  const [tournamentDetails, setTournamentDetails] = useState(String(ed.tournamentDetails || ''));

  // Students & College
  const [collegeName, setCollegeName] = useState(String(ed.collegeName || ''));
  const [courseName, setCourseName] = useState(String(ed.course || ''));
  const [departmentName, setDepartmentName] = useState(String(ed.department || ''));
  const [yearOfStudy, setYearOfStudy] = useState(String(ed.yearOfStudy || ''));
  const [facilitiesText, setFacilitiesText] = useState(
    Array.isArray(ed.facilities) ? ed.facilities.join(', ') : ''
  );

  // Other Business Profiles
  const [customBusinessCategory, setCustomBusinessCategory] = useState(
    String(ed.customBusinessCategory || '')
  );
  const [customSubcategoriesText, setCustomSubcategoriesText] = useState(
    Array.isArray(ed.customSubcategories) ? ed.customSubcategories.join(', ') : ''
  );
  const [customServicesText, setCustomServicesText] = useState(
    Array.isArray(ed.customServices) ? ed.customServices.join(', ') : ''
  );
  const [businessTimings, setBusinessTimings] = useState(String(ed.businessTimings || ''));
  const [businessAddress, setBusinessAddress] = useState(String(ed.businessAddress || ''));
  const edCustomFields = (
    ed.customFields && typeof ed.customFields === 'object' ? ed.customFields : {}
  ) as Record<string, string>;
  const [customPairs, setCustomPairs] = useState<{ label: string; value: string }[]>(
    Object.entries(edCustomFields).map(([label, value]) => ({
      label,
      value: String(value),
    }))
  );
  const [newPairLabel, setNewPairLabel] = useState('');
  const [newPairValue, setNewPairValue] = useState('');

  // Love / Couples & Team / Friends customization
  const [memories, setMemories] = useState<PortfolioMemoryItem[]>(
    Array.isArray(ed.memories)
      ? (ed.memories as PortfolioMemoryItem[]).slice(0, 5)
      : []
  );
  const [loveStory, setLoveStory] = useState(String(ed.loveStory || ''));
  const [relationshipStartDate, setRelationshipStartDate] = useState(
    String(ed.relationshipStartDate || '')
  );
  const [journeyDescription, setJourneyDescription] = useState(
    String(ed.journeyDescription || '')
  );

  // Team / Friends customization
  const [friendshipStartDate, setFriendshipStartDate] = useState(
    String(ed.friendshipStartDate || '')
  );
  const [friendshipStory, setFriendshipStory] = useState(String(ed.friendshipStory || ''));
  const [howWeMet, setHowWeMet] = useState(String(ed.howWeMet || ''));
  const [lifeStory, setLifeStory] = useState(String(ed.lifeStory || ''));

  // Company customization
  const [companyName, setCompanyName] = useState(
    String(ed.companyName || (editingProfile?.category === 'Companies' ? editingProfile?.fullName : '') || '')
  );
  const [companyDescription, setCompanyDescription] = useState(
    String(ed.companyDescription || (editingProfile?.category === 'Companies' ? editingProfile?.description : '') || '')
  );

  // Family customization
  const [familyStory, setFamilyStory] = useState(String(ed.familyStory || ''));
  const [familyHeadName, setFamilyHeadName] = useState(String(ed.familyHeadName || ''));
  const [familyMembersCount, setFamilyMembersCount] = useState(
    String(ed.familyMembersCount || '')
  );

  // Fitness Persons customization
  const [fitnessSpecialty, setFitnessSpecialty] = useState(
    String(ed.fitnessSpecialty || '')
  );
  const [gymStudioName, setGymStudioName] = useState(String(ed.gymStudioName || ''));
  const [fitnessCertifications, setFitnessCertifications] = useState(
    String(ed.fitnessCertifications || '')
  );
  const [fitnessFocus, setFitnessFocus] = useState(String(ed.fitnessFocus || ''));

  // Lawyer customization
  const [barCouncilId, setBarCouncilId] = useState(String(ed.barCouncilId || ''));
  const [practiceAreas, setPracticeAreas] = useState(String(ed.practiceAreas || ''));
  const [courtName, setCourtName] = useState(String(ed.courtName || ''));
  const [consultationDetails, setConsultationDetails] = useState(
    String(ed.consultationDetails || '')
  );
  const [companyEstablishedDate, setCompanyEstablishedDate] = useState(
    String(ed.companyEstablishedDate || ed.establishedYear || '')
  );
  const [companyType, setCompanyType] = useState(String(ed.companyType || ''));
  const [industryCategory, setIndustryCategory] = useState(String(ed.industryCategory || ''));
  const [companySize, setCompanySize] = useState(String(ed.companySize || ''));
  const [headquarters, setHeadquarters] = useState(
    String(ed.headquarters || ed.businessAddress || '')
  );
  const [additionalCompanyInfo, setAdditionalCompanyInfo] = useState(
    String(ed.additionalCompanyInfo || '')
  );
  const [companyIntro, setCompanyIntro] = useState(String(ed.companyIntro || ''));
  const [companyHistory, setCompanyHistory] = useState(String(ed.companyHistory || ''));
  const [missionVision, setMissionVision] = useState(String(ed.missionVision || ''));
  const [additionalCompanyDescription, setAdditionalCompanyDescription] = useState(
    String(ed.additionalCompanyDescription || '')
  );
  const [companyServicesList, setCompanyServicesList] = useState<CompanyServiceItem[]>(
    Array.isArray(ed.companyServices) &&
      ed.companyServices.length > 0 &&
      typeof ed.companyServices[0] === 'object'
      ? (ed.companyServices as CompanyServiceItem[])
      : Array.isArray(ed.companyServices)
        ? (ed.companyServices as string[]).map((name, idx) => ({
            id: `csvc-legacy-${idx}`,
            name: String(name),
          }))
        : []
  );

  const [previewMode, setPreviewMode] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handlePickAchievementMedia = async () => {
    if (!accessToken) {
      notifyModal({
        kind: 'info',
        title: 'Login Required',
        message: 'Please sign in to upload achievement photos or certificates.',
      });
      return;
    }
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        quality: 0.75,
        base64: true,
      });
      if (result.canceled || !result.assets?.[0]) return;
      const asset = result.assets[0];
      setUploadingMedia(true);
      const uploaded = await uploadImageApi(
        {
          uri: asset.uri,
          base64: asset.base64,
          fileName: asset.fileName,
          mimeType: asset.mimeType,
        },
        'portfolio-profiles',
        accessToken
      );
      setAchievementMedia((prev) => [...prev, uploaded.url]);
    } catch (e) {
      notifyModal({
        kind: 'error',
        title: 'Upload Failed',
        message: e instanceof Error ? e.message : 'Unable to upload media.',
      });
    } finally {
      setUploadingMedia(false);
    }
  };

  const renderDynamicFields = (fields: CareerDynamicFieldDef[]) =>
    fields.map((field) => (
      <View key={field.key}>
        <Text style={styles.label}>
          {field.label}
          {field.required ? ' *' : ''}
        </Text>
        {field.type === 'select' && field.options ? (
          <View style={styles.wrapChips}>
            {field.options.map((opt) => {
              const active = dynamicCareerValues[field.key] === opt;
              return (
                <TouchableOpacity
                  key={opt}
                  onPress={() =>
                    setDynamicCareerValues((prev) => ({ ...prev, [field.key]: opt }))
                  }
                  style={[styles.miniChip, active && styles.miniChipActive]}
                >
                  <Text
                    style={[
                      styles.miniChipText,
                      active && styles.miniChipTextActive,
                    ]}
                  >
                    {opt}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        ) : (
          <TextInput
            style={[
              styles.input,
              field.type === 'multiline' && { minHeight: 74, textAlignVertical: 'top' },
            ]}
            value={dynamicCareerValues[field.key] || ''}
            onChangeText={(txt) =>
              setDynamicCareerValues((prev) => ({ ...prev, [field.key]: txt }))
            }
            placeholder={field.placeholder}
            placeholderTextColor={COLORS.textMuted}
            multiline={field.type === 'multiline'}
          />
        )}
      </View>
    ));

  const toggleGenre = (g: string) => {
    setSelectedGenres((prev) =>
      prev.includes(g) ? prev.filter((x) => x !== g) : [...prev, g]
    );
  };

  const addCustomGenre = () => {
    const trimmed = customGenreInput.trim();
    if (!trimmed) return;
    if (!selectedGenres.includes(trimmed)) {
      setSelectedGenres((prev) => [...prev, trimmed]);
    }
    setCustomGenreInput('');
  };

  const addTeamMember = () => {
    const trimmed = newMemberInput.trim();
    if (!trimmed) return;
    setTeamMembers((prev) => [...prev, trimmed]);
    setNewMemberInput('');
  };

  const addCustomPair = () => {
    if (!newPairLabel.trim() || !newPairValue.trim()) return;
    setCustomPairs((prev) => [
      ...prev,
      { label: newPairLabel.trim(), value: newPairValue.trim() },
    ]);
    setNewPairLabel('');
    setNewPairValue('');
  };

  const resolveSubProfileType = (): string | undefined => {
    if (selectedCategory === 'Photography & Video Editing') return photoVideoType;
    if (selectedCategory === 'E-sports Players') return esportsType;
    if (selectedCategory === 'Sports Players') return sportsProfileType;
    if (selectedCategory === 'Students & College') return studentCollegeType;
    if (selectedCategory === 'IT Professionals') return selectedITProfession || undefined;
    return undefined;
  };

  const resolveProfessionLabel = (): string => {
    if (profession.trim()) return profession.trim();
    if (selectedCategory === 'Photography & Video Editing') {
      return photoVideoType === 'photography' ? 'Photographer' : 'Video Editor';
    }
    if (selectedCategory === 'E-sports Players') {
      return esportsType === 'team' ? `E-sports Team (${gameName || 'Gaming'})` : `E-sports Player (${gameName || 'Gaming'})`;
    }
    if (selectedCategory === 'Students & College') {
      return studentCollegeType === 'college' ? 'College / Institution' : `${courseName || 'Student'}`;
    }
    if (selectedCategory === 'Sports Players') {
      return (selectedSportOption || sportName).trim() || 'Sports Player';
    }
    if (selectedCategory === 'IT Professionals') {
      return (
        profession.trim() ||
        (selectedITProfession && selectedITProfession !== 'Other IT Profession'
          ? selectedITProfession
          : '') ||
        'IT Professional'
      );
    }
    if (selectedCategory === 'Family') return 'Family Profile';
    if (selectedCategory === 'Fitness Persons') {
      return fitnessSpecialty.trim() || 'Fitness Professional';
    }
    if (selectedCategory === 'Other Business Profiles') return customBusinessCategory.trim() || 'Business Profile';
    return selectedCategory;
  };

  const handleSubmit = async () => {
    setErrorMsg('');
    if (!accessToken) {
      const msg = 'Please sign in to create or edit a profile.';
      setErrorMsg(msg);
      notifyModal({ kind: 'error', title: 'Login Required', message: msg });
      return;
    }
    if (selectedCategory === 'Couples') {
      if (partner1Name.trim().length < 2 || partner2Name.trim().length < 2) {
        const msg = 'Both Partner 1 Name and Partner 2 Name are required.';
        setErrorMsg(msg);
        notifyModal({ kind: 'warning', title: 'Validation Error', message: msg });
        return;
      }
    } else if (fullName.trim().length < 2) {
      const msg = 'Name is required (at least 2 characters).';
      setErrorMsg(msg);
      notifyModal({ kind: 'warning', title: 'Validation Error', message: msg });
      return;
    }
    if (
      selectedCategory !== 'Couples' &&
      contactNumber.trim().replace(/[^0-9]/g, '').length < 8
    ) {
      const msg = 'Please enter a valid contact number (at least 8 digits).';
      setErrorMsg(msg);
      notifyModal({ kind: 'warning', title: 'Validation Error', message: msg });
      return;
    }
    if (selectedCategory === 'Friends' && membersList.length > 5) {
      const msg = 'Friends profile supports a maximum of 5 members.';
      setErrorMsg(msg);
      notifyModal({ kind: 'warning', title: 'Member Limit', message: msg });
      return;
    }
    if (selectedCategory === 'Teams' && membersList.length > 15) {
      const msg = 'Teams profile supports a maximum of 15 members.';
      setErrorMsg(msg);
      notifyModal({ kind: 'warning', title: 'Member Limit', message: msg });
      return;
    }
    if (description.trim().length < 10) {
      const msg = 'About / Description must be at least 10 characters.';
      setErrorMsg(msg);
      notifyModal({ kind: 'warning', title: 'Validation Error', message: msg });
      return;
    }
    if (selectedCategory === 'E-sports Players' && esportsType === 'player') {
      if (gamingUsername.trim().length < 2) {
        const msg = 'User Name / Gaming Username is required (at least 2 characters).';
        setErrorMsg(msg);
        notifyModal({ kind: 'warning', title: 'Validation Error', message: msg });
        return;
      }
      if (gameId.trim().length < 3 || !/^[a-zA-Z0-9#._-]{3,40}$/.test(gameId.trim())) {
        const msg = 'Please enter a valid Game ID / UID (3-40 characters, letters/numbers/#/_/-).';
        setErrorMsg(msg);
        notifyModal({ kind: 'warning', title: 'Validation Error', message: msg });
        return;
      }
    }

    const customFieldsRecord: Record<string, string> = {};
    for (const pair of customPairs) {
      customFieldsRecord[pair.label] = pair.value;
    }

    const existingPosts = editingProfile?.portfolioDetails?.posts || [];

    const resolvedSport =
      selectedSportOption &&
      !['Other Sports', 'Other Indoor Sports', 'Other Games'].includes(selectedSportOption)
        ? selectedSportOption
        : sportName.trim() || selectedSportOption;

    const portfolioDetails: Record<string, unknown> = {
      username: username.trim() || undefined,
      subProfileType: resolveSubProfileType(),
      itProfession: selectedITProfession || undefined,
      dynamicDetails: dynamicCareerValues,
      projects: itProjects,
      achievementMedia,
      experience: experience.trim() || undefined,
      skills: splitTags(skillsText),
      certificates: splitTags(certificationsText),
      education: educationText.trim() || undefined,
      socialLinks: sanitizeSocialLinks({
        instagram,
        youtube,
        facebook,
        linkedin,
        ...(github.trim() ? { github: github.trim() } : {}),
        website,
      }),
      portfolioUrl: portfolioUrl.trim() || undefined,
      githubUrl: github.trim() || undefined,
      website: website.trim() || undefined,
      technologies: splitTags(technologiesText),
      programmingLanguages: splitTags(languagesText),
      contentCategory: contentCategory.trim() || undefined,
      marketingServices: splitTags(marketingServicesText),
      audienceDetails: audienceDetails.trim() || undefined,
      sportName: resolvedSport || undefined,
      playingPosition:
        (dynamicCareerValues.playingPosition || dynamicCareerValues.playingRole || playingPosition).trim() ||
        undefined,
      achievements: achievementsText.trim() || undefined,
      awards: awardsText.trim() || undefined,
      clubsTeams: clubsTeamsText.trim() || undefined,
      photographyGenres: selectedGenres,
      editingTools: splitTags(editingToolsText),
      editingServices: splitTags(editingServicesText),
      sampleWork: splitTags(sampleWorkText),
      gamingUsername: gamingUsername.trim() || undefined,
      gameId: gameId.trim() || undefined,
      gameName: gameName.trim() || undefined,
      teamName: teamName.trim() || undefined,
      teamLeader: teamLeader.trim() || undefined,
      teamMembers,
      tournamentDetails: tournamentDetails.trim() || undefined,
      collegeName: collegeName.trim() || undefined,
      course: courseName.trim() || undefined,
      department: departmentName.trim() || undefined,
      yearOfStudy: yearOfStudy.trim() || undefined,
      facilities: splitTags(facilitiesText),
      customBusinessCategory: customBusinessCategory.trim() || undefined,
      customSubcategories: splitTags(customSubcategoriesText),
      customServices: splitTags(customServicesText),
      businessTimings: businessTimings.trim() || undefined,
      businessAddress: businessAddress.trim() || undefined,
      customFields: customFieldsRecord,
      // New Career Hub categories
      creatorRealName: creatorRealName.trim() || undefined,
      youtubeChannelUrl: youtubeChannelUrl.trim() || undefined,
      subscriberCount: subscriberCount.trim() || undefined,
      subscriberStatsSource: subscriberCount.trim() ? 'user-entered' : undefined,
      totalVideos: totalVideos.trim() || undefined,
      igUsername: igUsername.trim() || undefined,
      igProfileUrl: igProfileUrl.trim() || undefined,
      followerCount: followerCount.trim() || undefined,
      followerStatsSource: followerCount.trim() ? 'user-entered' : undefined,
      followingCount: followingCount.trim() || undefined,
      partner1Name: partner1Name.trim() || undefined,
      partner2Name: partner2Name.trim() || undefined,
      partner1Photo: partner1Photo || undefined,
      partner2Photo: partner2Photo || undefined,
      partner1Social: partner1Social.trim() || undefined,
      partner2Social: partner2Social.trim() || undefined,
      members: membersList.length > 0 ? membersList : undefined,
      coverImage: coverImage || undefined,
      establishedYear:
        (companyEstablishedDate || establishedYear).trim() || undefined,
      companyServices:
        selectedCategory === 'Companies'
          ? companyServicesList
          : splitTags(companyServicesText),
      memories:
        selectedCategory === 'Couples' ||
        selectedCategory === 'Friends' ||
        selectedCategory === 'Teams' ||
        selectedCategory === 'Family' ||
        selectedCategory === 'Fitness Persons'
          ? memories.slice(0, 5)
          : undefined,
      familyStory:
        selectedCategory === 'Family' ? familyStory.trim() || undefined : undefined,
      familyHeadName:
        selectedCategory === 'Family' ? familyHeadName.trim() || undefined : undefined,
      familyMembersCount:
        selectedCategory === 'Family' ? familyMembersCount.trim() || undefined : undefined,
      fitnessSpecialty:
        selectedCategory === 'Fitness Persons' ? fitnessSpecialty.trim() || undefined : undefined,
      gymStudioName:
        selectedCategory === 'Fitness Persons' ? gymStudioName.trim() || undefined : undefined,
      fitnessCertifications:
        selectedCategory === 'Fitness Persons'
          ? fitnessCertifications.trim() || undefined
          : undefined,
      fitnessFocus:
        selectedCategory === 'Fitness Persons' ? fitnessFocus.trim() || undefined : undefined,
      barCouncilId:
        selectedCategory === 'Lawyer' ? barCouncilId.trim() || undefined : undefined,
      practiceAreas:
        selectedCategory === 'Lawyer' ? practiceAreas.trim() || undefined : undefined,
      courtName:
        selectedCategory === 'Lawyer' ? courtName.trim() || undefined : undefined,
      consultationDetails:
        selectedCategory === 'Lawyer' ? consultationDetails.trim() || undefined : undefined,
      loveStory:
        selectedCategory === 'Couples' ? loveStory.trim() || undefined : undefined,
      relationshipStartDate:
        selectedCategory === 'Couples'
          ? relationshipStartDate.trim() || undefined
          : undefined,
      journeyDescription:
        selectedCategory === 'Couples'
          ? journeyDescription.trim() || undefined
          : undefined,
      friendshipStartDate:
        selectedCategory === 'Friends' || selectedCategory === 'Teams'
          ? friendshipStartDate.trim() || undefined
          : undefined,
      friendshipStory:
        selectedCategory === 'Friends' || selectedCategory === 'Teams'
          ? friendshipStory.trim() || undefined
          : undefined,
      howWeMet:
        selectedCategory === 'Friends' || selectedCategory === 'Teams'
          ? howWeMet.trim() || undefined
          : undefined,
      lifeStory:
        selectedCategory === 'Friends' || selectedCategory === 'Teams'
          ? lifeStory.trim() || undefined
          : undefined,
      companyName:
        selectedCategory === 'Companies'
          ? (companyName || fullName).trim() || undefined
          : undefined,
      companyDescription:
        selectedCategory === 'Companies'
          ? (companyDescription || description).trim() || undefined
          : undefined,
      companyEstablishedDate:
        selectedCategory === 'Companies'
          ? (companyEstablishedDate || establishedYear).trim() || undefined
          : undefined,
      companyType:
        selectedCategory === 'Companies' ? companyType.trim() || undefined : undefined,
      industryCategory:
        selectedCategory === 'Companies'
          ? industryCategory.trim() || undefined
          : undefined,
      companySize:
        selectedCategory === 'Companies' ? companySize.trim() || undefined : undefined,
      headquarters:
        selectedCategory === 'Companies'
          ? (headquarters || businessAddress).trim() || undefined
          : undefined,
      additionalCompanyInfo:
        selectedCategory === 'Companies'
          ? additionalCompanyInfo.trim() || undefined
          : undefined,
      companyIntro:
        selectedCategory === 'Companies' ? companyIntro.trim() || undefined : undefined,
      companyHistory:
        selectedCategory === 'Companies' ? companyHistory.trim() || undefined : undefined,
      missionVision:
        selectedCategory === 'Companies' ? missionVision.trim() || undefined : undefined,
      additionalCompanyDescription:
        selectedCategory === 'Companies'
          ? additionalCompanyDescription.trim() || undefined
          : undefined,
      posts: existingPosts,
    };

    const resolvedFullName =
      selectedCategory === 'Couples' && !fullName.trim()
        ? `${partner1Name.trim()} & ${partner2Name.trim()}`
        : fullName.trim();

    const payload = {
      portfolioType:
        selectedCategory === 'Students & College' && studentCollegeType === 'student'
          ? ('student' as const)
          : ('professional' as const),
      fullName: resolvedFullName,
      profession: resolveProfessionLabel(),
      category: selectedCategory,
      subCategory: resolveSubProfileType() || null,
      description: description.trim(),
      contactNumber: contactNumber.trim() || '0000000000',
      whatsappNumber: whatsappNumber.trim() || contactNumber.trim(),
      email: email.trim() || null,
      location: locality.trim() || district,
      district,
      locality: locality.trim() || null,
      profileImage: profileImage || null,
      portfolioDetails,
    };

    setSaving(true);
    try {
      if (
        selectedCategory === 'Other Business Profiles' &&
        customBusinessCategory.trim().length >= 2
      ) {
        await createCustomDynamicCategoryApi(
          {
            profileType: 'business',
            categoryName: customBusinessCategory.trim(),
            subcategoryName: splitTags(customSubcategoriesText)[0] || undefined,
            description: description.trim().slice(0, 180),
          },
          accessToken
        ).catch(() => {});
      }

      if (editingProfile) {
        const res = await updatePortfolioProfileByIdApi(editingProfile.id, payload, accessToken);
        onSaved(res.portfolioProfile);
        onClose();
        notifyModal({
          kind: 'success',
          title: 'Profile Updated',
          message: 'Your Career Hub profile has been updated successfully.',
        });
      } else {
        // Strict payment-before-publication: create/reuse DRAFT first, then open Razorpay checkout
        const draft = draftProfile
          ? (
              await updatePortfolioProfileByIdApi(
                draftProfile.id,
                { ...payload, publicationStatus: 'DRAFT' },
                accessToken
              )
            ).portfolioProfile
          : (
              await createPortfolioProfileApi(
                { ...payload, publicationStatus: 'DRAFT' },
                accessToken
              )
            ).portfolioProfile;
        setDraftProfile(draft);
        setPayOpen(true);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to save profile.';
      setErrorMsg(msg);
      notifyModal({
        kind: 'error',
        title: 'Save Failed',
        message: msg,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <View style={{ flex: 1 }}>
              <Text style={styles.title}>
                {editingProfile ? 'Edit Career Hub Profile' : 'Create Career Hub Profile'}
              </Text>
              <Text style={{ fontSize: 12, color: COLORS.textSecondary, marginTop: 2 }}>
                Step {wizardStep} of 5 •{' '}
                {wizardStep === 1
                  ? 'Select Profile Category'
                  : wizardStep === 2
                    ? 'Basic Info & Profile Photo'
                    : wizardStep === 3
                      ? 'Skills, Details & Experience'
                      : wizardStep === 4
                        ? 'Location & Contact Info'
                        : 'Review & Submit'}
              </Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <X size={20} color={COLORS.textPrimary} />
            </TouchableOpacity>
          </View>

          {/* 5-Step Progress Indicator */}
          <View style={{ flexDirection: 'row', gap: 6, marginBottom: 12 }}>
            {[1, 2, 3, 4, 5].map((s) => (
              <View
                key={s}
                style={{
                  flex: 1,
                  height: 4,
                  borderRadius: 999,
                  backgroundColor: s <= wizardStep ? COLORS.primary : '#E5E7EB',
                }}
              />
            ))}
          </View>

          <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            {/* STEP 1: SELECT PROFILE CATEGORY (Searchable Dropdown) */}
            {wizardStep === 1 ? (
              <>
                <SearchableCategoryDropdown
                  label="Select Profile Category *"
                  placeholder="Tap to search & select profile category..."
                  modalTitle="Select Profile Category"
                  options={CAREER_HUB_MAIN_CATEGORIES.map((c) => c.name)}
                  value={selectedCategory}
                  onSelect={(val) => setSelectedCategory(val)}
                />
                {(() => {
                  const chosen = CAREER_HUB_MAIN_CATEGORIES.find(
                    (c) => c.name === selectedCategory
                  );
                  return chosen ? (
                    <View
                      style={{
                        backgroundColor: '#FFF7ED',
                        borderWidth: 1,
                        borderColor: '#FED7AA',
                        borderRadius: 12,
                        padding: 12,
                        marginBottom: 12,
                      }}
                    >
                      <Text style={{ fontSize: 13, fontWeight: '800', color: COLORS.primary }}>
                        {chosen.name}
                      </Text>
                      <Text style={{ fontSize: 12, color: COLORS.textSecondary, marginTop: 2 }}>
                        {chosen.subtitle}
                      </Text>
                    </View>
                  ) : null;
                })()}

            {/* Sub-type Switchers */}
            {selectedCategory === 'Photography & Video Editing' && (
              <View style={styles.subSwitchRow}>
                {(['photography', 'video-editing'] as const).map((st) => (
                  <TouchableOpacity
                    key={st}
                    onPress={() => setPhotoVideoType(st)}
                    style={[styles.subSwitchBtn, photoVideoType === st && styles.subSwitchActive]}
                  >
                    <Text
                      style={[
                        styles.subSwitchText,
                        photoVideoType === st && styles.subSwitchTextActive,
                      ]}
                    >
                      {st === 'photography' ? 'Photography' : 'Video Editing'}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            {selectedCategory === 'E-sports Players' && (
              <View style={styles.subSwitchRow}>
                {(['player', 'team'] as const).map((st) => (
                  <TouchableOpacity
                    key={st}
                    onPress={() => setEsportsType(st)}
                    style={[styles.subSwitchBtn, esportsType === st && styles.subSwitchActive]}
                  >
                    <Text
                      style={[
                        styles.subSwitchText,
                        esportsType === st && styles.subSwitchTextActive,
                      ]}
                    >
                      {st === 'player' ? 'Player Profile' : 'Team Profile'}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            {selectedCategory === 'Students & College' && (
              <View style={styles.subSwitchRow}>
                {(['student', 'college'] as const).map((st) => (
                  <TouchableOpacity
                    key={st}
                    onPress={() => setStudentCollegeType(st)}
                    style={[styles.subSwitchBtn, studentCollegeType === st && styles.subSwitchActive]}
                  >
                    <Text
                      style={[
                        styles.subSwitchText,
                        studentCollegeType === st && styles.subSwitchTextActive,
                      ]}
                    >
                      {st === 'student' ? 'Student Profile' : 'College Profile'}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
              </>
            ) : null}

            {/* STEP 5: REVIEW & SUBMIT */}
            {wizardStep === 5 ? (
              <View style={styles.previewCard}>
                <Text style={styles.previewHeading}>Review Your Profile</Text>
                <View style={styles.previewTop}>
                  {profileImage ? (
                    <Image source={{ uri: profileImage }} style={styles.avatarPreview} />
                  ) : null}
                  <View style={{ flex: 1 }}>
                    <Text style={styles.previewName}>{fullName || 'Unnamed'}</Text>
                    <Text style={styles.previewRole}>{resolveProfessionLabel()}</Text>
                    <Text style={styles.previewMeta}>
                      {selectedCategory} • {locality ? `${locality}, ` : ''}{district}
                    </Text>
                    {contactNumber ? (
                      <Text style={styles.previewMeta}>Phone: {contactNumber}</Text>
                    ) : null}
                  </View>
                </View>
                {description ? <Text style={styles.previewBody}>{description}</Text> : null}
              </View>
            ) : null}

            {/* STEP 2: BASIC INFO & PHOTO */}
            {wizardStep === 2 ? (
              <>
                {selectedCategory === 'Professional / Normal Portfolio Profile' && (
                  <View style={{ marginBottom: 8 }}>
                    <Text style={styles.label}>Username (optional)</Text>
                    <TextInput
                      style={styles.input}
                      value={username}
                      onChangeText={setUsername}
                      placeholder="e.g. aravinth_upm"
                      placeholderTextColor={COLORS.textMuted}
                      autoCapitalize="none"
                    />
                  </View>
                )}
                {/* Avatar Upload */}
                <View style={styles.avatarRow}>
                  <CircularLogoPicker
                    imageUri={profileImage}
                    accessToken={accessToken}
                    uploadFolder="portfolio-profiles"
                    onChange={setProfileImage}
                    onError={(msg) => notifyModal({ kind: 'error', title: 'Upload Failed', message: msg })}
                    size={86}
                    label={
                      esportsType === 'team' && selectedCategory === 'E-sports Players'
                        ? 'Team Logo'
                        : studentCollegeType === 'college' && selectedCategory === 'Students & College'
                        ? 'College Logo'
                        : selectedCategory === 'Other Business Profiles'
                        ? 'Business Logo'
                        : 'Profile Photo'
                    }
                  />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.avatarTitle}>
                      {esportsType === 'team' && selectedCategory === 'E-sports Players'
                        ? 'Team Logo'
                        : studentCollegeType === 'college' && selectedCategory === 'Students & College'
                        ? 'College Logo'
                        : selectedCategory === 'Other Business Profiles'
                        ? 'Business Logo / Profile Image'
                        : 'Profile Photo'}
                    </Text>
                    <Text style={styles.avatarHint}>Tap to crop & fit inside circle</Text>
                  </View>
                </View>

                <Text style={styles.label}>
                  {esportsType === 'team' && selectedCategory === 'E-sports Players'
                    ? 'Team Name *'
                    : studentCollegeType === 'college' && selectedCategory === 'Students & College'
                    ? 'College Name *'
                    : selectedCategory === 'Other Business Profiles'
                    ? 'Business Name *'
                    : selectedCategory === 'Influencers & Digital Marketing'
                    ? 'Creator / Influencer Name *'
                    : selectedCategory === 'Sports Players'
                    ? 'Player Name *'
                    : 'Full Name *'}
                </Text>
                <TextInput
                  style={styles.input}
                  value={fullName}
                  onChangeText={setFullName}
                  placeholder="Enter name"
                  placeholderTextColor={COLORS.textMuted}
                />
              </>
            ) : null}

            {/* STEP 3: CATEGORY DETAILS, SKILLS & EXPERIENCE */}
            {wizardStep === 3 ? (
              <>
                {/* 1. IT PROFESSIONALS */}
                {selectedCategory === 'IT Professionals' && (
                  <>
                    <Text style={styles.label}>Select Your IT Profession *</Text>
                    {IT_PROFESSION_GROUPS.map((group) => (
                      <View key={group.groupTitle} style={{ marginBottom: 8 }}>
                        <Text
                          style={{
                            fontSize: 11.5,
                            fontWeight: '700',
                            color: COLORS.primary,
                            marginBottom: 4,
                          }}
                        >
                          {group.groupTitle}
                        </Text>
                        <View style={styles.wrapChips}>
                          {group.items.map((item) => {
                            const active = selectedITProfession === item;
                            return (
                              <TouchableOpacity
                                key={item}
                                onPress={() => {
                                  setSelectedITProfession(item);
                                  if (item !== 'Other IT Profession') {
                                    setProfession(item);
                                  }
                                }}
                                style={[styles.miniChip, active && styles.miniChipActive]}
                              >
                                <Text
                                  style={[
                                    styles.miniChipText,
                                    active && styles.miniChipTextActive,
                                  ]}
                                >
                                  {item}
                                </Text>
                              </TouchableOpacity>
                            );
                          })}
                        </View>
                      </View>
                    ))}

                    <Text style={styles.label}>Current Job Title / Role</Text>
                    <TextInput
                      style={styles.input}
                      value={profession}
                      onChangeText={setProfession}
                      placeholder="e.g. Full Stack Developer, Cloud Architect"
                      placeholderTextColor={COLORS.textMuted}
                    />

                    {renderDynamicFields(
                      getITProfessionFields(selectedITProfession || profession)
                    )}

                    <Text style={styles.label}>Skills (comma separated)</Text>
                    <TextInput
                      style={styles.input}
                      value={skillsText}
                      onChangeText={setSkillsText}
                      placeholder="React, Node.js, System Design"
                      placeholderTextColor={COLORS.textMuted}
                    />
                    <Text style={styles.label}>Technologies (comma separated)</Text>
                    <TextInput
                      style={styles.input}
                      value={technologiesText}
                      onChangeText={setTechnologiesText}
                      placeholder="Docker, AWS, PostgreSQL"
                      placeholderTextColor={COLORS.textMuted}
                    />
                    <Text style={styles.label}>Programming Languages</Text>
                    <TextInput
                      style={styles.input}
                      value={languagesText}
                      onChangeText={setLanguagesText}
                      placeholder="TypeScript, Python, Java"
                      placeholderTextColor={COLORS.textMuted}
                    />
                    <Text style={styles.label}>Experience</Text>
                    <TextInput
                      style={styles.input}
                      value={experience}
                      onChangeText={setExperience}
                      placeholder="e.g. 3+ years"
                      placeholderTextColor={COLORS.textMuted}
                    />
                    <Text style={styles.label}>Education</Text>
                    <TextInput
                      style={styles.input}
                      value={educationText}
                      onChangeText={setEducationText}
                      placeholder="e.g. B.E CSE"
                      placeholderTextColor={COLORS.textMuted}
                    />
                    <Text style={styles.label}>Certifications</Text>
                    <TextInput
                      style={styles.input}
                      value={certificationsText}
                      onChangeText={setCertificationsText}
                      placeholder="AWS Solutions Architect, Meta Frontend"
                      placeholderTextColor={COLORS.textMuted}
                    />
                    <Text style={styles.label}>GitHub URL</Text>
                    <TextInput
                      style={styles.input}
                      value={github}
                      onChangeText={setGithub}
                      placeholder="https://github.com/username"
                      autoCapitalize="none"
                      placeholderTextColor={COLORS.textMuted}
                    />
                    <Text style={styles.label}>Portfolio / Personal Website URL</Text>
                    <TextInput
                      style={styles.input}
                      value={portfolioUrl}
                      onChangeText={setPortfolioUrl}
                      placeholder="https://yourportfolio.com"
                      autoCapitalize="none"
                      placeholderTextColor={COLORS.textMuted}
                    />

                    <ProjectsEditor
                      value={itProjects}
                      onChange={setItProjects}
                      accessToken={accessToken}
                      uploadFolder="portfolio-profiles"
                      title="Project Store"
                      unlimited
                    />
                  </>
                )}

                {/* 2. INFLUENCERS & DIGITAL MARKETING */}
                {selectedCategory === 'Influencers & Digital Marketing' && (
                  <>
                    <Text style={styles.label}>Profession / Role</Text>
                    <TextInput
                      style={styles.input}
                      value={profession}
                      onChangeText={setProfession}
                      placeholder="e.g. Lifestyle Creator, Performance Marketer"
                      placeholderTextColor={COLORS.textMuted}
                    />
                    <Text style={styles.label}>Content Category</Text>
                    <TextInput
                      style={styles.input}
                      value={contentCategory}
                      onChangeText={setContentCategory}
                      placeholder="e.g. Tech Reviews, Food, Fashion, Business"
                      placeholderTextColor={COLORS.textMuted}
                    />
                    <Text style={styles.label}>Digital Marketing Services (comma separated)</Text>
                    <TextInput
                      style={styles.input}
                      value={marketingServicesText}
                      onChangeText={setMarketingServicesText}
                      placeholder="Reels Promotion, Meta Ads, SEO, Brand Collabs"
                      placeholderTextColor={COLORS.textMuted}
                    />
                    <Text style={styles.label}>Portfolio URL</Text>
                    <TextInput
                      style={styles.input}
                      value={portfolioUrl}
                      onChangeText={setPortfolioUrl}
                      placeholder="https://..."
                      autoCapitalize="none"
                      placeholderTextColor={COLORS.textMuted}
                    />
                    <Text style={styles.label}>Audience Details (optional)</Text>
                    <TextInput
                      style={styles.input}
                      value={audienceDetails}
                      onChangeText={setAudienceDetails}
                      placeholder="e.g. 50K+ TN Youth Audience"
                      placeholderTextColor={COLORS.textMuted}
                    />
                  </>
                )}

                {/* 3. SPORTS PLAYERS */}
                {selectedCategory === 'Sports Players' && (
                  <>
                    <Text style={styles.label}>Sports Profile Type *</Text>
                    <View style={styles.wrapChips}>
                      {(
                        [
                          { key: 'individual', label: 'Individual Player (₹35)' },
                          { key: 'team', label: 'Sports Team (₹105)' },
                          { key: 'club', label: 'Sports Club (₹105)' },
                          { key: 'esports_player', label: 'eSports Player (₹35)' },
                          { key: 'esports_team', label: 'Gaming / eSports Team (₹105)' },
                        ] as const
                      ).map((opt) => {
                        const active = sportsProfileType === opt.key;
                        return (
                          <TouchableOpacity
                            key={opt.key}
                            onPress={() => setSportsProfileType(opt.key)}
                            style={[styles.miniChip, active && styles.miniChipActive]}
                          >
                            <Text
                              style={[
                                styles.miniChipText,
                                active && styles.miniChipTextActive,
                              ]}
                            >
                              {opt.label}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>

                    {sportsProfileType === 'esports_player' ? (
                      <>
                        <Text style={styles.label}>Gaming Username</Text>
                        <TextInput
                          style={styles.input}
                          value={gamingUsername}
                          onChangeText={setGamingUsername}
                          placeholder="e.g. REX_OP"
                          placeholderTextColor={COLORS.textMuted}
                        />
                        <Text style={styles.label}>Game ID / UID</Text>
                        <TextInput
                          style={styles.input}
                          value={gameId}
                          onChangeText={setGameId}
                          placeholder="e.g. 5148293041"
                          placeholderTextColor={COLORS.textMuted}
                        />
                        <Text style={styles.label}>Game Name</Text>
                        <TextInput
                          style={styles.input}
                          value={gameName}
                          onChangeText={setGameName}
                          placeholder="e.g. BGMI, Free Fire, Valorant"
                          placeholderTextColor={COLORS.textMuted}
                        />
                      </>
                    ) : null}

                    {sportsProfileType === 'team' ||
                    sportsProfileType === 'club' ||
                    sportsProfileType === 'esports_team' ? (
                      <>
                        <Text style={styles.label}>Team Name *</Text>
                        <TextInput
                          style={styles.input}
                          value={teamName}
                          onChangeText={setTeamName}
                          placeholder="Enter sports team name"
                          placeholderTextColor={COLORS.textMuted}
                        />
                        <Text style={styles.label}>Team Leader / Captain Name *</Text>
                        <TextInput
                          style={styles.input}
                          value={teamLeader}
                          onChangeText={setTeamLeader}
                          placeholder="Enter captain / leader name"
                          placeholderTextColor={COLORS.textMuted}
                        />
                        <Text style={styles.label}>Team Members &amp; Player IDs</Text>
                        <View style={styles.inlineAddRow}>
                          <TextInput
                            style={[styles.input, { flex: 1, marginBottom: 0 }]}
                            value={newMemberInput}
                            onChangeText={setNewMemberInput}
                            placeholder="Add player name / ID..."
                            placeholderTextColor={COLORS.textMuted}
                          />
                          <TouchableOpacity onPress={addTeamMember} style={styles.inlineAddBtn}>
                            <Plus size={16} color="#FFFFFF" />
                          </TouchableOpacity>
                        </View>
                        {teamMembers.length > 0 ? (
                          <View style={styles.wrapChips}>
                            {teamMembers.map((m, idx) => (
                              <TouchableOpacity
                                key={`${m}_${idx}`}
                                style={styles.miniChip}
                                onPress={() =>
                                  setTeamMembers((prev) => prev.filter((_, i) => i !== idx))
                                }
                              >
                                <Text style={styles.miniChipText}>{m} ✕</Text>
                              </TouchableOpacity>
                            ))}
                          </View>
                        ) : null}
                      </>
                    ) : null}

                    <Text style={styles.label}>Select Your Sport *</Text>
                    {SPORTS_CATEGORY_GROUPS.map((group) => (
                      <View key={group.groupTitle} style={{ marginBottom: 8 }}>
                        <Text
                          style={{
                            fontSize: 11.5,
                            fontWeight: '700',
                            color: COLORS.primary,
                            marginBottom: 4,
                          }}
                        >
                          {group.groupTitle}
                        </Text>
                        <View style={styles.wrapChips}>
                          {group.items.map((item) => {
                            const active = selectedSportOption === item;
                            return (
                              <TouchableOpacity
                                key={item}
                                onPress={() => {
                                  setSelectedSportOption(item);
                                  if (
                                    !['Other Sports', 'Other Indoor Sports', 'Other Games'].includes(
                                      item
                                    )
                                  ) {
                                    setSportName(item);
                                  }
                                }}
                                style={[styles.miniChip, active && styles.miniChipActive]}
                              >
                                <Text
                                  style={[
                                    styles.miniChipText,
                                    active && styles.miniChipTextActive,
                                  ]}
                                >
                                  {item}
                                </Text>
                              </TouchableOpacity>
                            );
                          })}
                        </View>
                      </View>
                    ))}

                    {['Other Sports', 'Other Indoor Sports', 'Other Games', ''].includes(
                      selectedSportOption
                    ) ? (
                      <>
                        <Text style={styles.label}>Sport / Game Name</Text>
                        <TextInput
                          style={styles.input}
                          value={sportName}
                          onChangeText={setSportName}
                          placeholder="Enter sport or game name"
                          placeholderTextColor={COLORS.textMuted}
                        />
                      </>
                    ) : null}

                    {renderDynamicFields(
                      getSportDynamicFields(selectedSportOption || sportName)
                    )}

                    <Text style={styles.label}>Experience</Text>
                    <TextInput
                      style={styles.input}
                      value={experience}
                      onChangeText={setExperience}
                      placeholder="e.g. 5 years district level"
                      placeholderTextColor={COLORS.textMuted}
                    />
                    <Text style={styles.label}>Achievements</Text>
                    <TextInput
                      style={styles.input}
                      value={achievementsText}
                      onChangeText={setAchievementsText}
                      placeholder="District Champions 2025, State Finalist"
                      placeholderTextColor={COLORS.textMuted}
                    />
                    <Text style={styles.label}>Awards & Certificates</Text>
                    <TextInput
                      style={styles.input}
                      value={awardsText}
                      onChangeText={setAwardsText}
                      placeholder="Best Player Award, NIS Coaching Cert"
                      placeholderTextColor={COLORS.textMuted}
                    />

                    <Text style={styles.label}>
                      Achievement Certificates / Tournament Photos ({achievementMedia.length})
                    </Text>
                    <View style={styles.wrapChips}>
                      {achievementMedia.map((url, idx) => (
                        <View key={`${url}_${idx}`} style={{ position: 'relative' }}>
                          <Image
                            source={{ uri: url }}
                            style={{ width: 68, height: 68, borderRadius: 10 }}
                          />
                          <TouchableOpacity
                            onPress={() =>
                              setAchievementMedia((prev) => prev.filter((_, i) => i !== idx))
                            }
                            style={{
                              position: 'absolute',
                              top: -6,
                              right: -6,
                              backgroundColor: '#DC2626',
                              width: 20,
                              height: 20,
                              borderRadius: 10,
                              alignItems: 'center',
                              justifyContent: 'center',
                            }}
                          >
                            <X size={12} color="#FFFFFF" />
                          </TouchableOpacity>
                        </View>
                      ))}
                      <TouchableOpacity
                        onPress={handlePickAchievementMedia}
                        disabled={uploadingMedia}
                        style={[
                          styles.miniChip,
                          { paddingVertical: 10, paddingHorizontal: 14 },
                        ]}
                      >
                        <Text style={styles.miniChipText}>
                          {uploadingMedia ? 'Uploading...' : '+ Upload Photo / Certificate'}
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </>
                )}

                {/* 4. PHOTOGRAPHY & VIDEO EDITING */}
                {selectedCategory === 'Photography & Video Editing' && photoVideoType === 'photography' && (
                  <>
                    <Text style={styles.label}>Photography Genres (select & add custom)</Text>
                    <View style={styles.wrapChips}>
                      {[...new Set([...PHOTOGRAPHY_GENRES, ...selectedGenres])].map((g) => {
                        const active = selectedGenres.includes(g);
                        return (
                          <TouchableOpacity
                            key={g}
                            onPress={() => toggleGenre(g)}
                            style={[styles.miniChip, active && styles.miniChipActive]}
                          >
                            {active ? <Check size={12} color="#FFFFFF" /> : null}
                            <Text style={[styles.miniChipText, active && styles.miniChipTextActive]}>
                              {g}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                    <View style={styles.inlineAddRow}>
                      <TextInput
                        style={[styles.input, { flex: 1, marginBottom: 0 }]}
                        value={customGenreInput}
                        onChangeText={setCustomGenreInput}
                        placeholder="Add custom genre..."
                        placeholderTextColor={COLORS.textMuted}
                      />
                      <TouchableOpacity onPress={addCustomGenre} style={styles.inlineAddBtn}>
                        <Plus size={16} color="#FFFFFF" />
                      </TouchableOpacity>
                    </View>
                    <Text style={styles.label}>Experience & Portfolio Link</Text>
                    <TextInput
                      style={styles.input}
                      value={portfolioUrl}
                      onChangeText={setPortfolioUrl}
                      placeholder="Portfolio URL"
                      autoCapitalize="none"
                      placeholderTextColor={COLORS.textMuted}
                    />
                  </>
                )}

                {selectedCategory === 'Photography & Video Editing' && photoVideoType === 'video-editing' && (
                  <>
                    <Text style={styles.label}>Video Editing Specialization</Text>
                    <TextInput
                      style={styles.input}
                      value={profession}
                      onChangeText={setProfession}
                      placeholder="e.g. Wedding Reels, Commercial & YouTube Editor"
                      placeholderTextColor={COLORS.textMuted}
                    />
                    <Text style={styles.label}>Software / Tools Used (comma separated)</Text>
                    <TextInput
                      style={styles.input}
                      value={editingToolsText}
                      onChangeText={setEditingToolsText}
                      placeholder="Premiere Pro, DaVinci Resolve, After Effects"
                      placeholderTextColor={COLORS.textMuted}
                    />
                    <Text style={styles.label}>Editing Services</Text>
                    <TextInput
                      style={styles.input}
                      value={editingServicesText}
                      onChangeText={setEditingServicesText}
                      placeholder="Color Grading, Motion Graphics, Reels"
                      placeholderTextColor={COLORS.textMuted}
                    />
                    <Text style={styles.label}>Experience</Text>
                    <TextInput
                      style={styles.input}
                      value={experience}
                      onChangeText={setExperience}
                      placeholder="e.g. 4 years"
                      placeholderTextColor={COLORS.textMuted}
                    />
                    <Text style={styles.label}>Sample Work / Portfolio Links</Text>
                    <TextInput
                      style={styles.input}
                      value={sampleWorkText}
                      onChangeText={setSampleWorkText}
                      placeholder="https://drive.google.com/..., https://youtu.be/..."
                      autoCapitalize="none"
                      placeholderTextColor={COLORS.textMuted}
                    />
                  </>
                )}

                {/* 5. E-SPORTS PLAYERS (PLAYERS & TEAMS) */}
                {selectedCategory === 'E-sports Players' && esportsType === 'player' && (
                  <>
                    <Text style={styles.label}>User Name (Gaming Username / IGN) *</Text>
                    <TextInput
                      style={styles.input}
                      value={gamingUsername}
                      onChangeText={setGamingUsername}
                      placeholder="e.g. ShadowX_TN"
                      placeholderTextColor={COLORS.textMuted}
                    />
                    <Text style={styles.label}>Game ID / UID *</Text>
                    <TextInput
                      style={styles.input}
                      value={gameId}
                      onChangeText={setGameId}
                      placeholder="e.g. 5123456789 or ShadowX#1234"
                      autoCapitalize="none"
                      placeholderTextColor={COLORS.textMuted}
                    />
                    <Text style={styles.label}>Game Name</Text>
                    <TextInput
                      style={styles.input}
                      value={gameName}
                      onChangeText={setGameName}
                      placeholder="e.g. BGMI, Valorant, Free Fire"
                      placeholderTextColor={COLORS.textMuted}
                    />
                    <Text style={styles.label}>Role / Position</Text>
                    <TextInput
                      style={styles.input}
                      value={playingPosition}
                      onChangeText={setPlayingPosition}
                      placeholder="e.g. IGL, Assaulter, Sniper"
                      placeholderTextColor={COLORS.textMuted}
                    />
                    <Text style={styles.label}>Team Name (optional)</Text>
                    <TextInput
                      style={styles.input}
                      value={teamName}
                      onChangeText={setTeamName}
                      placeholder="Current squad / clan"
                      placeholderTextColor={COLORS.textMuted}
                    />
                    <Text style={styles.label}>Experience & Tournament Details</Text>
                    <TextInput
                      style={styles.input}
                      value={tournamentDetails}
                      onChangeText={setTournamentDetails}
                      placeholder="LAN / Scrims / Official Tournaments"
                      placeholderTextColor={COLORS.textMuted}
                    />
                    <Text style={styles.label}>Achievements</Text>
                    <TextInput
                      style={styles.input}
                      value={achievementsText}
                      onChangeText={setAchievementsText}
                      placeholder="MVP / Top 3 finishes"
                      placeholderTextColor={COLORS.textMuted}
                    />
                  </>
                )}

                {selectedCategory === 'E-sports Players' && esportsType === 'team' && (
                  <>
                    <Text style={styles.label}>Game Name</Text>
                    <TextInput
                      style={styles.input}
                      value={gameName}
                      onChangeText={setGameName}
                      placeholder="e.g. BGMI, Valorant, Free Fire"
                      placeholderTextColor={COLORS.textMuted}
                    />
                    <Text style={styles.label}>Team Leader</Text>
                    <TextInput
                      style={styles.input}
                      value={teamLeader}
                      onChangeText={setTeamLeader}
                      placeholder="Leader name / IGN"
                      placeholderTextColor={COLORS.textMuted}
                    />
                    <Text style={styles.label}>Team Members</Text>
                    <View style={styles.wrapChips}>
                      {teamMembers.map((m, idx) => (
                        <TouchableOpacity
                          key={`${m}-${idx}`}
                          onPress={() => setTeamMembers((prev) => prev.filter((_, i) => i !== idx))}
                          style={styles.miniChip}
                        >
                          <Text style={styles.miniChipText}>{m} ×</Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                    <View style={styles.inlineAddRow}>
                      <TextInput
                        style={[styles.input, { flex: 1, marginBottom: 0 }]}
                        value={newMemberInput}
                        onChangeText={setNewMemberInput}
                        placeholder="Add team member..."
                        placeholderTextColor={COLORS.textMuted}
                      />
                      <TouchableOpacity onPress={addTeamMember} style={styles.inlineAddBtn}>
                        <Plus size={16} color="#FFFFFF" />
                      </TouchableOpacity>
                    </View>
                    <Text style={styles.label}>Tournament Participation & Achievements</Text>
                    <TextInput
                      style={styles.input}
                      value={tournamentDetails}
                      onChangeText={setTournamentDetails}
                      placeholder="Tournaments played & titles won"
                      placeholderTextColor={COLORS.textMuted}
                    />
                  </>
                )}

                {/* 6. STUDENTS & COLLEGE */}
                {selectedCategory === 'Students & College' && studentCollegeType === 'student' && (
                  <>
                    <Text style={styles.label}>College Name</Text>
                    <TextInput
                      style={styles.input}
                      value={collegeName}
                      onChangeText={setCollegeName}
                      placeholder="Enter college name"
                      placeholderTextColor={COLORS.textMuted}
                    />
                    <Text style={styles.label}>Course & Department</Text>
                    <TextInput
                      style={styles.input}
                      value={courseName}
                      onChangeText={setCourseName}
                      placeholder="e.g. B.E Computer Science"
                      placeholderTextColor={COLORS.textMuted}
                    />
                    <Text style={styles.label}>Year of Study</Text>
                    <TextInput
                      style={styles.input}
                      value={yearOfStudy}
                      onChangeText={setYearOfStudy}
                      placeholder="e.g. 3rd Year / Final Year"
                      placeholderTextColor={COLORS.textMuted}
                    />
                    <Text style={styles.label}>Skills (comma separated)</Text>
                    <TextInput
                      style={styles.input}
                      value={skillsText}
                      onChangeText={setSkillsText}
                      placeholder="Python, UI Design, Communication"
                      placeholderTextColor={COLORS.textMuted}
                    />
                    <Text style={styles.label}>Achievements & Certifications</Text>
                    <TextInput
                      style={styles.input}
                      value={achievementsText}
                      onChangeText={setAchievementsText}
                      placeholder="Hackathons, NPTEL, Internships"
                      placeholderTextColor={COLORS.textMuted}
                    />
                    <Text style={styles.label}>Portfolio URL</Text>
                    <TextInput
                      style={styles.input}
                      value={portfolioUrl}
                      onChangeText={setPortfolioUrl}
                      placeholder="https://..."
                      autoCapitalize="none"
                      placeholderTextColor={COLORS.textMuted}
                    />
                  </>
                )}

                {selectedCategory === 'Students & College' && studentCollegeType === 'college' && (
                  <>
                    <Text style={styles.label}>Courses Offered (comma separated)</Text>
                    <TextInput
                      style={styles.input}
                      value={courseName}
                      onChangeText={setCourseName}
                      placeholder="B.E, B.Sc, MBA, MCA"
                      placeholderTextColor={COLORS.textMuted}
                    />
                    <Text style={styles.label}>Departments (comma separated)</Text>
                    <TextInput
                      style={styles.input}
                      value={departmentName}
                      onChangeText={setDepartmentName}
                      placeholder="CSE, ECE, Mechanical, Commerce"
                      placeholderTextColor={COLORS.textMuted}
                    />
                    <Text style={styles.label}>Facilities (comma separated)</Text>
                    <TextInput
                      style={styles.input}
                      value={facilitiesText}
                      onChangeText={setFacilitiesText}
                      placeholder="Hostel, Placement Cell, Labs, Sports Ground"
                      placeholderTextColor={COLORS.textMuted}
                    />
                    <Text style={styles.label}>College Website</Text>
                    <TextInput
                      style={styles.input}
                      value={website}
                      onChangeText={setWebsite}
                      placeholder="https://college.edu.in"
                      autoCapitalize="none"
                      placeholderTextColor={COLORS.textMuted}
                    />
                  </>
                )}

                {/* 7. OTHER BUSINESS PROFILES */}
                {selectedCategory === 'Other Business Profiles' && (
                  <>
                    <Text style={styles.label}>Custom Business Category</Text>
                    <TextInput
                      style={styles.input}
                      value={customBusinessCategory}
                      onChangeText={setCustomBusinessCategory}
                      placeholder="Enter your business category"
                      placeholderTextColor={COLORS.textMuted}
                    />
                    <Text style={styles.label}>Custom Subcategories (comma separated)</Text>
                    <TextInput
                      style={styles.input}
                      value={customSubcategoriesText}
                      onChangeText={setCustomSubcategoriesText}
                      placeholder="e.g. Consulting, Wholesale, Franchise"
                      placeholderTextColor={COLORS.textMuted}
                    />
                    <Text style={styles.label}>Custom Services (comma separated)</Text>
                    <TextInput
                      style={styles.input}
                      value={customServicesText}
                      onChangeText={setCustomServicesText}
                      placeholder="Service 1, Service 2"
                      placeholderTextColor={COLORS.textMuted}
                    />
                    <Text style={styles.label}>Business Timings & Address</Text>
                    <TextInput
                      style={styles.input}
                      value={businessTimings}
                      onChangeText={setBusinessTimings}
                      placeholder="e.g. Mon–Sat 9:00 AM – 8:00 PM"
                      placeholderTextColor={COLORS.textMuted}
                    />
                    <TextInput
                      style={styles.input}
                      value={businessAddress}
                      onChangeText={setBusinessAddress}
                      placeholder="Full business address"
                      placeholderTextColor={COLORS.textMuted}
                    />
                    <Text style={styles.label}>Additional Custom Fields</Text>
                    {customPairs.map((pair, idx) => (
                      <View key={idx} style={styles.pairRow}>
                        <Text style={styles.pairText}>
                          {pair.label}: {pair.value}
                        </Text>
                        <TouchableOpacity
                          onPress={() => setCustomPairs((prev) => prev.filter((_, i) => i !== idx))}
                        >
                          <Trash2 size={14} color="#DC2626" />
                        </TouchableOpacity>
                      </View>
                    ))}
                    <View style={styles.inlineAddRow}>
                      <TextInput
                        style={[styles.input, { flex: 1, marginBottom: 0 }]}
                        value={newPairLabel}
                        onChangeText={setNewPairLabel}
                        placeholder="Field name"
                        placeholderTextColor={COLORS.textMuted}
                      />
                      <TextInput
                        style={[styles.input, { flex: 1, marginBottom: 0 }]}
                        value={newPairValue}
                        onChangeText={setNewPairValue}
                        placeholder="Value"
                        placeholderTextColor={COLORS.textMuted}
                      />
                      <TouchableOpacity onPress={addCustomPair} style={styles.inlineAddBtn}>
                        <Plus size={16} color="#FFFFFF" />
                      </TouchableOpacity>
                    </View>
                  </>
                )}

                {/* 8. YOUTUBERS */}
                {selectedCategory === 'YouTubers' && (
                  <>
                    <Text style={styles.label}>Creator Real Name</Text>
                    <TextInput
                      style={styles.input}
                      value={creatorRealName}
                      onChangeText={setCreatorRealName}
                      placeholder="e.g. Aravinth Kumar"
                      placeholderTextColor={COLORS.textMuted}
                    />
                    <Text style={styles.label}>YouTube Channel URL</Text>
                    <TextInput
                      style={styles.input}
                      value={youtubeChannelUrl}
                      onChangeText={(v) => {
                        setYoutubeChannelUrl(v);
                        setYoutube(v);
                      }}
                      placeholder="https://youtube.com/@yourchannel"
                      placeholderTextColor={COLORS.textMuted}
                      autoCapitalize="none"
                    />
                    <Text style={styles.label}>Total Subscribers (User-entered)</Text>
                    <TextInput
                      style={styles.input}
                      value={subscriberCount}
                      onChangeText={setSubscriberCount}
                      placeholder="e.g. 25,000"
                      placeholderTextColor={COLORS.textMuted}
                    />
                    <Text style={styles.label}>Total Videos (User-entered)</Text>
                    <TextInput
                      style={styles.input}
                      value={totalVideos}
                      onChangeText={setTotalVideos}
                      placeholder="e.g. 140"
                      placeholderTextColor={COLORS.textMuted}
                      keyboardType="numeric"
                    />
                    <Text style={styles.label}>Content Category / Niche</Text>
                    <TextInput
                      style={styles.input}
                      value={contentCategory}
                      onChangeText={setContentCategory}
                      placeholder="e.g. Tech Reviews, Vlogs, Cooking, Gaming"
                      placeholderTextColor={COLORS.textMuted}
                    />
                  </>
                )}

                {/* 9. INSTAGRAM INFLUENCERS */}
                {selectedCategory === 'Instagram Influencers' && (
                  <>
                    <Text style={styles.label}>Instagram Username</Text>
                    <TextInput
                      style={styles.input}
                      value={igUsername}
                      onChangeText={setIgUsername}
                      placeholder="e.g. @yourhandle"
                      placeholderTextColor={COLORS.textMuted}
                      autoCapitalize="none"
                    />
                    <Text style={styles.label}>Instagram Profile URL</Text>
                    <TextInput
                      style={styles.input}
                      value={igProfileUrl}
                      onChangeText={(v) => {
                        setIgProfileUrl(v);
                        setInstagram(v);
                      }}
                      placeholder="https://instagram.com/yourhandle"
                      placeholderTextColor={COLORS.textMuted}
                      autoCapitalize="none"
                    />
                    <Text style={styles.label}>Total Followers (User-entered)</Text>
                    <TextInput
                      style={styles.input}
                      value={followerCount}
                      onChangeText={setFollowerCount}
                      placeholder="e.g. 50K"
                      placeholderTextColor={COLORS.textMuted}
                    />
                    <Text style={styles.label}>Total Following (Optional)</Text>
                    <TextInput
                      style={styles.input}
                      value={followingCount}
                      onChangeText={setFollowingCount}
                      placeholder="e.g. 320"
                      placeholderTextColor={COLORS.textMuted}
                    />
                    <Text style={styles.label}>Content Category</Text>
                    <TextInput
                      style={styles.input}
                      value={contentCategory}
                      onChangeText={setContentCategory}
                      placeholder="e.g. Fashion, Food, Travel, Lifestyle"
                      placeholderTextColor={COLORS.textMuted}
                    />
                  </>
                )}

                {/* 10. COUPLES */}
                {selectedCategory === 'Couples' && (
                  <>
                    <Text style={styles.label}>Partner 1 Name *</Text>
                    <TextInput
                      style={styles.input}
                      value={partner1Name}
                      onChangeText={setPartner1Name}
                      placeholder="First partner's name"
                      placeholderTextColor={COLORS.textMuted}
                    />
                    <Text style={styles.label}>Partner 1 Social Account</Text>
                    <TextInput
                      style={styles.input}
                      value={partner1Social}
                      onChangeText={setPartner1Social}
                      placeholder="Instagram / YouTube link or @username"
                      placeholderTextColor={COLORS.textMuted}
                      autoCapitalize="none"
                    />
                    <TouchableOpacity
                      style={[styles.miniChip, { alignSelf: 'flex-start', marginBottom: 8 }]}
                      onPress={async () => {
                        if (!accessToken) return;
                        const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.75, base64: true });
                        if (res.canceled || !res.assets?.[0]) return;
                        const up = await uploadImageApi({ uri: res.assets[0].uri, base64: res.assets[0].base64, fileName: res.assets[0].fileName, mimeType: res.assets[0].mimeType }, 'portfolio-profiles', accessToken).catch(() => null);
                        if (up?.url) setPartner1Photo(up.url);
                      }}
                    >
                      <Text style={styles.miniChipText}>
                        {partner1Photo ? 'Partner 1 Photo Uploaded ✓' : '+ Upload Partner 1 Photo'}
                      </Text>
                    </TouchableOpacity>
                    <Text style={styles.label}>Partner 2 Name *</Text>
                    <TextInput
                      style={styles.input}
                      value={partner2Name}
                      onChangeText={setPartner2Name}
                      placeholder="Second partner's name"
                      placeholderTextColor={COLORS.textMuted}
                    />
                    <Text style={styles.label}>Partner 2 Social Account</Text>
                    <TextInput
                      style={styles.input}
                      value={partner2Social}
                      onChangeText={setPartner2Social}
                      placeholder="Instagram / YouTube link or @username"
                      placeholderTextColor={COLORS.textMuted}
                      autoCapitalize="none"
                    />
                    <TouchableOpacity
                      style={[styles.miniChip, { alignSelf: 'flex-start', marginBottom: 8 }]}
                      onPress={async () => {
                        if (!accessToken) return;
                        const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.75, base64: true });
                        if (res.canceled || !res.assets?.[0]) return;
                        const up = await uploadImageApi({ uri: res.assets[0].uri, base64: res.assets[0].base64, fileName: res.assets[0].fileName, mimeType: res.assets[0].mimeType }, 'portfolio-profiles', accessToken).catch(() => null);
                        if (up?.url) setPartner2Photo(up.url);
                      }}
                    >
                      <Text style={styles.miniChipText}>
                        {partner2Photo ? 'Partner 2 Photo Uploaded ✓' : '+ Upload Partner 2 Photo'}
                      </Text>
                    </TouchableOpacity>

                    <Text style={styles.label}>Our Love Story</Text>
                    <TextInput
                      style={[styles.input, { minHeight: 90, textAlignVertical: 'top' }]}
                      value={loveStory}
                      onChangeText={setLoveStory}
                      placeholder="Write your complete relationship story..."
                      placeholderTextColor={COLORS.textMuted}
                      multiline
                    />

                    <Text style={styles.label}>Relationship Start Date (YYYY-MM-DD or YYYY)</Text>
                    <TextInput
                      style={styles.input}
                      value={relationshipStartDate}
                      onChangeText={setRelationshipStartDate}
                      placeholder="e.g. 2021-06-14 or 2021"
                      placeholderTextColor={COLORS.textMuted}
                    />
                    {calculateDurationFromStart(relationshipStartDate) ? (
                      <Text style={{ fontSize: 12, fontWeight: '700', color: COLORS.primary, marginBottom: 8 }}>
                        Total Years Together: {calculateDurationFromStart(relationshipStartDate)}
                      </Text>
                    ) : null}

                    <Text style={styles.label}>Our Journey (Optional Description)</Text>
                    <TextInput
                      style={[styles.input, { minHeight: 72, textAlignVertical: 'top' }]}
                      value={journeyDescription}
                      onChangeText={setJourneyDescription}
                      placeholder="Share milestones and additional details about your journey..."
                      placeholderTextColor={COLORS.textMuted}
                      multiline
                    />

                    <PortfolioMemoriesEditor
                      memories={memories}
                      onChange={setMemories}
                      accessToken={accessToken}
                    />
                  </>
                )}

                {/* 11. FRIENDS (MAX 5 MEMBERS) & 12. TEAMS (MAX 15 MEMBERS) */}
                {(selectedCategory === 'Friends' || selectedCategory === 'Teams') && (() => {
                  const maxMembers = selectedCategory === 'Friends' ? 5 : 15;
                  const atLimit = membersList.length >= maxMembers;
                  return (
                    <>
                      <Text style={styles.label}>
                        {selectedCategory} Members ({membersList.length}/{maxMembers})
                      </Text>
                      {membersList.map((m, idx) => (
                        <View key={`${m.name}-${idx}`} style={styles.pairRow}>
                          <Text style={styles.pairText}>
                            {idx + 1}. {m.name}
                          </Text>
                          <TouchableOpacity
                            onPress={() => {
                              setMembersList((prev) => prev.filter((_, i) => i !== idx));
                              setMemberLimitWarning('');
                            }}
                          >
                            <Trash2 size={14} color="#DC2626" />
                          </TouchableOpacity>
                        </View>
                      ))}
                      <View style={styles.inlineAddRow}>
                        <TextInput
                          style={[styles.input, { flex: 1, marginBottom: 0 }]}
                          value={memberNameInput}
                          onChangeText={setMemberNameInput}
                          placeholder={
                            atLimit
                              ? `Maximum ${maxMembers} members reached`
                              : 'Enter member name'
                          }
                          placeholderTextColor={COLORS.textMuted}
                          editable={!atLimit}
                        />
                        <TouchableOpacity
                          onPress={() => {
                            if (atLimit) {
                              setMemberLimitWarning(
                                `Maximum ${maxMembers} members reached for ${selectedCategory} profile.`
                              );
                              return;
                            }
                            const trimmed = memberNameInput.trim();
                            if (!trimmed) return;
                            setMembersList((prev) => [...prev, { name: trimmed }]);
                            setMemberNameInput('');
                            setMemberLimitWarning('');
                          }}
                          style={[
                            styles.inlineAddBtn,
                            atLimit && { backgroundColor: '#9CA3AF' },
                          ]}
                        >
                          <Plus size={16} color="#FFFFFF" />
                        </TouchableOpacity>
                      </View>
                      {memberLimitWarning || atLimit ? (
                        <Text style={{ color: '#DC2626', fontSize: 12, fontWeight: '600', marginBottom: 8 }}>
                          {memberLimitWarning || `Maximum ${maxMembers} members reached (${maxMembers}/${maxMembers}).`}
                        </Text>
                      ) : null}

                      <Text style={styles.label}>Friendship Start Date or Year</Text>
                      <TextInput
                        style={styles.input}
                        value={friendshipStartDate}
                        onChangeText={setFriendshipStartDate}
                        placeholder="e.g. 2018-08-01 or 2018"
                        placeholderTextColor={COLORS.textMuted}
                      />
                      {calculateDurationFromStart(friendshipStartDate) ? (
                        <Text style={{ fontSize: 12, fontWeight: '700', color: COLORS.primary, marginBottom: 8 }}>
                          Total Years of Friendship: {calculateDurationFromStart(friendshipStartDate)}
                        </Text>
                      ) : null}

                      <Text style={styles.label}>How We Met</Text>
                      <TextInput
                        style={[styles.input, { minHeight: 68, textAlignVertical: 'top' }]}
                        value={howWeMet}
                        onChangeText={setHowWeMet}
                        placeholder="Share how your team or friends met..."
                        placeholderTextColor={COLORS.textMuted}
                        multiline
                      />

                      <Text style={styles.label}>Our Friendship Story</Text>
                      <TextInput
                        style={[styles.input, { minHeight: 84, textAlignVertical: 'top' }]}
                        value={friendshipStory}
                        onChangeText={setFriendshipStory}
                        placeholder="Write your complete friendship story and journey together..."
                        placeholderTextColor={COLORS.textMuted}
                        multiline
                      />

                      <Text style={styles.label}>Our Life Story</Text>
                      <TextInput
                        style={[styles.input, { minHeight: 84, textAlignVertical: 'top' }]}
                        value={lifeStory}
                        onChangeText={setLifeStory}
                        placeholder="Describe your experiences, journey, and memorable moments..."
                        placeholderTextColor={COLORS.textMuted}
                        multiline
                      />

                      <PortfolioMemoriesEditor
                        memories={memories}
                        onChange={setMemories}
                        accessToken={accessToken}
                      />
                    </>
                  );
                })()}

                {/* 13. PROFESSIONALS */}
                {selectedCategory === 'Professionals' && (
                  <>
                    <Text style={styles.label}>Skills (comma separated)</Text>
                    <TextInput
                      style={styles.input}
                      value={skillsText}
                      onChangeText={setSkillsText}
                      placeholder="e.g. Accounting, Legal Advisory, Interior Design"
                      placeholderTextColor={COLORS.textMuted}
                    />
                  </>
                )}

                {/* 13B. FAMILY */}
                {selectedCategory === 'Family' && (
                  <>
                    <Text style={styles.label}>Family Head / Primary Contact Name</Text>
                    <TextInput
                      style={styles.input}
                      value={familyHeadName}
                      onChangeText={setFamilyHeadName}
                      placeholder="e.g. Rajesh Kumar"
                      placeholderTextColor={COLORS.textMuted}
                    />
                    <Text style={styles.label}>Family Members Count</Text>
                    <TextInput
                      style={styles.input}
                      value={familyMembersCount}
                      onChangeText={setFamilyMembersCount}
                      placeholder="e.g. 4 Members"
                      placeholderTextColor={COLORS.textMuted}
                    />
                    <Text style={styles.label}>Our Family Story</Text>
                    <TextInput
                      style={[styles.input, { minHeight: 90, textAlignVertical: 'top' }]}
                      value={familyStory}
                      onChangeText={setFamilyStory}
                      placeholder="Write your family story, values, and journey together..."
                      placeholderTextColor={COLORS.textMuted}
                      multiline
                    />
                    <PortfolioMemoriesEditor
                      memories={memories}
                      onChange={setMemories}
                      accessToken={accessToken}
                    />
                  </>
                )}

                {/* 13C. FITNESS PERSONS */}
                {selectedCategory === 'Fitness Persons' && (
                  <>
                    <Text style={styles.label}>Fitness Role / Specialty *</Text>
                    <TextInput
                      style={styles.input}
                      value={fitnessSpecialty}
                      onChangeText={setFitnessSpecialty}
                      placeholder="e.g. Personal Trainer, Gym Coach, Bodybuilder, Yoga Coach"
                      placeholderTextColor={COLORS.textMuted}
                    />
                    <Text style={styles.label}>Gym / Studio Name (Optional)</Text>
                    <TextInput
                      style={styles.input}
                      value={gymStudioName}
                      onChangeText={setGymStudioName}
                      placeholder="e.g. Iron Fitness Studio"
                      placeholderTextColor={COLORS.textMuted}
                    />
                    <Text style={styles.label}>Certifications</Text>
                    <TextInput
                      style={styles.input}
                      value={fitnessCertifications}
                      onChangeText={setFitnessCertifications}
                      placeholder="e.g. ACE Certified, Sports Nutrition Diploma"
                      placeholderTextColor={COLORS.textMuted}
                    />
                    <Text style={styles.label}>Training Focus &amp; Achievements</Text>
                    <TextInput
                      style={[styles.input, { minHeight: 72, textAlignVertical: 'top' }]}
                      value={fitnessFocus}
                      onChangeText={setFitnessFocus}
                      placeholder="e.g. Strength training, fat loss transformation, competition prep..."
                      placeholderTextColor={COLORS.textMuted}
                      multiline
                    />
                    <PortfolioMemoriesEditor
                      memories={memories}
                      onChange={setMemories}
                      accessToken={accessToken}
                    />
                  </>
                )}

                {/* 13D. LAWYER */}
                {selectedCategory === 'Lawyer' && (
                  <>
                    <Text style={styles.label}>Bar Council Enrollment Number</Text>
                    <TextInput
                      style={styles.input}
                      value={barCouncilId}
                      onChangeText={setBarCouncilId}
                      placeholder="e.g. TN/1234/2018"
                      placeholderTextColor={COLORS.textMuted}
                    />
                    <Text style={styles.label}>Practice Areas *</Text>
                    <TextInput
                      style={styles.input}
                      value={practiceAreas}
                      onChangeText={setPracticeAreas}
                      placeholder="e.g. Civil, Criminal, Family, Property & Corporate Law"
                      placeholderTextColor={COLORS.textMuted}
                    />
                    <Text style={styles.label}>Court / Practice Location</Text>
                    <TextInput
                      style={styles.input}
                      value={courtName}
                      onChangeText={setCourtName}
                      placeholder="e.g. Udumalpet Sub Court / Tiruppur District Court"
                      placeholderTextColor={COLORS.textMuted}
                    />
                    <Text style={styles.label}>Consultation Details / Timings</Text>
                    <TextInput
                      style={styles.input}
                      value={consultationDetails}
                      onChangeText={setConsultationDetails}
                      placeholder="e.g. Mon–Sat, 10:00 AM – 6:00 PM"
                      placeholderTextColor={COLORS.textMuted}
                    />
                  </>
                )}

                {/* 14. COMPANIES */}
                {selectedCategory === 'Companies' && (
                  <>
                    <TouchableOpacity
                      style={[styles.miniChip, { alignSelf: 'flex-start', marginBottom: 8 }]}
                      onPress={async () => {
                        if (!accessToken) return;
                        const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.75, base64: true });
                        if (res.canceled || !res.assets?.[0]) return;
                        const up = await uploadImageApi({ uri: res.assets[0].uri, base64: res.assets[0].base64, fileName: res.assets[0].fileName, mimeType: res.assets[0].mimeType }, 'portfolio-profiles', accessToken).catch(() => null);
                        if (up?.url) setCoverImage(up.url);
                      }}
                    >
                      <Text style={styles.miniChipText}>
                        {coverImage ? 'Company Cover Uploaded ✓' : '+ Upload Company Cover Image'}
                      </Text>
                    </TouchableOpacity>
                    <Text style={styles.label}>Company Name</Text>
                    <TextInput
                      style={styles.input}
                      value={companyName}
                      onChangeText={setCompanyName}
                      placeholder="Registered company name"
                      placeholderTextColor={COLORS.textMuted}
                    />
                    <Text style={styles.label}>Company Description</Text>
                    <TextInput
                      style={[styles.input, { minHeight: 72, textAlignVertical: 'top' }]}
                      value={companyDescription}
                      onChangeText={setCompanyDescription}
                      placeholder="Brief overview of what your company does..."
                      placeholderTextColor={COLORS.textMuted}
                      multiline
                    />
                    <Text style={styles.label}>Established Date or Year</Text>
                    <TextInput
                      style={styles.input}
                      value={companyEstablishedDate}
                      onChangeText={setCompanyEstablishedDate}
                      placeholder="e.g. 2018-04-01 or 2018"
                      placeholderTextColor={COLORS.textMuted}
                    />
                    {calculateDurationFromStart(companyEstablishedDate) ? (
                      <Text style={{ fontSize: 12, fontWeight: '700', color: COLORS.primary, marginBottom: 8 }}>
                        Years in Business: {calculateDurationFromStart(companyEstablishedDate)}
                      </Text>
                    ) : null}
                    <Text style={styles.label}>Company Type</Text>
                    <TextInput
                      style={styles.input}
                      value={companyType}
                      onChangeText={setCompanyType}
                      placeholder="e.g. Private Limited, LLP, Agency"
                      placeholderTextColor={COLORS.textMuted}
                    />
                    <Text style={styles.label}>Industry / Business Category</Text>
                    <TextInput
                      style={styles.input}
                      value={industryCategory}
                      onChangeText={setIndustryCategory}
                      placeholder="e.g. IT & Software, Construction, Retail"
                      placeholderTextColor={COLORS.textMuted}
                    />
                    <Text style={styles.label}>Company Size (optional)</Text>
                    <TextInput
                      style={styles.input}
                      value={companySize}
                      onChangeText={setCompanySize}
                      placeholder="e.g. 15-50 employees"
                      placeholderTextColor={COLORS.textMuted}
                    />
                    <Text style={styles.label}>Headquarters / Business Location</Text>
                    <TextInput
                      style={styles.input}
                      value={headquarters}
                      onChangeText={setHeadquarters}
                      placeholder="Full office / headquarters address"
                      placeholderTextColor={COLORS.textMuted}
                    />
                    <Text style={styles.label}>Additional Company Information</Text>
                    <TextInput
                      style={[styles.input, { minHeight: 64, textAlignVertical: 'top' }]}
                      value={additionalCompanyInfo}
                      onChangeText={setAdditionalCompanyInfo}
                      placeholder="Certifications, branches, or key highlights..."
                      placeholderTextColor={COLORS.textMuted}
                      multiline
                    />

                    <CompanyServicesEditor
                      services={companyServicesList}
                      onChange={setCompanyServicesList}
                      accessToken={accessToken}
                    />

                    <Text style={styles.label}>Company Introduction (About Our Company)</Text>
                    <TextInput
                      style={[styles.input, { minHeight: 72, textAlignVertical: 'top' }]}
                      value={companyIntro}
                      onChangeText={setCompanyIntro}
                      placeholder="Introduce your company..."
                      placeholderTextColor={COLORS.textMuted}
                      multiline
                    />
                    <Text style={styles.label}>Company History</Text>
                    <TextInput
                      style={[styles.input, { minHeight: 72, textAlignVertical: 'top' }]}
                      value={companyHistory}
                      onChangeText={setCompanyHistory}
                      placeholder="How your company started and evolved..."
                      placeholderTextColor={COLORS.textMuted}
                      multiline
                    />
                    <Text style={styles.label}>Mission & Vision</Text>
                    <TextInput
                      style={[styles.input, { minHeight: 72, textAlignVertical: 'top' }]}
                      value={missionVision}
                      onChangeText={setMissionVision}
                      placeholder="Your company's mission and long-term vision..."
                      placeholderTextColor={COLORS.textMuted}
                      multiline
                    />
                    <Text style={styles.label}>Additional Company Description</Text>
                    <TextInput
                      style={[styles.input, { minHeight: 64, textAlignVertical: 'top' }]}
                      value={additionalCompanyDescription}
                      onChangeText={setAdditionalCompanyDescription}
                      placeholder="Any additional company story or details..."
                      placeholderTextColor={COLORS.textMuted}
                      multiline
                    />
                  </>
                )}
              </>
            ) : null}

            {/* STEP 4: LOCATION & CONTACT INFORMATION */}
            {wizardStep === 4 ? (
              <>
                {/* 4 Launch Locations */}
                <Text style={styles.label}>Location (Udumalai, Palani, Pollachi, Madathukulam) *</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.hScroll}>
                  {TN_DISTRICTS_ONLY.map((d) => {
                    const active = district === d;
                    return (
                      <TouchableOpacity
                        key={d}
                        onPress={() => setDistrict(d)}
                        style={[styles.miniChip, active && styles.miniChipActive]}
                      >
                        <Text style={[styles.miniChipText, active && styles.miniChipTextActive]}>
                          {d}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>

                <Text style={styles.label}>Area / Locality</Text>
                <TextInput
                  style={styles.input}
                  value={locality}
                  onChangeText={setLocality}
                  placeholder="e.g. RS Puram, Anna Nagar"
                  placeholderTextColor={COLORS.textMuted}
                />

                <Text style={styles.label}>Contact Number *</Text>
                <TextInput
                  style={styles.input}
                  value={contactNumber}
                  onChangeText={setContactNumber}
                  keyboardType="phone-pad"
                  placeholder="+91 98765 43210"
                  placeholderTextColor={COLORS.textMuted}
                />

                <Text style={styles.label}>WhatsApp Number</Text>
                <TextInput
                  style={styles.input}
                  value={whatsappNumber}
                  onChangeText={setWhatsappNumber}
                  keyboardType="phone-pad"
                  placeholder="WhatsApp number"
                  placeholderTextColor={COLORS.textMuted}
                />

                <Text style={styles.label}>Social Media Accounts (username or URL, optional)</Text>
                <TextInput
                  style={styles.input}
                  value={instagram}
                  onChangeText={setInstagram}
                  placeholder="Instagram username (e.g. life_of_aravinth) or URL"
                  autoCapitalize="none"
                  placeholderTextColor={COLORS.textMuted}
                />
                <TextInput
                  style={styles.input}
                  value={youtube}
                  onChangeText={setYoutube}
                  placeholder="YouTube @handle (e.g. @aravinth) or URL"
                  autoCapitalize="none"
                  placeholderTextColor={COLORS.textMuted}
                />
                <TextInput
                  style={styles.input}
                  value={facebook}
                  onChangeText={setFacebook}
                  placeholder="Facebook username or URL"
                  autoCapitalize="none"
                  placeholderTextColor={COLORS.textMuted}
                />
                <TextInput
                  style={styles.input}
                  value={linkedin}
                  onChangeText={setLinkedin}
                  placeholder="LinkedIn username (e.g. aravinth) or URL"
                  autoCapitalize="none"
                  placeholderTextColor={COLORS.textMuted}
                />

                <Text style={styles.label}>About / Description *</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  value={description}
                  onChangeText={setDescription}
                  multiline
                  placeholder="Write about yourself, services, or profile (min 10 characters)..."
                  placeholderTextColor={COLORS.textMuted}
                />
              </>
            ) : null}

            {wizardStep === 5 && !editingProfile ? (
              <View
                style={{
                  backgroundColor: '#FFF7ED',
                  borderWidth: 1,
                  borderColor: '#FED7AA',
                  borderRadius: 12,
                  padding: 12,
                  marginTop: 8,
                  marginBottom: 8,
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 12, fontWeight: '700', color: COLORS.textPrimary }}>
                    {selectedCategory}
                    {resolveSubProfileType() ? ` • ${resolveSubProfileType()}` : ''}
                  </Text>
                  <Text style={{ fontSize: 11.5, color: COLORS.textSecondary, marginTop: 2 }}>
                    Profile Creation Fee
                  </Text>
                </View>
                <Text style={{ fontSize: 17, fontWeight: '800', color: COLORS.primary }}>
                  ₹{resolvePortfolioPricing(selectedCategory, resolveSubProfileType()).priceInr}
                </Text>
              </View>
            ) : null}

            {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}

            <View style={styles.footerActions}>
              {wizardStep > 1 ? (
                <TouchableOpacity
                  onPress={() => {
                    setErrorMsg('');
                    setWizardStep((s) => (s > 1 ? ((s - 1) as 1 | 2 | 3 | 4 | 5) : s));
                  }}
                  style={styles.previewBtn}
                >
                  <Text style={styles.previewBtnText}>Back</Text>
                </TouchableOpacity>
              ) : null}

              {wizardStep < 5 ? (
                <TouchableOpacity
                  onPress={() => {
                    setErrorMsg('');
                    if (
                      wizardStep === 2 &&
                      !(selectedCategory === 'Couples' && partner1Name.trim() && partner2Name.trim()) &&
                      !fullName.trim()
                    ) {
                      setErrorMsg('Please enter a name before continuing.');
                      return;
                    }
                    if (
                      wizardStep === 4 &&
                      contactNumber.replace(/[^\d]/g, '').length < 8
                    ) {
                      setErrorMsg('Please enter a valid contact number (at least 8 digits).');
                      return;
                    }
                    setWizardStep((s) => (s < 5 ? ((s + 1) as 1 | 2 | 3 | 4 | 5) : s));
                  }}
                  style={[styles.submitBtn, { flex: 1 }]}
                >
                  <Text style={styles.submitBtnText}>Next</Text>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity
                  onPress={handleSubmit}
                  disabled={saving}
                  style={[styles.submitBtn, { flex: 1 }]}
                >
                  {saving ? (
                    <ActivityIndicator size="small" color="#FFFFFF" />
                  ) : (
                    <Text style={styles.submitBtnText}>
                      {editingProfile ? 'Update Profile' : 'Publish Profile'}
                    </Text>
                  )}
                </TouchableOpacity>
              )}
            </View>
          </ScrollView>
        </View>
      </View>

      <CategoryPaymentModal
        visible={payOpen}
        allowRankingOption
        pricingKey={resolvePortfolioPricing(selectedCategory, resolveSubProfileType()).pricingKey}
        targetType="portfolio_profile"
        targetId={draftProfile?.id}
        fallbackLabel={resolvePortfolioPricing(selectedCategory, resolveSubProfileType()).label}
        fallbackPriceInr={resolvePortfolioPricing(selectedCategory, resolveSubProfileType()).priceInr}
        accessToken={accessToken}
        onClose={() => {
          setPayOpen(false);
          if (draftProfile) {
            onSaved(draftProfile);
            notifyModal({
              kind: 'info',
              title: 'Draft Saved',
              message: 'Your profile was saved as a draft. You can complete payment anytime from Manage Accounts.',
            });
          }
        }}
        onSuccess={() => {
          setPayOpen(false);
          if (draftProfile) {
            onSaved({ ...draftProfile, publicationStatus: 'PUBLISHED' });
          }
          onClose();
          notifyModal({
            kind: 'success',
            title: 'Profile Published',
            message: 'Payment verified! Your Career Hub profile is now live.',
          });
        }}
      />
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  sheet: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    padding: 18,
    paddingTop: 22,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  title: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  closeBtn: { padding: 4 },
  hScroll: { marginBottom: 10 },
  catChip: {
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: '#F9FAFB',
    marginRight: 8,
  },
  catChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  catChipText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  catChipTextActive: {
    color: '#FFFFFF',
  },
  subSwitchRow: {
    flexDirection: 'row',
    backgroundColor: '#F3F4F6',
    borderRadius: RADIUS.md,
    padding: 4,
    marginBottom: 12,
    gap: 6,
  },
  subSwitchBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
  },
  subSwitchActive: {
    backgroundColor: '#FFFFFF',
  },
  subSwitchText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  subSwitchTextActive: {
    color: COLORS.primary,
  },
  avatarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  avatarPicker: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    backgroundColor: '#FFF7ED',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarPreview: { width: 64, height: 64, borderRadius: 32 },
  avatarTitle: { fontSize: 13.5, fontWeight: '700', color: COLORS.textPrimary },
  avatarHint: { fontSize: 12, color: COLORS.textMuted },
  label: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginTop: 8,
    marginBottom: 5,
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13.5,
    color: COLORS.textPrimary,
    backgroundColor: '#F9FAFB',
    marginBottom: 6,
  },
  textArea: {
    minHeight: 84,
    textAlignVertical: 'top',
  },
  wrapChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 8,
  },
  miniChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: '#F9FAFB',
    marginRight: 6,
  },
  miniChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  miniChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  miniChipTextActive: { color: '#FFFFFF' },
  inlineAddRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  inlineAddBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    padding: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pairRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F3F4F6',
    borderRadius: RADIUS.sm,
    padding: 8,
    marginBottom: 6,
  },
  pairText: { fontSize: 12.5, color: COLORS.textPrimary, fontWeight: '600' },
  previewCard: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.lg,
    padding: 14,
    marginBottom: 12,
    backgroundColor: '#FFFBF5',
  },
  previewHeading: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.primary,
    marginBottom: 8,
  },
  previewTop: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 10 },
  previewName: { fontSize: 16, fontWeight: '800', color: COLORS.textPrimary },
  previewRole: { fontSize: 13, fontWeight: '700', color: COLORS.primary },
  previewMeta: { fontSize: 12, color: COLORS.textMuted },
  previewBody: { fontSize: 13.5, lineHeight: 19, color: COLORS.textPrimary, marginBottom: 10 },
  secondaryBtn: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  secondaryBtnText: { color: COLORS.primary, fontWeight: '700', fontSize: 12.5 },
  errorText: { color: '#DC2626', fontSize: 12.5, fontWeight: '600', marginTop: 6 },
  footerActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
    marginBottom: 18,
  },
  previewBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: COLORS.primary,
    borderRadius: RADIUS.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  previewBtnText: { color: COLORS.primary, fontWeight: '700', fontSize: 13.5 },
  submitBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    paddingVertical: 13,
    alignItems: 'center',
  },
  submitBtnText: { color: '#FFFFFF', fontWeight: '800', fontSize: 14.5 },
});
