import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Calendar,
  Camera,
  CheckCircle2,
  Edit3,
  ImagePlus,
  Plus,
  Trash2,
  Trophy,
  X,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ClubDTO,
  ClubPricingDTO,
  ClubTypeDTO,
  createClub,
  fetchClubById,
  fetchClubCategories,
  fetchClubPricing,
  updateClub,
} from '../api/clubApi';
import { SearchableCategoryDropdown } from '../components/SearchableCategoryDropdown';
import { useAuth } from '../context/AuthContext';
import {
  CLUB_ACTIVITY_TYPES,
  CLUB_SUPPORTED_LOCATIONS,
  CLUB_TYPE_NAMES_47,
  ClubAchievementItem,
  ClubActivityItem,
  getClubFieldsForType,
  MAX_CLUB_ACHIEVEMENTS,
  resolveClubTypeDefinition,
} from '../data/clubTypesConfig';
import { COLORS, RADIUS, SHADOWS, SPACING } from '../theme/theme';

interface ClubCreateEditScreenProps {
  editingClubId?: string;
  onBack: () => void;
  onCompleted: (club: ClubDTO) => void;
}

const TOTAL_STEPS = 7;

const STEP_TITLES: Record<number, string> = {
  1: 'Select Club Type',
  2: 'Enter Club Name',
  3: 'Club-Specific Information',
  4: 'Location & Contact Details',
  5: 'Description & Activities',
  6: 'Club Achievements',
  7: 'Upload Images & Submit',
};

