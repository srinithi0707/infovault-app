import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Linking,
  Modal,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import {
  Briefcase,
  Dumbbell,
  Gamepad2,
  GraduationCap,
  Heart,
  Home,
  ImagePlus,
  Laptop,
  MapPin,
  Megaphone,
  Phone,
  Plus,
  Search,
  Share2,
  Shield,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Trophy,
  Users,
  X,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  BackendCareerPoster,
  BackendPortfolioProfile,
  createPosterApi,
  deletePosterApi,
  EsportsTeamDTO,
  fetchEsportsTeamsApi,
  fetchHomePortfoliosApi,
  fetchPostersApi,
  getMyPosterCreditsApi,
  PosterCreditsDTO,
  uploadImageApi,
} from '../api/backendApi';
import { CareerHubCreateProfileModal } from '../components/CareerHubCreateProfileModal';
import { CareerProfileCard } from '../components/CareerProfileCard';
import { CategoryPaymentModal } from '../components/CategoryPaymentModal';
import {
  CreateEsportsTeamModal,
  EsportsTeamDetailModal,
} from '../components/EsportsTeamModals';
import { LikeButton } from '../components/LikeButton';
import { LocationSelector } from '../components/LocationSelector';
import { PosterCustomizerModal } from '../components/PosterCustomizerModal';
import { ListingCardsSkeleton } from '../components/Skeleton';
import { useAuth } from '../context/AuthContext';
import { useEliteMode } from '../context/EliteModeContext';
import { ALLOWED_POSTER_MIME_TYPES } from '../data/careerHubCategories';
import {
  CareerCategoryFilter,
  CareerProfile,
  CareerProfilePost,
  CareerSortOption,
} from '../data/careerProfiles';
import { ALL_DISTRICTS_OPTION, LAUNCH_DISTRICTS } from '../data/districts';
import { resolvePortfolioPricing } from '../data/pricingConfig';
import {
  COLORS,
  getHeaderTopPadding,
  RADIUS,
  SEARCH_INPUT_BASE,
  SHADOWS,
  SPACING,
} from '../theme/theme';

interface CareerHubScreenProps {
  profiles: CareerProfile[];
  currentUserId: string;
  selectedDistrict: string;
  onSelectDistrict: (district: string) => void;
  unreadCount: number;
  homeRefreshKey?: number;
  onPressNotifications: () => void;
  onPressViewProfile: (profile: CareerProfile) => void;
  onPressEditProfile?: (profile: CareerProfile) => void;
  onPressDeleteProfile?: (profile: CareerProfile) => void;
}

const SORT_OPTIONS: CareerSortOption[] = [
  'Recently Updated',
  'Most Relevant',
  'Location',
];

const CAREER_HUB_BOXES: {
  key: CareerCategoryFilter;
  label: string;
  renderIcon: (color: string) => React.ReactNode;
}[] = [
  {
    key: 'Students & College',
    label: 'College & School',
    renderIcon: (c) => <GraduationCap size={20} color={c} strokeWidth={2.2} />,
  },
  {
    key: 'IT Professionals',
    label: 'IT Professionals',
    renderIcon: (c) => <Laptop size={20} color={c} strokeWidth={2.2} />,
  },
  {
    key: 'Sports Players',
    label: 'Sports',
    renderIcon: (c) => <Trophy size={20} color={c} strokeWidth={2.2} />,
  },
  {
    key: 'Influencers & Digital Marketing',
    label: 'Influencers',
    renderIcon: (c) => <Sparkles size={20} color={c} strokeWidth={2.2} />,
  },
  {
    key: 'Couples',
    label: 'Couple',
    renderIcon: (c) => <Heart size={20} color={c} strokeWidth={2.2} />,
  },
  {
    key: 'Family',
    label: 'Family',
    renderIcon: (c) => <Home size={20} color={c} strokeWidth={2.2} />,
  },
  {
    key: 'Friends',
    label: 'Friends',
    renderIcon: (c) => <Users size={20} color={c} strokeWidth={2.2} />,
  },
  {
    key: 'Teams',
    label: 'Team',
    renderIcon: (c) => <Shield size={20} color={c} strokeWidth={2.2} />,
  },
  {
    key: 'Fitness Persons',
    label: 'Fitness Persons',
    renderIcon: (c) => <Dumbbell size={20} color={c} strokeWidth={2.2} />,
  },
  {
    key: 'E-sports Players',
    label: 'Esports Team',
    renderIcon: (c) => <Gamepad2 size={20} color={c} strokeWidth={2.2} />,
  },
  {
    key: 'Other Business Profiles',
    label: 'Other Business Profiles',
    renderIcon: (c) => <Briefcase size={20} color={c} strokeWidth={2.2} />,
  },
];

interface CareerPosterItem {
  id: string;
  userId?: string;
  title: string;
  description: string;
  imageUrl: string;
  location: string;
  contact: string;
  createdAt: string;
}

function mapPosterDto(p: BackendCareerPoster): CareerPosterItem {
  return {
    id: p.id,
    userId: p.userId,
    title: p.title,
    description: p.description,
    imageUrl: p.imageUrl,
    location: p.district,
    contact: '',
    createdAt: p.createdAt,
  };
}

