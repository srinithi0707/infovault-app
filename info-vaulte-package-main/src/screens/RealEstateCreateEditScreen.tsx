import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Switch,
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
  Trash2,
  X,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  createREBusinessApi,
  fetchREBusinessById,
  REBusinessDTO,
  updateREBusinessApi,
} from '../api/eventsRealEstateApi';
import { SearchableCategoryDropdown } from '../components/SearchableCategoryDropdown';
import { useAuth } from '../context/AuthContext';
import {
  ALL_CONSTRUCTION_SUBCATEGORIES,
  CONSTRUCTION_FIELD_SCHEMAS,
  PROPERTY_LISTING_TYPES_18,
  PropertyListingItem,
  REAL_ESTATE_CATEGORIES_25,
  REAL_ESTATE_SUPPORTED_LOCATIONS,
  RealEstateMainSection,
  resolveConstructionGroupKey,
} from '../data/realEstateConstructionConfig';
import { COLORS, RADIUS, SHADOWS, SPACING } from '../theme/theme';

interface RealEstateCreateEditScreenProps {
  editingId?: string;
  initialSection?: RealEstateMainSection;
  onBack: () => void;
  onCompleted: (business: REBusinessDTO) => void;
}

const TOTAL_STEPS = 4;

function makeId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export const RealEstateCreateEditScreen: React.FC<RealEstateCreateEditScreenProps> = ({
  editingId,
  initialSection,
  onBack,
  onCompleted,
}) => {
  const insets = useSafeAreaInsets();
  const { customerToken: token } = useAuth();

  const [step, setStep] = useState(1);
  const [loadingInit, setLoadingInit] = useState(Boolean(editingId));
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Step 1
  const [mainSection, setMainSection] = useState<RealEstateMainSection>(initialSection || 'real_estate');
  const [subcategory, setSubcategory] = useState('');

  // Step 2: Business & Location (no auto-assigned town without confirmation)
  const [companyName, setCompanyName] = useState('');
  const [establishedYear, setEstablishedYear] = useState('');
  const [description, setDescription] = useState('');
  const [town, setTown] = useState('');
  const [district, setDistrict] = useState('');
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

  // Step 3: Real Estate Property Listings OR Construction Fields
  const [propertyListings, setPropertyListings] = useState<PropertyListingItem[]>([]);
  const [propFormOpen, setPropFormOpen] = useState(false);
  const [propTitle, setPropTitle] = useState('');
  const [propType, setPropType] = useState('Residential Plots');
  const [listingCategory, setListingCategory] = useState<'Sale' | 'Rent' | 'Lease'>('Sale');
  const [propDesc, setPropDesc] = useState('');
  const [propPrice, setPropPrice] = useState('');
  const [propNegotiable, setPropNegotiable] = useState(false);
  const [landArea, setLandArea] = useState('');
  const [builtUpArea, setBuiltUpArea] = useState('');
  const [measurementUnit, setMeasurementUnit] = useState('Sq.ft');
  const [bedrooms, setBedrooms] = useState('');
  const [bathrooms, setBathrooms] = useState('');
  const [floors, setFloors] = useState('');
  const [facingDirection, setFacingDirection] = useState('');
  const [roadWidth, setRoadWidth] = useState('');
  const [waterFacility, setWaterFacility] = useState('');
  const [electricityFacility, setElectricityFacility] = useState('');
  const [parkingFacility, setParkingFacility] = useState('');
  const [approvalDetails, setApprovalDetails] = useState('');
  const [dtcpInfo, setDtcpInfo] = useState('');
  const [reraInfo, setReraInfo] = useState('');
  const [pattaInfo, setPattaInfo] = useState('');
  const [documentInfo, setDocumentInfo] = useState('');
  const [propMaps, setPropMaps] = useState('');
  const [propAddress, setPropAddress] = useState('');
  const [propImages, setPropImages] = useState<string[]>([]);

  const [specificValues, setSpecificValues] = useState<Record<string, string>>({});
  const [servicesRaw, setServicesRaw] = useState('');
  const [projectsRaw, setProjectsRaw] = useState('');

  // Step 4: Images
  const [logo, setLogo] = useState<string | null>(null);
  const [coverImage, setCoverImage] = useState<string | null>(null);
  const [gallery, setGallery] = useState<string[]>([]);

  useEffect(() => {
    if (!editingId) return;
    let active = true;
    fetchREBusinessById(editingId)
      .then((res) => {
        if (!active) return;
        const b = res.business;
        setMainSection(b.mainSection);
        setSubcategory(b.subcategory);
        setCompanyName(b.companyName);
        setEstablishedYear(b.establishedYear);
        setDescription(b.description);
        setTown(b.town);
        setDistrict(b.district);
        setPinCode(b.pinCode);
        setAddress(b.address);
        setContactPerson(b.contactInformation?.contactPerson || '');
        setPhone(b.contactInformation?.phone || '');
        setWhatsapp(b.contactInformation?.whatsapp || '');
        setEmail(b.contactInformation?.email || '');
        setWebsite(b.contactInformation?.website || '');
        setInstagram(b.socialMedia?.instagram || '');
        setFacebook(b.socialMedia?.facebook || '');
        setYoutube(b.socialMedia?.youtube || '');
        setOtherSocial(b.socialMedia?.other || '');
        setSpecificValues(b.categorySpecificInformation || {});
        setServicesRaw((b.services || []).join(', '));
        setProjectsRaw((b.projects || []).join(', '));
        setLogo(b.logo || null);
        setCoverImage(b.coverImage || null);
        setGallery(b.gallery || []);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingInit(false);
      });
    return () => {
      active = false;
    };
  }, [editingId]);

  const constructionGroupKey = useMemo(
    () => resolveConstructionGroupKey(subcategory),
    [subcategory]
  );

  const constructionFields = useMemo(
    () => CONSTRUCTION_FIELD_SCHEMAS[constructionGroupKey] || [],
    [constructionGroupKey]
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

  const addPropertyToDraft = () => {
    if (!propTitle.trim() || !propType.trim()) {
      Alert.alert('Required', 'Property Title and Property Type are required.');
      return;
    }
    const item: PropertyListingItem = {
      id: makeId(),
      propertyTitle: propTitle.trim(),
      propertyType: propType.trim(),
      listingCategory,
      description: propDesc.trim(),
      priceInr: Number(propPrice || 0) || 0,
      priceNegotiable: propNegotiable,
      landArea: landArea.trim(),
      builtUpArea: builtUpArea.trim(),
      measurementUnit: measurementUnit.trim() || 'Sq.ft',
      bedrooms: bedrooms.trim(),
      bathrooms: bathrooms.trim(),
      floors: floors.trim(),
      facingDirection: facingDirection.trim(),
      roadWidth: roadWidth.trim(),
      waterFacility: waterFacility.trim(),
      electricityFacility: electricityFacility.trim(),
      parkingFacility: parkingFacility.trim(),
      approvalDetails: approvalDetails.trim(),
      dtcpInfo: dtcpInfo.trim(),
      reraInfo: reraInfo.trim(),
      pattaInfo: pattaInfo.trim(),
      documentInfo: documentInfo.trim(),
      images: propImages,
      videoUrl: '',
      googleMapsLocation: propMaps.trim(),
      address: propAddress.trim() || address.trim(),
      town,
      district: district.trim() || town,
    };
    setPropertyListings((p) => [...p, item]);
    setPropFormOpen(false);
    setPropTitle('');
    setPropDesc('');
    setPropPrice('');
    setPropImages([]);
  };

  const handleNext = () => {
    setErrorMsg('');
    if (step === 1 && !subcategory.trim()) {
      setErrorMsg('Please select a subcategory.');
      return;
    }
    if (step === 2) {
      if (!companyName.trim() || !phone.trim() || !description.trim()) {
        setErrorMsg('Company Name, Mobile Number, and Description are required.');
        return;
      }
      if (!town) {
        setErrorMsg('Please select and confirm your Town / Location.');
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

  const handleSubmit = async () => {
    if (!token) {
      setErrorMsg('Please sign in to register your business.');
      return;
    }
    setSubmitting(true);
    setErrorMsg('');
    try {
      const payload = {
        mainSection,
        category: mainSection === 'real_estate' ? 'Real Estate' : constructionGroupKey,
        subcategory,
        companyName: companyName.trim(),
        establishedYear: establishedYear.trim(),
        description: description.trim(),
        address: address.trim(),
        town,
        district: district.trim() || town,
        pinCode: pinCode.trim(),
        logo,
        coverImage,
        gallery,
        categorySpecificInformation: specificValues,
        services: servicesRaw.split(',').map((s) => s.trim()).filter(Boolean),
        projects: projectsRaw.split(',').map((s) => s.trim()).filter(Boolean),
        propertyListings: mainSection === 'real_estate' ? propertyListings : [],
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
        ? await updateREBusinessApi(editingId, payload, token)
        : await createREBusinessApi(payload, token);
      onCompleted(res.business);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save listing.');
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
            {editingId ? 'Edit Business Listing' : 'Register Real Estate / Construction'}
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
            <Text style={styles.sectionTitle}>1. Select Main Section &amp; Subcategory</Text>
            <View style={styles.chipRow}>
              <TouchableOpacity
                style={[styles.chip, mainSection === 'real_estate' && styles.chipActive]}
                onPress={() => {
                  setMainSection('real_estate');
                  setSubcategory('');
                }}
              >
                <Text style={[styles.chipText, mainSection === 'real_estate' && styles.chipTextActive]}>A. Real Estate</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.chip, mainSection === 'construction' && styles.chipActive]}
                onPress={() => {
                  setMainSection('construction');
                  setSubcategory('');
                }}
              >
                <Text style={[styles.chipText, mainSection === 'construction' && styles.chipTextActive]}>B. Construction</Text>
              </TouchableOpacity>
            </View>

            {mainSection === 'real_estate' ? (
              <SearchableCategoryDropdown
                label="Real Estate Subcategory (25) *"
                placeholder="Search Real Estate Agencies, Land Brokers..."
                modalTitle="Real Estate Categories"
                options={REAL_ESTATE_CATEGORIES_25}
                value={subcategory || null}
                onSelect={(v) => setSubcategory(v)}
              />
            ) : (
              <SearchableCategoryDropdown
                label="Construction / Architecture / Materials Subcategory (65) *"
                placeholder="Search Contractors, Architects, Suppliers..."
                modalTitle="Construction Categories"
                options={ALL_CONSTRUCTION_SUBCATEGORIES}
                value={subcategory || null}
                onSelect={(v) => setSubcategory(v)}
              />
            )}
          </View>
        ) : null}

        {step === 2 ? (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>2. Business &amp; Location Details</Text>
            <Text style={styles.label}>Business / Company Name *</Text>
            <TextInput style={styles.input} value={companyName} onChangeText={setCompanyName} placeholder="Company or agency name" placeholderTextColor={COLORS.textMuted} />
            <Text style={styles.label}>Established Year</Text>
            <TextInput style={styles.input} value={establishedYear} onChangeText={setEstablishedYear} placeholder="e.g., 2012" keyboardType="numeric" placeholderTextColor={COLORS.textMuted} />
            <Text style={styles.label}>Business Description *</Text>
            <TextInput style={[styles.input, styles.textAreaLarge]} value={description} onChangeText={setDescription} placeholder="Describe your company, expertise & track record..." multiline placeholderTextColor={COLORS.textMuted} />

            <Text style={styles.label}>Confirm Town / Location *</Text>
            <View style={styles.chipRow}>
              {REAL_ESTATE_SUPPORTED_LOCATIONS.map((loc) => (
                <TouchableOpacity key={loc} style={[styles.chip, town === loc && styles.chipActive]} onPress={() => setTown(loc)}>
                  <Text style={[styles.chipText, town === loc && styles.chipTextActive]}>{loc}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.label}>Full Address</Text>
            <TextInput style={[styles.input, styles.textArea]} value={address} onChangeText={setAddress} placeholder="Office address" multiline placeholderTextColor={COLORS.textMuted} />

            <View style={styles.row2}>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>District</Text>
                <TextInput style={styles.input} value={district} onChangeText={setDistrict} placeholder="Tiruppur" placeholderTextColor={COLORS.textMuted} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>PIN Code</Text>
                <TextInput style={styles.input} value={pinCode} onChangeText={setPinCode} placeholder="642126" keyboardType="numeric" placeholderTextColor={COLORS.textMuted} />
              </View>
            </View>

            <Text style={styles.label}>Owner / Contact Person</Text>
            <TextInput style={styles.input} value={contactPerson} onChangeText={setContactPerson} placeholder="Owner / Manager name" placeholderTextColor={COLORS.textMuted} />

            <View style={styles.row2}>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Mobile Number *</Text>
                <TextInput style={styles.input} value={phone} onChangeText={setPhone} keyboardType="phone-pad" placeholder="Phone" placeholderTextColor={COLORS.textMuted} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>WhatsApp Number</Text>
                <TextInput style={styles.input} value={whatsapp} onChangeText={setWhatsapp} keyboardType="phone-pad" placeholder="WhatsApp" placeholderTextColor={COLORS.textMuted} />
              </View>
            </View>

            <View style={styles.row2}>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Email</Text>
                <TextInput style={styles.input} value={email} onChangeText={setEmail} autoCapitalize="none" placeholder="Email" placeholderTextColor={COLORS.textMuted} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Website</Text>
                <TextInput style={styles.input} value={website} onChangeText={setWebsite} autoCapitalize="none" placeholder="https://..." placeholderTextColor={COLORS.textMuted} />
              </View>
            </View>

            <Text style={styles.subHeader}>Social Media Links</Text>
            <TextInput style={styles.input} value={instagram} onChangeText={setInstagram} placeholder="Instagram" autoCapitalize="none" placeholderTextColor={COLORS.textMuted} />
            <TextInput style={styles.input} value={facebook} onChangeText={setFacebook} placeholder="Facebook" autoCapitalize="none" placeholderTextColor={COLORS.textMuted} />
            <TextInput style={styles.input} value={youtube} onChangeText={setYoutube} placeholder="YouTube" autoCapitalize="none" placeholderTextColor={COLORS.textMuted} />
            <TextInput style={styles.input} value={otherSocial} onChangeText={setOtherSocial} placeholder="Other Link" autoCapitalize="none" placeholderTextColor={COLORS.textMuted} />
          </View>
        ) : null}

        {step === 3 ? (
          <View style={styles.card}>
            {mainSection === 'real_estate' ? (
              <>
                <View style={styles.sectionHeaderRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.sectionTitle}>3. Property Listings ({propertyListings.length})</Text>
                    <Text style={styles.helperText}>Add one or more properties for Sale, Rent, or Lease.</Text>
                  </View>
                  <TouchableOpacity style={styles.addSmallBtn} onPress={() => setPropFormOpen(true)}>
                    <Plus size={15} color="#FFFFFF" />
                    <Text style={styles.addSmallBtnText}>Add Property</Text>
                  </TouchableOpacity>
                </View>

                {propFormOpen ? (
                  <View style={styles.nestedForm}>
                    <Text style={styles.label}>Property Title *</Text>
                    <TextInput style={styles.input} value={propTitle} onChangeText={setPropTitle} placeholder="e.g., 3 BHK Independent Villa" placeholderTextColor={COLORS.textMuted} />

                    <SearchableCategoryDropdown
                      label="Property Type (18) *"
                      placeholder="Select Property Type..."
                      modalTitle="Property Type"
                      options={PROPERTY_LISTING_TYPES_18}
                      value={propType}
                      onSelect={(v) => setPropType(v)}
                    />

                    <Text style={styles.label}>Listing Category *</Text>
                    <View style={styles.chipRow}>
                      {(['Sale', 'Rent', 'Lease'] as const).map((c) => (
                        <TouchableOpacity key={c} style={[styles.chip, listingCategory === c && styles.chipActive]} onPress={() => setListingCategory(c)}>
                          <Text style={[styles.chipText, listingCategory === c && styles.chipTextActive]}>{c}</Text>
                        </TouchableOpacity>
                      ))}
                    </View>

                    <Text style={styles.label}>Total Price / Monthly Rent (₹)</Text>
                    <TextInput style={styles.input} value={propPrice} onChangeText={setPropPrice} keyboardType="numeric" placeholder="e.g., 4500000" placeholderTextColor={COLORS.textMuted} />
                    <View style={styles.switchRow}>
                      <Text style={styles.label}>Price Negotiable</Text>
                      <Switch value={propNegotiable} onValueChange={setPropNegotiable} trackColor={{ true: COLORS.primary }} />
                    </View>

                    <View style={styles.row2}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.label}>Land Area</Text>
                        <TextInput style={styles.input} value={landArea} onChangeText={setLandArea} placeholder="e.g., 2400" placeholderTextColor={COLORS.textMuted} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.label}>Unit</Text>
                        <TextInput style={styles.input} value={measurementUnit} onChangeText={setMeasurementUnit} placeholder="Sq.ft / Cent / Acre" placeholderTextColor={COLORS.textMuted} />
                      </View>
                    </View>

                    <View style={styles.row2}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.label}>Built-up Area</Text>
                        <TextInput style={styles.input} value={builtUpArea} onChangeText={setBuiltUpArea} placeholder="1800 Sq.ft" placeholderTextColor={COLORS.textMuted} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.label}>Facing</Text>
                        <TextInput style={styles.input} value={facingDirection} onChangeText={setFacingDirection} placeholder="North / East" placeholderTextColor={COLORS.textMuted} />
                      </View>
                    </View>

                    <View style={styles.row2}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.label}>Bedrooms</Text>
                        <TextInput style={styles.input} value={bedrooms} onChangeText={setBedrooms} keyboardType="numeric" placeholder="3" placeholderTextColor={COLORS.textMuted} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.label}>Bathrooms</Text>
                        <TextInput style={styles.input} value={bathrooms} onChangeText={setBathrooms} keyboardType="numeric" placeholder="3" placeholderTextColor={COLORS.textMuted} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.label}>Floors</Text>
                        <TextInput style={styles.input} value={floors} onChangeText={setFloors} keyboardType="numeric" placeholder="2" placeholderTextColor={COLORS.textMuted} />
                      </View>
                    </View>

                    <Text style={styles.label}>Road Width / Water / Electricity / Parking</Text>
                    <TextInput style={styles.input} value={roadWidth} onChangeText={setRoadWidth} placeholder="Road width (e.g., 30 ft tar road)" placeholderTextColor={COLORS.textMuted} />
                    <TextInput style={styles.input} value={waterFacility} onChangeText={setWaterFacility} placeholder="Water facility" placeholderTextColor={COLORS.textMuted} />
                    <TextInput style={styles.input} value={electricityFacility} onChangeText={setElectricityFacility} placeholder="Electricity facility" placeholderTextColor={COLORS.textMuted} />
                    <TextInput style={styles.input} value={parkingFacility} onChangeText={setParkingFacility} placeholder="Parking facility" placeholderTextColor={COLORS.textMuted} />

                    <Text style={styles.label}>Approval / DTCP / RERA / Patta / Document Info</Text>
                    <TextInput style={styles.input} value={approvalDetails} onChangeText={setApprovalDetails} placeholder="Approval details (only if applicable)" placeholderTextColor={COLORS.textMuted} />
                    <TextInput style={styles.input} value={dtcpInfo} onChangeText={setDtcpInfo} placeholder="DTCP approval number (if applicable)" placeholderTextColor={COLORS.textMuted} />
                    <TextInput style={styles.input} value={reraInfo} onChangeText={setReraInfo} placeholder="RERA ID (if applicable)" placeholderTextColor={COLORS.textMuted} />
                    <TextInput style={styles.input} value={pattaInfo} onChangeText={setPattaInfo} placeholder="Patta info (optional)" placeholderTextColor={COLORS.textMuted} />
                    <TextInput style={styles.input} value={documentInfo} onChangeText={setDocumentInfo} placeholder="Document notes" placeholderTextColor={COLORS.textMuted} />

                    <Text style={styles.label}>Property Description &amp; Google Maps</Text>
                    <TextInput style={[styles.input, styles.textArea]} value={propDesc} onChangeText={setPropDesc} placeholder="Property highlights" multiline placeholderTextColor={COLORS.textMuted} />
                    <TextInput style={styles.input} value={propAddress} onChangeText={setPropAddress} placeholder="Property address" placeholderTextColor={COLORS.textMuted} />
                    <TextInput style={styles.input} value={propMaps} onChangeText={setPropMaps} placeholder="Google Maps URL" autoCapitalize="none" placeholderTextColor={COLORS.textMuted} />

                    <TouchableOpacity style={styles.uploadSmallBtn} onPress={() => pickImage([4, 3], (u) => setPropImages((p) => [...p, u]))}>
                      <ImagePlus size={16} color={COLORS.primary} />
                      <Text style={styles.uploadText}>Add Property Image ({propImages.length})</Text>
                    </TouchableOpacity>

                    <View style={styles.nestedActions}>
                      <TouchableOpacity style={styles.cancelBtn} onPress={() => setPropFormOpen(false)}>
                        <Text style={styles.cancelBtnText}>Cancel</Text>
                      </TouchableOpacity>
                      <TouchableOpacity style={styles.saveNestedBtn} onPress={addPropertyToDraft}>
                        <Text style={styles.saveNestedBtnText}>Save Property</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                ) : null}

                {propertyListings.map((p) => (
                  <View key={p.id} style={styles.itemCard}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.itemTitle}>{p.propertyTitle} — ₹{p.priceInr.toLocaleString('en-IN')}</Text>
                      <Text style={styles.itemMeta}>{p.propertyType} • {p.listingCategory} • {p.town}</Text>
                    </View>
                    <TouchableOpacity onPress={() => setPropertyListings((prev) => prev.filter((x) => x.id !== p.id))}>
                      <Trash2 size={16} color="#DC2626" />
                    </TouchableOpacity>
                  </View>
                ))}
              </>
            ) : (
              <>
                <Text style={styles.sectionTitle}>3. {subcategory} Details</Text>
                <Text style={styles.label}>Services Offered (comma separated)</Text>
                <TextInput style={styles.input} value={servicesRaw} onChangeText={setServicesRaw} placeholder="e.g., Turnkey Villa Construction, Renovation" placeholderTextColor={COLORS.textMuted} />
                <Text style={styles.label}>Key Projects (comma separated)</Text>
                <TextInput style={styles.input} value={projectsRaw} onChangeText={setProjectsRaw} placeholder="e.g., Green Valley Villas, Park View Plaza" placeholderTextColor={COLORS.textMuted} />
                {constructionFields.map((f) => (
                  <View key={f.key}>
                    <Text style={styles.label}>{f.label}</Text>
                    <TextInput
                      style={[styles.input, f.multiline && styles.textArea]}
                      value={specificValues[f.key] || ''}
                      onChangeText={(txt) => setSpecificValues((p) => ({ ...p, [f.key]: txt }))}
                      placeholder={f.placeholder || `Enter ${f.label}`}
                      placeholderTextColor={COLORS.textMuted}
                      multiline={Boolean(f.multiline)}
                    />
                  </View>
                ))}
              </>
            )}
          </View>
        ) : null}

        {step === 4 ? (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>4. Upload Images &amp; Submit</Text>
            <Text style={styles.label}>Company Logo</Text>
            <View style={styles.logoRow}>
              <TouchableOpacity style={styles.circularLogoFrame} onPress={() => pickImage([1, 1], (u) => setLogo(u))}>
                {logo ? <Image source={{ uri: logo }} style={styles.circularLogoImg} /> : <Camera size={28} color={COLORS.primary} />}
              </TouchableOpacity>
              <Text style={[styles.helperText, { flex: 1 }]}>Tap to upload company logo.</Text>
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
              <Text style={styles.label}>Work / Project Gallery ({gallery.length})</Text>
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
                <Text style={styles.nextBtnText}>{editingId ? 'Save Changes' : 'Publish Listing'}</Text>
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
  sectionHeaderRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  addSmallBtn: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: COLORS.primary, paddingHorizontal: 12, paddingVertical: 8, borderRadius: RADIUS.pill },
  addSmallBtnText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  nestedForm: { backgroundColor: '#F8FAFC', borderWidth: 1, borderColor: COLORS.border, borderRadius: RADIUS.md, padding: 12, marginBottom: 12 },
  switchRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 6 },
  uploadSmallBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 10, borderRadius: RADIUS.md, borderWidth: 1, borderColor: COLORS.primary, borderStyle: 'dashed', justifyContent: 'center', marginBottom: 8 },
  uploadText: { fontSize: 12.5, fontWeight: '700', color: COLORS.primary },
  nestedActions: { flexDirection: 'row', gap: 10, marginTop: 8 },
  cancelBtn: { flex: 1, paddingVertical: 10, borderRadius: RADIUS.md, borderWidth: 1, borderColor: COLORS.border, alignItems: 'center' },
  cancelBtnText: { fontWeight: '700', color: COLORS.textSecondary },
  saveNestedBtn: { flex: 1, paddingVertical: 10, borderRadius: RADIUS.md, backgroundColor: COLORS.primary, alignItems: 'center' },
  saveNestedBtnText: { fontWeight: '700', color: '#FFFFFF' },
  itemCard: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 10, borderRadius: RADIUS.md, borderWidth: 1, borderColor: COLORS.border, marginBottom: 8 },
  itemTitle: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary },
  itemMeta: { fontSize: 12, color: COLORS.textSecondary },
  logoRow: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 14 },
  circularLogoFrame: { width: 84, height: 84, borderRadius: 42, borderWidth: 2, borderColor: COLORS.primary, backgroundColor: COLORS.primaryLight, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  circularLogoImg: { width: '100%', height: '100%', resizeMode: 'cover' },
  coverBox: { height: 150, borderRadius: RADIUS.md, borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.background, overflow: 'hidden', marginBottom: 14 },
  coverImg: { width: '100%', height: '100%', resizeMode: 'cover' },
  coverPlaceholder: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 6 },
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
