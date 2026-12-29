import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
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
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  CreditCard,
  ImagePlus,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  checkoutClubRegistration,
  ClubDTO,
  ClubPricingDTO,
  createClub,
  fetchClubById,
  fetchClubCategories,
  fetchClubPricing,
  SUGGESTED_CLUB_TYPES,
  updateClub,
  verifyClubPayment,
} from '../api/clubApi';
import { useAuth } from '../context/AuthContext';
import { ALL_TN_DISTRICTS_LIST } from '../data/tnLocations';
import {
  COLORS,
  RADIUS,
  SEARCH_INPUT_BASE,
  SHADOWS,
  SPACING,
} from '../theme/theme';

interface ClubCreateEditScreenProps {
  editingClubId?: string;
  onBack: () => void;
  onCompleted: (club: ClubDTO) => void;
}

export const ClubCreateEditScreen: React.FC<ClubCreateEditScreenProps> = ({
  editingClubId,
  onBack,
  onCompleted,
}) => {
  const insets = useSafeAreaInsets();
  const { customerToken: token } = useAuth();

  const [step, setStep] = useState<'form' | 'review'>('form');
  const [loadingInit, setLoadingInit] = useState(Boolean(editingClubId));
  const [submitting, setSubmitting] = useState(false);

  const [clubId, setClubId] = useState<string | undefined>(editingClubId);
  const [pricing, setPricing] = useState<ClubPricingDTO>({
    planId: 'clubs-standard',
    planName: 'Clubs & Associations Membership',
    amountInr: 2500,
    validityDays: 365,
  });

  // Dynamic + suggested club types
  const [existingTypeNames, setExistingTypeNames] = useState<string[]>([]);
  const [typeModalOpen, setTypeModalOpen] = useState(false);
  const [typeSearch, setTypeSearch] = useState('');

  // District picker
  const [districtModalOpen, setDistrictModalOpen] = useState(false);
  const [districtSearch, setDistrictSearch] = useState('');

  // Razorpay verification modal (shown after checkout order is created)
  const [rzpOrder, setRzpOrder] = useState<{
    razorpayKeyId: string;
    razorpayOrderId: string;
    amountInr: number;
    planName: string;
  } | null>(null);
  const [rzpPaymentId, setRzpPaymentId] = useState('');
  const [rzpSignature, setRzpSignature] = useState('');

  // Form fields
  const [clubName, setClubName] = useState('');
  const [logo, setLogo] = useState<string | null>(null);
  const [selectedClubType, setSelectedClubType] = useState('');
  const [customClubType, setCustomClubType] = useState('');
  const [description, setDescription] = useState('');
  const [district, setDistrict] = useState('Coimbatore');
  const [city, setCity] = useState('');
  const [locality, setLocality] = useState('');
  const [address, setAddress] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [website, setWebsite] = useState('');
  const [instagram, setInstagram] = useState('');
  const [facebook, setFacebook] = useState('');
  const [youtube, setYoutube] = useState('');
  const [linkedin, setLinkedin] = useState('');
  const [activities, setActivities] = useState('');
  const [membershipInfo, setMembershipInfo] = useState('');
  const [establishedYear, setEstablishedYear] = useState('');
  const [eventPhotosRaw, setEventPhotosRaw] = useState('');

  const [savedClub, setSavedClub] = useState<ClubDTO | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    fetchClubPricing()
      .then((res) => {
        if (res.pricing) setPricing(res.pricing);
      })
      .catch(() => {});

    fetchClubCategories()
      .then((res) => {
        setExistingTypeNames((res.categories || []).map((c) => c.name));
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
        setSavedClub(c);
        setClubId(c.id);
        setClubName(c.clubName);
        setLogo(c.logo);
        if (
          SUGGESTED_CLUB_TYPES.includes(
            c.requestedClubType as (typeof SUGGESTED_CLUB_TYPES)[number]
          )
        ) {
          setSelectedClubType(c.requestedClubType);
        } else {
          setSelectedClubType('Other');
          setCustomClubType(c.requestedClubType);
        }
        setDescription(c.description);
        setDistrict(c.district);
        setCity(c.city);
        setLocality(c.locality || '');
        setAddress(c.address);
        setContactPerson(c.contactPerson);
        setPhone(c.phone);
        setEmail(c.email);
        setWebsite(c.website || '');
        setInstagram(c.socialLinks?.instagram || '');
        setFacebook(c.socialLinks?.facebook || '');
        setYoutube(c.socialLinks?.youtube || '');
        setLinkedin(c.socialLinks?.linkedin || '');
        setActivities(c.activities || '');
        setMembershipInfo(c.membershipInfo || '');
        setEstablishedYear(c.establishedYear || '');
        setEventPhotosRaw((c.media || []).join('\n'));
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingInit(false);
      });
    return () => {
      active = false;
    };
  }, [editingClubId, token]);

  const effectiveClubType = useMemo(() => {
    if (selectedClubType === 'Other') return customClubType.trim();
    return (selectedClubType || customClubType).trim();
  }, [selectedClubType, customClubType]);

  const dropdownTypes = useMemo(() => {
    const merged = Array.from(
      new Set([...existingTypeNames, ...SUGGESTED_CLUB_TYPES])
    );
    const q = typeSearch.trim().toLowerCase();
    if (!q) return merged;
    return merged.filter((t) => t.toLowerCase().includes(q));
  }, [existingTypeNames, typeSearch]);

  const filteredDistricts = useMemo(() => {
    const q = districtSearch.trim().toLowerCase();
    if (!q) return ALL_TN_DISTRICTS_LIST;
    return ALL_TN_DISTRICTS_LIST.filter((d) => d.toLowerCase().includes(q));
  }, [districtSearch]);

  const handlePickLogo = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert(
        'Permission Needed',
        'Please allow photo library access to upload your club logo.'
      );
      return;
    }
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
      base64: true,
    });
    if (!res.canceled && res.assets?.[0]) {
      const asset = res.assets[0];
      if (asset.base64) {
        setLogo(`data:image/jpeg;base64,${asset.base64}`);
      } else {
        setLogo(asset.uri);
      }
    }
  };

  const validateAndReview = () => {
    setErrorMsg('');
    if (
      !clubName.trim() ||
      !effectiveClubType ||
      !description.trim() ||
      !district.trim() ||
      !city.trim() ||
      !address.trim() ||
      !contactPerson.trim() ||
      !phone.trim() ||
      !email.trim()
    ) {
      setErrorMsg(
        'Please fill all required fields: Club Name, Club Type, Description, District, City, Address, Contact Person, Phone, and Email.'
      );
      return;
    }
    setStep('review');
  };

  const handleSaveAndProceedToPayment = async () => {
    if (!token) {
      setErrorMsg('Please sign in to register your club.');
      return;
    }
    setSubmitting(true);
    setErrorMsg('');
    try {
      const payload = {
        clubName: clubName.trim(),
        logo,
        requestedClubType: effectiveClubType,
        description: description.trim(),
        district: district.trim(),
        city: city.trim(),
        locality: locality.trim(),
        address: address.trim(),
        contactPerson: contactPerson.trim(),
        phone: phone.trim(),
        email: email.trim(),
        website: website.trim(),
        socialLinks: {
          instagram: instagram.trim() || undefined,
          facebook: facebook.trim() || undefined,
          youtube: youtube.trim() || undefined,
          linkedin: linkedin.trim() || undefined,
        },
        activities: activities.trim(),
        membershipInfo: membershipInfo.trim(),
        establishedYear: establishedYear.trim(),
        media: eventPhotosRaw
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
      };

      let activeClub: ClubDTO;
      if (clubId) {
        const updated = await updateClub(clubId, payload, token);
        activeClub = updated.club;
      } else {
        const created = await createClub(payload, token);
        activeClub = created.club;
        setClubId(activeClub.id);
      }
      setSavedClub(activeClub);

      if (activeClub.paymentStatus === 'PAID') {
        onCompleted(activeClub);
        return;
      }

      const orderRes = await checkoutClubRegistration(activeClub.id, token);
      setRzpOrder({
        razorpayKeyId: orderRes.razorpayKeyId,
        razorpayOrderId: orderRes.razorpayOrderId,
        amountInr: orderRes.amountInr,
        planName: orderRes.planName,
      });
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to initiate payment'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyPayment = async () => {
    if (!token || !clubId || !rzpOrder) return;
    if (!rzpPaymentId.trim() || !rzpSignature.trim()) {
      setErrorMsg(
        'Enter the Razorpay Payment ID and Signature returned by the payment provider.'
      );
      return;
    }
    setSubmitting(true);
    setErrorMsg('');
    try {
      const res = await verifyClubPayment(
        clubId,
        {
          razorpayOrderId: rzpOrder.razorpayOrderId,
          razorpayPaymentId: rzpPaymentId.trim(),
          razorpaySignature: rzpSignature.trim(),
        },
        token
      );
      setRzpOrder(null);
      onCompleted(res.club);
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Payment verification failed'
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
      {/* Header */}
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 14) }]}>
        <TouchableOpacity
          onPress={step === 'review' ? () => setStep('form') : onBack}
          style={styles.backBtn}
        >
          <ArrowLeft size={20} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>
            {step === 'form' ? 'Create Your Club' : 'Review & Payment'}
          </Text>
          <Text style={styles.headerSubtitle}>
            {step === 'form'
              ? 'Step 1 of 2 • Club Details & Club Type'
              : 'Step 2 of 2 • Verify Details & Pay Registration Fee'}
          </Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {errorMsg ? (
          <View style={styles.errorBanner}>
            <Text style={styles.errorBannerText}>{errorMsg}</Text>
          </View>
        ) : null}

        {step === 'form' ? (
          <View style={styles.formCard}>
            {/* Logo Upload */}
            <Text style={styles.label}>Upload Club Logo</Text>
            <TouchableOpacity
              style={styles.logoPickerRow}
              onPress={handlePickLogo}
              activeOpacity={0.85}
            >
              {logo ? (
                <Image source={{ uri: logo }} style={styles.logoPreview} />
              ) : (
                <View style={styles.logoEmpty}>
                  <ImagePlus size={22} color={COLORS.primary} />
                </View>
              )}
              <View style={{ flex: 1 }}>
                <Text style={styles.logoPickTitle}>
                  {logo ? 'Change Club Logo' : 'Upload Club Logo'}
                </Text>
                <Text style={styles.logoPickSub}>
                  Square PNG or JPG recommended
                </Text>
              </View>
            </TouchableOpacity>

            <Text style={styles.label}>Club Name *</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Udumalpet Rotaract Club"
              value={clubName}
              onChangeText={setClubName}
            />

            <Text style={styles.label}>Select Your Club Type *</Text>
            <TouchableOpacity
              style={styles.selectBtn}
              onPress={() => setTypeModalOpen(true)}
            >
              <Text
                style={
                  selectedClubType
                    ? styles.selectValue
                    : styles.selectPlaceholder
                }
              >
                {selectedClubType || 'Select Your Club Type'}
              </Text>
              <ChevronDown size={18} color={COLORS.textSecondary} />
            </TouchableOpacity>

            {(selectedClubType === 'Other' || !selectedClubType) && (
              <>
                <Text style={styles.label}>
                  Custom Club Type (if not available)
                </Text>
                <TextInput
                  style={styles.input}
                  placeholder="Enter custom club type (e.g. Robotics Club)"
                  value={customClubType}
                  onChangeText={(val) => {
                    setCustomClubType(val);
                    if (val.trim() && selectedClubType !== 'Other') {
                      setSelectedClubType('Other');
                    }
                  }}
                />
              </>
            )}

            <Text style={styles.label}>Club Description *</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Describe your club's mission, vision and community impact..."
              multiline
              value={description}
              onChangeText={setDescription}
            />

            <Text style={styles.label}>District *</Text>
            <TouchableOpacity
              style={styles.selectBtn}
              onPress={() => setDistrictModalOpen(true)}
            >
              <Text style={styles.selectValue}>{district}</Text>
              <ChevronDown size={18} color={COLORS.textSecondary} />
            </TouchableOpacity>

            <View style={styles.twoCol}>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>City *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="City / Town"
                  value={city}
                  onChangeText={setCity}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Locality</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Area / Locality"
                  value={locality}
                  onChangeText={setLocality}
                />
              </View>
            </View>

            <Text style={styles.label}>Full Address *</Text>
            <TextInput
              style={styles.input}
              placeholder="Door No, Street, Landmark, Pincode"
              value={address}
              onChangeText={setAddress}
            />

            <Text style={styles.label}>Contact Person *</Text>
            <TextInput
              style={styles.input}
              placeholder="President / Secretary / Coordinator Name"
              value={contactPerson}
              onChangeText={setContactPerson}
            />

            <View style={styles.twoCol}>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Contact Number *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="+91 98765 43210"
                  keyboardType="phone-pad"
                  value={phone}
                  onChangeText={setPhone}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Established Year</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. 2018"
                  keyboardType="number-pad"
                  value={establishedYear}
                  onChangeText={setEstablishedYear}
                />
              </View>
            </View>

            <Text style={styles.label}>Email *</Text>
            <TextInput
              style={styles.input}
              placeholder="club@example.com"
              keyboardType="email-address"
              autoCapitalize="none"
              value={email}
              onChangeText={setEmail}
            />

            <Text style={styles.label}>Website (optional)</Text>
            <TextInput
              style={styles.input}
              placeholder="https://yourclub.org"
              autoCapitalize="none"
              value={website}
              onChangeText={setWebsite}
            />

            <Text style={styles.label}>Social Media Links</Text>
            <TextInput
              style={styles.input}
              placeholder="Instagram URL"
              autoCapitalize="none"
              value={instagram}
              onChangeText={setInstagram}
            />
            <TextInput
              style={styles.input}
              placeholder="Facebook URL"
              autoCapitalize="none"
              value={facebook}
              onChangeText={setFacebook}
            />
            <TextInput
              style={styles.input}
              placeholder="YouTube URL"
              autoCapitalize="none"
              value={youtube}
              onChangeText={setYoutube}
            />
            <TextInput
              style={styles.input}
              placeholder="LinkedIn URL"
              autoCapitalize="none"
              value={linkedin}
              onChangeText={setLinkedin}
            />

            <Text style={styles.label}>Club Activities</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Weekly meetings, blood donation camps, sports tournaments..."
              multiline
              value={activities}
              onChangeText={setActivities}
            />

            <Text style={styles.label}>Membership Information</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Eligibility, joining process, annual dues..."
              multiline
              value={membershipInfo}
              onChangeText={setMembershipInfo}
            />

            <Text style={styles.label}>Event / Gallery Image URLs (one per line)</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="https://..."
              multiline
              value={eventPhotosRaw}
              onChangeText={setEventPhotosRaw}
            />

            <TouchableOpacity
              style={styles.primaryBtn}
              onPress={validateAndReview}
              activeOpacity={0.85}
            >
              <Text style={styles.primaryBtnText}>Review Club Details</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.formCard}>
            <Text style={styles.reviewHeading}>Registration Summary</Text>
            <View style={styles.reviewRow}>
              <Text style={styles.reviewKey}>Club Name</Text>
              <Text style={styles.reviewVal}>{clubName}</Text>
            </View>
            <View style={styles.reviewRow}>
              <Text style={styles.reviewKey}>Club Type (Dynamic Category)</Text>
              <Text style={styles.reviewVal}>{effectiveClubType}</Text>
            </View>
            <View style={styles.reviewRow}>
              <Text style={styles.reviewKey}>Location</Text>
              <Text style={styles.reviewVal}>
                {[locality, city, district].filter(Boolean).join(', ')}
              </Text>
            </View>
            <View style={styles.reviewRow}>
              <Text style={styles.reviewKey}>Contact</Text>
              <Text style={styles.reviewVal}>
                {contactPerson} • {phone}
              </Text>
            </View>
            {savedClub ? (
              <View style={styles.reviewRow}>
                <Text style={styles.reviewKey}>Current Status</Text>
                <Text style={styles.reviewVal}>
                  Reg: {savedClub.registrationStatus} | Pay: {savedClub.paymentStatus}
                </Text>
              </View>
            ) : null}

            <View style={styles.pricingBox}>
              <View style={styles.pricingHeader}>
                <CreditCard size={18} color={COLORS.primary} />
                <Text style={styles.pricingTitle}>{pricing.planName}</Text>
              </View>
              <Text style={styles.pricingAmount}>
                ₹{pricing.amountInr} / {pricing.validityDays} days
              </Text>
              <Text style={styles.pricingNote}>
                Clubs are published only after payment verification and Admin
                approval. Upon approval, {`"${effectiveClubType}"`} is automatically
                created or linked in Clubs.
              </Text>
            </View>

            {!rzpOrder ? (
              <TouchableOpacity
                style={styles.primaryBtn}
                disabled={submitting}
                onPress={handleSaveAndProceedToPayment}
                activeOpacity={0.85}
              >
                {submitting ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <>
                    <ShieldCheck size={18} color="#FFFFFF" />
                    <Text style={styles.primaryBtnText}>
                      Proceed to Registration Payment (₹{pricing.amountInr})
                    </Text>
                  </>
                )}
              </TouchableOpacity>
            ) : (
              <View style={styles.verifyBox}>
                <View style={styles.verifyHeader}>
                  <CheckCircle2 size={18} color={COLORS.primary} />
                  <Text style={styles.verifyTitle}>
                    Verify Razorpay Payment
                  </Text>
                </View>
                <Text style={styles.verifyMeta}>
                  Order ID: {rzpOrder.razorpayOrderId}
                </Text>
                <TextInput
                  style={styles.input}
                  placeholder="Razorpay Payment ID (pay_...)"
                  value={rzpPaymentId}
                  onChangeText={setRzpPaymentId}
                />
                <TextInput
                  style={styles.input}
                  placeholder="Razorpay Signature"
                  value={rzpSignature}
                  onChangeText={setRzpSignature}
                />
                <TouchableOpacity
                  style={styles.primaryBtn}
                  disabled={submitting}
                  onPress={handleVerifyPayment}
                >
                  {submitting ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <Text style={styles.primaryBtnText}>
                      Verify & Submit for Approval
                    </Text>
                  )}
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}
      </ScrollView>

      {/* Searchable Club Type Dropdown Modal */}
      <Modal
        visible={typeModalOpen}
        animationType="slide"
        transparent
        onRequestClose={() => setTypeModalOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Your Club Type</Text>
              <TouchableOpacity onPress={() => setTypeModalOpen(false)}>
                <X size={20} color={COLORS.textPrimary} />
              </TouchableOpacity>
            </View>
            <View style={styles.modalSearchBox}>
              <Search size={16} color={COLORS.primary} />
              <TextInput
                style={styles.modalSearchInput}
                placeholder="Search club type..."
                value={typeSearch}
                onChangeText={setTypeSearch}
              />
            </View>
            <ScrollView style={{ maxHeight: 360 }}>
              {dropdownTypes.map((typeName) => (
                <TouchableOpacity
                  key={typeName}
                  style={styles.modalOption}
                  onPress={() => {
                    setSelectedClubType(typeName);
                    if (typeName !== 'Other') setCustomClubType('');
                    setTypeModalOpen(false);
                  }}
                >
                  <Text style={styles.modalOptionText}>{typeName}</Text>
                </TouchableOpacity>
              ))}
              {typeSearch.trim() &&
              !dropdownTypes.some(
                (t) => t.toLowerCase() === typeSearch.trim().toLowerCase()
              ) ? (
                <TouchableOpacity
                  style={styles.modalOption}
                  onPress={() => {
                    setSelectedClubType('Other');
                    setCustomClubType(typeSearch.trim());
                    setTypeModalOpen(false);
                  }}
                >
                  <Text style={[styles.modalOptionText, { color: COLORS.primary }]}>
                    + Use custom type: {`"${typeSearch.trim()}"`}
                  </Text>
                </TouchableOpacity>
              ) : null}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* District Picker Modal */}
      <Modal
        visible={districtModalOpen}
        animationType="slide"
        transparent
        onRequestClose={() => setDistrictModalOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select District</Text>
              <TouchableOpacity onPress={() => setDistrictModalOpen(false)}>
                <X size={20} color={COLORS.textPrimary} />
              </TouchableOpacity>
            </View>
            <View style={styles.modalSearchBox}>
              <Search size={16} color={COLORS.primary} />
              <TextInput
                style={styles.modalSearchInput}
                placeholder="Search Tamil Nadu district..."
                value={districtSearch}
                onChangeText={setDistrictSearch}
              />
            </View>
            <ScrollView style={{ maxHeight: 360 }}>
              {filteredDistricts.map((d) => (
                <TouchableOpacity
                  key={d}
                  style={styles.modalOption}
                  onPress={() => {
                    setDistrict(d);
                    setDistrictModalOpen(false);
                  }}
                >
                  <Text style={styles.modalOptionText}>{d}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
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
  headerTitle: { fontSize: 18, fontWeight: '800', color: COLORS.textPrimary },
  headerSubtitle: { fontSize: 12, color: COLORS.textSecondary },
  scrollContent: { padding: SPACING.md, paddingBottom: 40, gap: 12 },
  errorBanner: {
    backgroundColor: '#FEE2E2',
    borderRadius: RADIUS.md,
    padding: 12,
    borderWidth: 1,
    borderColor: '#FCA5A5',
  },
  errorBannerText: { color: '#991B1B', fontSize: 13, fontWeight: '600' },
  formCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 8,
    ...SHADOWS.subtle,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginTop: 6,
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
  },
  textArea: {
    minHeight: 84,
    textAlignVertical: 'top',
  },
  twoCol: { flexDirection: 'row', gap: 10 },
  selectBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  selectValue: { fontSize: 14, color: COLORS.textPrimary, fontWeight: '600' },
  selectPlaceholder: { fontSize: 14, color: COLORS.textMuted },
  logoPickerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.lg,
    padding: 10,
  },
  logoPreview: { width: 56, height: 56, borderRadius: 14 },
  logoEmpty: {
    width: 56,
    height: 56,
    borderRadius: 14,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoPickTitle: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary },
  logoPickSub: { fontSize: 12, color: COLORS.textSecondary },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.pill,
    paddingVertical: 14,
    marginTop: 14,
  },
  primaryBtnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },
  reviewHeading: { fontSize: 17, fontWeight: '800', color: COLORS.textPrimary },
  reviewRow: {
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  reviewKey: { fontSize: 11, fontWeight: '700', color: COLORS.textSecondary },
  reviewVal: { fontSize: 14, fontWeight: '600', color: COLORS.textPrimary, marginTop: 2 },
  pricingBox: {
    backgroundColor: COLORS.primaryLight,
    borderRadius: RADIUS.lg,
    padding: 14,
    marginTop: 10,
    gap: 6,
  },
  pricingHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  pricingTitle: { fontSize: 14, fontWeight: '800', color: COLORS.textPrimary },
  pricingAmount: { fontSize: 20, fontWeight: '800', color: COLORS.primary },
  pricingNote: { fontSize: 12, color: COLORS.textSecondary, lineHeight: 18 },
  verifyBox: {
    marginTop: 12,
    padding: 14,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.primary,
    backgroundColor: COLORS.background,
    gap: 8,
  },
  verifyHeader: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  verifyTitle: { fontSize: 14, fontWeight: '800', color: COLORS.textPrimary },
  verifyMeta: { fontSize: 12, color: COLORS.textSecondary },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 18,
    gap: 12,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  modalTitle: { fontSize: 16, fontWeight: '800', color: COLORS.textPrimary },
  modalSearchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  modalSearchInput: {
    flex: 1,
    fontSize: 14,
    color: COLORS.textPrimary,
    ...SEARCH_INPUT_BASE,
  },
  modalOption: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  modalOptionText: { fontSize: 14, fontWeight: '600', color: COLORS.textPrimary },
});