export const CareerHubScreen: React.FC<CareerHubScreenProps> = ({
  currentUserId,
  selectedDistrict,
  onSelectDistrict,
  homeRefreshKey = 0,
  onPressViewProfile,
  onPressEditProfile,
}) => {
  const insets = useSafeAreaInsets();
  const { isEliteMode } = useEliteMode();
  const { accessToken, user } = useAuth();

  const [activeTab, setActiveTab] = useState<'portfolio' | 'posters'>('portfolio');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] =
    useState<CareerCategoryFilter>('All Professionals');
  const [esportsTab, setEsportsTab] = useState<'player' | 'team'>('player');
  const [createProfileModalOpen, setCreateProfileModalOpen] = useState(false);
  const [editingBackendProfile, setEditingBackendProfile] =
    useState<BackendPortfolioProfile | null>(null);
  const [sortBy, setSortBy] = useState<CareerSortOption>('Recently Updated');
  const [showFilters, setShowFilters] = useState(false);
  const [dbPortfolios, setDbPortfolios] = useState<BackendPortfolioProfile[]>([]);
  const [loading, setLoading] = useState(false);

  // E-sports Teams state
  const [esportsTeams, setEsportsTeams] = useState<EsportsTeamDTO[]>([]);
  const [loadingTeams, setLoadingTeams] = useState(false);
  const [createTeamOpen, setCreateTeamOpen] = useState(false);
  const [selectedTeam, setSelectedTeam] = useState<EsportsTeamDTO | null>(null);

  // Poster credits & Payment modal state
  const [posterCredits, setPosterCredits] = useState<PosterCreditsDTO | null>(null);
  const [paymentModal, setPaymentModal] = useState<{
    visible: boolean;
    pricingKey: string;
    targetType: 'business_profile' | 'portfolio_profile' | 'esports_team' | 'poster_package';
    targetId?: string;
    fallbackLabel?: string;
    fallbackPriceInr?: number;
  }>({
    visible: false,
    pricingKey: 'poster_package_10',
    targetType: 'poster_package',
  });

  // Posters state
  const [posters, setPosters] = useState<CareerPosterItem[]>([]);
  const [posterModalOpen, setPosterModalOpen] = useState(false);
  const [posterTitle, setPosterTitle] = useState('');
  const [posterDesc, setPosterDesc] = useState('');
  const [posterLocation, setPosterLocation] = useState('Coimbatore');
  const [posterContact, setPosterContact] = useState('');
  const [posterImage, setPosterImage] = useState<string | null>(null);
  const [rawPosterDraft, setRawPosterDraft] = useState<{
    uri: string;
    width?: number;
    height?: number;
    mimeType?: string;
    fileName?: string | null;
  } | null>(null);
  const [fullscreenPosterUrl, setFullscreenPosterUrl] = useState<string | null>(null);
  const [posterRatios, setPosterRatios] = useState<Record<string, number>>({});
  const [uploadingPoster, setUploadingPoster] = useState(false);
  const [posterError, setPosterError] = useState('');

  useEffect(() => {
    if (!accessToken) {
      return;
    }
    let active = true;
    getMyPosterCreditsApi(accessToken)
      .then((res) => {
        if (active) setPosterCredits(res);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [accessToken, homeRefreshKey]);

  useEffect(() => {
    if (selectedCategory !== 'E-sports Players' || esportsTab !== 'team') return;
    let active = true;
    Promise.resolve()
      .then(() => {
        if (active) setLoadingTeams(true);
        return fetchEsportsTeamsApi({
          district:
            selectedDistrict !== ALL_DISTRICTS_OPTION ? selectedDistrict : undefined,
          search: searchQuery.trim() || undefined,
        });
      })
      .then((res) => {
        if (active) setEsportsTeams(res.teams || []);
      })
      .catch(() => {
        if (active) setEsportsTeams([]);
      })
      .finally(() => {
        if (active) setLoadingTeams(false);
      });
    return () => {
      active = false;
    };
  }, [selectedCategory, esportsTab, selectedDistrict, searchQuery, homeRefreshKey]);

  useEffect(() => {
    let active = true;
    fetchPostersApi(selectedDistrict)
      .then((res) => {
        if (active) {
          setPosters((res.posters || []).map(mapPosterDto));
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [selectedDistrict, homeRefreshKey]);

  useEffect(() => {
    let active = true;
    Promise.resolve()
      .then(() => {
        if (active) setLoading(true);
        return fetchHomePortfoliosApi({
          district:
            selectedDistrict !== ALL_DISTRICTS_OPTION ? selectedDistrict : undefined,
          search: searchQuery.trim() || undefined,
          limit: 50,
        });
      })
      .then((res) => {
        if (active) setDbPortfolios(res.portfolios || []);
      })
      .catch(() => {
        if (active) setDbPortfolios([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [selectedDistrict, searchQuery, homeRefreshKey]);

  const mappedProfiles = useMemo<CareerProfile[]>(() => {
    const dbItems: CareerProfile[] = dbPortfolios.map((lp) => {
      const details = (lp.portfolioDetails || {}) as Record<string, unknown>;
      const social = (details.socialLinks || {}) as Record<string, string>;
      return {
        id: lp.id,
        ownerId: lp.userId,
        isSample: false,
        membershipTier: 'basic',
        fullName: lp.fullName,
        bio: lp.description,
        profession: lp.profession,
        categoryFilter: lp.category || 'Other Business Profiles',
        subProfileType:
          typeof details.subProfileType === 'string'
            ? details.subProfileType
            : lp.subCategory || undefined,
        shortDescription: lp.description || `${lp.profession} • ${lp.district}`,
        aboutMe: lp.description || '',
        careerObjective: String(details.careerObjective || ''),
        qualification: String(details.education || ''),
        collegeOrSchool: String(details.collegeName || details.educationInstitution || ''),
        course: String(details.course || ''),
        completionYear: String(details.educationYear || ''),
        experienceYears: 1,
        experienceLabel: String(details.experience || lp.category),
        previousCompany: '',
        previousRole: lp.profession,
        workDescription: lp.description || '',
        mainSkills: Array.isArray(details.skills) ? (details.skills as string[]) : [],
        additionalSkills: Array.isArray(details.additionalSkills)
          ? (details.additionalSkills as string[])
          : [],
        technicalSkills: Array.isArray(details.technologies)
          ? (details.technologies as string[])
          : [],
        specialization: String(details.specialization || lp.category),
        preferredLocation: lp.locality || lp.location || lp.district,
        district: lp.district,
        imageUrl: lp.profileImage || '',
        phone: lp.contactNumber,
        whatsapp: lp.whatsappNumber || lp.contactNumber,
        email: lp.email || undefined,
        instagram: social.instagram,
        facebook: social.facebook,
        linkedin: social.linkedin,
        youtube: social.youtube,
        website: social.website || (details.website as string | undefined),
        github: social.github || (details.githubUrl as string | undefined),
        portfolioUrl: details.portfolioUrl as string | undefined,
        certificates: Array.isArray(details.certificates)
          ? (details.certificates as string[])
          : [],
        posts: Array.isArray(details.posts)
          ? (details.posts as CareerProfilePost[])
          : [],
        customFields: details,
        averageRating: lp.averageRating ?? 0,
        reviewCount: lp.reviewCount ?? 0,
        showContactPublicly: true,
        showResumePublicly: Boolean(details.resumeUrl),
        resumeUri: (details.resumeUrl as string | undefined) || undefined,
        resumeFileName: (details.resumeFileName as string | undefined) || undefined,
        showPhone: true,
        showWhatsapp: true,
        updatedAt: lp.updatedAt,
      };
    });
    return dbItems;
  }, [dbPortfolios]);

  const handlePickPosterImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: false,
        quality: 0.92,
        base64: true,
      });
      if (result.canceled || !result.assets?.[0]) return;
      const asset = result.assets[0];
      if (
        asset.mimeType &&
        !ALLOWED_POSTER_MIME_TYPES.includes(asset.mimeType.toLowerCase())
      ) {
        setPosterError('Please select a JPG, JPEG, PNG, or WebP image.');
        return;
      }
      setPosterError('');
      const initialUri = asset.base64
        ? `data:${asset.mimeType || 'image/jpeg'};base64,${asset.base64}`
        : asset.uri;
      setRawPosterDraft({
        uri: initialUri,
        width: asset.width,
        height: asset.height,
        mimeType: asset.mimeType || 'image/jpeg',
        fileName: asset.fileName,
      });
    } catch (err) {
      setPosterError(
        err instanceof Error ? err.message : 'Unable to select poster image.'
      );
    }
  };

  const handleConfirmCustomizedPoster = async (finalUriOrDataUri: string) => {
    const draft = rawPosterDraft;
    setRawPosterDraft(null);
    if (!finalUriOrDataUri) return;
    if (accessToken) {
      setUploadingPoster(true);
      try {
        const base64Match = finalUriOrDataUri.match(/^data:([^;]+);base64,(.+)$/);
        const uploaded = await uploadImageApi(
          base64Match
            ? {
                uri: finalUriOrDataUri,
                base64: base64Match[2],
                fileName: draft?.fileName || `poster-${Date.now()}.jpg`,
                mimeType: base64Match[1] || 'image/jpeg',
              }
            : {
                uri: finalUriOrDataUri,
                fileName: draft?.fileName || `poster-${Date.now()}.jpg`,
                mimeType: draft?.mimeType || 'image/jpeg',
              },
          'documents',
          accessToken
        );
        setPosterImage(uploaded.url);
        return;
      } catch (err) {
        setPosterError(
          err instanceof Error ? err.message : 'Unable to upload poster image.'
        );
        return;
      } finally {
        setUploadingPoster(false);
      }
    }
    setPosterImage(finalUriOrDataUri);
  };

  const handleSavePoster = async () => {
    setPosterError('');
    if (!accessToken) {
      setPosterError('Please sign in to publish a poster.');
      return;
    }
    if (posterTitle.trim().length < 2) {
      setPosterError('Poster title must be at least 2 characters.');
      return;
    }
    if (!posterImage) {
      setPosterError('Please select a poster image.');
      return;
    }
    const baseDesc = posterDesc.trim() || posterTitle.trim();
    const fullDesc = posterContact.trim()
      ? `${baseDesc}\nContact: ${posterContact.trim()}`
      : baseDesc;
    if (fullDesc.length < 5) {
      setPosterError('Please add a brief description (at least 5 characters).');
      return;
    }

    try {
      setUploadingPoster(true);
      const res = await createPosterApi(
        {
          title: posterTitle.trim(),
          description: fullDesc,
          district: posterLocation.trim() || 'Tamil Nadu',
          imageUrl: posterImage,
        },
        accessToken
      );
      setPosters((prev) => [mapPosterDto(res.poster), ...prev]);
      getMyPosterCreditsApi(accessToken)
        .then(setPosterCredits)
        .catch(() => {});
      setPosterTitle('');
      setPosterDesc('');
      setPosterContact('');
      setPosterImage(null);
      setPosterModalOpen(false);
    } catch (err) {
      setPosterError(
        err instanceof Error ? err.message : 'Unable to publish poster.'
      );
    } finally {
      setUploadingPoster(false);
    }
  };

  const handleDeletePoster = (posterId: string) => {
    if (!accessToken) return;
    Alert.alert(
      'Delete Poster',
      'Are you sure you want to delete this published poster?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deletePosterApi(posterId, accessToken);
              setPosters((prev) => prev.filter((item) => item.id !== posterId));
            } catch (err) {
              Alert.alert(
                'Error',
                err instanceof Error ? err.message : 'Unable to delete poster.'
              );
            }
          },
        },
      ]
    );
  };

  const filteredProfiles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = mappedProfiles.filter((p) => {
      if (isEliteMode && p.membershipTier !== 'vip') return false;
      const isAllowedTown = LAUNCH_DISTRICTS.some(
        (d) => d.toLowerCase() === (p.district || '').trim().toLowerCase()
      );
      if (!isAllowedTown) return false;
      if (
        selectedDistrict !== ALL_DISTRICTS_OPTION &&
        (p.district || '').trim().toLowerCase() !==
          selectedDistrict.trim().toLowerCase()
      ) {
        return false;
      }
      if (selectedCategory !== 'All Professionals') {
        if (selectedCategory === 'E-sports Players') {
          const isSyncedEsports =
            p.categoryFilter === 'E-sports Players' ||
            (p.categoryFilter === 'Sports Players' &&
              (p.subProfileType === 'esports_player' ||
                p.subProfileType === 'esports_team' ||
                /esport|e-sport|bgmi|free fire|valorant|cod|gaming/i.test(
                  `${p.subProfileType || ''} ${p.profession || ''}`
                )));
          if (!isSyncedEsports) return false;
          const isTeam =
            p.subProfileType === 'team' ||
            p.subProfileType === 'esports_team' ||
            /team|squad/i.test(`${p.subProfileType || ''} ${p.profession || ''}`);
          if (esportsTab === 'team' && !isTeam) return false;
          if (esportsTab === 'player' && isTeam) return false;
        } else if (selectedCategory === 'Teams') {
          const isTeamProfile =
            p.categoryFilter === 'Teams' ||
            p.subProfileType === 'team' ||
            p.subProfileType === 'sports_team' ||
            p.subProfileType === 'esports_team';
          if (!isTeamProfile) return false;
        } else if (selectedCategory === 'Influencers & Digital Marketing') {
          if (
            ![
              'Influencers & Digital Marketing',
              'YouTubers',
              'Instagram Influencers',
            ].includes(p.categoryFilter)
          ) {
            return false;
          }
        } else if (selectedCategory === 'Other Business Profiles') {
          if (
            ![
              'Other Business Profiles',
              'Professionals',
              'Companies',
              'Lawyer',
            ].includes(p.categoryFilter)
          ) {
            return false;
          }
        } else if (p.categoryFilter !== selectedCategory) {
          return false;
        }
      }
      if (q) {
        return (
          p.fullName.toLowerCase().includes(q) ||
          p.profession.toLowerCase().includes(q) ||
          p.categoryFilter.toLowerCase().includes(q) ||
          p.district.toLowerCase().includes(q) ||
          p.preferredLocation.toLowerCase().includes(q) ||
          p.mainSkills.some((s) => s.toLowerCase().includes(q))
        );
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'Location') return a.district.localeCompare(b.district);
      if (sortBy === 'Most Relevant') return b.experienceYears - a.experienceYears;
      return b.updatedAt.localeCompare(a.updatedAt);
    });
  }, [
    mappedProfiles,
    selectedDistrict,
    selectedCategory,
    esportsTab,
    searchQuery,
    sortBy,
    isEliteMode,
  ]);

  return (
    <View style={styles.screen}>
      {/* Fixed Top Header */}
      <View style={[styles.header, { paddingTop: getHeaderTopPadding(insets.top) }]}>
        <View style={styles.headerTop}>
          <View style={{ flex: 1 }}>
            <Text style={styles.headerTitle}>Career Hub</Text>
            <Text style={styles.headerSub}>
              Discover professionals, showcase skills & upload posters.
            </Text>
          </View>
        </View>

        {/* Search Bar */}
        <View style={styles.searchPill}>
          <Search size={18} color={COLORS.primary} strokeWidth={2.2} />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search professionals, skills & posters..."
            placeholderTextColor={COLORS.textMuted}
            style={styles.searchInput}
          />
          {searchQuery.length > 0 ? (
            <TouchableOpacity
              onPress={() => setSearchQuery('')}
              style={styles.clearBtn}
            >
              <X size={16} color={COLORS.textMuted} />
            </TouchableOpacity>
          ) : null}
          <TouchableOpacity
            onPress={() => setShowFilters((s) => !s)}
            style={styles.filterIconBtn}
          >
            <SlidersHorizontal size={17} color={COLORS.primary} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Tabs: Professional Portfolio | Posters */}
      <View style={styles.tabsBar}>
        <TouchableOpacity
          onPress={() => setActiveTab('portfolio')}
          style={[
            styles.tabBtn,
            activeTab === 'portfolio' && styles.tabBtnActive,
          ]}
        >
          <Users
            size={16}
            color={activeTab === 'portfolio' ? COLORS.primary : COLORS.textMuted}
          />
          <Text
            style={[
              styles.tabText,
              activeTab === 'portfolio' && styles.tabTextActive,
            ]}
          >
            Portfolios
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setActiveTab('posters')}
          style={[
            styles.tabBtn,
            activeTab === 'posters' && styles.tabBtnActive,
          ]}
        >
          <Megaphone
            size={16}
            color={activeTab === 'posters' ? COLORS.primary : COLORS.textMuted}
          />
          <Text
            style={[
              styles.tabText,
              activeTab === 'posters' && styles.tabTextActive,
            ]}
          >
            Posters ({posters.length})
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, 24) + 88 },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <LocationSelector
          selectedDistrict={selectedDistrict}
          onSelectDistrict={onSelectDistrict}
          locations={LAUNCH_DISTRICTS}
          modalTitle="Select Location"
        />

        {activeTab === 'posters' ? (
          <View style={styles.sectionWrap}>
            {/* Remaining Image/Poster Credits Banner */}
            <View style={styles.creditsBanner}>
              <View style={{ flex: 1 }}>
                <Text style={styles.creditsTitle}>
                  Poster Credits: {posterCredits?.remainingCredits ?? 0} remaining
                </Text>
                <Text style={styles.creditsSub}>
                  10-Poster Image Package = ₹55 (1 credit deducted per published poster)
                </Text>
              </View>
              <TouchableOpacity
                onPress={() =>
                  setPaymentModal({
                    visible: true,
                    pricingKey: 'poster_package_10',
                    targetType: 'poster_package',
                    fallbackLabel: '10 Posters / Images Package',
                    fallbackPriceInr: 55,
                  })
                }
                style={styles.buyCreditsBtn}
              >
                <Text style={styles.buyCreditsText}>Buy ₹55</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={styles.ctaBanner}
              onPress={() => {
                if ((posterCredits?.remainingCredits ?? 0) <= 0) {
                  setPaymentModal({
                    visible: true,
                    pricingKey: 'poster_package_10',
                    targetType: 'poster_package',
                    fallbackLabel: '10 Posters / Images Package',
                    fallbackPriceInr: 55,
                  });
                  return;
                }
                setPosterModalOpen(true);
              }}
              activeOpacity={0.88}
            >
              <View style={{ flex: 1 }}>
                <Text style={styles.ctaTitle}>Upload Poster</Text>
                <Text style={styles.ctaSub}>
                  Share hiring banners, job openings & promotional posters.
                </Text>
              </View>
              <View style={styles.ctaPill}>
                <Plus size={15} color="#FFFFFF" />
                <Text style={styles.ctaPillText}>Upload</Text>
              </View>
            </TouchableOpacity>

            {posters.length === 0 ? (
              <View style={styles.emptyBox}>
                <Megaphone size={32} color={COLORS.textMuted} />
                <Text style={styles.emptyTitle}>No Posters Uploaded Yet</Text>
                <Text style={styles.emptySub}>
                  Tap Upload above to publish your first Career Hub poster.
                </Text>
              </View>
            ) : (
              <View style={styles.listGap}>
                {posters.map((post) => {
                  const ratio = posterRatios[post.id] || 4 / 5;
                  return (
                  <View key={post.id} style={styles.feedCard}>
                    <TouchableOpacity
                      activeOpacity={0.92}
                      onPress={() => setFullscreenPosterUrl(post.imageUrl)}
                      style={{ backgroundColor: '#111827' }}
                    >
                      <Image
                        source={{ uri: post.imageUrl }}
                        style={{ width: '100%', aspectRatio: ratio, maxHeight: 520 }}
                        resizeMode="contain"
                        onLoad={(e) => {
                          const src = e.nativeEvent?.source;
                          if (src?.width && src?.height) {
                            const r = Math.max(0.55, Math.min(2.2, src.width / src.height));
                            setPosterRatios((prev) =>
                              prev[post.id] === r ? prev : { ...prev, [post.id]: r }
                            );
                          }
                        }}
                      />
                    </TouchableOpacity>
                    <View style={styles.feedBody}>
                      <Text style={styles.feedTitle}>{post.title}</Text>
                      {post.description ? (
                        <Text style={styles.feedDesc}>{post.description}</Text>
                      ) : null}
                      <View style={styles.feedMetaRow}>
                        <View style={styles.metaItem}>
                          <MapPin size={13} color={COLORS.primary} />
                          <Text style={styles.metaText}>{post.location}</Text>
                        </View>
                        {post.contact ? (
                          <View style={styles.metaItem}>
                            <Phone size={13} color={COLORS.primary} />
                            <Text style={styles.metaText}>{post.contact}</Text>
                          </View>
                        ) : null}
                      </View>
                      <View style={styles.feedActions}>
                        <LikeButton cardId={post.id} cardType="career_poster" compact />
                        {post.contact ? (
                          <TouchableOpacity
                            style={styles.applyBtn}
                            onPress={() =>
                              Linking.openURL(`tel:${post.contact}`).catch(() => {})
                            }
                          >
                            <Phone size={14} color="#FFFFFF" />
                            <Text style={styles.applyBtnText}>Contact</Text>
                          </TouchableOpacity>
                        ) : null}
                        <TouchableOpacity
                          style={styles.shareBtn}
                          onPress={() =>
                            Share.share({
                              message: `${post.title} (${post.location}) — ${post.description}`,
                            }).catch(() => {})
                          }
                        >
                          <Share2 size={15} color={COLORS.textPrimary} />
                          <Text style={styles.shareBtnText}>Share</Text>
                        </TouchableOpacity>
                        {currentUserId && post.userId === currentUserId ? (
                          <TouchableOpacity
                            style={[styles.shareBtn, { borderColor: '#FECACA', backgroundColor: '#FEF2F2' }]}
                            onPress={() => handleDeletePoster(post.id)}
                          >
                            <Trash2 size={15} color="#DC2626" />
                            <Text style={[styles.shareBtnText, { color: '#DC2626' }]}>
                              Delete
                            </Text>
                          </TouchableOpacity>
                        ) : null}
                      </View>
                    </View>
                  </View>
                  );
                })}
              </View>
            )}
          </View>
        ) : (
        <View style={styles.sectionWrap}>
          {/* 11 Career Hub Categories — Compact Horizontal Scrollable Row */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoryScrollRow}
          >
            {CAREER_HUB_BOXES.map((box) => {
              const active = selectedCategory === box.key;
              return (
                <TouchableOpacity
                  key={box.key}
                  onPress={() =>
                    setSelectedCategory(active ? 'All Professionals' : box.key)
                  }
                  activeOpacity={0.82}
                  style={[
                    styles.catBox,
                    active && styles.catBoxActive,
                  ]}
                >
                  <View
                    style={[
                      styles.catIconWrap,
                      active && styles.catIconWrapActive,
                    ]}
                  >
                    {box.renderIcon(active ? '#FFFFFF' : COLORS.primary)}
                  </View>
                  <Text
                    style={[
                      styles.catBoxText,
                      active && styles.catBoxTextActive,
                    ]}
                    numberOfLines={1}
                  >
                    {box.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* E-sports PLAYERS | TEAMS Segmented Switch */}
          {selectedCategory === 'E-sports Players' ? (
            <View style={styles.tabsBar}>
              <TouchableOpacity
                onPress={() => setEsportsTab('player')}
                style={[styles.tabBtn, esportsTab === 'player' && styles.tabBtnActive]}
              >
                <Text
                  style={[
                    styles.tabText,
                    esportsTab === 'player' && styles.tabTextActive,
                  ]}
                >
                  PLAYERS
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setEsportsTab('team')}
                style={[styles.tabBtn, esportsTab === 'team' && styles.tabBtnActive]}
              >
                <Text
                  style={[
                    styles.tabText,
                    esportsTab === 'team' && styles.tabTextActive,
                  ]}
                >
                  TEAMS
                </Text>
              </TouchableOpacity>
            </View>
          ) : null}

          {showFilters ? (
            <View style={styles.sortRow}>
              {SORT_OPTIONS.map((opt) => (
                <TouchableOpacity
                  key={opt}
                  onPress={() => setSortBy(opt)}
                  style={[
                    styles.sortChip,
                    sortBy === opt && styles.sortChipActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.sortText,
                      sortBy === opt && styles.sortTextActive,
                    ]}
                  >
                    {opt}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          ) : null}

          {/* Portfolio Cards OR E-sports Teams */}
          {selectedCategory === 'E-sports Players' && esportsTab === 'team' ? (
            loadingTeams ? (
              <ListingCardsSkeleton count={3} />
            ) : esportsTeams.length === 0 && filteredProfiles.length === 0 ? (
              <View style={styles.emptyBox}>
                <Users size={32} color={COLORS.textMuted} />
                <Text style={styles.emptyTitle}>No E-sports Teams Found</Text>
                <Text style={styles.emptySub}>
                  Create an E-sports Team Profile (₹105) and add up to 5 players.
                </Text>
              </View>
            ) : (
              <View style={styles.listGap}>
                {esportsTeams.map((team) => (
                  <View key={team.id} style={styles.teamCard}>
                    <View style={styles.teamCardTop}>
                      {team.teamLogo ? (
                        <Image source={{ uri: team.teamLogo }} style={styles.teamLogo} />
                      ) : (
                        <View style={styles.teamLogoPlaceholder}>
                          <Users size={22} color={COLORS.primary} />
                        </View>
                      )}
                      <View style={{ flex: 1 }}>
                        <Text style={styles.teamName}>{team.teamName}</Text>
                        <Text style={styles.teamGame}>
                          {team.gameName} • {team.members.length}/5 Members
                        </Text>
                        <Text style={styles.teamLoc}>
                          {team.location}, {team.district}
                        </Text>
                      </View>
                    </View>
                    <Text style={styles.teamDesc} numberOfLines={2}>
                      {team.description}
                    </Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                      <LikeButton cardId={team.id} cardType="esports_team" compact />
                      <TouchableOpacity
                        onPress={() => setSelectedTeam(team)}
                        style={[styles.viewTeamBtn, { flex: 1 }]}
                      >
                        <Text style={styles.viewTeamBtnText}>View Team &amp; Roster</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                ))}
                {filteredProfiles.map((profile) => (
                  <CareerProfileCard
                    key={profile.id}
                    profile={profile}
                    isOwner={profile.ownerId === currentUserId}
                    onPressViewProfile={() => onPressViewProfile(profile)}
                    onPressEdit={() => {
                      const found = dbPortfolios.find((d) => d.id === profile.id) || null;
                      if (found) {
                        setEditingBackendProfile(found);
                        setCreateProfileModalOpen(true);
                      } else {
                        onPressEditProfile?.(profile);
                      }
                    }}
                  />
                ))}
              </View>
            )
          ) : loading ? (
            <ListingCardsSkeleton count={3} />
          ) : filteredProfiles.length === 0 ? (
            <View style={styles.emptyBox}>
              <Briefcase size={32} color={COLORS.textMuted} />
              <Text style={styles.emptyTitle}>
                No Professional Portfolios Found
              </Text>
              <Text style={styles.emptySub}>
                Published portfolios from Settings will appear here.
              </Text>
            </View>
          ) : (
            <View style={styles.listGap}>
              {filteredProfiles.map((profile) => (
                <CareerProfileCard
                  key={profile.id}
                  profile={profile}
                  isOwner={profile.ownerId === currentUserId}
                  onPressViewProfile={() => onPressViewProfile(profile)}
                  onPressEdit={() => {
                    const found = dbPortfolios.find((d) => d.id === profile.id) || null;
                    if (found) {
                      setEditingBackendProfile(found);
                      setCreateProfileModalOpen(true);
                    } else {
                      onPressEditProfile?.(profile);
                    }
                  }}
                />
              ))}
            </View>
          )}
        </View>
        )}
      </ScrollView>

      {/* Upload Poster Modal */}
      <Modal
        visible={posterModalOpen}
        animationType="slide"
        transparent
        onRequestClose={() => setPosterModalOpen(false)}
      >
        <View
          style={{
            flex: 1,
            backgroundColor: 'rgba(17,24,39,0.5)',
            justifyContent: 'flex-end',
          }}
        >
          <View
            style={{
              backgroundColor: '#FFFFFF',
              borderTopLeftRadius: 20,
              borderTopRightRadius: 20,
              padding: 20,
              gap: 10,
              maxHeight: '88%',
            }}
          >
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <Text style={{ fontSize: 17, fontWeight: '800', color: '#111827' }}>
                Upload Career Hub Poster
              </Text>
              <TouchableOpacity onPress={() => setPosterModalOpen(false)}>
                <X size={20} color="#111827" />
              </TouchableOpacity>
            </View>

            {posterError ? (
              <Text style={{ color: '#DC2626', fontSize: 13, fontWeight: '600' }}>
                {posterError}
              </Text>
            ) : null}

            <TouchableOpacity
              style={{
                height: 220,
                borderRadius: 12,
                borderWidth: 1.5,
                borderStyle: 'dashed',
                borderColor: '#FDBA74',
                backgroundColor: '#FFF7ED',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
              }}
              onPress={handlePickPosterImage}
              disabled={uploadingPoster}
            >
              {uploadingPoster ? (
                <ActivityIndicator size="small" color={COLORS.primary} />
              ) : posterImage ? (
                <Image
                  source={{ uri: posterImage }}
                  style={{ width: '100%', height: '100%' }}
                  resizeMode="contain"
                />
              ) : (
                <View style={{ alignItems: 'center', gap: 6 }}>
                  <ImagePlus size={24} color={COLORS.primary} />
                  <Text style={{ color: COLORS.primary, fontWeight: '700' }}>
                    Tap to select & upload poster image
                  </Text>
                </View>
              )}
            </TouchableOpacity>

            <TextInput
              style={{
                borderWidth: 1,
                borderColor: '#E5E7EB',
                borderRadius: 10,
                paddingHorizontal: 12,
                paddingVertical: 10,
                fontSize: 14,
              }}
              value={posterTitle}
              onChangeText={setPosterTitle}
              placeholder="Poster Title *"
              placeholderTextColor="#9CA3AF"
            />
            <TextInput
              style={{
                borderWidth: 1,
                borderColor: '#E5E7EB',
                borderRadius: 10,
                paddingHorizontal: 12,
                paddingVertical: 10,
                fontSize: 14,
                minHeight: 70,
                textAlignVertical: 'top',
              }}
              value={posterDesc}
              onChangeText={setPosterDesc}
              placeholder="Description / Job Details"
              placeholderTextColor="#9CA3AF"
              multiline
            />
            <TextInput
              style={{
                borderWidth: 1,
                borderColor: '#E5E7EB',
                borderRadius: 10,
                paddingHorizontal: 12,
                paddingVertical: 10,
                fontSize: 14,
              }}
              value={posterLocation}
              onChangeText={setPosterLocation}
              placeholder="Location (e.g. Coimbatore)"
              placeholderTextColor="#9CA3AF"
            />
            <TextInput
              style={{
                borderWidth: 1,
                borderColor: '#E5E7EB',
                borderRadius: 10,
                paddingHorizontal: 12,
                paddingVertical: 10,
                fontSize: 14,
              }}
              value={posterContact}
              onChangeText={setPosterContact}
              placeholder="Contact Number"
              keyboardType="phone-pad"
              placeholderTextColor="#9CA3AF"
            />

            <TouchableOpacity
              style={{
                backgroundColor: COLORS.primary,
                borderRadius: 12,
                paddingVertical: 13,
                alignItems: 'center',
                marginTop: 4,
              }}
              onPress={handleSavePoster}
            >
              <Text style={{ color: '#FFFFFF', fontSize: 15, fontWeight: '800' }}>
                Publish Poster
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <CareerHubCreateProfileModal
        visible={createProfileModalOpen}
        initialCategory={
          selectedCategory !== 'All Professionals' ? selectedCategory : undefined
        }
        editingProfile={editingBackendProfile}
        accessToken={accessToken}
        defaultPhone={user?.phoneNumber || ''}
        onClose={() => {
          setCreateProfileModalOpen(false);
          setEditingBackendProfile(null);
        }}
        onSaved={(savedProfile) => {
          const isNew = !dbPortfolios.some((p) => p.id === savedProfile.id);
          setDbPortfolios((prev) => {
            const exists = prev.some((p) => p.id === savedProfile.id);
            if (exists) {
              return prev.map((p) => (p.id === savedProfile.id ? savedProfile : p));
            }
            return [savedProfile, ...prev];
          });
          if (isNew) {
            const resolved = resolvePortfolioPricing(
              savedProfile.category,
              savedProfile.subCategory
            );
            setPaymentModal({
              visible: true,
              pricingKey: resolved.pricingKey,
              targetType: 'portfolio_profile',
              targetId: savedProfile.id,
              fallbackLabel: resolved.label,
              fallbackPriceInr: resolved.priceInr,
            });
          }
        }}
      />

      <CreateEsportsTeamModal
        visible={createTeamOpen}
        accessToken={accessToken}
        defaultPhone={user?.phoneNumber || ''}
        onClose={() => setCreateTeamOpen(false)}
        onCreatedPendingPayment={(team) => {
          setCreateTeamOpen(false);
          setPaymentModal({
            visible: true,
            pricingKey: 'career_esports_team',
            targetType: 'esports_team',
            targetId: team.id,
            fallbackLabel: 'E-sports Team Profile (up to 5 players)',
            fallbackPriceInr: 105,
          });
        }}
      />

      <EsportsTeamDetailModal
        visible={Boolean(selectedTeam)}
        team={selectedTeam}
        currentUserId={currentUserId}
        accessToken={accessToken}
        onClose={() => setSelectedTeam(null)}
        onTeamUpdated={(updated) => {
          setSelectedTeam(updated);
          setEsportsTeams((prev) =>
            prev.map((t) => (t.id === updated.id ? updated : t))
          );
        }}
      />

      <CategoryPaymentModal
        visible={paymentModal.visible}
        pricingKey={paymentModal.pricingKey}
        targetType={paymentModal.targetType}
        targetId={paymentModal.targetId}
        fallbackLabel={paymentModal.fallbackLabel}
        fallbackPriceInr={paymentModal.fallbackPriceInr}
        accessToken={accessToken}
        onClose={() => setPaymentModal((p) => ({ ...p, visible: false }))}
        onSuccess={() => {
          if (paymentModal.targetType === 'poster_package' && accessToken) {
            getMyPosterCreditsApi(accessToken)
              .then(setPosterCredits)
              .catch(() => {});
          } else if (paymentModal.targetType === 'esports_team') {
            fetchEsportsTeamsApi({
              district:
                selectedDistrict !== ALL_DISTRICTS_OPTION ? selectedDistrict : undefined,
            })
              .then((res) => setEsportsTeams(res.teams || []))
              .catch(() => {});
          }
        }}
      />
      <PosterCustomizerModal
        visible={Boolean(rawPosterDraft)}
        imageUri={rawPosterDraft?.uri || ''}
        naturalWidth={rawPosterDraft?.width}
        naturalHeight={rawPosterDraft?.height}
        onCancel={() => setRawPosterDraft(null)}
        onConfirm={(uri) => {
          void handleConfirmCustomizedPoster(uri);
        }}
      />

      <Modal
        visible={Boolean(fullscreenPosterUrl)}
        transparent
        animationType="fade"
        onRequestClose={() => setFullscreenPosterUrl(null)}
      >
        <View
          style={{
            flex: 1,
            backgroundColor: 'rgba(0,0,0,0.94)',
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          <TouchableOpacity
            onPress={() => setFullscreenPosterUrl(null)}
            style={{
              position: 'absolute',
              top: 44,
              right: 20,
              zIndex: 10,
              width: 40,
              height: 40,
              borderRadius: 20,
              backgroundColor: 'rgba(255,255,255,0.2)',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <X size={22} color="#FFFFFF" />
          </TouchableOpacity>
          {fullscreenPosterUrl ? (
            <Image
              source={{ uri: fullscreenPosterUrl }}
              style={{ width: '100%', height: '82%' }}
              resizeMode="contain"
            />
          ) : null}
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  header: {
    backgroundColor: COLORS.secondary,
    paddingHorizontal: SPACING.lg,
    paddingBottom: 14,
    gap: 12,
  },
  headerTop: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  headerTitle: { color: '#FFFFFF', fontSize: 20, fontWeight: '800' },
  headerSub: {
    color: '#D1D5DB',
    fontSize: 12,
    marginTop: 2,
    lineHeight: 16,
  },
  headerActions: { flexDirection: 'row', gap: 8 },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#1F2937',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    top: -3,
    right: -3,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeText: { color: '#FFFFFF', fontSize: 9, fontWeight: '800' },
  searchPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    paddingHorizontal: 14,
    height: 46,
    borderWidth: 1.5,
    borderColor: COLORS.primary,
  },
  searchInput: {
    ...SEARCH_INPUT_BASE,
    marginLeft: 8,
    fontSize: 13.5,
    color: COLORS.textPrimary,
  },
  clearBtn: { padding: 4 },
  filterIconBtn: { padding: 4, marginLeft: 4 },
  tabsBar: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  tabBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 13,
    borderBottomWidth: 2.5,
    borderBottomColor: 'transparent',
  },
  tabBtnActive: { borderBottomColor: COLORS.primary },
  tabText: { fontSize: 13, fontWeight: '700', color: COLORS.textMuted },
  tabTextActive: { color: COLORS.primary },
  scrollContent: {
    width: '100%',
    maxWidth: 760,
    alignSelf: 'center',
  },
  sectionWrap: { padding: SPACING.lg, gap: 12 },
  ctaBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: COLORS.primaryLight,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#FED7AA',
  },
  ctaTitle: { fontSize: 14.5, fontWeight: '800', color: COLORS.textPrimary },
  ctaSub: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  ctaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
  },
  ctaPillText: { color: '#FFFFFF', fontSize: 12.5, fontWeight: '800' },
  categoryScrollRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 2,
    paddingRight: 8,
  },
  catBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: '#FFFFFF',
    borderRadius: 999,
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  catBoxActive: {
    backgroundColor: COLORS.primaryLight,
    borderColor: COLORS.primary,
    borderWidth: 1.5,
  },
  catIconWrap: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  catIconWrapActive: {
    backgroundColor: COLORS.primary,
  },
  catBoxText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#252525',
  },
  catBoxTextActive: {
    color: COLORS.primary,
    fontWeight: '800',
  },
  sortRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  sortChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  sortChipActive: {
    backgroundColor: COLORS.primaryLight,
    borderColor: COLORS.primary,
  },
  sortText: { fontSize: 11.5, color: COLORS.textSecondary, fontWeight: '600' },
  sortTextActive: { color: COLORS.primary },
  listGap: { gap: 12 },
  emptyBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 38,
    paddingHorizontal: 20,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    gap: 8,
  },
  emptyTitle: { fontSize: 16, fontWeight: '800', color: COLORS.textPrimary },
  emptySub: {
    fontSize: 13,
    color: COLORS.textMuted,
    textAlign: 'center',
    lineHeight: 19,
  },
  createPostBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    paddingVertical: 13,
    ...SHADOWS.subtle,
  },
  createPostText: { color: '#FFFFFF', fontSize: 14.5, fontWeight: '800' },
  feedCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    overflow: 'hidden',
    ...SHADOWS.card,
  },
  feedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
  },
  feedAvatar: { width: 40, height: 40, borderRadius: 20 },
  feedAuthor: { fontSize: 14, fontWeight: '800', color: COLORS.textPrimary },
  feedMeta: { fontSize: 11.5, color: COLORS.textMuted },
  postTypePill: {
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  postTypeText: { fontSize: 10.5, fontWeight: '700', color: COLORS.primary },
  feedBanner: {
    width: '100%',
    aspectRatio: 4 / 5,
    backgroundColor: '#F3F4F6',
  },
  feedBody: { padding: 14, gap: 8 },
  feedTitle: { fontSize: 16, fontWeight: '800', color: COLORS.textPrimary },
  feedDesc: { fontSize: 13.5, lineHeight: 20, color: COLORS.textSecondary },
  skillsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  skillPill: {
    backgroundColor: COLORS.background,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  skillText: { fontSize: 11.5, fontWeight: '600', color: COLORS.textPrimary },
  feedMetaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { fontSize: 12, color: COLORS.textSecondary, fontWeight: '600' },
  feedActions: { flexDirection: 'row', gap: 10, marginTop: 4 },
  applyBtn: {
    flex: 1.5,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingVertical: 11,
  },
  applyBtnText: { color: '#FFFFFF', fontSize: 13, fontWeight: '800' },
  shareBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.background,
    borderRadius: 12,
    paddingVertical: 11,
  },
  shareBtnText: { color: COLORS.textPrimary, fontSize: 13, fontWeight: '700' },
  modalRoot: { flex: 1, backgroundColor: '#FFFFFF' },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  modalTitle: { fontSize: 16, fontWeight: '800', color: COLORS.textPrimary },
  modalPublish: { fontSize: 15, fontWeight: '800', color: COLORS.primary },
  modalBody: {
    padding: SPACING.lg,
    gap: 10,
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
  },
  bannerPicker: {
    height: 160,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: COLORS.primaryLight,
    borderWidth: 1,
    borderColor: '#FED7AA',
  },
  bannerPreview: { width: '100%', height: '100%' },
  bannerPlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  bannerPlaceholderText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    backgroundColor: COLORS.background,
    color: COLORS.textPrimary,
  },
  publishBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 8,
  },
  publishBtnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },
  creditsBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#FFF7ED',
    borderWidth: 1,
    borderColor: '#FED7AA',
    borderRadius: 14,
    padding: 12,
  },
  creditsTitle: { fontSize: 13.5, fontWeight: '800', color: COLORS.textPrimary },
  creditsSub: { fontSize: 11.5, color: COLORS.textSecondary, marginTop: 2 },
  buyCreditsBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  buyCreditsText: { color: '#FFFFFF', fontWeight: '800', fontSize: 12.5 },
  teamCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    gap: 10,
    ...SHADOWS.card,
  },
  teamCardTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  teamLogo: { width: 54, height: 54, borderRadius: 12 },
  teamLogoPlaceholder: {
    width: 54,
    height: 54,
    borderRadius: 12,
    backgroundColor: '#FFF7ED',
    alignItems: 'center',
    justifyContent: 'center',
  },
  teamName: { fontSize: 15.5, fontWeight: '800', color: COLORS.textPrimary },
  teamGame: { fontSize: 12.5, fontWeight: '700', color: COLORS.primary, marginTop: 2 },
  teamLoc: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  teamDesc: { fontSize: 13, color: COLORS.textSecondary, lineHeight: 18 },
  viewTeamBtn: {
    backgroundColor: COLORS.primaryLight,
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
  },
  viewTeamBtnText: { color: COLORS.primary, fontWeight: '800', fontSize: 13 },
});
