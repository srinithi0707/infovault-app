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
  Calendar,
  Camera,
  CheckCircle2,
  Edit3,
  GraduationCap,
  ImagePlus,
  Plus,
  Trash2,
  Trophy,
  X,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  createEducationInstitutionApi,
  EducationInstitutionDTO,
  fetchEducationInstitutionById,
  updateEducationInstitutionApi,
} from '../api/eduAccomApi';
import { SearchableCategoryDropdown } from '../components/SearchableCategoryDropdown';
import { useAuth } from '../context/AuthContext';
import {
  EDUCATION_INSTITUTION_TYPES,
  EDUCATION_SUPPORTED_LOCATIONS,
  EducationInstitutionTypeKey,
  getEducationFieldsForType,
  InstitutionAchievementItem,
  MAX_INSTITUTION_ACHIEVEMENTS,
  resolveEducationTypeKey,
} from '../data/educationCategoriesConfig';
import { COLORS, RADIUS, SHADOWS, SPACING } from '../theme/theme';

interface EducationCreateEditScreenProps {
  editingId?: string;
  initialTypeKey?: EducationInstitutionTypeKey;
  onBack: () => void;
  onCompleted: (inst: EducationInstitutionDTO) => void;
}

const TOTAL_STEPS = 5;

const STEP_LABELS: Record<number, string> = {
  1: 'Select Institution Type & Subcategory',
  2: 'Common & Contact Details',
  3: 'Institution-Specific Information',
  4: 'Institution Achievements (Max 5)',
  5: 'Upload Images & Submit',
};

function makeLocalId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export const EducationCreateEditScreen: React.FC<
  EducationCreateEditScreenProps
