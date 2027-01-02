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
  BedDouble,
  Camera,
  CheckCircle2,
  Edit3,
  ImagePlus,
  Plus,
  Trash2,
  X,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  AccommodationDTO,
  createAccommodationApi,
  fetchAccommodationById,
  updateAccommodationApi,
} from '../api/eduAccomApi';
import { SearchableCategoryDropdown } from '../components/SearchableCategoryDropdown';
import { useAuth } from '../context/AuthContext';
import {
  ACCOMMODATION_CATEGORY_NAMES,
  ACCOMMODATION_SUPPORTED_LOCATIONS,
  getAccommodationFieldsForSubcategory,
  resolveAccommodationGroup,
  RoomTypeConfigItem,
} from '../data/accommodationConfig';
import { COLORS, RADIUS, SHADOWS, SPACING } from '../theme/theme';

interface AccommodationCreateEditScreenProps {
  editingId?: string;
  initialSubcategory?: string;
  onBack: () => void;
  onCompleted: (property: AccommodationDTO) => void;
}

const TOTAL_STEPS = 4;

const STEP_LABELS: Record<number, string> = {
  1: 'Select Accommodation Category',
  2: 'Property & Contact Details',
  3: 'Room Types & Availability',
  4: 'Upload Images & Submit',
};

function makeLocalId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export const AccommodationCreateEditScreen: React.FC<
  AccommodationCreateEditScreenProps
