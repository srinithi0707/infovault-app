import React, { useCallback, useEffect, useRef, useState } from 'react';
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
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import {
  ArrowLeft,
  Briefcase,
  CheckCircle2,
  ChevronRight,
  Edit3,
  Eye,
  FileText,
  ImagePlus,
  MapPin,
  Phone,
  Search,
  ShieldAlert,
  Store,
  User,
  X,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  clearApiReadCache,
  createBusinessProductApi,
  createBusinessProfileApi,
  createCustomDynamicCategoryApi,
  createEmergencyProviderApi,
  createPortfolioProfileApi,
  DynamicCategoryTreeDTO,
  DynamicFormDefinitionDTO,
  DynamicSubcategoryDTO,
  getMyProfileEntitlementApi,
  PublicationStatus,
  uploadImageApi,
} from '../api/backendApi';
import {
  getInstantDynamicCategories,
  getInstantDynamicFormSchema,
  hydrateDynamicCategoriesFromStorage,
  loadAndCacheDynamicCategories,
  loadAndCacheDynamicFormSchema,
  preloadAllDynamicCategories,
} from '../services/categoryCacheService';
import { invalidateMyAccountsCache } from '../services/accountsCacheService';
import { CategoryIconBadge } from '../components/CategoryIconBadge';
import { CareerHubCreateProfileModal } from '../components/CareerHubCreateProfileModal';
import { CategoryPaymentModal } from '../components/CategoryPaymentModal';
import { CircularLogoPicker } from '../components/CircularLogoPicker';
import { DynamicFormRenderer } from '../components/DynamicFormRenderer';
import { SearchableCategoryDropdown } from '../components/SearchableCategoryDropdown';
import {
  SERVICE_CATEGORIES_57,
  SHOP_CATEGORIES_45,
  TRAVEL_TRANSPORT_CATEGORIES_40,
} from '../data/businessCategoriesData';
import {
  DraftProductItem,
  isTaxiOrTransportCategory,
  ProductsDisplay,
} from '../components/ProductsEditorSection';
import { ProfileProjectItem, ProjectsDisplay } from '../components/ProjectsSection';
import { sanitizeSocialLinks, SocialLinksDisplay } from '../components/SocialLinksSection';
import { useAuth } from '../context/AuthContext';
import {
  resolveBusinessPricing,
  resolvePortfolioPricing,
} from '../data/pricingConfig';
import { COLORS, SHADOWS } from '../theme/theme';

type ProfileTypeOption = 'business' | 'professional' | 'student' | 'emergency';
type WizardStep = 'type' | 'category' | 'subcategory' | 'form' | 'preview';

interface CreateProfileWizardScreenProps {
  initialProfileType?: ProfileTypeOption;
  onBack: () => void;
  onViewExisting?: (type: ProfileTypeOption, profileId: string) => void;
  onOpenEmergencyForm?: () => void;
  onPublished: (result: {
    profileType: ProfileTypeOption;
    profileId: string;
    category: string;
  }) => void;
}