function makeLocalId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export const ClubCreateEditScreen: React.FC<ClubCreateEditScreenProps> = ({
  editingClubId,
  onBack,
  onCompleted,
}) => {
  const insets = useSafeAreaInsets();
  const { customerToken: token } = useAuth();

  const [step, setStep] = useState<number>(1);
  const [loadingInit, setLoadingInit] = useState(Boolean(editingClubId));
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [clubId, setClubId] = useState<string | undefined>(editingClubId);
  const [pricing, setPricing] = useState<ClubPricingDTO>({
    planId: 'clubs',
    planName: 'Club Registration',
    amountInr: 155,
    validityDays: 365,
  });

  const [backendCategories, setBackendCategories] = useState<ClubTypeDTO[]>([]);

  // Step 1: Club Type
  const [selectedClubType, setSelectedClubType] = useState('');

  // Step 2: Club Name & Established Year
  const [clubName, setClubName] = useState('');
  const [establishedYear, setEstablishedYear] = useState('');

  // Step 3: Dynamic Club-specific Information (typeSpecific, leadership, meeting, activities)
  const [dynamicValues, setDynamicValues] = useState<Record<string, string>>({});

  // Step 4: Common Location & Contact & Social Media
  const [town, setTown] = useState<string>('Udumalpet');
  const [district, setDistrict] = useState('Tiruppur');
  const [stateName, setStateName] = useState('Tamil Nadu');
  const [pinCode, setPinCode] = useState('');
  const [address, setAddress] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [phone, setPhone] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [website, setWebsite] = useState('');
  const [instagram, setInstagram] = useState('');
  const [facebook, setFacebook] = useState('');
  const [youtube, setYoutube] = useState('');
  const [otherSocial, setOtherSocial] = useState('');

  // Step 5: Description & Separate Activities/Projects
  const [description, setDescription] = useState('');
  const [activitiesList, setActivitiesList] = useState<ClubActivityItem[]>([]);
  const [actFormOpen, setActFormOpen] = useState(false);
  const [actEditId, setActEditId] = useState<string | null>(null);
  const [actName, setActName] = useState('');
  const [actCategory, setActCategory] = useState<string>('Community Service');
  const [actDesc, setActDesc] = useState('');
  const [actDate, setActDate] = useState('');
  const [actLocation, setActLocation] = useState('');
  const [actStatus, setActStatus] = useState('Completed');
  const [actImages, setActImages] = useState<string[]>([]);

  // Step 6: Achievements (Max 5)
  const [achievements, setAchievements] = useState<ClubAchievementItem[]>([]);
  const [achFormOpen, setAchFormOpen] = useState(false);
  const [achEditId, setAchEditId] = useState<string | null>(null);
  const [achTitle, setAchTitle] = useState('');
  const [achDesc, setAchDesc] = useState('');
  const [achYear, setAchYear] = useState('');
  const [achImage, setAchImage] = useState<string | null>(null);

  // Step 7: Images
  const [logo, setLogo] = useState<string | null>(null);
  const [coverImage, setCoverImage] = useState<string | null>(null);
  const [gallery, setGallery] = useState<string[]>([]);

  useEffect(() => {
    fetchClubPricing()
      .then((res) => {
        if (res.pricing) setPricing(res.pricing);
      })
      .catch(() => {});

    fetchClubCategories()
      .then((res) => {
        setBackendCategories(res.categories || []);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!editingClubId) return;
    let active = true;
    fetchClubById(editingClubId, token)
      .then((res) => {
        if (!active) return;
        const c = res.club;
        setClubId(c.id);
        setSelectedClubType(c.requestedClubType || c.clubTypeName || '');
        setClubName(c.clubName || '');
        setEstablishedYear(c.establishedYear || '');

        const mergedDyn: Record<string, string> = {
          ...(c.typeSpecificInformation || {}),
          ...(c.leadership || {}),
          ...(c.meetingInformation || {}),
        };
        if (c.activities && !mergedDyn.mainActivities) {
          mergedDyn.mainActivities = c.activities;
        }
        if (c.membershipInfo && !mergedDyn.membershipInformation) {
          mergedDyn.membershipInformation = c.membershipInfo;
        }
        setDynamicValues(mergedDyn);

        const resolvedTown =
          CLUB_SUPPORTED_LOCATIONS.find(
            (loc) =>
              loc.toLowerCase() === (c.town || c.district || c.city || '').toLowerCase()
          ) || 'Udumalpet';
        setTown(resolvedTown);
        setDistrict(c.district || 'Tiruppur');
        setStateName(c.state || 'Tamil Nadu');
        setPinCode(c.pinCode || '');
        setAddress(c.address || '');
        setContactPerson(c.contactPerson || '');
        setPhone(c.phone || '');
        setWhatsapp(c.whatsapp || '');
        setEmail(c.email || '');
        setWebsite(c.website || '');
        setInstagram(c.socialLinks?.instagram || '');
        setFacebook(c.socialLinks?.facebook || '');
        setYoutube(c.socialLinks?.youtube || '');
        setOtherSocial(c.socialLinks?.other || '');
        setDescription(c.description || '');
        setActivitiesList(Array.isArray(c.activitiesList) ? c.activitiesList : []);
        setAchievements(
          Array.isArray(c.achievements)
            ? c.achievements.slice(0, MAX_CLUB_ACHIEVEMENTS)
            : []
        );
        setLogo(c.logo || null);
        setCoverImage(c.coverImage || null);
        setGallery(Array.isArray(c.media) ? c.media : []);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingInit(false);
      });
    return () => {
      active = false;
    };
  }, [editingClubId, token]);

  const clubTypeOptions = useMemo(() => {
    if (backendCategories.length > 0) {
      return backendCategories.map((c) => c.name);
    }
    return CLUB_TYPE_NAMES_47;
  }, [backendCategories]);

  const selectedBackendCategory = useMemo(() => {
    const target = selectedClubType.trim().toLowerCase();
    return backendCategories.find((c) => c.name.toLowerCase() === target);
  }, [backendCategories, selectedClubType]);

  const clubTypeDef = useMemo(
    () => resolveClubTypeDefinition(selectedClubType),
    [selectedClubType]
  );

  const dynamicFields = useMemo(
    () => getClubFieldsForType(selectedClubType, selectedBackendCategory?.dynamicFields),
    [selectedClubType, selectedBackendCategory]
  );

  const pickSingleImage = async (
    aspect: [number, number] | undefined,
    onPicked: (uri: string) => void
  ) => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Permission Needed', 'Please allow photo library access.');
      return;
    }
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: Boolean(aspect),
      aspect,
      quality: 0.72,
      base64: true,
    });
    if (!res.canceled && res.assets?.[0]) {
      const asset = res.assets[0];
      onPicked(
        asset.base64 ? `data:image/jpeg;base64,${asset.base64}` : asset.uri
      );
    }
  };

  const handleNext = () => {
    setErrorMsg('');
    if (step === 1) {
      if (!selectedClubType.trim()) {
        setErrorMsg('Please select a Club Type before proceeding.');
        return;
      }
    } else if (step === 2) {
      if (!clubName.trim()) {
        setErrorMsg('Please enter your official Club Name.');
        return;
      }
    } else if (step === 4) {
      if (!town.trim()) {
        setErrorMsg('Please select a supported Town / Location.');
        return;
      }
      if (!contactPerson.trim() || !phone.trim()) {
        setErrorMsg('Please enter Contact Person and Mobile Number.');
        return;
      }
    } else if (step === 5) {
      if (!description.trim()) {
        setErrorMsg('Please enter a Club Description.');
        return;
      }
    }
    setStep((s) => Math.min(TOTAL_STEPS, s + 1));
  };

  const handlePrev = () => {
    setErrorMsg('');
    if (step === 1) {
      onBack();
    } else {
      setStep((s) => Math.max(1, s - 1));
    }
  };

  const resetActivityForm = () => {
    setActFormOpen(false);
    setActEditId(null);
    setActName('');
    setActCategory('Community Service');
    setActDesc('');
    setActDate('');
    setActLocation('');
    setActStatus('Completed');
    setActImages([]);
  };

  const saveActivityItem = () => {
    if (!actName.trim()) {
      Alert.alert('Required', 'Please enter Activity / Project Name.');
      return;
    }
    const item: ClubActivityItem = {
      id: actEditId || makeLocalId(),
      name: actName.trim(),
      category: actCategory,
      description: actDesc.trim(),
      date: actDate.trim(),
      location: actLocation.trim(),
      status: actStatus.trim() || 'Completed',
      images: actImages,
    };
    setActivitiesList((prev) =>
      actEditId ? prev.map((x) => (x.id === actEditId ? item : x)) : [...prev, item]
    );
    resetActivityForm();
  };

  const resetAchievementForm = () => {
    setAchFormOpen(false);
    setAchEditId(null);
    setAchTitle('');
    setAchDesc('');
    setAchYear('');
    setAchImage(null);
  };

  const saveAchievementItem = () => {
    if (!achTitle.trim()) {
      Alert.alert('Required', 'Please enter Achievement Title.');
      return;
    }
    if (!achEditId && achievements.length >= MAX_CLUB_ACHIEVEMENTS) {
      Alert.alert(
        'Maximum Reached',
        `You can add a maximum of ${MAX_CLUB_ACHIEVEMENTS} achievements.`
      );
      return;
    }
    const item: ClubAchievementItem = {
      id: achEditId || makeLocalId(),
      title: achTitle.trim(),
      description: achDesc.trim(),
      dateOrYear: achYear.trim(),
      image: achImage,
    };
    setAchievements((prev) =>
      achEditId ? prev.map((x) => (x.id === achEditId ? item : x)) : [...prev, item]
    );
    resetAchievementForm();
  };

  const handleSubmit = async () => {
    if (!token) {
      setErrorMsg('Please sign in to register or update your club.');
      return;
    }
    if (!selectedClubType.trim() || !clubName.trim()) {
      setErrorMsg('Club Type and Club Name are required.');
      return;
    }
    if (achievements.length > MAX_CLUB_ACHIEVEMENTS) {
      setErrorMsg(`You can add a maximum of ${MAX_CLUB_ACHIEVEMENTS} achievements.`);
      return;
    }

    const typeSpecificInformation: Record<string, string> = {};
    const leadership: Record<string, string> = {};
    const meetingInformation: Record<string, string> = {};
    const activityTexts: string[] = [];

    for (const field of dynamicFields) {
      const val = (dynamicValues[field.key] || '').trim();
      if (!val) continue;
      if (field.section === 'leadership') {
        leadership[field.key] = val;
      } else if (field.section === 'meeting') {
        meetingInformation[field.key] = val;
      } else if (field.section === 'activities') {
        typeSpecificInformation[field.key] = val;
        activityTexts.push(`${field.label}: ${val}`);
      } else {
        typeSpecificInformation[field.key] = val;
      }
    }

    setSubmitting(true);
    setErrorMsg('');
    try {
      const payload = {
        clubName: clubName.trim(),
        requestedClubType: selectedClubType.trim(),
        clubType: selectedClubType.trim(),
        logo,
        coverImage,
        description: description.trim(),
        district: town,
        town,
        city: town,
        state: stateName.trim() || 'Tamil Nadu',
        pinCode: pinCode.trim(),
        address: address.trim(),
        contactPerson: contactPerson.trim(),
        phone: phone.trim(),
        whatsapp: whatsapp.trim() || phone.trim(),
        email: email.trim(),
        website: website.trim(),
        socialLinks: {
          instagram: instagram.trim(),
          facebook: facebook.trim(),
          youtube: youtube.trim(),
          other: otherSocial.trim(),
        },
        establishedYear: establishedYear.trim(),
        activities: activityTexts.join('\n'),
        membershipInfo: dynamicValues.membershipInformation?.trim() || '',
        media: gallery,
        commonInformation: {
          establishedYear: establishedYear.trim(),
          town,
          district: district.trim(),
          state: stateName.trim() || 'Tamil Nadu',
          pinCode: pinCode.trim(),
        },
        typeSpecificInformation,
        leadership,
        meetingInformation,
        achievements,
        activitiesList,
        contactInformation: {
          contactPerson: contactPerson.trim(),
          phone: phone.trim(),
          whatsapp: whatsapp.trim() || phone.trim(),
          email: email.trim(),
          website: website.trim(),
        },
      };

      let saved: ClubDTO;
      if (clubId) {
        const res = await updateClub(clubId, payload, token);
        saved = res.club;
      } else {
        const res = await createClub(payload, token);
        saved = res.club;
      }
      onCompleted(saved);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save club.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingInit) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 14) }]}>
        <TouchableOpacity onPress={handlePrev} style={styles.backBtn}>
          <ArrowLeft size={20} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>
            {clubId ? 'Edit Club Profile' : 'Register Your Club'}
          </Text>
          <Text style={styles.headerSub}>
            Step {step} of {TOTAL_STEPS}: {STEP_TITLES[step]}
          </Text>
        </View>
        {!clubId ? (
          <View style={styles.priceBadge}>
            <Text style={styles.priceBadgeText}>₹{pricing.amountInr}</Text>
          </View>
        ) : null}
      </View>

      {/* Progress Bar */}
      <View style={styles.progressTrack}>
        <View
          style={[
            styles.progressFill,
            { width: `${Math.round((step / TOTAL_STEPS) * 100)}%` },
          ]}
        />
      </View>

      <ScrollView
        contentContainerStyle={styles.body}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {errorMsg ? (
          <View style={styles.errorBanner}>
            <Text style={styles.errorBannerText}>{errorMsg}</Text>
          </View>
        ) : null}

        {/* STEP 1: Select Club Type */}
        {step === 1 ? (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Step 1: Select Club Type</Text>
            <Text style={styles.helperText}>
              Choose your exact club category first. The registration form will
              automatically adapt to your club type.
            </Text>
            <SearchableCategoryDropdown
              label="Select Club Type *"
              placeholder="Search and select club type (47 types)..."
              modalTitle="Select Club Type"
              options={clubTypeOptions}
              value={selectedClubType || null}
              onSelect={(val) => {
                setSelectedClubType(val);
                setErrorMsg('');
              }}
            />
            {selectedClubType ? (
              <View style={styles.selectedInfoBox}>
                <Award size={18} color={COLORS.primary} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.selectedInfoTitle}>{selectedClubType}</Text>
                  <Text style={styles.selectedInfoSub}>
                    Group: {clubTypeDef.groupLabel}
                  </Text>
                </View>
              </View>
            ) : null}
          </View>
        ) : null}

        {/* STEP 2: Enter Club Name */}
        {step === 2 ? (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Step 2: Club Identity</Text>
            <Text style={styles.helperText}>
              Club Type ({selectedClubType}) and Club Name are stored separately.
              Enter your official club name below.
            </Text>

            <Text style={styles.label}>Club Type</Text>
            <View style={styles.readonlyPill}>
              <Text style={styles.readonlyPillText}>{selectedClubType}</Text>
              <TouchableOpacity onPress={() => setStep(1)}>
                <Text style={styles.changeLink}>Change</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.label}>Club Name *</Text>
            <TextInput
              style={styles.input}
              value={clubName}
              onChangeText={setClubName}
              placeholder="e.g., Rotaract Club of Udumalpet"
              placeholderTextColor={COLORS.textMuted}
            />

            <Text style={styles.label}>Established Year</Text>
            <TextInput
              style={styles.input}
              value={establishedYear}
              onChangeText={setEstablishedYear}
              placeholder="e.g., 1998"
              keyboardType="numeric"
              placeholderTextColor={COLORS.textMuted}
            />
          </View>
        ) : null}

        {/* STEP 3: Dynamic Club-Specific Information */}
        {step === 3 ? (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>
              Step 3: {selectedClubType} Details
            </Text>
            <Text style={styles.helperText}>
              Fill in the details relevant to {clubName || selectedClubType}. All
              fields below are tailored to {selectedClubType} and optional where
              not applicable.
            </Text>

            {dynamicFields.map((field) => (
              <View key={field.key} style={styles.fieldGroup}>
                <Text style={styles.label}>{field.label}</Text>
                <TextInput
                  style={[styles.input, field.multiline && styles.textArea]}
                  value={dynamicValues[field.key] || ''}
                  onChangeText={(txt) =>
                    setDynamicValues((prev) => ({ ...prev, [field.key]: txt }))
                  }
                  placeholder={field.placeholder || `Enter ${field.label}`}
                  placeholderTextColor={COLORS.textMuted}
                  multiline={Boolean(field.multiline)}
                  keyboardType={field.keyboardType || 'default'}
                />
              </View>
            ))}
          </View>
        ) : null}

        {/* STEP 4: Location & Contact Details */}
        {step === 4 ? (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>
              Step 4: Location & Contact Details
            </Text>

            <Text style={styles.label}>Town / Location *</Text>
            <View style={styles.chipRow}>
              {CLUB_SUPPORTED_LOCATIONS.map((loc) => {
                const active = town.toLowerCase() === loc.toLowerCase();
                return (
                  <TouchableOpacity
                    key={loc}
                    style={[styles.chip, active && styles.chipActive]}
                    onPress={() => setTown(loc)}
                  >
                    <Text
                      style={[styles.chipText, active && styles.chipTextActive]}
                    >
                      {loc}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={styles.label}>Full Address</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={address}
              onChangeText={setAddress}
              placeholder="Street, landmark, area"
              placeholderTextColor={COLORS.textMuted}
              multiline
            />

            <View style={styles.row2}>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>District</Text>
                <TextInput
                  style={styles.input}
                  value={district}
                  onChangeText={setDistrict}
                  placeholder="Tiruppur / Dindigul / Coimbatore"
                  placeholderTextColor={COLORS.textMuted}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>PIN Code</Text>
                <TextInput
                  style={styles.input}
                  value={pinCode}
                  onChangeText={setPinCode}
                  placeholder="642126"
                  keyboardType="numeric"
                  placeholderTextColor={COLORS.textMuted}
                />
              </View>
            </View>

            <Text style={styles.label}>State</Text>
            <TextInput
              style={styles.input}
              value={stateName}
              onChangeText={setStateName}
              placeholder="Tamil Nadu"
              placeholderTextColor={COLORS.textMuted}
            />

            <Text style={styles.label}>Contact Person *</Text>
            <TextInput
              style={styles.input}
              value={contactPerson}
              onChangeText={setContactPerson}
              placeholder="Primary contact name"
              placeholderTextColor={COLORS.textMuted}
            />

            <View style={styles.row2}>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Mobile Number *</Text>
                <TextInput
                  style={styles.input}
                  value={phone}
                  onChangeText={setPhone}
                  placeholder="10-digit mobile"
                  keyboardType="phone-pad"
                  placeholderTextColor={COLORS.textMuted}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>WhatsApp Number</Text>
                <TextInput
                  style={styles.input}
                  value={whatsapp}
                  onChangeText={setWhatsapp}
                  placeholder="WhatsApp number"
                  keyboardType="phone-pad"
                  placeholderTextColor={COLORS.textMuted}
                />
              </View>
            </View>

            <Text style={styles.label}>Email Address</Text>
            <TextInput
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              placeholder="club@example.com"
              keyboardType="email-address"
              autoCapitalize="none"
              placeholderTextColor={COLORS.textMuted}
            />

            <Text style={styles.label}>Website URL</Text>
            <TextInput
              style={styles.input}
              value={website}
              onChangeText={setWebsite}
              placeholder="https://..."
              autoCapitalize="none"
              placeholderTextColor={COLORS.textMuted}
            />

            <Text style={styles.subSectionHeader}>Social Media Links</Text>
            <TextInput
              style={styles.input}
              value={instagram}
              onChangeText={setInstagram}
              placeholder="Instagram URL or @username"
              autoCapitalize="none"
              placeholderTextColor={COLORS.textMuted}
            />
            <TextInput
              style={styles.input}
              value={facebook}
              onChangeText={setFacebook}
              placeholder="Facebook URL"
              autoCapitalize="none"
              placeholderTextColor={COLORS.textMuted}
            />
            <TextInput
              style={styles.input}
              value={youtube}
              onChangeText={setYoutube}
              placeholder="YouTube Channel URL"
              autoCapitalize="none"
              placeholderTextColor={COLORS.textMuted}
            />
            <TextInput
              style={styles.input}
              value={otherSocial}
              onChangeText={setOtherSocial}
              placeholder="Other Social Media Link"
              autoCapitalize="none"
              placeholderTextColor={COLORS.textMuted}
            />
          </View>
        ) : null}

        {/* STEP 5: Description & Separate Activities/Projects */}
        {step === 5 ? (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>
              Step 5: Club Description & Activities
            </Text>

            <Text style={styles.label}>Full Club Description *</Text>
            <TextInput
              style={[styles.input, styles.textAreaLarge]}
              value={description}
              onChangeText={setDescription}
              placeholder="Describe your club's mission, vision, history, and community impact..."
              placeholderTextColor={COLORS.textMuted}
              multiline
            />

            <View style={styles.sectionHeaderRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.subSectionHeader}>
                  Activities & Projects ({activitiesList.length})
                </Text>
                <Text style={styles.helperText}>
                  Add your club&apos;s projects and events separately from achievements.
                </Text>
              </View>
              <TouchableOpacity
                style={styles.addSmallBtn}
                onPress={() => {
                  resetActivityForm();
                  setActFormOpen(true);
                }}
              >
                <Plus size={15} color="#FFFFFF" />
                <Text style={styles.addSmallBtnText}>Add Activity</Text>
              </TouchableOpacity>
            </View>

            {actFormOpen ? (
              <View style={styles.nestedForm}>
                <Text style={styles.label}>Activity / Project Name *</Text>
                <TextInput
                  style={styles.input}
                  value={actName}
                  onChangeText={setActName}
                  placeholder="e.g., Annual Blood Donation Camp"
                  placeholderTextColor={COLORS.textMuted}
                />

                <Text style={styles.label}>Activity Type</Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  style={{ marginBottom: 10 }}
                >
                  {CLUB_ACTIVITY_TYPES.map((t) => {
                    const active = actCategory === t;
                    return (
                      <TouchableOpacity
                        key={t}
                        style={[styles.chip, active && styles.chipActive]}
                        onPress={() => setActCategory(t)}
                      >
                        <Text
                          style={[
                            styles.chipText,
                            active && styles.chipTextActive,
                          ]}
                        >
                          {t}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>

                <Text style={styles.label}>Description</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  value={actDesc}
                  onChangeText={setActDesc}
                  placeholder="Details of the activity or project"
                  placeholderTextColor={COLORS.textMuted}
                  multiline
                />

                <View style={styles.row2}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.label}>Date</Text>
                    <TextInput
                      style={styles.input}
                      value={actDate}
                      onChangeText={setActDate}
                      placeholder="e.g., Oct 2025"
                      placeholderTextColor={COLORS.textMuted}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.label}>Status</Text>
                    <TextInput
                      style={styles.input}
                      value={actStatus}
                      onChangeText={setActStatus}
                      placeholder="Completed / Upcoming"
                      placeholderTextColor={COLORS.textMuted}
                    />
                  </View>
                </View>

                <Text style={styles.label}>Location</Text>
                <TextInput
                  style={styles.input}
                  value={actLocation}
                  onChangeText={setActLocation}
                  placeholder="Venue / Town"
                  placeholderTextColor={COLORS.textMuted}
                />

                <View style={styles.nestedActions}>
                  <TouchableOpacity
                    style={styles.cancelBtn}
                    onPress={resetActivityForm}
                  >
                    <Text style={styles.cancelBtnText}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.saveNestedBtn}
                    onPress={saveActivityItem}
                  >
                    <Text style={styles.saveNestedBtnText}>
                      {actEditId ? 'Update Activity' : 'Save Activity'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            ) : null}

            {activitiesList.map((item) => (
              <View key={item.id} style={styles.itemCard}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.itemTitle}>{item.name}</Text>
                  <Text style={styles.itemMeta}>
                    {[item.category, item.date, item.location, item.status]
                      .filter(Boolean)
                      .join(' • ')}
                  </Text>
                  {item.description ? (
                    <Text style={styles.itemDesc}>{item.description}</Text>
                  ) : null}
                </View>
                <View style={styles.itemActions}>
                  <TouchableOpacity
                    onPress={() => {
                      setActEditId(item.id);
                      setActName(item.name);
                      setActCategory(item.category || 'Community Service');
                      setActDesc(item.description || '');
                      setActDate(item.date || '');
                      setActLocation(item.location || '');
                      setActStatus(item.status || 'Completed');
                      setActImages(item.images || []);
                      setActFormOpen(true);
                    }}
                  >
                    <Edit3 size={16} color={COLORS.primary} />
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() =>
                      setActivitiesList((prev) =>
                        prev.filter((x) => x.id !== item.id)
                      )
                    }
                  >
                    <Trash2 size={16} color="#DC2626" />
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        ) : null}

        {/* STEP 6: Club Achievements (MAX 5) */}
        {step === 6 ? (
          <View style={styles.card}>
            <View style={styles.sectionHeaderRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.sectionTitle}>
                  Step 6: Club Achievements ({achievements.length}/
                  {MAX_CLUB_ACHIEVEMENTS})
                </Text>
                <Text style={styles.helperText}>
                  Highlight up to 5 key awards or recognitions earned by your club.
                </Text>
              </View>
              <TouchableOpacity
                disabled={achievements.length >= MAX_CLUB_ACHIEVEMENTS}
                style={[
                  styles.addSmallBtn,
                  achievements.length >= MAX_CLUB_ACHIEVEMENTS &&
                    styles.addSmallBtnDisabled,
                ]}
                onPress={() => {
                  resetAchievementForm();
                  setAchFormOpen(true);
                }}
              >
                <Plus size={15} color="#FFFFFF" />
                <Text style={styles.addSmallBtnText}>Add Achievement</Text>
              </TouchableOpacity>
            </View>

            {achievements.length >= MAX_CLUB_ACHIEVEMENTS ? (
              <View style={styles.limitNotice}>
                <Trophy size={16} color="#B45309" />
                <Text style={styles.limitNoticeText}>
                  You can add a maximum of 5 achievements.
                </Text>
              </View>
            ) : null}

            {/* Five visual achievement slots */}
            <View style={styles.slotStrip}>
              {Array.from({ length: MAX_CLUB_ACHIEVEMENTS }).map((_, idx) => {
                const filled = Boolean(achievements[idx]);
                return (
                  <View
                    key={idx}
                    style={[styles.slotPill, filled && styles.slotPillFilled]}
                  >
                    <Text
                      style={[
                        styles.slotPillText,
                        filled && styles.slotPillTextFilled,
                      ]}
                    >
                      Slot {idx + 1}
                    </Text>
                  </View>
                );
              })}
            </View>

            {achFormOpen ? (
              <View style={styles.nestedForm}>
                <Text style={styles.label}>Achievement Title *</Text>
                <TextInput
                  style={styles.input}
                  value={achTitle}
                  onChangeText={setAchTitle}
                  placeholder="e.g., Best Community Service Award"
                  placeholderTextColor={COLORS.textMuted}
                />

                <Text style={styles.label}>Achievement Date / Year</Text>
                <TextInput
                  style={styles.input}
                  value={achYear}
                  onChangeText={setAchYear}
                  placeholder="e.g., 2025"
                  placeholderTextColor={COLORS.textMuted}
                />

                <Text style={styles.label}>Achievement Description</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  value={achDesc}
                  onChangeText={setAchDesc}
                  placeholder="Brief details of this recognition"
                  placeholderTextColor={COLORS.textMuted}
                  multiline
                />

                <TouchableOpacity
                  style={styles.uploadSmallBtn}
                  onPress={() =>
                    pickSingleImage([4, 3], (uri) => setAchImage(uri))
                  }
                >
                  <ImagePlus size={16} color={COLORS.primary} />
                  <Text style={styles.uploadSmallBtnText}>
                    {achImage ? 'Change Achievement Image' : 'Upload Achievement Image (optional)'}
                  </Text>
                </TouchableOpacity>
                {achImage ? (
                  <Image source={{ uri: achImage }} style={styles.achThumb} />
                ) : null}

                <View style={styles.nestedActions}>
                  <TouchableOpacity
                    style={styles.cancelBtn}
                    onPress={resetAchievementForm}
                  >
                    <Text style={styles.cancelBtnText}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.saveNestedBtn}
                    onPress={saveAchievementItem}
                  >
                    <Text style={styles.saveNestedBtnText}>
                      {achEditId ? 'Update Achievement' : 'Save Achievement'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            ) : null}

            {achievements.map((ach, idx) => (
              <View key={ach.id} style={styles.itemCard}>
                {ach.image ? (
                  <Image source={{ uri: ach.image }} style={styles.achListThumb} />
                ) : (
                  <View style={styles.achNumberBadge}>
                    <Text style={styles.achNumberText}>{idx + 1}</Text>
                  </View>
                )}
                <View style={{ flex: 1 }}>
                  <Text style={styles.itemTitle}>{ach.title}</Text>
                  {ach.dateOrYear ? (
                    <Text style={styles.itemMeta}>
                      <Calendar size={11} color={COLORS.textMuted} />{' '}
                      {ach.dateOrYear}
                    </Text>
                  ) : null}
                  {ach.description ? (
                    <Text style={styles.itemDesc}>{ach.description}</Text>
                  ) : null}
                </View>
                <View style={styles.itemActions}>
                  <TouchableOpacity
                    onPress={() => {
                      setAchEditId(ach.id);
                      setAchTitle(ach.title);
                      setAchDesc(ach.description || '');
                      setAchYear(ach.dateOrYear || '');
                      setAchImage(ach.image || null);
                      setAchFormOpen(true);
                    }}
                  >
                    <Edit3 size={16} color={COLORS.primary} />
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() =>
                      setAchievements((prev) =>
                        prev.filter((x) => x.id !== ach.id)
                      )
                    }
                  >
                    <Trash2 size={16} color="#DC2626" />
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        ) : null}

        {/* STEP 7: Upload Images & Submit */}
        {step === 7 ? (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>
              Step 7: Upload Images & Submit
            </Text>

            {/* Circular Club Logo */}
            <Text style={styles.label}>Club Logo</Text>
            <View style={styles.logoUploadRow}>
              <TouchableOpacity
                style={styles.circularLogoFrame}
                onPress={() => pickSingleImage([1, 1], (uri) => setLogo(uri))}
              >
                {logo ? (
                  <Image source={{ uri: logo }} style={styles.circularLogoImg} />
                ) : (
                  <Camera size={28} color={COLORS.primary} />
                )}
              </TouchableOpacity>
              <View style={{ flex: 1 }}>
                <Text style={styles.helperText}>
                  Tap the circle to upload or change your club logo.
                </Text>
                {logo ? (
                  <TouchableOpacity onPress={() => setLogo(null)}>
                    <Text style={{ color: '#DC2626', fontWeight: '700', fontSize: 12 }}>
                      Remove Logo
                    </Text>
                  </TouchableOpacity>
                ) : null}
              </View>
            </View>

            {/* Club Cover Image */}
            <Text style={styles.label}>Club Cover Image</Text>
            <TouchableOpacity
              style={styles.coverBox}
              onPress={() =>
                pickSingleImage([16, 9], (uri) => setCoverImage(uri))
              }
            >
              {coverImage ? (
                <Image source={{ uri: coverImage }} style={styles.coverImg} />
              ) : (
                <View style={styles.coverPlaceholder}>
                  <ImagePlus size={24} color={COLORS.primary} />
                  <Text style={styles.uploadSmallBtnText}>
                    Tap to Upload Cover Image
                  </Text>
                </View>
              )}
            </TouchableOpacity>

            {/* Club Gallery */}
            <View style={styles.sectionHeaderRow}>
              <Text style={styles.label}>Club Gallery ({gallery.length})</Text>
              <TouchableOpacity
                style={styles.addSmallBtn}
                onPress={() =>
                  pickSingleImage([4, 3], (uri) =>
                    setGallery((prev) => [...prev, uri])
                  )
                }
              >
                <Plus size={14} color="#FFFFFF" />
                <Text style={styles.addSmallBtnText}>Add Photo</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.galleryGrid}>
              {gallery.map((uri, idx) => (
                <View key={`${idx}-${uri.slice(0, 16)}`} style={styles.galleryItem}>
                  <Image source={{ uri }} style={styles.galleryImg} />
                  <TouchableOpacity
                    style={styles.removeGalleryBtn}
                    onPress={() =>
                      setGallery((prev) => prev.filter((_, i) => i !== idx))
                    }
                  >
                    <X size={12} color="#FFFFFF" />
                  </TouchableOpacity>
                </View>
              ))}
            </View>

            {/* Summary */}
            <View style={styles.summaryBox}>
              <Text style={styles.summaryTitle}>Registration Summary</Text>
              <Text style={styles.summaryLine}>Club Type: {selectedClubType}</Text>
              <Text style={styles.summaryLine}>Club Name: {clubName}</Text>
              <Text style={styles.summaryLine}>Town: {town}</Text>
              <Text style={styles.summaryLine}>
                Activities: {activitiesList.length} • Achievements:{' '}
                {achievements.length}/{MAX_CLUB_ACHIEVEMENTS}
              </Text>
            </View>
          </View>
        ) : null}
      </ScrollView>

      {/* Bottom Footer Actions */}
      <View
        style={[
          styles.footer,
          { paddingBottom: Math.max(insets.bottom, 14) },
        ]}
      >
        <TouchableOpacity style={styles.prevBtn} onPress={handlePrev}>
          <Text style={styles.prevBtnText}>
            {step === 1 ? 'Cancel' : 'Previous'}
          </Text>
        </TouchableOpacity>

        {step < TOTAL_STEPS ? (
          <TouchableOpacity style={styles.nextBtn} onPress={handleNext}>
            <Text style={styles.nextBtnText}>Next</Text>
            <ArrowRight size={16} color="#FFFFFF" />
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={[styles.nextBtn, submitting && { opacity: 0.65 }]}
            disabled={submitting}
            onPress={handleSubmit}
          >
            {submitting ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <>
                <CheckCircle2 size={16} color="#FFFFFF" />
                <Text style={styles.nextBtnText}>
                  {clubId ? 'Save Club Profile' : 'Submit Club'}
                </Text>
              </>
            )}
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: SPACING.md,
    paddingBottom: 12,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { fontSize: 17, fontWeight: '800', color: COLORS.textPrimary },
  headerSub: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  priceBadge: {
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
  },
  priceBadgeText: { fontSize: 12, fontWeight: '800', color: COLORS.primary },
  progressTrack: { height: 4, backgroundColor: COLORS.border },
  progressFill: { height: 4, backgroundColor: COLORS.primary },
  body: { padding: SPACING.md, paddingBottom: 32, gap: 14 },
  errorBanner: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: RADIUS.md,
    padding: 12,
  },
  errorBannerText: { color: '#B91C1C', fontSize: 13, fontWeight: '600' },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    ...SHADOWS.card,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginBottom: 6,
  },
  subSectionHeader: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginTop: 8,
    marginBottom: 6,
  },
  helperText: {
    fontSize: 12.5,
    color: COLORS.textSecondary,
    lineHeight: 18,
    marginBottom: 12,
  },
  selectedInfoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 12,
    padding: 12,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primaryLight,
  },
  selectedInfoTitle: { fontSize: 14, fontWeight: '800', color: COLORS.textPrimary },
  selectedInfoSub: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  readonlyPill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 12,
  },
  readonlyPillText: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary },
  changeLink: { fontSize: 13, fontWeight: '700', color: COLORS.primary },
  fieldGroup: { marginBottom: 4 },
  label: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 6,
    marginTop: 4,
  },
  input: {
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: COLORS.textPrimary,
    marginBottom: 10,
  },
  textArea: { minHeight: 82, textAlignVertical: 'top' },
  textAreaLarge: { minHeight: 115, textAlignVertical: 'top' },
  row2: { flexDirection: 'row', gap: 10 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginRight: 6,
  },
  chipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  chipText: { fontSize: 12.5, fontWeight: '700', color: COLORS.textPrimary },
  chipTextActive: { color: '#FFFFFF' },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginTop: 6,
    marginBottom: 10,
  },
  addSmallBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
  },
  addSmallBtnDisabled: { backgroundColor: '#94A3B8' },
  addSmallBtnText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  limitNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FEF3C7',
    borderColor: '#FDE68A',
    borderWidth: 1,
    borderRadius: RADIUS.md,
    padding: 10,
    marginBottom: 10,
  },
  limitNoticeText: { fontSize: 12.5, fontWeight: '700', color: '#92400E', flex: 1 },
  slotStrip: { flexDirection: 'row', gap: 6, marginBottom: 12, flexWrap: 'wrap' },
  slotPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  slotPillFilled: {
    backgroundColor: COLORS.primaryLight,
    borderColor: COLORS.primary,
  },
  slotPillText: { fontSize: 11, fontWeight: '700', color: COLORS.textMuted },
  slotPillTextFilled: { color: COLORS.primary },
  nestedForm: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: 12,
    marginBottom: 12,
  },
  nestedActions: { flexDirection: 'row', gap: 10, marginTop: 8 },
  cancelBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  cancelBtnText: { fontWeight: '700', color: COLORS.textSecondary },
  saveNestedBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
  },
  saveNestedBtnText: { fontWeight: '700', color: '#FFFFFF' },
  itemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 10,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    marginBottom: 8,
  },
  itemTitle: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary },
  itemMeta: { fontSize: 11.5, color: COLORS.textSecondary, marginTop: 2 },
  itemDesc: { fontSize: 12.5, color: COLORS.textSecondary, marginTop: 4 },
  itemActions: { flexDirection: 'row', gap: 12, paddingLeft: 4 },
  uploadSmallBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 10,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.primary,
    borderStyle: 'dashed',
    justifyContent: 'center',
    marginBottom: 8,
  },
  uploadSmallBtnText: { fontSize: 12.5, fontWeight: '700', color: COLORS.primary },
  achThumb: { width: '100%', height: 120, borderRadius: RADIUS.md, marginBottom: 8 },
  achListThumb: { width: 44, height: 44, borderRadius: 8 },
  achNumberBadge: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  achNumberText: { fontSize: 13, fontWeight: '800', color: COLORS.primary },
  logoUploadRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 14,
  },
  circularLogoFrame: {
    width: 84,
    height: 84,
    borderRadius: 42,
    borderWidth: 2,
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  circularLogoImg: { width: '100%', height: '100%', resizeMode: 'cover' },
  coverBox: {
    height: 150,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.background,
    overflow: 'hidden',
    marginBottom: 14,
  },
  coverImg: { width: '100%', height: '100%', resizeMode: 'cover' },
  coverPlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  galleryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 14 },
  galleryItem: { width: 88, height: 88, borderRadius: RADIUS.md, overflow: 'hidden' },
  galleryImg: { width: '100%', height: '100%', resizeMode: 'cover' },
  removeGalleryBtn: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: 'rgba(0,0,0,0.65)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryBox: {
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.md,
    padding: 12,
    gap: 4,
  },
  summaryTitle: { fontSize: 13.5, fontWeight: '800', color: COLORS.textPrimary },
  summaryLine: { fontSize: 12.5, color: COLORS.textSecondary },
  footer: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: SPACING.md,
    paddingTop: 12,
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  prevBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  prevBtnText: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary },
  nextBtn: {
    flex: 1.5,
    flexDirection: 'row',
    gap: 6,
    paddingVertical: 13,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nextBtnText: { fontSize: 14, fontWeight: '800', color: '#FFFFFF' },
});