> = ({ editingId, initialSubcategory, onBack, onCompleted }) => {
  const insets = useSafeAreaInsets();
  const { customerToken: token } = useAuth();

  const [step, setStep] = useState(1);
  const [loadingInit, setLoadingInit] = useState(Boolean(editingId));
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Step 1
  const [subcategory, setSubcategory] = useState(initialSubcategory || '');

  // Step 2
  const [propertyName, setPropertyName] = useState('');
  const [description, setDescription] = useState('');
  const [town, setTown] = useState<string>('Udumalpet');
  const [district, setDistrict] = useState('Tiruppur');
  const [stateName, setStateName] = useState('Tamil Nadu');
  const [pinCode, setPinCode] = useState('');
  const [address, setAddress] = useState('');
  const [googleMapsLocation, setGoogleMapsLocation] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [phone, setPhone] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [website, setWebsite] = useState('');
  const [instagram, setInstagram] = useState('');
  const [facebook, setFacebook] = useState('');
  const [otherSocial, setOtherSocial] = useState('');
  const [specificValues, setSpecificValues] = useState<Record<string, string>>({});

  // Step 3: Room Types
  const [roomTypes, setRoomTypes] = useState<RoomTypeConfigItem[]>([]);
  const [roomFormOpen, setRoomFormOpen] = useState(false);
  const [roomEditId, setRoomEditId] = useState<string | null>(null);
  const [roomName, setRoomName] = useState('');
  const [roomDesc, setRoomDesc] = useState('');
  const [availableRooms, setAvailableRooms] = useState('1');
  const [acType, setAcType] = useState<RoomTypeConfigItem['acType']>('AC');
  const [occupancyType, setOccupancyType] =
    useState<RoomTypeConfigItem['occupancyType']>('Double');
  const [bedType, setBedType] = useState('Queen Bed');
  const [maxGuestCapacity, setMaxGuestCapacity] = useState('2');
  const [roomFacilities, setRoomFacilities] = useState('');
  const [attachedBathroom, setAttachedBathroom] = useState(true);
  const [wifiAvailable, setWifiAvailable] = useState(true);
  const [parkingAvailable, setParkingAvailable] = useState(true);
  const [roomImages, setRoomImages] = useState<string[]>([]);
  const [pricePerNight, setPricePerNight] = useState('');
  const [availabilityStatus, setAvailabilityStatus] =
    useState<RoomTypeConfigItem['availabilityStatus']>('Available');

  // Step 4: Images
  const [logo, setLogo] = useState<string | null>(null);
  const [coverImage, setCoverImage] = useState<string | null>(null);
  const [gallery, setGallery] = useState<string[]>([]);

  useEffect(() => {
    if (!editingId) return;
    let active = true;
    fetchAccommodationById(editingId)
      .then((res) => {
        if (!active) return;
        const p = res.property;
        setSubcategory(p.accommodationSubcategory || '');
        setPropertyName(p.propertyName || '');
        setDescription(p.description || '');
        setTown(p.town || 'Udumalpet');
        setDistrict(p.district || 'Tiruppur');
        setStateName(p.state || 'Tamil Nadu');
        setPinCode(p.pinCode || '');
        setAddress(p.address || '');
        setGoogleMapsLocation(p.googleMapsLocation || '');
        setContactPerson(p.contactInformation?.contactPerson || '');
        setPhone(p.contactInformation?.phone || '');
        setWhatsapp(p.contactInformation?.whatsapp || '');
        setEmail(p.contactInformation?.email || '');
        setWebsite(p.contactInformation?.website || '');
        setInstagram(p.socialMedia?.instagram || '');
        setFacebook(p.socialMedia?.facebook || '');
        setOtherSocial(p.socialMedia?.other || '');
        setSpecificValues(p.propertyInformation || {});
        setRoomTypes(p.roomTypes || []);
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

  const groupItem = useMemo(
    () => resolveAccommodationGroup(subcategory),
    [subcategory]
  );

  const dynamicFields = useMemo(
    () => getAccommodationFieldsForSubcategory(subcategory),
    [subcategory]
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

  const resetRoomForm = () => {
    setRoomFormOpen(false);
    setRoomEditId(null);
    setRoomName('');
    setRoomDesc('');
    setAvailableRooms('1');
    setAcType('AC');
    setOccupancyType('Double');
    setBedType('Queen Bed');
    setMaxGuestCapacity('2');
    setRoomFacilities('');
    setAttachedBathroom(true);
    setWifiAvailable(true);
    setParkingAvailable(true);
    setRoomImages([]);
    setPricePerNight('');
    setAvailabilityStatus('Available');
  };

  const saveRoomItem = () => {
    if (!roomName.trim()) {
      Alert.alert('Required', 'Please enter Room Name / Type.');
      return;
    }
    const price = Number(pricePerNight || 0);
    if (Number.isNaN(price) || price < 0) {
      Alert.alert('Invalid Price', 'Enter a valid Price Per Night.');
      return;
    }
    const item: RoomTypeConfigItem = {
      id: roomEditId || makeLocalId(),
      roomName: roomName.trim(),
      description: roomDesc.trim(),
      availableRooms: Math.max(0, Number(availableRooms || 1) || 0),
      acType,
      occupancyType,
      bedType: bedType.trim(),
      maxGuestCapacity: Math.max(1, Number(maxGuestCapacity || 2) || 2),
      facilities: roomFacilities.trim(),
      attachedBathroom,
      wifiAvailable,
      parkingAvailable,
      images: roomImages,
      pricePerNight: price,
      availabilityStatus,
    };
    setRoomTypes((prev) =>
      roomEditId ? prev.map((r) => (r.id === roomEditId ? item : r)) : [...prev, item]
    );
    resetRoomForm();
  };

  const handleNext = () => {
    setErrorMsg('');
    if (step === 1) {
      if (!subcategory.trim()) {
        setErrorMsg('Please select an accommodation subcategory.');
        return;
      }
    } else if (step === 2) {
      if (!propertyName.trim() || !phone.trim() || !description.trim()) {
        setErrorMsg(
          'Please enter Property Name, Contact Number, and Description.'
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

  const handleSubmit = async () => {
    if (!token) {
      setErrorMsg('Please sign in to register your property.');
      return;
    }
    setSubmitting(true);
    setErrorMsg('');
    try {
      const payload = {
        accommodationCategory: groupItem.groupLabel,
        accommodationSubcategory: subcategory,
        propertyName: propertyName.trim(),
        logo,
        coverImage,
        description: description.trim(),
        address: address.trim(),
        town,
        district: district.trim() || town,
        state: stateName.trim() || 'Tamil Nadu',
        pinCode: pinCode.trim(),
        googleMapsLocation: googleMapsLocation.trim(),
        propertyInformation: specificValues,
        roomTypes,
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
          other: otherSocial.trim(),
        },
      };

      const res = editingId
        ? await updateAccommodationApi(editingId, payload, token)
        : await createAccommodationApi(payload, token);
      onCompleted(res.property);
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Failed to save accommodation.'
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
            {editingId ? 'Edit Accommodation' : 'Register Accommodation'}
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
            <Text style={styles.sectionTitle}>
              1. Select Accommodation Subcategory
            </Text>
            <Text style={styles.helperText}>
              Search and select your property category. The registration form will
              adapt to your accommodation type.
            </Text>
            <SearchableCategoryDropdown
              label="Accommodation Category *"
              placeholder="Search Hotels, Lodges, Resorts, PG / Hostel..."
              modalTitle="Select Accommodation Category"
              options={ACCOMMODATION_CATEGORY_NAMES}
              value={subcategory || null}
              onSelect={(val) => {
                setSubcategory(val);
                setErrorMsg('');
              }}
            />
            {subcategory ? (
              <View style={styles.selectedBox}>
                <BedDouble size={18} color={COLORS.primary} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.selectedTitle}>{subcategory}</Text>
                  <Text style={styles.selectedSub}>
                    Group: {groupItem.groupLabel}
                  </Text>
                </View>
              </View>
            ) : null}
          </View>
        ) : null}

        {step === 2 ? (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>
              2. Property & Contact Details
            </Text>
            <Text style={styles.helperText}>
              {groupItem.groupLabel} • {subcategory}
            </Text>

            <Text style={styles.label}>Property / Hotel / Lodge Name *</Text>
            <TextInput
              style={styles.input}
              value={propertyName}
              onChangeText={setPropertyName}
              placeholder="Official property name"
              placeholderTextColor={COLORS.textMuted}
            />

            <Text style={styles.label}>Property Description *</Text>
            <TextInput
              style={[styles.input, styles.textAreaLarge]}
              value={description}
              onChangeText={setDescription}
              placeholder="Describe rooms, surroundings, nearby landmarks..."
              placeholderTextColor={COLORS.textMuted}
              multiline
            />

            <Text style={styles.label}>Town / Location *</Text>
            <View style={styles.chipRow}>
              {ACCOMMODATION_SUPPORTED_LOCATIONS.map((loc) => {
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

            <Text style={styles.label}>Contact Person Name</Text>
            <TextInput
              style={styles.input}
              value={contactPerson}
              onChangeText={setContactPerson}
              placeholder="Manager / Owner name"
              placeholderTextColor={COLORS.textMuted}
            />

            <View style={styles.row2}>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Contact Number *</Text>
                <TextInput
                  style={styles.input}
                  value={phone}
                  onChangeText={setPhone}
                  placeholder="Phone"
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
                  placeholder="WhatsApp"
                  keyboardType="phone-pad"
                  placeholderTextColor={COLORS.textMuted}
                />
              </View>
            </View>

            <View style={styles.row2}>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Email Address</Text>
                <TextInput
                  style={styles.input}
                  value={email}
                  onChangeText={setEmail}
                  placeholder="stay@example.com"
                  autoCapitalize="none"
                  keyboardType="email-address"
                  placeholderTextColor={COLORS.textMuted}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Website URL</Text>
                <TextInput
                  style={styles.input}
                  value={website}
                  onChangeText={setWebsite}
                  placeholder="https://..."
                  autoCapitalize="none"
                  placeholderTextColor={COLORS.textMuted}
                />
              </View>
            </View>

            <Text style={styles.subHeader}>
              {subcategory} Specific Information
            </Text>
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
            <View style={styles.sectionHeaderRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.sectionTitle}>
                  3. Room Types & Availability ({roomTypes.length})
                </Text>
                <Text style={styles.helperText}>
                  Configure room types, pricing per night, and availability for
                  Book Now requests.
                </Text>
              </View>
              <TouchableOpacity
                style={styles.addSmallBtn}
                onPress={() => {
                  resetRoomForm();
                  setRoomFormOpen(true);
                }}
              >
                <Plus size={15} color="#FFFFFF" />
                <Text style={styles.addSmallBtnText}>Add Room</Text>
              </TouchableOpacity>
            </View>

            {roomFormOpen ? (
              <View style={styles.nestedForm}>
                <Text style={styles.label}>Room Name / Type *</Text>
                <TextInput
                  style={styles.input}
                  value={roomName}
                  onChangeText={setRoomName}
                  placeholder="e.g., Deluxe AC Double Room"
                  placeholderTextColor={COLORS.textMuted}
                />

                <Text style={styles.label}>Room Description</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  value={roomDesc}
                  onChangeText={setRoomDesc}
                  placeholder="Room view, size, comfort details"
                  placeholderTextColor={COLORS.textMuted}
                  multiline
                />

                <View style={styles.row2}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.label}>Price Per Night (₹) *</Text>
                    <TextInput
                      style={styles.input}
                      value={pricePerNight}
                      onChangeText={setPricePerNight}
                      placeholder="1500"
                      keyboardType="numeric"
                      placeholderTextColor={COLORS.textMuted}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.label}>Available Rooms</Text>
                    <TextInput
                      style={styles.input}
                      value={availableRooms}
                      onChangeText={setAvailableRooms}
                      placeholder="5"
                      keyboardType="numeric"
                      placeholderTextColor={COLORS.textMuted}
                    />
                  </View>
                </View>

                <Text style={styles.label}>AC / Non-AC</Text>
                <View style={styles.chipRow}>
                  {(['AC', 'Non-AC', 'Both'] as const).map((opt) => (
                    <TouchableOpacity
                      key={opt}
                      style={[styles.chip, acType === opt && styles.chipActive]}
                      onPress={() => setAcType(opt)}
                    >
                      <Text
                        style={[
                          styles.chipText,
                          acType === opt && styles.chipTextActive,
                        ]}
                      >
                        {opt}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <Text style={styles.label}>Occupancy Type</Text>
                <View style={styles.chipRow}>
                  {(['Single', 'Double', 'Family', 'Other'] as const).map(
                    (opt) => (
                      <TouchableOpacity
                        key={opt}
                        style={[
                          styles.chip,
                          occupancyType === opt && styles.chipActive,
                        ]}
                        onPress={() => setOccupancyType(opt)}
                      >
                        <Text
                          style={[
                            styles.chipText,
                            occupancyType === opt && styles.chipTextActive,
                          ]}
                        >
                          {opt}
                        </Text>
                      </TouchableOpacity>
                    )
                  )}
                </View>

                <View style={styles.row2}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.label}>Bed Type</Text>
                    <TextInput
                      style={styles.input}
                      value={bedType}
                      onChangeText={setBedType}
                      placeholder="King / Queen / Twin"
                      placeholderTextColor={COLORS.textMuted}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.label}>Max Guests</Text>
                    <TextInput
                      style={styles.input}
                      value={maxGuestCapacity}
                      onChangeText={setMaxGuestCapacity}
                      placeholder="2"
                      keyboardType="numeric"
                      placeholderTextColor={COLORS.textMuted}
                    />
                  </View>
                </View>

                <Text style={styles.label}>Room Facilities</Text>
                <TextInput
                  style={styles.input}
                  value={roomFacilities}
                  onChangeText={setRoomFacilities}
                  placeholder="TV, Geyser, Balcony, Wardrobe..."
                  placeholderTextColor={COLORS.textMuted}
                />

                <View style={styles.switchRow}>
                  <Text style={styles.switchLabel}>Attached Bathroom</Text>
                  <Switch
                    value={attachedBathroom}
                    onValueChange={setAttachedBathroom}
                    trackColor={{ true: COLORS.primary }}
                  />
                </View>
                <View style={styles.switchRow}>
                  <Text style={styles.switchLabel}>Wi-Fi Available</Text>
                  <Switch
                    value={wifiAvailable}
                    onValueChange={setWifiAvailable}
                    trackColor={{ true: COLORS.primary }}
                  />
                </View>
                <View style={styles.switchRow}>
                  <Text style={styles.switchLabel}>Parking Available</Text>
                  <Switch
                    value={parkingAvailable}
                    onValueChange={setParkingAvailable}
                    trackColor={{ true: COLORS.primary }}
                  />
                </View>

                <Text style={styles.label}>Availability Status</Text>
                <View style={styles.chipRow}>
                  {(['Available', 'Limited', 'Unavailable'] as const).map(
                    (st) => (
                      <TouchableOpacity
                        key={st}
                        style={[
                          styles.chip,
                          availabilityStatus === st && styles.chipActive,
                        ]}
                        onPress={() => setAvailabilityStatus(st)}
                      >
                        <Text
                          style={[
                            styles.chipText,
                            availabilityStatus === st && styles.chipTextActive,
                          ]}
                        >
                          {st}
                        </Text>
                      </TouchableOpacity>
                    )
                  )}
                </View>

                <TouchableOpacity
                  style={styles.uploadSmallBtn}
                  onPress={() =>
                    pickImage([4, 3], (uri) =>
                      setRoomImages((prev) => [...prev, uri])
                    )
                  }
                >
                  <ImagePlus size={16} color={COLORS.primary} />
                  <Text style={styles.uploadSmallBtnText}>
                    Add Room Photo ({roomImages.length})
                  </Text>
                </TouchableOpacity>

                <View style={styles.nestedActions}>
                  <TouchableOpacity
                    style={styles.cancelBtn}
                    onPress={resetRoomForm}
                  >
                    <Text style={styles.cancelBtnText}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.saveNestedBtn}
                    onPress={saveRoomItem}
                  >
                    <Text style={styles.saveNestedBtnText}>
                      {roomEditId ? 'Update Room' : 'Save Room'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            ) : null}

            {roomTypes.map((r) => (
              <View key={r.id} style={styles.itemCard}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.itemTitle}>
                    {r.roomName} — ₹{r.pricePerNight}/night
                  </Text>
                  <Text style={styles.itemMeta}>
                    {r.acType} • {r.occupancyType} • {r.availableRooms} rooms •{' '}
                    {r.availabilityStatus}
                  </Text>
                </View>
                <View style={styles.itemActions}>
                  <TouchableOpacity
                    onPress={() => {
                      setRoomEditId(r.id);
                      setRoomName(r.roomName);
                      setRoomDesc(r.description);
                      setAvailableRooms(String(r.availableRooms));
                      setAcType(r.acType);
                      setOccupancyType(r.occupancyType);
                      setBedType(r.bedType);
                      setMaxGuestCapacity(String(r.maxGuestCapacity));
                      setRoomFacilities(r.facilities);
                      setAttachedBathroom(r.attachedBathroom);
                      setWifiAvailable(r.wifiAvailable);
                      setParkingAvailable(r.parkingAvailable);
                      setRoomImages(r.images || []);
                      setPricePerNight(String(r.pricePerNight));
                      setAvailabilityStatus(r.availabilityStatus);
                      setRoomFormOpen(true);
                    }}
                  >
                    <Edit3 size={16} color={COLORS.primary} />
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() =>
                      setRoomTypes((prev) => prev.filter((x) => x.id !== r.id))
                    }
                  >
                    <Trash2 size={16} color="#DC2626" />
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        ) : null}

        {step === 4 ? (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>4. Upload Images & Submit</Text>

            <Text style={styles.label}>Property Logo (optional)</Text>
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
                Tap to upload a property logo (optional).
              </Text>
            </View>

            <Text style={styles.label}>Property Cover Image</Text>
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
              <Text style={styles.label}>
                Property Gallery ({gallery.length})
              </Text>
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
                  {editingId ? 'Save Property' : 'Publish Property'}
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
  selectedBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 12,
    padding: 12,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primaryLight,
  },
  selectedTitle: { fontSize: 14, fontWeight: '800', color: COLORS.textPrimary },
  selectedSub: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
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
  addSmallBtnText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  nestedForm: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: 12,
    marginBottom: 12,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
  switchLabel: { fontSize: 13, fontWeight: '600', color: COLORS.textPrimary },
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
    marginTop: 6,
  },
  uploadSmallBtnText: { fontSize: 12.5, fontWeight: '700', color: COLORS.primary },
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
