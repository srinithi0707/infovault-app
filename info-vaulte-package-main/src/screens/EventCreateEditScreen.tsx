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
  Camera,
  CheckCircle2,
  ImagePlus,
  Plus,
  X,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  createEventProviderApi,
  EventProviderDTO,
  fetchEventProviderById,
  updateEventProviderApi,
} from '../api/eventsRealEstateApi';
import { SearchableCategoryDropdown } from '../components/SearchableCategoryDropdown';
import { useAuth } from '../context/AuthContext';
import {
  EVENT_FIELD_SCHEMAS,
  EVENT_GROUPS,
  EVENT_SUPPORTED_LOCATIONS,
  EventGroupKey,
  resolveEventGroupKey,
} from '../data/eventsCategoriesConfig';
import { COLORS, RADIUS, SHADOWS, SPACING } from '../theme/theme';

interface EventCreateEditScreenProps {
  editingId?: string;
  initialGroupKey?: EventGroupKey;
  onBack: () => void;
  onCompleted: (provider: EventProviderDTO) => void;
}

const TOTAL_STEPS = 4;

export const EventCreateEditScreen: React.FC<EventCreateEditScreenProps> = ({
  editingId,
  initialGroupKey,
  onBack,
  onCompleted,
}) => {
  const insets = useSafeAreaInsets();
  const { customerToken: token } = useAuth();

  const [step, setStep] = useState(1);
  const [loadingInit, setLoadingInit] = useState(Boolean(editingId));
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Step 1: Event Group & Subcategory
  const [groupKey, setGroupKey] = useState<EventGroupKey>(initialGroupKey || 'event_management');
  const [subcategory, setSubcategory] = useState('');

  // Step 2: Common Provider & Contact
  const [providerName, setProviderName] = useState('');
  const [description, setDescription] = useState('');
  const [town, setTown] = useState<string>('Udumalpet');
  const [district, setDistrict] = useState('Tiruppur');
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

  // Step 3: Category-Specific Details, Services & Packages
  const [specificValues, setSpecificValues] = useState<Record<string, string>>({});
  const [servicesRaw, setServicesRaw] = useState('');
  const [packagesRaw, setPackagesRaw] = useState('');
  const [availabilityNotes, setAvailabilityNotes] = useState('');

  // Step 4: Images
  const [logo, setLogo] = useState<string | null>(null);
  const [coverImage, setCoverImage] = useState<string | null>(null);
  const [gallery, setGallery] = useState<string[]>([]);

  useEffect(() => {
    if (!editingId) return;
    let active = true;
    fetchEventProviderById(editingId)
      .then((res) => {
        if (!active) return;
        const p = res.provider;
        setGroupKey(resolveEventGroupKey(p.eventCategory));
        setSubcategory(p.eventSubcategory || '');
        setProviderName(p.providerName || '');
        setDescription(p.description || '');
        setTown(p.town || 'Udumalpet');
        setDistrict(p.district || 'Tiruppur');
        setAddress(p.address || '');
        setContactPerson(p.contactInformation?.contactPerson || '');
        setPhone(p.contactInformation?.phone || '');
        setWhatsapp(p.contactInformation?.whatsapp || '');
        setEmail(p.contactInformation?.email || '');
        setWebsite(p.contactInformation?.website || '');
        setInstagram(p.socialMedia?.instagram || '');
        setFacebook(p.socialMedia?.facebook || '');
        setYoutube(p.socialMedia?.youtube || '');
        setOtherSocial(p.socialMedia?.other || '');
        setSpecificValues(p.categorySpecificInformation || {});
        setServicesRaw((p.services || []).join(', '));
        setPackagesRaw((p.packages || []).join(', '));
        setAvailabilityNotes(String(p.availability?.notes || ''));
        setLogo(p.logo || null);
        setCoverImage(p.coverImage || null);
        setGallery(p.gallery || []);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingInit(false);
      });
    return () => {
      active = false;
    };
  }, [editingId]);

  const groupDef = useMemo(
    () => EVENT_GROUPS.find((g) => g.key === groupKey) || EVENT_GROUPS[0],
    [groupKey]
  );

  const dynamicFields = useMemo(
    () => EVENT_FIELD_SCHEMAS[groupKey] || EVENT_FIELD_SCHEMAS.other_function,
    [groupKey]
  );

  const pickImage = async (aspect: [number, number] | undefined, onPicked: (uri: string) => void) => {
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
    if (step === 1 && !subcategory.trim()) {
      setErrorMsg('Please select an event subcategory.');
      return;
    }
    if (step === 2 && (!providerName.trim() || !phone.trim() || !description.trim())) {
      setErrorMsg('Business Name, Mobile Number, and Description are required.');
      return;
    }
    setStep((s) => Math.min(TOTAL_STEPS, s + 1));
  };

  const handlePrev = () => {
    setErrorMsg('');
    if (step === 1) onBack();
    else setStep((s) => Math.max(1, s - 1));
  };

  const handleSubmit = async () => {
    if (!token) {
      setErrorMsg('Please sign in to register your event service.');
      return;
    }
    setSubmitting(true);
    setErrorMsg('');
    try {
      const payload = {
        eventCategory: groupDef.label,
        eventSubcategory: subcategory,
        providerName: providerName.trim(),
        logo,
        coverImage,
        description: description.trim(),
        address: address.trim(),
        town,
        district: district.trim() || town,
        categorySpecificInformation: specificValues,
        services: servicesRaw.split(',').map((s) => s.trim()).filter(Boolean),
        packages: packagesRaw.split(',').map((s) => s.trim()).filter(Boolean),
        availability: { notes: availabilityNotes.trim() },
        gallery,
        contactInformation: {
          contactPerson: contactPerson.trim(),
          phone: phone.trim(),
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
        ? await updateEventProviderApi(editingId, payload, token)
        : await createEventProviderApi(payload, token);
      onCompleted(res.provider);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save event service.');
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
            {editingId ? 'Edit Event Service' : 'Register Event Service'}
          </Text>
          <Text style={styles.headerSub}>Step {step} of {TOTAL_STEPS}</Text>
        </View>
      </View>

      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${Math.round((step / TOTAL_STEPS) * 100)}%` }]} />
      </View>

      <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
        {errorMsg ? (
          <View style={styles.errorBanner}>
            <Text style={styles.errorBannerText}>{errorMsg}</Text>
          </View>
        ) : null}

        {step === 1 ? (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>1. Select Event Category &amp; Subcategory</Text>
            <View style={styles.groupGrid}>
              {EVENT_GROUPS.map((g) => {
                const active = g.key === groupKey;
                return (
                  <TouchableOpacity
                    key={g.key}
                    style={[styles.groupCard, active && styles.groupCardActive]}
                    onPress={() => {
                      setGroupKey(g.key);
                      setSubcategory('');
                    }}
                  >
                    <Text style={[styles.groupTitle, active && { color: '#FFFFFF' }]}>{g.label}</Text>
                    <Text style={[styles.groupSub, active && { color: '#FFF7ED' }]} numberOfLines={2}>{g.subtitle}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
            <View style={{ marginTop: 12 }}>
              <SearchableCategoryDropdown
                label={`Select ${groupDef.label} Subcategory (${groupDef.subcategories.length}) *`}
                placeholder={`Search ${groupDef.label.toLowerCase()}...`}
                modalTitle={groupDef.label}
                options={groupDef.subcategories}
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
            <Text style={styles.sectionTitle}>2. Provider &amp; Contact Details</Text>
            <Text style={styles.helperText}>{groupDef.label} • {subcategory}</Text>

            <Text style={styles.label}>Business / Service Provider Name *</Text>
            <TextInput style={styles.input} value={providerName} onChangeText={setProviderName} placeholder="Business or hall name" placeholderTextColor={COLORS.textMuted} />

            <Text style={styles.label}>Business Description *</Text>
            <TextInput style={[styles.input, styles.textAreaLarge]} value={description} onChangeText={setDescription} placeholder="Describe your services, experience & highlights..." placeholderTextColor={COLORS.textMuted} multiline />

            <Text style={styles.label}>Town / Location *</Text>
            <View style={styles.chipRow}>
              {EVENT_SUPPORTED_LOCATIONS.map((loc) => {
                const active = town.toLowerCase() === loc.toLowerCase();
                return (
                  <TouchableOpacity key={loc} style={[styles.chip, active && styles.chipActive]} onPress={() => setTown(loc)}>
                    <Text style={[styles.chipText, active && styles.chipTextActive]}>{loc}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={styles.label}>Full Address</Text>
            <TextInput style={[styles.input, styles.textArea]} value={address} onChangeText={setAddress} placeholder="Street, landmark, area" placeholderTextColor={COLORS.textMuted} multiline />

            <Text style={styles.label}>District</Text>
            <TextInput style={styles.input} value={district} onChangeText={setDistrict} placeholder="Tiruppur / Dindigul / Coimbatore" placeholderTextColor={COLORS.textMuted} />

            <Text style={styles.label}>Contact Person Name</Text>
            <TextInput style={styles.input} value={contactPerson} onChangeText={setContactPerson} placeholder="Owner / Manager name" placeholderTextColor={COLORS.textMuted} />

            <View style={styles.row2}>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Mobile Number *</Text>
                <TextInput style={styles.input} value={phone} onChangeText={setPhone} placeholder="Phone" keyboardType="phone-pad" placeholderTextColor={COLORS.textMuted} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>WhatsApp Number</Text>
                <TextInput style={styles.input} value={whatsapp} onChangeText={setWhatsapp} placeholder="WhatsApp" keyboardType="phone-pad" placeholderTextColor={COLORS.textMuted} />
              </View>
            </View>

            <View style={styles.row2}>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Email Address</Text>
                <TextInput style={styles.input} value={email} onChangeText={setEmail} placeholder="events@example.com" autoCapitalize="none" placeholderTextColor={COLORS.textMuted} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Website URL</Text>
                <TextInput style={styles.input} value={website} onChangeText={setWebsite} placeholder="https://..." autoCapitalize="none" placeholderTextColor={COLORS.textMuted} />
              </View>
            </View>

            <Text style={styles.subHeader}>Social Media Links</Text>
            <TextInput style={styles.input} value={instagram} onChangeText={setInstagram} placeholder="Instagram URL" autoCapitalize="none" placeholderTextColor={COLORS.textMuted} />
            <TextInput style={styles.input} value={facebook} onChangeText={setFacebook} placeholder="Facebook URL" autoCapitalize="none" placeholderTextColor={COLORS.textMuted} />
            <TextInput style={styles.input} value={youtube} onChangeText={setYoutube} placeholder="YouTube URL" autoCapitalize="none" placeholderTextColor={COLORS.textMuted} />
            <TextInput style={styles.input} value={otherSocial} onChangeText={setOtherSocial} placeholder="Other Social Link" autoCapitalize="none" placeholderTextColor={COLORS.textMuted} />
          </View>
        ) : null}

        {step === 3 ? (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>3. {groupDef.label} Details &amp; Packages</Text>

            <Text style={styles.label}>Services Offered (comma separated)</Text>
            <TextInput style={styles.input} value={servicesRaw} onChangeText={setServicesRaw} placeholder="e.g., Wedding Stage, Entrance Arch, Mandap Decor" placeholderTextColor={COLORS.textMuted} />

            <Text style={styles.label}>Packages (comma separated)</Text>
            <TextInput style={styles.input} value={packagesRaw} onChangeText={setPackagesRaw} placeholder="e.g., Silver Package, Gold Wedding Package" placeholderTextColor={COLORS.textMuted} />

            <Text style={styles.label}>Availability Notes</Text>
            <TextInput style={styles.input} value={availabilityNotes} onChangeText={setAvailabilityNotes} placeholder="e.g., Open for bookings across all 4 towns" placeholderTextColor={COLORS.textMuted} />

            {dynamicFields.map((f) => (
              <View key={f.key}>
                <Text style={styles.label}>{f.label}</Text>
                <TextInput
                  style={[styles.input, f.multiline && styles.textArea]}
                  value={specificValues[f.key] || ''}
                  onChangeText={(txt) => setSpecificValues((p) => ({ ...p, [f.key]: txt }))}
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
            <Text style={styles.sectionTitle}>4. Upload Images &amp; Submit</Text>
            <Text style={styles.label}>Business Logo</Text>
            <View style={styles.logoRow}>
              <TouchableOpacity style={styles.circularLogoFrame} onPress={() => pickImage([1, 1], (u) => setLogo(u))}>
                {logo ? <Image source={{ uri: logo }} style={styles.circularLogoImg} /> : <Camera size={28} color={COLORS.primary} />}
              </TouchableOpacity>
              <Text style={[styles.helperText, { flex: 1 }]}>Tap to upload business logo.</Text>
            </View>

            <Text style={styles.label}>Cover Image</Text>
            <TouchableOpacity style={styles.coverBox} onPress={() => pickImage([16, 9], (u) => setCoverImage(u))}>
              {coverImage ? (
                <Image source={{ uri: coverImage }} style={styles.coverImg} />
              ) : (
                <View style={styles.coverPlaceholder}>
                  <ImagePlus size={24} color={COLORS.primary} />
                  <Text style={styles.uploadText}>Tap to Upload Cover Image</Text>
                </View>
              )}
            </TouchableOpacity>

            <View style={styles.sectionHeaderRow}>
              <Text style={styles.label}>Service Gallery ({gallery.length})</Text>
              <TouchableOpacity style={styles.addSmallBtn} onPress={() => pickImage([4, 3], (u) => setGallery((p) => [...p, u]))}>
                <Plus size={14} color="#FFFFFF" />
                <Text style={styles.addSmallBtnText}>Add Photo</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.galleryGrid}>
              {gallery.map((uri, idx) => (
                <View key={idx} style={styles.galleryItem}>
                  <Image source={{ uri }} style={styles.galleryImg} />
                  <TouchableOpacity style={styles.removeGalleryBtn} onPress={() => setGallery((p) => p.filter((_, i) => i !== idx))}>
                    <X size={12} color="#FFFFFF" />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          </View>
        ) : null}
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 14) }]}>
        <TouchableOpacity style={styles.prevBtn} onPress={handlePrev}>
          <Text style={styles.prevBtnText}>{step === 1 ? 'Cancel' : 'Previous'}</Text>
        </TouchableOpacity>
        {step < TOTAL_STEPS ? (
          <TouchableOpacity style={styles.nextBtn} onPress={handleNext}>
            <Text style={styles.nextBtnText}>Next</Text>
            <ArrowRight size={16} color="#FFFFFF" />
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={[styles.nextBtn, submitting && { opacity: 0.65 }]} disabled={submitting} onPress={handleSubmit}>
            {submitting ? <ActivityIndicator size="small" color="#FFFFFF" /> : (
              <>
                <CheckCircle2 size={16} color="#FFFFFF" />
                <Text style={styles.nextBtnText}>{editingId ? 'Save Changes' : 'Publish Service'}</Text>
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
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: SPACING.md, paddingBottom: 12, backgroundColor: COLORS.surface, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  backBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: COLORS.background, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: 17, fontWeight: '800', color: COLORS.textPrimary },
  headerSub: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  progressTrack: { height: 4, backgroundColor: COLORS.border },
  progressFill: { height: 4, backgroundColor: COLORS.primary },
  body: { padding: SPACING.md, paddingBottom: 32, gap: 14 },
  errorBanner: { backgroundColor: '#FEF2F2', borderWidth: 1, borderColor: '#FECACA', borderRadius: RADIUS.md, padding: 12 },
  errorBannerText: { color: '#B91C1C', fontSize: 13, fontWeight: '600' },
  card: { backgroundColor: COLORS.surface, borderRadius: RADIUS.lg, padding: SPACING.md, ...SHADOWS.card },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: COLORS.textPrimary, marginBottom: 8 },
  subHeader: { fontSize: 14, fontWeight: '800', color: COLORS.textPrimary, marginTop: 8, marginBottom: 6 },
  helperText: { fontSize: 12.5, color: COLORS.textSecondary, marginBottom: 10 },
  groupGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  groupCard: { width: '48%', backgroundColor: COLORS.background, borderRadius: RADIUS.md, padding: 10, borderWidth: 1, borderColor: COLORS.border, gap: 3 },
  groupCardActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  groupTitle: { fontSize: 13, fontWeight: '800', color: COLORS.textPrimary },
  groupSub: { fontSize: 11, color: COLORS.textSecondary },
  label: { fontSize: 12.5, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 5, marginTop: 4 },
  input: { backgroundColor: COLORS.background, borderWidth: 1, borderColor: COLORS.border, borderRadius: RADIUS.md, paddingHorizontal: 12, paddingVertical: 10, fontSize: 14, color: COLORS.textPrimary, marginBottom: 10 },
  textArea: { minHeight: 80, textAlignVertical: 'top' },
  textAreaLarge: { minHeight: 110, textAlignVertical: 'top' },
  row2: { flexDirection: 'row', gap: 10 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 },
  chip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: RADIUS.pill, backgroundColor: COLORS.background, borderWidth: 1, borderColor: COLORS.border },
  chipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText: { fontSize: 12.5, fontWeight: '700', color: COLORS.textPrimary },
  chipTextActive: { color: '#FFFFFF' },
  logoRow: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 14 },
  circularLogoFrame: { width: 84, height: 84, borderRadius: 42, borderWidth: 2, borderColor: COLORS.primary, backgroundColor: COLORS.primaryLight, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  circularLogoImg: { width: '100%', height: '100%', resizeMode: 'cover' },
  coverBox: { height: 150, borderRadius: RADIUS.md, borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.background, overflow: 'hidden', marginBottom: 14 },
  coverImg: { width: '100%', height: '100%', resizeMode: 'cover' },
  coverPlaceholder: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 6 },
  uploadText: { fontSize: 12.5, fontWeight: '700', color: COLORS.primary },
  sectionHeaderRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  addSmallBtn: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: COLORS.primary, paddingHorizontal: 12, paddingVertical: 8, borderRadius: RADIUS.pill },
  addSmallBtnText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  galleryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  galleryItem: { width: 88, height: 88, borderRadius: RADIUS.md, overflow: 'hidden' },
  galleryImg: { width: '100%', height: '100%', resizeMode: 'cover' },
  removeGalleryBtn: { position: 'absolute', top: 4, right: 4, width: 22, height: 22, borderRadius: 11, backgroundColor: 'rgba(0,0,0,0.65)', alignItems: 'center', justifyContent: 'center' },
  footer: { flexDirection: 'row', gap: 10, paddingHorizontal: SPACING.md, paddingTop: 12, backgroundColor: COLORS.surface, borderTopWidth: 1, borderTopColor: COLORS.border },
  prevBtn: { flex: 1, paddingVertical: 13, borderRadius: RADIUS.md, borderWidth: 1, borderColor: COLORS.border, alignItems: 'center', justifyContent: 'center' },
  prevBtnText: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary },
  nextBtn: { flex: 1.5, flexDirection: 'row', gap: 6, paddingVertical: 13, borderRadius: RADIUS.md, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center' },
  nextBtnText: { fontSize: 14, fontWeight: '800', color: '#FFFFFF' },
});