export const CreateProfileWizardScreen: React.FC<CreateProfileWizardScreenProps> = ({
  initialProfileType,
  onBack,
  onViewExisting,
  onOpenEmergencyForm,
  onPublished,
}) => {
  const insets = useSafeAreaInsets();
  const { accessToken, user, refreshUser } = useAuth();

  const [step, setStep] = useState<WizardStep>(initialProfileType ? 'category' : 'type');
  const [profileType, setProfileType] = useState<ProfileTypeOption>(
    initialProfileType || 'business'
  );

  const [categories, setCategories] = useState<DynamicCategoryTreeDTO[]>(() =>
    getInstantDynamicCategories(
      initialProfileType === 'professional'
        ? 'professional'
        : initialProfileType === 'student'
          ? 'student'
          : 'business'
    )
  );
  const [catSearch, setCatSearch] = useState('');
  const [subSearch, setSubSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<DynamicCategoryTreeDTO | null>(
    null
  );
  const [selectedSubcategory, setSelectedSubcategory] =
    useState<DynamicSubcategoryDTO | null>(null);

  // Custom Category Modal
  const [customModalOpen, setCustomModalOpen] = useState(false);
  const [customCatName, setCustomCatName] = useState('');
  const [customSubName, setCustomSubName] = useState('');
  const [customDesc, setCustomDesc] = useState('');
  const [creatingCustom, setCreatingCustom] = useState(false);

  // Dynamic Form State
  const [formDef, setFormDef] = useState<DynamicFormDefinitionDTO | null>(null);
  const [loadingForm, setLoadingForm] = useState(false);
  const [values, setValues] = useState<Record<string, unknown>>({
    district: profileType === 'business' ? 'Palani' : 'Udumalpet',
    contactNumber: user?.phoneNumber || '',
    whatsappNumber: user?.phoneNumber || '',
  });
  const [frontImage, setFrontImage] = useState<string | null>(null);
  const [coverImage, setCoverImage] = useState<string | null>(null);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [resumeUrl, setResumeUrl] = useState<string | null>(null);
  const [resumeFileName, setResumeFileName] = useState<string | null>(null);
  const [uploadingResume, setUploadingResume] = useState(false);

  const [error, setError] = useState('');
  const [savingDraft, setSavingDraft] = useState(false);
  const [payModalOpen, setPayModalOpen] = useState(false);
  const [emergencyPayOpen, setEmergencyPayOpen] = useState(false);
  const [emergencyTargetId, setEmergencyTargetId] = useState<string | undefined>(undefined);
  const [createdProfileId, setCreatedProfileId] = useState<string | null>(null);
  const [hasLifetimeAccess, setHasLifetimeAccess] = useState(false);
  const [publishingFree, setPublishingFree] = useState(false);
  const [portfolioModalOpen, setPortfolioModalOpen] = useState(
    initialProfileType === 'professional' || initialProfileType === 'student'
  );

  useEffect(() => {
    let active = true;
    if (!accessToken) return;
    getMyProfileEntitlementApi(accessToken)
      .then((res) => {
        if (active && res?.hasLifetimeProfileAccess) {
          setHasLifetimeAccess(true);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [accessToken]);

  const toApiProfileType = (
    t: ProfileTypeOption
  ): 'business' | 'professional' | 'student' => (t === 'emergency' ? 'business' : t);

  const loadCategories = useCallback(async (type: ProfileTypeOption) => {
    const apiType = toApiProfileType(type);
    const instant = getInstantDynamicCategories(apiType);
    if (instant.length > 0) {
      setCategories(instant);
      setError('');
    } else {
      const hydrated = await hydrateDynamicCategoriesFromStorage(apiType);
      if (hydrated.length > 0) {
        setCategories(hydrated);
        setError('');
      }
    }
    try {
      const fresh = await loadAndCacheDynamicCategories(apiType);
      setCategories(fresh);
      setError('');
    } catch (err) {
      const fallback = getInstantDynamicCategories(apiType);
      if (fallback.length === 0) {
        setError(err instanceof Error ? err.message : 'Unable to load categories.');
      }
    }
  }, []);

  useEffect(() => {
    void preloadAllDynamicCategories();
  }, []);

  useEffect(() => {
    if (step === 'category') {
      Promise.resolve().then(() => {
        void loadCategories(profileType);
      });
    }
  }, [step, profileType, loadCategories]);

  const navigatingFormRef = useRef(false);

  const loadFormForSelection = async (
    type: ProfileTypeOption,
    catKey: string,
    subKey?: string | null
  ) => {
    if (navigatingFormRef.current) return;
    navigatingFormRef.current = true;
    const apiType = toApiProfileType(type);
    const instant = getInstantDynamicFormSchema(apiType, catKey, subKey);
    setError('');

    if (instant) {
      setFormDef(instant);
      setLoadingForm(false);
      setStep('form');
      navigatingFormRef.current = false;
      void loadAndCacheDynamicFormSchema({
        profileType: apiType,
        categoryKey: catKey,
        subcategoryKey: subKey,
      })
        .then((fresh) => setFormDef(fresh))
        .catch(() => {});
      return;
    }

    // Switch immediately to the form screen so subcategory taps feel instant
    setStep('form');
    setLoadingForm(true);
    try {
      const form = await loadAndCacheDynamicFormSchema({
        profileType: apiType,
        categoryKey: catKey,
        subcategoryKey: subKey,
      });
      setFormDef(form);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load dynamic form.');
    } finally {
      setLoadingForm(false);
      navigatingFormRef.current = false;
    }
  };

  const handleSelectProfileType = async (type: ProfileTypeOption) => {
    setError('');
    setProfileType(type);
    setSelectedCategory(null);
    setSelectedSubcategory(null);
    setCatSearch('');
    setSubSearch('');
    if (type === 'professional' || type === 'student') {
      setPortfolioModalOpen(true);
      return;
    }
    if (type === 'emergency') {
      if (onOpenEmergencyForm) {
        onOpenEmergencyForm();
        return;
      }
      try {
        const cats = await loadAndCacheDynamicCategories('business');
        const emCat = cats.find((c) => c.key === 'emergency');
        if (emCat) {
          setSelectedCategory(emCat);
          setStep('subcategory');
          return;
        }
      } catch {
        // fallback below
      }
    } else {
      const instant = getInstantDynamicCategories(toApiProfileType(type));
      if (instant.length > 0) {
        setCategories(instant);
      }
    }
    setStep('category');
  };

  const handleSelectCategory = (cat: DynamicCategoryTreeDTO) => {
    setSelectedCategory(cat);
    setSelectedSubcategory(null);
    setSubSearch('');
    if (cat.subcategories && cat.subcategories.length > 0) {
      // Preload category form schema in background while user picks a subcategory
      void loadAndCacheDynamicFormSchema({
        profileType: toApiProfileType(profileType),
        categoryKey: cat.key,
        subcategoryKey: null,
      }).catch(() => {});
      setStep('subcategory');
    } else {
      void loadFormForSelection(profileType, cat.key, null);
    }
  };

  const handleSelectSubcategory = (sub: DynamicSubcategoryDTO) => {
    setSelectedSubcategory(sub);
    if (selectedCategory) {
      void loadFormForSelection(profileType, selectedCategory.key, sub.key);
    }
  };

  const handleCreateCustomCategory = async () => {
    if (!accessToken) {
      setError('Please sign in to create a custom category.');
      return;
    }
    if (customCatName.trim().length < 2) {
      setError('Category Name must be at least 2 characters.');
      return;
    }
    setCreatingCustom(true);
    setError('');
    try {
      const res = await createCustomDynamicCategoryApi(
        {
          profileType: toApiProfileType(profileType),
          categoryName: customCatName.trim(),
          subcategoryName: customSubName.trim() || undefined,
          description: customDesc.trim() || undefined,
        },
        accessToken
      );
      setSelectedCategory(res.category);
      setSelectedSubcategory(res.subcategory);
      setCustomModalOpen(false);
      setCustomCatName('');
      setCustomSubName('');
      setCustomDesc('');
      await loadCategories(profileType);
      await loadFormForSelection(
        profileType,
        res.category.key,
        res.subcategory?.key || null
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create custom category.');
    } finally {
      setCreatingCustom(false);
    }
  };

  const pickImageAndUpload = async (
    onDone: (url: string) => void,
    setBusy: (v: boolean) => void
  ) => {
    if (!accessToken) return;
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        quality: 0.7,
        base64: true,
      });
      if (result.canceled || !result.assets?.[0]) return;
      const asset = result.assets[0];
      setBusy(true);
      const uploaded = await uploadImageApi(
        {
          uri: asset.uri,
          base64: asset.base64,
          fileName: asset.fileName,
          mimeType: asset.mimeType,
        },
        profileType === 'business' ? 'business-profiles' : 'portfolio-profiles',
        accessToken
      );
      onDone(uploaded.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to upload image.');
    } finally {
      setBusy(false);
    }
  };

  const handlePickCoverImage = () => void pickImageAndUpload(setCoverImage, setUploadingCover);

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
      setError(err instanceof Error ? err.message : 'Unable to upload resume.');
    } finally {
      setUploadingResume(false);
    }
  };

  const updateValue = (key: string, val: unknown) => {
    setValues((prev) => ({ ...prev, [key]: val }));
  };

  const validateAndGoPreview = () => {
    setError('');
    if (formDef) {
      for (const f of formDef.fields) {
        if (!f.isRequired) continue;
        if (f.fieldType === 'location') {
          if (!String(values.district || '').trim()) {
            setError('District is required.');
            return;
          }
          continue;
        }
        const v = values[f.fieldKey];
        if (Array.isArray(v)) {
          if (v.length === 0) {
            setError(`Please select at least one option for ${f.label}.`);
            return;
          }
        } else if (!String(v || '').trim()) {
          setError(`${f.label} is required.`);
          return;
        }
      }
    }
    const contact = String(values.contactNumber || '').trim();
    if (!/^[+]?[0-9\s-]{8,15}$/.test(contact)) {
      setError('Please enter a valid contact number (8-15 digits).');
      return;
    }
    if (selectedCategory?.key === 'esports-players') {
      const gid = String(values.gameId || '').trim();
      if (gid.length < 3 || !/^[a-zA-Z0-9#._-]{3,40}$/.test(gid)) {
        setError('Please enter a valid Game ID / UID (3-40 characters).');
        return;
      }
    }
    const desc = String(values.description || '').trim();
    if (desc.length < 10) {
      setError('Description / Summary must be at least 10 characters.');
      return;
    }
    setStep('preview');
  };

  const persistProfile = async (pubStatus: PublicationStatus) => {
    if (!accessToken) throw new Error('Please sign in first.');
    const catName = selectedCategory?.name || 'Business';
    const subName = selectedSubcategory?.name || null;
    const district = String(values.district || 'Coimbatore').trim();
    const locality = String(values.locality || '').trim() || null;
    const address = String(values.address || '').trim() || null;
    const contactNumber = String(values.contactNumber || '').trim();
    const whatsappNumber = String(values.whatsappNumber || contactNumber).trim();
    const description = String(values.description || '').trim();
    const galleryImages = Array.isArray(values.galleryImages)
      ? (values.galleryImages as string[]).slice(0, 5)
      : [];
    const projects = Array.isArray(values.projects)
      ? (values.projects as ProfileProjectItem[]).slice(0, 5)
      : [];
    const portfolioVideos = Array.isArray(values.portfolioVideos)
      ? (values.portfolioVideos as string[]).slice(0, 10)
      : [];
    const socialLinks =
      values.socialLinks && typeof values.socialLinks === 'object'
        ? sanitizeSocialLinks(values.socialLinks as Record<string, string>)
        : {};

    const dynamicPayload = {
      profileType,
      categoryId: selectedCategory?.id,
      categoryKey: selectedCategory?.key,
      categoryName: catName,
      subcategoryId: selectedSubcategory?.id || null,
      subcategoryKey: selectedSubcategory?.key || null,
      subcategoryName: subName,
      formId: formDef?.id,
      projects,
      fields: (formDef?.fields || []).map((f) => ({
        fieldKey: f.fieldKey,
        label: f.label,
        fieldType: f.fieldType,
        value: values[f.fieldKey] ?? null,
      })),
      values,
    };

    if (profileType === 'emergency' || (profileType === 'business' && selectedCategory?.key === 'emergency')) {
      const gpsRaw = String(values.gpsCoords || '').split(',');
      const lat = gpsRaw.length === 2 ? Number(gpsRaw[0].trim()) : NaN;
      const lng = gpsRaw.length === 2 ? Number(gpsRaw[1].trim()) : NaN;
      const emergencyRes = await createEmergencyProviderApi(
        {
          subCategoryKey: selectedSubcategory?.key || 'ambulance-service',
          name: String(values.businessName || '').trim() || subName || 'Emergency Service',
          description,
          imageUrl: coverImage || galleryImages[0] || null,
          galleryImages,
          phone: contactNumber,
          altPhone: values.altPhone ? String(values.altPhone).trim() : null,
          whatsapp: whatsappNumber,
          contactPerson: values.contactPerson
            ? String(values.contactPerson).trim()
            : values.ownerName
              ? String(values.ownerName).trim()
              : null,
          address: address || locality || district,
          landmark: values.landmark ? String(values.landmark).trim() : null,
          pincode: values.pincode ? String(values.pincode).trim() : null,
          districtName: district,
          townName: locality,
          latitude: Number.isFinite(lat) ? lat : null,
          longitude: Number.isFinite(lng) ? lng : null,
          operatingHours: values.operatingHours ? String(values.operatingHours) : '24/7',
          detailsJson: dynamicPayload,
          availabilityJson: {
            operatingHours: values.operatingHours || '24/7',
            totalAmbulances: values.totalAmbulances || null,
            availableAmbulances: values.availableAmbulances || null,
            ambulanceCapabilities: values.ambulanceCapabilities || [],
            hospitalFacilities: values.hospitalFacilities || [],
            icuBedCount: values.icuBedCount || null,
            generalBedCount: values.generalBedCount || null,
            rescueServices: values.rescueServices || [],
            updatedAt: new Date().toISOString(),
          },
          verificationDocsJson: {
            registrationDetails: values.registrationDetails || null,
            licencePermit: values.licencePermit || null,
          },
        },
        accessToken
      );
      setCreatedProfileId(emergencyRes.provider.id);
      invalidateMyAccountsCache(user?.id);
      clearApiReadCache();
      await refreshUser().catch(() => {});
      return emergencyRes.provider.id;
    }

    if (profileType === 'business') {
      const businessName = String(values.businessName || '').trim() || catName;
      const res = await createBusinessProfileApi(
        {
          businessName,
          businessCategory: subName || catName,
          category: selectedCategory?.key || 'services',
          subCategory: subName,
          description,
          contactNumber,
          whatsappNumber,
          address,
          district,
          locality,
          profileImage: frontImage || coverImage || null,
          galleryImages: coverImage ? [coverImage] : galleryImages,
          portfolioVideos,
          socialLinks,
          dynamicFields: dynamicPayload,
          publicationStatus: pubStatus,
        },
        accessToken
      );
      const isTransportOrTaxi = isTaxiOrTransportCategory(
        selectedCategory?.name,
        selectedSubcategory?.name,
        String(values.businessCategory || '')
      );
      const draftProds =
        !isTransportOrTaxi && Array.isArray(values.products)
          ? (values.products as DraftProductItem[])
          : [];
      for (const prod of draftProds.slice(0, 5)) {
        const parsedPrice = Number(prod.priceInr);
        if (prod.name.trim() && Number.isFinite(parsedPrice) && parsedPrice >= 0) {
          await createBusinessProductApi(
            res.businessProfile.id,
            {
              name: prod.name.trim(),
              priceInr: parsedPrice,
              description: prod.description?.trim() || null,
              imageUrl: prod.imageUrl || null,
            },
            accessToken
          ).catch(() => {});
        }
      }
      setCreatedProfileId(res.businessProfile.id);
      invalidateMyAccountsCache(user?.id);
      clearApiReadCache();
      await refreshUser().catch(() => {});
      return res.businessProfile.id;
    } else {
      const fullName = String(values.fullName || user?.fullName || '').trim();
      const profession =
        String(
          values.profession ||
            (profileType === 'student' ? values.degree || 'Student' : subName || catName)
        ).trim();
      const skillsRaw = String(values.skills || values.technicalSkills || '');
      const skills = skillsRaw
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      const res = await createPortfolioProfileApi(
        {
          portfolioType: profileType,
          fullName,
          profession,
          category: catName,
          subCategory: subName,
          description,
          contactNumber,
          whatsappNumber,
          location: [locality, district].filter(Boolean).join(', '),
          district,
          locality,
          profileImage: coverImage || galleryImages[0] || null,
          portfolioDetails: {
            subProfileType:
              catName === 'Sports Players'
                ? /esport|e-sport|bgmi|free fire|valorant|cod|gaming/i.test(subName || '')
                  ? /team|squad/i.test(subName || '')
                    ? 'esports_team'
                    : 'esports_player'
                  : /team|squad/i.test(subName || '')
                    ? 'team'
                    : 'individual'
                : catName === 'E-sports Players'
                  ? /team|squad/i.test(subName || '')
                    ? 'esports_team'
                    : 'esports_player'
                  : undefined,
            age: values.age ? String(values.age) : undefined,
            expectedSalary: values.expectedSalary ? String(values.expectedSalary) : undefined,
            skills,
            experience: values.workExperience ? String(values.workExperience) : undefined,
            education: values.education
              ? String(values.education)
              : values.degree
                ? `${values.degree} ${values.department || ''}`.trim()
                : undefined,
            educationInstitution: values.collegeName ? String(values.collegeName) : undefined,
            certificates: values.certifications
              ? String(values.certifications)
                  .split(',')
                  .map((c) => c.trim())
                  .filter(Boolean)
              : undefined,
            socialLinks,
            projects,
            resumeUrl: resumeUrl || null,
            resumeFileName: resumeFileName || null,
            ...(values.gamingUsername
              ? { gamingUsername: String(values.gamingUsername).trim() }
              : {}),
            ...(values.gameId ? { gameId: String(values.gameId).trim() } : {}),
            ...(values.gameName ? { gameName: String(values.gameName).trim() } : {}),
            ...(values.playingPosition
              ? { playingPosition: String(values.playingPosition).trim() }
              : {}),
            ...(values.teamName ? { teamName: String(values.teamName).trim() } : {}),
            ...(values.tournamentDetails
              ? { tournamentDetails: String(values.tournamentDetails).trim() }
              : {}),
          },
          dynamicFields: dynamicPayload,
          publicationStatus: pubStatus,
        },
        accessToken
      );
      setCreatedProfileId(res.portfolioProfile.id);
      invalidateMyAccountsCache(user?.id);
      clearApiReadCache();
      await refreshUser().catch(() => {});
      return res.portfolioProfile.id;
    }
  };

  const handleSaveDraft = async () => {
    setSavingDraft(true);
    setError('');
    try {
      const id = await persistProfile('DRAFT');
      onPublished({
        profileType,
        profileId: id,
        category: selectedCategory?.key || 'services',
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save draft.');
    } finally {
      setSavingDraft(false);
    }
  };

  const handleBackStep = () => {
    setError('');
    if (step === 'preview') setStep('form');
    else if (step === 'form') {
      if (selectedCategory?.subcategories?.length) setStep('subcategory');
      else setStep('category');
    } else if (step === 'subcategory') setStep('category');
    else if (step === 'category' && !initialProfileType) setStep('type');
    else onBack();
  };

  const displayName =
    profileType === 'business'
      ? String(values.businessName || 'Your Business')
      : String(values.fullName || user?.fullName || 'Your Name');

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 14) }]}>
        <TouchableOpacity onPress={handleBackStep} style={styles.backBtn}>
          <ArrowLeft size={20} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>
            {step === 'type'
              ? 'Create Profile'
              : step === 'category'
                ? profileType === 'business'
                  ? 'Business Category'
                  : profileType === 'student'
                    ? 'Student Category'
                    : 'Professional Category'
                : step === 'subcategory'
                  ? selectedCategory?.name || 'Select Subcategory'
                  : step === 'form'
                    ? selectedSubcategory?.name || selectedCategory?.name || 'Details'
                    : 'Profile Preview'}
          </Text>
          <Text style={styles.headerSub}>
            Step{' '}
            {step === 'type'
              ? '1'
              : step === 'category'
                ? '2'
                : step === 'subcategory'
                  ? '3'
                  : step === 'form'
                    ? '4'
                    : '5'}{' '}
            of 5
          </Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, 24) + 24 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {error ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        {/* STEP 1: CHOOSE PROFILE TYPE (3 MAIN TYPES + UNLIMITED + MANAGEMENT) */}
        {step === 'type' ? (
          <View style={styles.stepSection}>
            <Text style={styles.stepHeading}>Choose Profile Type</Text>
            <Text style={styles.stepDesc}>
              Create unlimited Business, Portfolio, and Emergency profiles on UPM App.
            </Text>

            <TouchableOpacity
              style={styles.typeCard}
              onPress={() => void handleSelectProfileType('business')}
              activeOpacity={0.85}
            >
              <View style={styles.typeIconWrap}>
                <Store size={24} color={COLORS.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.typeTitle}>Business Profile</Text>
                <Text style={styles.typeSub}>
                  {hasLifetimeAccess
                    ? 'Shops, Services, Transport & Local Businesses • Lifetime Access Active'
                    : 'Shops, Services, Transport & Local Businesses'}
                </Text>
              </View>
              <ChevronRight size={20} color="#9CA3AF" />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.typeCard}
              onPress={() => void handleSelectProfileType('professional')}
              activeOpacity={0.85}
            >
              <View style={styles.typeIconWrap}>
                <Briefcase size={24} color={COLORS.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.typeTitle}>Portfolio Profile</Text>
                <Text style={styles.typeSub}>
                  {hasLifetimeAccess
                    ? 'IT Professionals, Students, Creators & Specialists • Lifetime Access Active'
                    : 'IT Professionals, Students, Creators & Specialists'}
                </Text>
              </View>
              <ChevronRight size={20} color="#9CA3AF" />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.typeCard}
              onPress={() => void handleSelectProfileType('emergency')}
              activeOpacity={0.85}
            >
              <View style={styles.typeIconWrap}>
                <ShieldAlert size={24} color={COLORS.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.typeTitle}>Emergency Profile</Text>
                <Text style={styles.typeSub}>
                  {hasLifetimeAccess
                    ? 'Ambulance, Police, Fire, Hospital & Blood Bank • Lifetime Access Active'
                    : 'Ambulance, Police, Fire, Hospital, Blood Bank & Others'}
                </Text>
              </View>
              <ChevronRight size={20} color="#9CA3AF" />
            </TouchableOpacity>
          </View>
        ) : null}

        {/* STEP 2: MAIN CATEGORY */}
        {step === 'category' ? (
          <View style={styles.stepSection}>
            <Text style={styles.stepHeading}>
              {profileType === 'business'
                ? 'What type of business do you provide?'
                : 'Select your portfolio category'}
            </Text>
            <>
              <View style={styles.catSearchRow}>
                  <Search size={16} color="#9CA3AF" />
                  <TextInput
                    style={styles.catSearchInput}
                    value={catSearch}
                    onChangeText={setCatSearch}
                    placeholder="Search categories..."
                    placeholderTextColor="#9CA3AF"
                  />
                  {catSearch ? (
                    <TouchableOpacity onPress={() => setCatSearch('')}>
                      <X size={16} color="#9CA3AF" />
                    </TouchableOpacity>
                  ) : null}
                </View>

                {(categories || [])
                  .filter((cat) => {
                    const q = catSearch.trim().toLowerCase();
                    if (!q) return true;
                    return (
                      cat.name.toLowerCase().includes(q) ||
                      (cat.description || '').toLowerCase().includes(q)
                    );
                  })
                  .map((cat) => (
                    <TouchableOpacity
                      key={cat.id}
                      style={styles.catRowCard}
                      onPress={() => handleSelectCategory(cat)}
                      activeOpacity={0.8}
                    >
                      <CategoryIconBadge name={cat.name} categoryKey={cat.key} />
                      <View style={{ flex: 1 }}>
                        <View style={styles.catTitleRow}>
                          <Text style={styles.catTitle}>{cat.name}</Text>
                          {cat.isCustom ? (
                            <View style={styles.customBadge}>
                              <Text style={styles.customBadgeText}>Custom</Text>
                            </View>
                          ) : null}
                        </View>
                        {cat.description ? (
                          <Text style={styles.catSub} numberOfLines={2}>
                            {cat.description}
                          </Text>
                        ) : null}
                      </View>
                      <ChevronRight size={18} color="#9CA3AF" />
                    </TouchableOpacity>
                  ))}
            </>
          </View>
        ) : null}

        {/* STEP 3: SUBCATEGORY */}
        {step === 'subcategory' && selectedCategory ? (() => {
          const catLower = `${selectedCategory.key} ${selectedCategory.name}`.toLowerCase();
          const canonicalNames = catLower.includes('shop')
            ? SHOP_CATEGORIES_45
            : catLower.includes('transport') || catLower.includes('travel')
              ? TRAVEL_TRANSPORT_CATEGORIES_40
              : catLower.includes('service')
                ? SERVICE_CATEGORIES_57
                : (selectedCategory.subcategories || []).map((s) => s.name);
          const backendSubs = selectedCategory.subcategories || [];
          const mergedOptions = Array.from(
            new Set([
              ...canonicalNames,
              ...(catLower.includes('shop') ||
              catLower.includes('service') ||
              catLower.includes('transport') ||
              catLower.includes('travel')
                ? []
                : backendSubs.map((s) => s.name)),
            ])
          );
          return (
            <View style={styles.stepSection}>
              <Text style={styles.stepHeading}>
                Select {selectedCategory.name} Category
              </Text>
              <SearchableCategoryDropdown
                label={`${selectedCategory.name} Category (${mergedOptions.length}) *`}
                placeholder={`Tap to search & select ${selectedCategory.name.toLowerCase()} category...`}
                modalTitle={`Select ${selectedCategory.name} Category`}
                options={mergedOptions}
                value={selectedSubcategory?.name || null}
                onSelect={(chosenName) => {
                  const matched = backendSubs.find(
                    (s) => s.name.toLowerCase() === chosenName.toLowerCase()
                  );
                  const subObj: DynamicSubcategoryDTO = matched || {
                    id: chosenName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
                    categoryId: selectedCategory.id,
                    key: chosenName.toLowerCase().replace(/[^a-z0-9]+/g, '_'),
                    name: chosenName,
                    description: null,
                    sortOrder: 0,
                    isCustom: false,
                    approvalStatus: 'approved',
                  };
                  handleSelectSubcategory(subObj);
                }}
              />
            </View>
          );
        })() : null}

        {/* STEP 4: DYNAMIC FORM */}
        {step === 'form' ? (
          <View style={styles.stepSection}>
            {loadingForm ? (
              <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 24 }} />
            ) : (
              <>
                <View style={styles.selectedCatBanner}>
                  <Text style={styles.selectedCatLabel}>
                    {selectedCategory?.name}
                    {selectedSubcategory ? ` → ${selectedSubcategory.name}` : ''}
                  </Text>
                  <Text style={styles.selectedFormTitle}>
                    {formDef?.title || 'Profile Details'}
                  </Text>
                </View>

                {profileType === 'business' ? (
                  <>
                    <View style={styles.card}>
                      <Text style={styles.cardHeading}>Store Front Image (Logo / Card)</Text>
                      <CircularLogoPicker
                        imageUri={frontImage}
                        accessToken={accessToken}
                        uploadFolder="business-profiles"
                        onChange={setFrontImage}
                        onError={setError}
                        label={
                          frontImage
                            ? 'Tap to change or adjust logo'
                            : 'Tap to upload business logo'
                        }
                      />
                    </View>

                    <View style={styles.card}>
                      <Text style={styles.cardHeading}>Detail Page Cover Image (Banner)</Text>
                      <TouchableOpacity
                        style={styles.coverPicker}
                        onPress={handlePickCoverImage}
                        disabled={uploadingCover}
                      >
                        {uploadingCover ? (
                          <ActivityIndicator size="small" color={COLORS.primary} />
                        ) : coverImage ? (
                          <Image
                            source={{ uri: coverImage }}
                            style={styles.coverImg}
                            resizeMode="cover"
                          />
                        ) : (
                          <View style={styles.coverPlaceholder}>
                            <ImagePlus size={24} color={COLORS.primary} />
                            <Text style={styles.coverPlaceholderText}>
                              Tap to upload detail page cover image
                            </Text>
                          </View>
                        )}
                      </TouchableOpacity>
                    </View>
                  </>
                ) : profileType === 'emergency' ? (
                  <View style={styles.card}>
                    <Text style={styles.cardHeading}>Service Cover Photo</Text>
                    <TouchableOpacity
                      style={styles.coverPicker}
                      onPress={handlePickCoverImage}
                      disabled={uploadingCover}
                    >
                      {uploadingCover ? (
                        <ActivityIndicator size="small" color={COLORS.primary} />
                      ) : coverImage ? (
                        <Image
                          source={{ uri: coverImage }}
                          style={styles.coverImg}
                          resizeMode="cover"
                        />
                      ) : (
                        <View style={styles.coverPlaceholder}>
                          <ImagePlus size={26} color={COLORS.primary} />
                        </View>
                      )}
                    </TouchableOpacity>
                  </View>
                ) : (
                  <View style={styles.card}>
                    <Text style={styles.cardHeading}>Profile Picture</Text>
                    <CircularLogoPicker
                      imageUri={coverImage}
                      accessToken={accessToken}
                      uploadFolder="portfolio-profiles"
                      onChange={setCoverImage}
                      onError={setError}
                      label={
                        coverImage
                          ? 'Tap to change or adjust profile picture'
                          : 'Tap to upload profile picture'
                      }
                    />
                  </View>
                )}

                {profileType !== 'business' ? (
                  <View style={styles.card}>
                    <Text style={styles.cardHeading}>Resume / CV (Optional)</Text>
                    <TouchableOpacity
                      style={styles.resumeBtn}
                      onPress={handlePickResume}
                      disabled={uploadingResume}
                    >
                      {uploadingResume ? (
                        <ActivityIndicator size="small" color={COLORS.primary} />
                      ) : (
                        <>
                          <FileText size={18} color={COLORS.primary} />
                          <Text style={styles.resumeBtnText}>
                            {resumeFileName || 'Upload Resume (PDF)'}
                          </Text>
                        </>
                      )}
                    </TouchableOpacity>
                  </View>
                ) : null}

                <View style={styles.card}>
                  <DynamicFormRenderer
                    fields={formDef?.fields || []}
                    values={values}
                    onChange={updateValue}
                    accessToken={accessToken}
                    uploadFolder={
                      profileType === 'business' ? 'business-profiles' : 'portfolio-profiles'
                    }
                    hideProducts={
                      profileType === 'business' &&
                      !String(selectedCategory?.key || selectedCategory?.name || '')
                        .toLowerCase()
                        .includes('shop')
                    }
                    onError={setError}
                  />
                </View>

                <TouchableOpacity
                  style={styles.primaryBtn}
                  onPress={validateAndGoPreview}
                  activeOpacity={0.85}
                >
                  <Eye size={18} color="#FFFFFF" />
                  <Text style={styles.primaryBtnText}>Preview Profile</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        ) : null}

        {/* STEP 5: COMPLETE PROFILE PREVIEW */}
        {step === 'preview' ? (
          <View style={styles.stepSection}>
            <View style={styles.previewBanner}>
              <CheckCircle2 size={18} color="#16A34A" />
              <Text style={styles.previewBannerText}>
                Review your profile card & details before publishing
              </Text>
            </View>

            {/* Public Card Preview */}
            <View style={styles.card}>
              {coverImage ||
              (Array.isArray(values.galleryImages) && values.galleryImages[0]) ? (
                <Image
                  source={{
                    uri: (coverImage || (values.galleryImages as string[])[0]) as string,
                  }}
                  style={styles.previewHeroImg}
                  resizeMode="cover"
                />
              ) : null}

              <View style={styles.previewTitleRow}>
                <View style={styles.previewAvatarFallback}>
                  {profileType === 'business' ? (
                    <Store size={24} color={COLORS.primary} />
                  ) : (
                    <User size={24} color={COLORS.primary} />
                  )}
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.previewName}>{displayName}</Text>
                  <Text style={styles.previewCat}>
                    {selectedCategory?.name}
                    {selectedSubcategory ? ` • ${selectedSubcategory.name}` : ''}
                  </Text>
                  <View style={styles.previewLocRow}>
                    <MapPin size={13} color={COLORS.primary} />
                    <Text style={styles.previewLocText}>
                      {[values.locality, values.district].filter(Boolean).join(', ')}
                    </Text>
                  </View>
                </View>
              </View>

              <Text style={styles.previewDesc}>{String(values.description || '')}</Text>

              <View style={styles.previewContactRow}>
                <Phone size={14} color={COLORS.primary} />
                <Text style={styles.previewContactText}>
                  {String(values.contactNumber || '')}
                </Text>
              </View>

              <SocialLinksDisplay
                links={
                  values.socialLinks && typeof values.socialLinks === 'object'
                    ? (values.socialLinks as Record<string, string>)
                    : null
                }
              />
            </View>

            {/* Dynamic Fields Summary */}
            <View style={styles.card}>
              <Text style={styles.cardHeading}>Submitted Details</Text>
              {(formDef?.fields || []).map((f) => {
                if (
                  ['location', 'social', 'image', 'project', 'description'].includes(f.fieldType) ||
                  ['businessName', 'fullName', 'contactNumber', 'whatsappNumber', 'projects'].includes(
                    f.fieldKey
                  )
                ) {
                  return null;
                }
                const v = values[f.fieldKey];
                const textVal = Array.isArray(v)
                  ? v.join(', ')
                  : typeof v === 'boolean'
                    ? v
                      ? 'Yes'
                      : 'No'
                    : String(v || '');
                if (!textVal.trim()) return null;
                return (
                  <View key={f.id} style={styles.summaryItem}>
                    <Text style={styles.summaryLabel}>{f.label}</Text>
                    <Text style={styles.summaryValue}>{textVal}</Text>
                  </View>
                );
              })}
            </View>

            {profileType === 'business' ? (
              <ProductsDisplay
                products={
                  Array.isArray(values.products)
                    ? (values.products as DraftProductItem[])
                    : undefined
                }
              />
            ) : (
              <ProjectsDisplay
                projects={
                  Array.isArray(values.projects)
                    ? (values.projects as ProfileProjectItem[])
                    : undefined
                }
              />
            )}

            <View style={styles.previewActionsRow}>
              <TouchableOpacity
                style={styles.secondaryBtn}
                onPress={() => setStep('form')}
              >
                <Edit3 size={16} color="#111827" />
                <Text style={styles.secondaryBtnText}>Edit</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.secondaryBtn}
                onPress={handleSaveDraft}
                disabled={savingDraft}
              >
                {savingDraft ? (
                  <ActivityIndicator size="small" color="#111827" />
                ) : (
                  <Text style={styles.secondaryBtnText}>Save Draft</Text>
                )}
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={styles.primaryBtn}
              disabled={publishingFree}
              onPress={async () => {
                setError('');
                if (profileType === 'emergency') {
                  try {
                    const id = emergencyTargetId || (await persistProfile('PENDING'));
                    setEmergencyTargetId(id);
                    setEmergencyPayOpen(true);
                  } catch (err) {
                    setError(
                      err instanceof Error ? err.message : 'Unable to prepare emergency profile.'
                    );
                  }
                  return;
                }
                try {
                  const id = createdProfileId || (await persistProfile('DRAFT'));
                  setCreatedProfileId(id);
                  setPayModalOpen(true);
                } catch (err) {
                  setError(
                    err instanceof Error ? err.message : 'Unable to prepare profile for payment.'
                  );
                }
              }}
              activeOpacity={0.85}
            >
              {publishingFree ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Text style={styles.primaryBtnText}>
                  {profileType === 'emergency'
                    ? 'Proceed to Payment & Publish'
                    : 'Proceed to Payment & Publish'}
                </Text>
              )}
            </TouchableOpacity>
          </View>
        ) : null}
      </ScrollView>

      {/* Custom Category Modal */}
      <Modal
        visible={customModalOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setCustomModalOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Create Your Own Category</Text>
              <TouchableOpacity onPress={() => setCustomModalOpen(false)}>
                <X size={20} color="#111827" />
              </TouchableOpacity>
            </View>

            <Text style={styles.modalLabel}>Category Name *</Text>
            <TextInput
              style={styles.modalInput}
              value={customCatName}
              onChangeText={setCustomCatName}
              placeholder="e.g. Interior Design, Pet Grooming"
              placeholderTextColor="#9CA3AF"
            />

            <Text style={styles.modalLabel}>Subcategory Name (Optional)</Text>
            <TextInput
              style={styles.modalInput}
              value={customSubName}
              onChangeText={setCustomSubName}
              placeholder="e.g. Modular Kitchen"
              placeholderTextColor="#9CA3AF"
            />

            <Text style={styles.modalLabel}>Short Description</Text>
            <TextInput
              style={[styles.modalInput, { minHeight: 70, textAlignVertical: 'top' }]}
              value={customDesc}
              onChangeText={setCustomDesc}
              placeholder="Briefly describe this category..."
              placeholderTextColor="#9CA3AF"
              multiline
            />

            <TouchableOpacity
              style={styles.primaryBtn}
              onPress={handleCreateCustomCategory}
              disabled={creatingCustom}
            >
              {creatingCustom ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Text style={styles.primaryBtnText}>Save & Continue</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <CategoryPaymentModal
        visible={payModalOpen}
        allowRankingOption
        pricingKey={
          profileType === 'business'
            ? resolveBusinessPricing(selectedCategory?.key || selectedCategory?.name).pricingKey
            : resolvePortfolioPricing(
                selectedCategory?.name || profileType,
                selectedSubcategory?.name
              ).pricingKey
        }
        targetType={profileType === 'business' ? 'business_profile' : 'portfolio_profile'}
        targetId={createdProfileId || undefined}
        fallbackLabel={
          profileType === 'business'
            ? resolveBusinessPricing(selectedCategory?.key || selectedCategory?.name).label
            : resolvePortfolioPricing(
                selectedCategory?.name || profileType,
                selectedSubcategory?.name
              ).label
        }
        fallbackPriceInr={
          profileType === 'business'
            ? resolveBusinessPricing(selectedCategory?.key || selectedCategory?.name).priceInr
            : resolvePortfolioPricing(
                selectedCategory?.name || profileType,
                selectedSubcategory?.name
              ).priceInr
        }
        accessToken={accessToken}
        onClose={() => setPayModalOpen(false)}
        onSuccess={() => {
          setHasLifetimeAccess(true);
          setPayModalOpen(false);
          onPublished({
            profileType,
            profileId: createdProfileId || '',
            category: selectedCategory?.key || 'services',
          });
        }}
      />

      <CategoryPaymentModal
        visible={emergencyPayOpen}
        allowRankingOption
        pricingKey={
          (selectedSubcategory?.key || selectedSubcategory?.name || '')
            .toLowerCase()
            .includes('ambulance')
            ? 'emergency_ambulance'
            : 'emergency_general'
        }
        targetType="emergency_provider"
        targetId={emergencyTargetId}
        fallbackLabel={
          (selectedSubcategory?.key || selectedSubcategory?.name || '')
            .toLowerCase()
            .includes('ambulance')
            ? 'Ambulance Profile'
            : 'Emergency Profile – General'
        }
        fallbackPriceInr={
          (selectedSubcategory?.key || selectedSubcategory?.name || '')
            .toLowerCase()
            .includes('ambulance')
            ? 155
            : 105
        }
        accessToken={accessToken}
        onClose={() => setEmergencyPayOpen(false)}
        onSuccess={() => {
          setEmergencyPayOpen(false);
          onPublished({
            profileType: 'emergency',
            profileId: emergencyTargetId || createdProfileId || '',
            category: 'emergency',
          });
        }}
      />
      <CareerHubCreateProfileModal
        visible={portfolioModalOpen}
        accessToken={accessToken}
        defaultPhone={user?.phoneNumber || ''}
        onClose={() => {
          setPortfolioModalOpen(false);
          if (initialProfileType === 'professional' || initialProfileType === 'student') {
            onBack();
          }
        }}
        onSaved={(profile) => {
          setPortfolioModalOpen(false);
          onPublished({
            profileType: 'professional',
            profileId: profile.id,
            category: profile.category,
          });
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingBottom: 14,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { fontSize: 17, fontWeight: '800', color: '#111827' },
  headerSub: { fontSize: 12, color: '#6B7280', marginTop: 1 },
  scrollContent: { padding: 16 },
  stepSection: { gap: 12 },
  stepHeading: { fontSize: 18, fontWeight: '800', color: '#111827' },
  stepDesc: { fontSize: 13.5, color: '#6B7280', marginBottom: 4 },
  typeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    ...SHADOWS.card,
  },
  typeIconWrap: {
    width: 50,
    height: 50,
    borderRadius: 14,
    backgroundColor: '#FFF7ED',
    alignItems: 'center',
    justifyContent: 'center',
  },
  typeTitle: { fontSize: 15.5, fontWeight: '800', color: '#111827' },
  typeSub: { fontSize: 12.5, color: '#6B7280', marginTop: 3, lineHeight: 18 },
  catRowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  catTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  catTitle: { fontSize: 15, fontWeight: '800', color: '#111827' },
  catSub: { fontSize: 12.5, color: '#6B7280', marginTop: 3 },
  customBadge: {
    backgroundColor: '#FFF7ED',
    borderWidth: 1,
    borderColor: '#FDBA74',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 999,
  },
  customBadgeText: { fontSize: 10, fontWeight: '800', color: COLORS.primary },
  createOwnBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 4,
    backgroundColor: '#FFF7ED',
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: COLORS.primary,
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 14,
  },
  createOwnText: { fontSize: 14, fontWeight: '800', color: COLORS.primary },
  subGrid: { gap: 8 },
  subChipCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  subChipTitle: { fontSize: 14.5, fontWeight: '700', color: '#111827' },
  selectedCatBanner: {
    backgroundColor: '#FFF7ED',
    borderWidth: 1,
    borderColor: '#FED7AA',
    borderRadius: 12,
    padding: 12,
  },
  selectedCatLabel: { fontSize: 12, fontWeight: '800', color: '#EA580C' },
  selectedFormTitle: { fontSize: 15, fontWeight: '800', color: '#111827', marginTop: 2 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 15,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  cardHeading: { fontSize: 14, fontWeight: '800', color: '#111827', marginBottom: 10 },
  coverPicker: {
    height: 150,
    borderRadius: 12,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#FDBA74',
    backgroundColor: '#FFF7ED',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  coverImg: { width: '100%', height: '100%' },
  coverPlaceholder: { alignItems: 'center', gap: 6 },
  coverPlaceholderText: { fontSize: 13, fontWeight: '700', color: COLORS.primary },
  resumeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#FDBA74',
    backgroundColor: '#FFF7ED',
    borderRadius: 10,
    padding: 12,
  },
  resumeBtnText: { fontSize: 13, fontWeight: '700', color: '#9A3412' },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    paddingVertical: 14,
  },
  primaryBtnText: { fontSize: 15, fontWeight: '800', color: '#FFFFFF' },
  secondaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 12,
    paddingVertical: 12,
  },
  secondaryBtnText: { fontSize: 14, fontWeight: '700', color: '#111827' },
  previewBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#F0FDF4',
    borderWidth: 1,
    borderColor: '#BBF7D0',
    borderRadius: 12,
    padding: 11,
  },
  previewBannerText: { fontSize: 12.5, fontWeight: '700', color: '#166534', flex: 1 },
  previewHeroImg: { width: '100%', height: 170, borderRadius: 12, marginBottom: 12 },
  previewTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 10 },
  previewAvatarFallback: {
    width: 52,
    height: 52,
    borderRadius: 14,
    backgroundColor: '#FFF7ED',
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewName: { fontSize: 17, fontWeight: '800', color: '#111827' },
  previewCat: { fontSize: 13, fontWeight: '700', color: COLORS.primary, marginTop: 2 },
  previewLocRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 3 },
  previewLocText: { fontSize: 12, color: '#6B7280', fontWeight: '600' },
  previewDesc: { fontSize: 13.5, color: '#374151', lineHeight: 20, marginBottom: 10 },
  previewContactRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  previewContactText: { fontSize: 13.5, fontWeight: '700', color: '#111827' },
  summaryItem: {
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  summaryLabel: { fontSize: 11.5, fontWeight: '700', color: '#6B7280' },
  summaryValue: { fontSize: 13.5, fontWeight: '600', color: '#111827', marginTop: 2 },
  previewActionsRow: { flexDirection: 'row', gap: 10 },
  errorBox: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 12,
    padding: 12,
  },
  errorText: { fontSize: 13, fontWeight: '600', color: '#DC2626' },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(17, 24, 39, 0.5)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    gap: 10,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  modalTitle: { fontSize: 17, fontWeight: '800', color: '#111827' },
  modalLabel: { fontSize: 13, fontWeight: '700', color: '#374151' },
  modalInput: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#111827',
    backgroundColor: '#FFFFFF',
  },
  createdBadge: {
    backgroundColor: '#F0FDF4',
    borderWidth: 1,
    borderColor: '#BBF7D0',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  createdBadgeText: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#16A34A',
  },
  catSearchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  catSearchInput: {
    flex: 1,
    fontSize: 14,
    color: '#111827',
    paddingVertical: 2,
  },
  manageSection: {
    marginTop: 10,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 10,
  },
  manageHeading: {
    fontSize: 14,
    fontWeight: '800',
    color: '#111827',
  },
  manageRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  manageTitle: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#111827',
  },
  manageSub: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
});