> = ({ editingId, initialTypeKey, onBack, onCompleted }) => {
  const insets = useSafeAreaInsets();
  const { customerToken: token } = useAuth();

  const [step, setStep] = useState(1);
  const [loadingInit, setLoadingInit] = useState(Boolean(editingId));
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Step 1
  const [typeKey, setTypeKey] = useState<EducationInstitutionTypeKey>(
    initialTypeKey || 'schools'
  );
  const [subcategory, setSubcategory] = useState('');

  // Step 2: Common & Contact
  const [institutionName, setInstitutionName] = useState('');
  const [establishedYear, setEstablishedYear] = useState('');
  const [description, setDescription] = useState('');
  const [town, setTown] = useState<string>('Udumalpet');
  const [district, setDistrict] = useState('Tiruppur');
  const [stateName, setStateName] = useState('Tamil Nadu');
  const [pinCode, setPinCode] = useState('');
  const [address, setAddress] = useState('');
  const [googleMapsLocation, setGoogleMapsLocation] = useState('');
  const [phone, setPhone] = useState('');
  const [altPhone, setAltPhone] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [website, setWebsite] = useState('');
  const [instagram, setInstagram] = useState('');
  const [facebook, setFacebook] = useState('');
  const [youtube, setYoutube] = useState('');
  const [otherSocial, setOtherSocial] = useState('');

  // Step 3: Specific Fields & Courses
  const [specificValues, setSpecificValues] = useState<Record<string, string>>({});
  const [coursesRaw, setCoursesRaw] = useState('');

  // Step 4: Achievements (Max 5)
  const [achievements, setAchievements] = useState<InstitutionAchievementItem[]>(
    []
  );
  const [achFormOpen, setAchFormOpen] = useState(false);
  const [achEditId, setAchEditId] = useState<string | null>(null);
  const [achTitle, setAchTitle] = useState('');
  const [achDesc, setAchDesc] = useState('');
  const [achYear, setAchYear] = useState('');
  const [achImage, setAchImage] = useState<string | null>(null);

  // Step 5: Images
  const [logo, setLogo] = useState<string | null>(null);
  const [coverImage, setCoverImage] = useState<string | null>(null);
  const [gallery, setGallery] = useState<string[]>([]);

  useEffect(() => {
    if (!editingId) return;
    let active = true;
    fetchEducationInstitutionById(editingId)
      .then((res) => {
        if (!active) return;
        const inst = res.institution;
        setTypeKey(resolveEducationTypeKey(inst.institutionType));
        setSubcategory(inst.institutionSubcategory || '');
        setInstitutionName(inst.institutionName || '');
        setEstablishedYear(inst.establishedYear || '');
        setDescription(inst.description || '');
        setTown(inst.town || 'Udumalpet');
        setDistrict(inst.district || 'Tiruppur');
        setStateName(inst.state || 'Tamil Nadu');
        setPinCode(inst.pinCode || '');
        setAddress(inst.address || '');
        setGoogleMapsLocation(inst.googleMapsLocation || '');
        setPhone(inst.contactInformation?.phone || '');
        setAltPhone(inst.contactInformation?.altPhone || '');
        setWhatsapp(inst.contactInformation?.whatsapp || '');
        setEmail(inst.contactInformation?.email || '');
        setWebsite(inst.contactInformation?.website || '');
        setInstagram(inst.socialMedia?.instagram || '');
        setFacebook(inst.socialMedia?.facebook || '');
        setYoutube(inst.socialMedia?.youtube || '');
        setOtherSocial(inst.socialMedia?.other || '');
        setSpecificValues({
          ...(inst.institutionSpecificInformation || {}),
          ...(inst.facilities || {}),
        });
        setCoursesRaw((inst.courses || []).join(', '));
        setAchievements(
          (inst.achievements || []).slice(0, MAX_INSTITUTION_ACHIEVEMENTS)
        );
        setLogo(inst.logo || null);
        setCoverImage(inst.coverImage || null);
        setGallery(inst.gallery || []);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingInit(false);
      });
    return () => {
      active = false;
    };
  }, [editingId]);

  const currentTypeDef = useMemo(
    () =>
      EDUCATION_INSTITUTION_TYPES.find((t) => t.key === typeKey) ||
      EDUCATION_INSTITUTION_TYPES[0],
    [typeKey]
  );

  const dynamicFields = useMemo(
    () => getEducationFieldsForType(typeKey),
    [typeKey]
  );

  const pickImage = async (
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
      const a = res.assets[0];
      onPicked(a.base64 ? `data:image/jpeg;base64,${a.base64}` : a.uri);
    }
  };

  const handleNext = () => {
    setErrorMsg('');
    if (step === 1) {
      if (!subcategory.trim()) {
        setErrorMsg('Please select an institution subcategory.');
        return;
      }
    } else if (step === 2) {
      if (!institutionName.trim() || !phone.trim() || !description.trim()) {
        setErrorMsg(
          'Please enter Institution Name, Contact Number, and Description.'
        );
        return;
      }
    }
    setStep((s) => Math.min(TOTAL_STEPS, s + 1));
  };

  const handlePrev = () => {
    setErrorMsg('');
    if (step === 1) onBack();
    else setStep((s) => Math.max(1, s - 1));
  };

  const resetAchForm = () => {
    setAchFormOpen(false);
    setAchEditId(null);
    setAchTitle('');
    setAchDesc('');
    setAchYear('');
    setAchImage(null);
  };

  const saveAchItem = () => {
    if (!achTitle.trim()) {
      Alert.alert('Required', 'Please enter Achievement Title.');
      return;
    }
    if (!achEditId && achievements.length >= MAX_INSTITUTION_ACHIEVEMENTS) {
      Alert.alert(
        'Maximum Reached',
        `You can add a maximum of ${MAX_INSTITUTION_ACHIEVEMENTS} achievements.`
      );
      return;
    }
    const item: InstitutionAchievementItem = {
      id: achEditId || makeLocalId(),
      title: achTitle.trim(),
      description: achDesc.trim(),
      dateOrYear: achYear.trim(),
      image: achImage,
    };
    setAchievements((prev) =>
      achEditId ? prev.map((x) => (x.id === achEditId ? item : x)) : [...prev, item]
    );
    resetAchForm();
  };

  const handleSubmit = async () => {
    if (!token) {
      setErrorMsg('Please sign in to register your institution.');
      return;
    }
    if (achievements.length > MAX_INSTITUTION_ACHIEVEMENTS) {
      setErrorMsg(
        `You can add a maximum of ${MAX_INSTITUTION_ACHIEVEMENTS} achievements.`
      );
      return;
    }

    const institutionSpecificInformation: Record<string, string> = {};
    const facilities: Record<string, string> = {};
    for (const f of dynamicFields) {
      const val = (specificValues[f.key] || '').trim();
      if (!val) continue;
      if (f.section === 'facilities') {
        facilities[f.key] = val;
      } else {
        institutionSpecificInformation[f.key] = val;
      }
    }

    const courses = coursesRaw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    setSubmitting(true);
    setErrorMsg('');
    try {
      const payload = {
        institutionType: currentTypeDef.label,
        institutionSubcategory: subcategory,
        institutionName: institutionName.trim(),
        logo,
        coverImage,
        establishedYear: establishedYear.trim(),
        description: description.trim(),
        address: address.trim(),
        town,
        district: district.trim() || town,
        state: stateName.trim() || 'Tamil Nadu',
        pinCode: pinCode.trim(),
        googleMapsLocation: googleMapsLocation.trim(),
        commonInformation: {
          establishedYear: establishedYear.trim(),
          town,
          district: district.trim(),
          state: stateName.trim(),
          pinCode: pinCode.trim(),
        },
        institutionSpecificInformation,
        courses,
        facilities,
        achievements,
        gallery,
        contactInformation: {
          phone: phone.trim(),
          altPhone: altPhone.trim(),
          whatsapp: whatsapp.trim() || phone.trim(),
          email: email.trim(),
          website: website.trim(),
        },
        socialMedia: {
          instagram: instagram.trim(),
          facebook: facebook.trim(),
          youtube: youtube.trim(),
          other: otherSocial.trim(),
        },
      };

      const res = editingId
        ? await updateEducationInstitutionApi(editingId, payload, token)
        : await createEducationInstitutionApi(payload, token);
      onCompleted(res.institution);
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Failed to save institution.'
      );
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
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 14) }]}>
        <TouchableOpacity onPress={handlePrev} style={styles.backBtn}>
          <ArrowLeft size={20} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>
            {editingId ? 'Edit Institution' : 'Register Educational Institution'}
          </Text>
          <Text style={styles.headerSub}>
            Step {step} of {TOTAL_STEPS}: {STEP_LABELS[step]}
          </Text>
        </View>
      </View>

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
      >
        {errorMsg ? (
          <View style={styles.errorBanner}>
            <Text style={styles.errorBannerText}>{errorMsg}</Text>
          </View>
        ) : null}

        {step === 1 ? (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>1. Select Institution Type</Text>
            <View style={styles.typeGrid}>
              {EDUCATION_INSTITUTION_TYPES.map((t) => {
                const active = t.key === typeKey;
                return (
                  <TouchableOpacity
                    key={t.key}
                    style={[styles.typeCard, active && styles.typeCardActive]}
                    onPress={() => {
                      setTypeKey(t.key);
                      setSubcategory('');
                    }}
                  >
                    <GraduationCap
                      size={18}
                      color={active ? '#FFFFFF' : COLORS.primary}
                    />
                    <Text
                      style={[
                        styles.typeCardTitle,
                        active && styles.typeCardTitleActive,
                      ]}
                    >
                      {t.label}
                    </Text>
                    <Text
                      style={[
                        styles.typeCardSub,
                        active && { color: '#FFF7ED' },
                      ]}
                      numberOfLines={2}
                    >
                      {t.subtitle}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <View style={{ marginTop: 14 }}>
              <SearchableCategoryDropdown
                label={`Select ${currentTypeDef.label} Subcategory (${currentTypeDef.subcategories.length}) *`}
                placeholder={`Search & select ${currentTypeDef.label.toLowerCase()}...`}
                modalTitle={currentTypeDef.label}
                options={currentTypeDef.subcategories}
                value={subcategory || null}
                onSelect={(val) => {
                  setSubcategory(val);
                  setErrorMsg('');
                }}
              />
            </View>
          </View>
        ) : null}

        {step === 2 ? (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>2. Common & Contact Details</Text>
            <Text style={styles.helperText}>
              {currentTypeDef.label} • {subcategory}
            </Text>

            <Text style={styles.label}>Institution Name *</Text>
            <TextInput
              style={styles.input}
              value={institutionName}
              onChangeText={setInstitutionName}
              placeholder="Official school / college / academy name"
              placeholderTextColor={COLORS.textMuted}
            />

            <Text style={styles.label}>Established Year</Text>
            <TextInput
              style={styles.input}
              value={establishedYear}
              onChangeText={setEstablishedYear}
              placeholder="e.g., 1995"
              keyboardType="numeric"
              placeholderTextColor={COLORS.textMuted}
            />

            <Text style={styles.label}>Full Institution Description *</Text>
            <TextInput
              style={[styles.input, styles.textAreaLarge]}
              value={description}
              onChangeText={setDescription}
              placeholder="About the institution, vision, teaching quality..."
              placeholderTextColor={COLORS.textMuted}
              multiline
            />

            <Text style={styles.label}>Town / Location *</Text>
            <View style={styles.chipRow}>
              {EDUCATION_SUPPORTED_LOCATIONS.map((loc) => {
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
              placeholder="Door no., street, landmark"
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
                  placeholder="Tiruppur"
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

            <Text style={styles.label}>Google Maps Location URL</Text>
            <TextInput
              style={styles.input}
              value={googleMapsLocation}
              onChangeText={setGoogleMapsLocation}
              placeholder="https://maps.google.com/..."
              autoCapitalize="none"
              placeholderTextColor={COLORS.textMuted}
            />

            <View style={styles.row2}>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Contact Number *</Text>
                <TextInput
                  style={styles.input}
                  value={phone}
                  onChangeText={setPhone}
                  placeholder="Primary phone"
                  keyboardType="phone-pad"
                  placeholderTextColor={COLORS.textMuted}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Alternative Number</Text>
                <TextInput
                  style={styles.input}
                  value={altPhone}
                  onChangeText={setAltPhone}
                  placeholder="Secondary phone"
                  keyboardType="phone-pad"
                  placeholderTextColor={COLORS.textMuted}
                />
              </View>
            </View>

            <View style={styles.row2}>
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
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Official Email</Text>
                <TextInput
                  style={styles.input}
                  value={email}
                  onChangeText={setEmail}
                  placeholder="info@institution.edu"
                  autoCapitalize="none"
                  keyboardType="email-address"
                  placeholderTextColor={COLORS.textMuted}
                />
              </View>
            </View>

            <Text style={styles.label}>Official Website</Text>
            <TextInput
              style={styles.input}
              value={website}
              onChangeText={setWebsite}
              placeholder="https://..."
              autoCapitalize="none"
              placeholderTextColor={COLORS.textMuted}
            />

            <Text style={styles.subHeader}>Social Media Links</Text>
            <TextInput
              style={styles.input}
              value={instagram}
              onChangeText={setInstagram}
              placeholder="Instagram Link"
              autoCapitalize="none"
              placeholderTextColor={COLORS.textMuted}
            />
            <TextInput
              style={styles.input}
              value={facebook}
              onChangeText={setFacebook}
              placeholder="Facebook Link"
              autoCapitalize="none"
              placeholderTextColor={COLORS.textMuted}
            />
            <TextInput
              style={styles.input}
              value={youtube}
              onChangeText={setYoutube}
              placeholder="YouTube Link"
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

        {step === 3 ? (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>
              3. {currentTypeDef.label} Information
            </Text>
            <Text style={styles.helperText}>
              Fill only the fields that apply to your institution.
            </Text>

            <Text style={styles.label}>
              Quick Courses / Subjects List (comma separated)
            </Text>
            <TextInput
              style={styles.input}
              value={coursesRaw}
              onChangeText={setCoursesRaw}
              placeholder="e.g., LKG-12th, B.E CSE, NEET Crash Course"
              placeholderTextColor={COLORS.textMuted}
            />

            {dynamicFields.map((f) => (
              <View key={f.key}>
                <Text style={styles.label}>{f.label}</Text>
                <TextInput
                  style={[styles.input, f.multiline && styles.textArea]}
                  value={specificValues[f.key] || ''}
                  onChangeText={(txt) =>
                    setSpecificValues((prev) => ({ ...prev, [f.key]: txt }))
                  }
                  placeholder={f.placeholder || `Enter ${f.label}`}
                  placeholderTextColor={COLORS.textMuted}
                  multiline={Boolean(f.multiline)}
                  keyboardType={f.keyboardType || 'default'}
                />
              </View>
            ))}
          </View>
        ) : null}

        {step === 4 ? (
          <View style={styles.card}>
            <View style={styles.sectionHeaderRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.sectionTitle}>
                  Institution Achievements ({achievements.length}/
                  {MAX_INSTITUTION_ACHIEVEMENTS})
                </Text>
                <Text style={styles.helperText}>
                  Add up to 5 verified awards, board ranks, or recognitions.
                </Text>
              </View>
              <TouchableOpacity
                disabled={achievements.length >= MAX_INSTITUTION_ACHIEVEMENTS}
                style={[
                  styles.addSmallBtn,
                  achievements.length >= MAX_INSTITUTION_ACHIEVEMENTS &&
                    styles.addSmallBtnDisabled,
                ]}
                onPress={() => {
                  resetAchForm();
                  setAchFormOpen(true);
                }}
              >
                <Plus size={15} color="#FFFFFF" />
                <Text style={styles.addSmallBtnText}>Add Achievement</Text>
              </TouchableOpacity>
            </View>

            {achievements.length >= MAX_INSTITUTION_ACHIEVEMENTS ? (
              <View style={styles.limitNotice}>
                <Trophy size={16} color="#B45309" />
                <Text style={styles.limitNoticeText}>
                  You can add a maximum of 5 achievements.
                </Text>
              </View>
            ) : null}

            {achFormOpen ? (
              <View style={styles.nestedForm}>
                <Text style={styles.label}>Achievement Title *</Text>
                <TextInput
                  style={styles.input}
                  value={achTitle}
                  onChangeText={setAchTitle}
                  placeholder="e.g., 100% Board Exam Result"
                  placeholderTextColor={COLORS.textMuted}
                />

                <Text style={styles.label}>Achievement Year / Date</Text>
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
                  placeholder="Details of the achievement"
                  placeholderTextColor={COLORS.textMuted}
                  multiline
                />

                <TouchableOpacity
                  style={styles.uploadSmallBtn}
                  onPress={() => pickImage([4, 3], (uri) => setAchImage(uri))}
                >
                  <ImagePlus size={16} color={COLORS.primary} />
                  <Text style={styles.uploadSmallBtnText}>
                    {achImage
                      ? 'Change Achievement Image'
                      : 'Upload Achievement Image (optional)'}
                  </Text>
                </TouchableOpacity>
                {achImage ? (
                  <Image source={{ uri: achImage }} style={styles.achThumb} />
                ) : null}

                <View style={styles.nestedActions}>
                  <TouchableOpacity
                    style={styles.cancelBtn}
                    onPress={resetAchForm}
                  >
                    <Text style={styles.cancelBtnText}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.saveNestedBtn}
                    onPress={saveAchItem}
                  >
                    <Text style={styles.saveNestedBtnText}>
                      {achEditId ? 'Update' : 'Save Achievement'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            ) : null}

            {achievements.map((ach, idx) => (
              <View key={ach.id} style={styles.itemCard}>
                {ach.image ? (
                  <Image
                    source={{ uri: ach.image }}
                    style={styles.achListThumb}
                  />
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

        {step === 5 ? (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>5. Upload Images & Submit</Text>

            <Text style={styles.label}>Institution Logo</Text>
            <View style={styles.logoUploadRow}>
              <TouchableOpacity
                style={styles.circularLogoFrame}
                onPress={() => pickImage([1, 1], (uri) => setLogo(uri))}
              >
                {logo ? (
                  <Image source={{ uri: logo }} style={styles.circularLogoImg} />
                ) : (
                  <Camera size={28} color={COLORS.primary} />
                )}
              </TouchableOpacity>
              <Text style={[styles.helperText, { flex: 1 }]}>
                Tap to upload your institution&apos;s official logo.
              </Text>
            </View>

            <Text style={styles.label}>Institution Cover Image</Text>
            <TouchableOpacity
              style={styles.coverBox}
              onPress={() => pickImage([16, 9], (uri) => setCoverImage(uri))}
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

            <View style={styles.sectionHeaderRow}>
              <Text style={styles.label}>Gallery Images ({gallery.length})</Text>
              <TouchableOpacity
                style={styles.addSmallBtn}
                onPress={() =>
                  pickImage([4, 3], (uri) => setGallery((p) => [...p, uri]))
                }
              >
                <Plus size={14} color="#FFFFFF" />
                <Text style={styles.addSmallBtnText}>Add Photo</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.galleryGrid}>
              {gallery.map((uri, idx) => (
                <View key={idx} style={styles.galleryItem}>
                  <Image source={{ uri }} style={styles.galleryImg} />
                  <TouchableOpacity
                    style={styles.removeGalleryBtn}
                    onPress={() =>
                      setGallery((p) => p.filter((_, i) => i !== idx))
                    }
                  >
                    <X size={12} color="#FFFFFF" />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          </View>
        ) : null}
      </ScrollView>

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
                  {editingId ? 'Save Institution' : 'Publish Institution'}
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
  subHeader: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginTop: 8,
    marginBottom: 6,
  },
  helperText: { fontSize: 12.5, color: COLORS.textSecondary, marginBottom: 10 },
  typeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  typeCard: {
    width: '48%',
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.md,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 4,
  },
  typeCardActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  typeCardTitle: { fontSize: 13.5, fontWeight: '800', color: COLORS.textPrimary },
  typeCardTitleActive: { color: '#FFFFFF' },
  typeCardSub: { fontSize: 11, color: COLORS.textSecondary },
  label: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 5,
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
  textArea: { minHeight: 80, textAlignVertical: 'top' },
  textAreaLarge: { minHeight: 110, textAlignVertical: 'top' },
  row2: { flexDirection: 'row', gap: 10 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText: { fontSize: 12.5, fontWeight: '700', color: COLORS.textPrimary },
  chipTextActive: { color: '#FFFFFF' },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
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
    marginBottom: 8,
  },
  itemTitle: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary },
  itemMeta: { fontSize: 11.5, color: COLORS.textSecondary, marginTop: 2 },
  itemDesc: { fontSize: 12.5, color: COLORS.textSecondary, marginTop: 4 },
  itemActions: { flexDirection: 'row', gap: 12 },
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
  galleryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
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
