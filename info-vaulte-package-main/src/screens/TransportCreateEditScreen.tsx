import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { ArrowLeft, Check, Plus, Send, Trash2 } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  createCategoryProfile,
  fetchTransportDetail,
  updateCategoryProfile,
  WEEK_DAYS,
} from '../api/categoryProfileApi';
import { uploadImageApi } from '../api/backendApi';
import { CircularLogoPicker } from '../components/CircularLogoPicker';
import { useAuth } from '../context/AuthContext';
import { COLORS, RADIUS, SHADOWS, SPACING } from '../theme/theme';

const TOURIST_TRAVEL_TYPES = [
  'Tourist Bus',
  'Tourist Van',
  'Tourist Car',
  'Travel Agencies',
  'Group Tour Operators',
  'Local Tourism Transport',
  'Rental Transport Services',
] as const;

const LAUNCH_LOCATIONS = [
  'Udumalpet',
  'Palani',
  'Pollachi',
  'Madathukulam',
] as const;

const TRIP_DURATIONS = ['One-Day Trips', 'Multi-Day Trips', 'Both'] as const;

interface TransportCreateEditScreenProps {
  profileId?: string;
  onBack: () => void;
  onSaved: (profileId: string) => void;
}

export const TransportCreateEditScreen: React.FC<
  TransportCreateEditScreenProps
> = ({ profileId, onBack, onSaved }) => {
  const insets = useSafeAreaInsets();
  const { customerToken } = useAuth();

  const [loading, setLoading] = useState(Boolean(profileId));
  const [saving, setSaving] = useState(false);
  const [uploadingPhotos, setUploadingPhotos] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [businessName, setBusinessName] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [businessLogo, setBusinessLogo] = useState<string | null>(null);
  const [transportType, setTransportType] = useState<string>('Tourist Bus');
  const [vehicleType, setVehicleType] = useState('');
  const [busDetails, setBusDetails] = useState('');
  const [seatingCapacity, setSeatingCapacity] = useState('');
  const [acType, setAcType] = useState<'AC' | 'Non-AC' | 'Both'>('AC');
  const [vehicleImages, setVehicleImages] = useState<string[]>([]);
  const [startingLocation, setStartingLocation] = useState('');
  const [destination, setDestination] = useState('');
  const [availableRoutes, setAvailableRoutes] = useState('');
  const [tripDuration, setTripDuration] = useState<string>('Both');
  const [operatingDays, setOperatingDays] = useState<string[]>(['Daily']);
  const [ticketPrice, setTicketPrice] = useState('');
  const [bookingContact, setBookingContact] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [district, setDistrict] = useState('Udumalpet');
  const [location, setLocation] = useState('');
  const [googleMapsUrl, setGoogleMapsUrl] = useState('');
  const [instagramUrl, setInstagramUrl] = useState('');
  const [facebookUrl, setFacebookUrl] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');

  useEffect(() => {
    if (!profileId) return;
    let active = true;
    fetchTransportDetail(profileId, customerToken)
      .then(({ transport }) => {
        if (!active) return;
        setBusinessName(transport.businessName || '');
        setTransportType(transport.transportType || 'Tourist Bus');
        setVehicleType(transport.vehicleType || '');
        setStartingLocation(transport.startingLocation || '');
        setDestination(transport.destination || '');
        setAvailableRoutes((transport.intermediateStops || []).join(', '));
        setBusDetails(transport.routeDescription || '');
        setOperatingDays(transport.operatingDays || ['Daily']);
        setTicketPrice(transport.ticketPrice || '');
        setBookingContact(transport.bookingContact || '');
        setWhatsappNumber(transport.whatsappNumber || '');
        setDistrict(transport.district || 'Udumalpet');
        setLocation(transport.location || '');
        setVehicleImages(transport.vehicleImages || []);
      })
      .catch((err) => {
        if (active) {
          setErrorMsg(
            err instanceof Error
              ? err.message
              : 'Unable to load transport profile'
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [profileId, customerToken]);

  const toggleDay = (day: string) => {
    setOperatingDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  };

  const handlePickVehicleImages = async () => {
    if (!customerToken) {
      setErrorMsg('Please sign in to upload vehicle images.');
      return;
    }
    const picked = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: true,
      quality: 0.8,
      base64: true,
    });
    if (picked.canceled || !picked.assets?.length) return;
    setUploadingPhotos(true);
    try {
      const uploaded: string[] = [];
      for (const asset of picked.assets.slice(0, 6)) {
        const res = await uploadImageApi(
          {
            uri: asset.uri,
            base64: asset.base64,
            fileName: asset.fileName,
            mimeType: asset.mimeType,
          },
          'business-profiles',
          customerToken
        );
        if (res.url) uploaded.push(res.url);
      }
      if (uploaded.length) {
        setVehicleImages((prev) => [...prev, ...uploaded].slice(0, 8));
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to upload image');
    } finally {
      setUploadingPhotos(false);
    }
  };

  const handleSave = async (submitForApproval: boolean) => {
    setErrorMsg(null);
    if (!customerToken) {
      setErrorMsg('Please sign in to continue.');
      return;
    }
    if (
      !businessName.trim() ||
      !startingLocation.trim() ||
      !destination.trim()
    ) {
      setErrorMsg(
        'Travel Company Name, Starting Location, and Destination are required.'
      );
      return;
    }

    const stops = availableRoutes
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const summaryParts = [
      ownerName.trim() ? `Owner: ${ownerName.trim()}` : '',
      seatingCapacity.trim() ? `Seating: ${seatingCapacity.trim()}` : '',
      `Cooling: ${acType}`,
      `Trips: ${tripDuration}`,
      busDetails.trim(),
      googleMapsUrl.trim() ? `Maps: ${googleMapsUrl.trim()}` : '',
      instagramUrl.trim() ? `Instagram: ${instagramUrl.trim()}` : '',
      facebookUrl.trim() ? `Facebook: ${facebookUrl.trim()}` : '',
      websiteUrl.trim() ? `Website: ${websiteUrl.trim()}` : '',
    ].filter(Boolean);

    const combinedImages = businessLogo
      ? [businessLogo, ...vehicleImages.filter((u) => u !== businessLogo)]
      : vehicleImages;

    const payload = {
      categoryKey: 'transport',
      businessName: businessName.trim(),
      transportType,
      vehicleType:
        [
          vehicleType.trim(),
          seatingCapacity.trim() ? `${seatingCapacity.trim()} Seater` : '',
          acType,
        ]
          .filter(Boolean)
          .join(' • ') || null,
      startingLocation: startingLocation.trim(),
      destination: destination.trim(),
      intermediateStops: stops,
      routeDescription: summaryParts.join(' | ') || null,
      operatingDays: operatingDays.length ? operatingDays : ['Daily'],
      ticketPrice: ticketPrice.trim() || null,
      bookingContact: bookingContact.trim() || null,
      whatsappNumber: whatsappNumber.trim() || null,
      location: location.trim() || district,
      district,
      vehicleImages: combinedImages,
      routeInfo: `${tripDuration}${seatingCapacity ? ` • ${seatingCapacity} Seats` : ''} • ${acType}`,
      submitForApproval,
    };

    setSaving(true);
    try {
      if (profileId) {
        await updateCategoryProfile(profileId, payload, customerToken);
        onSaved(profileId);
      } else {
        const created = await createCategoryProfile(payload, customerToken);
        onSaved(created.id);
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Unable to save Tourist Travels profile.'
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={[styles.root, { paddingTop: insets.top }]}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onBack} style={styles.backBtn}>
            <ArrowLeft size={20} color={COLORS.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Tourist Travels Profile</Text>
          <View style={styles.spacer} />
        </View>
        <View style={styles.center}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      </View>
    );
  }

  const isBusSelected = transportType === 'Tourist Bus' || transportType === 'Tourist Van';

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <ArrowLeft size={20} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {profileId ? 'Edit Tourist Travels' : 'Create Tourist Travels Profile'}
        </Text>
        <View style={styles.spacer} />
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.body,
          { paddingBottom: insets.bottom + 36 },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        {errorMsg ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{errorMsg}</Text>
          </View>
        ) : null}

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>1. Travel Company &amp; Vehicle Type</Text>

          <View style={{ alignItems: 'center', marginVertical: 6 }}>
            <CircularLogoPicker
              imageUri={businessLogo}
              accessToken={customerToken}
              uploadFolder="business-profiles"
              onChange={setBusinessLogo}
              onError={(m) => setErrorMsg(m)}
              size={84}
              label="Business Logo"
            />
          </View>

          <Text style={styles.label}>Travel Company Name *</Text>
          <TextInput
            style={styles.input}
            value={businessName}
            onChangeText={setBusinessName}
            placeholder="e.g. Sri Annamalai Tourist Travels"
            placeholderTextColor={COLORS.textMuted}
          />

          <Text style={styles.label}>Owner Name</Text>
          <TextInput
            style={styles.input}
            value={ownerName}
            onChangeText={setOwnerName}
            placeholder="Owner full name"
            placeholderTextColor={COLORS.textMuted}
          />

          <Text style={styles.label}>Service / Vehicle Category *</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipRow}
          >
            {TOURIST_TRAVEL_TYPES.map((sub) => (
              <TouchableOpacity
                key={sub}
                style={[styles.chip, transportType === sub && styles.chipActive]}
                onPress={() => setTransportType(sub)}
              >
                <Text
                  style={[
                    styles.chipText,
                    transportType === sub && styles.chipTextActive,
                  ]}
                >
                  {sub}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <Text style={styles.label}>Available Vehicle Types</Text>
          <TextInput
            style={styles.input}
            value={vehicleType}
            onChangeText={setVehicleType}
            placeholder="e.g. Coach Bus, Tempo Traveller, Innova Crysta"
            placeholderTextColor={COLORS.textMuted}
          />

          {isBusSelected ? (
            <>
              <View style={styles.row}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.label}>Bus / Van Seating Capacity</Text>
                  <TextInput
                    style={styles.input}
                    value={seatingCapacity}
                    onChangeText={setSeatingCapacity}
                    placeholder="e.g. 52 / 21 / 12"
                    placeholderTextColor={COLORS.textMuted}
                    keyboardType="number-pad"
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.label}>AC / Non-AC</Text>
                  <View style={styles.daysWrap}>
                    {(['AC', 'Non-AC', 'Both'] as const).map((opt) => (
                      <TouchableOpacity
                        key={opt}
                        style={[styles.dayPill, acType === opt && styles.chipActive]}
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
                </View>
              </View>

              <Text style={styles.label}>Bus Details &amp; Amenities</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={busDetails}
                onChangeText={setBusDetails}
                placeholder="Push-back seats, music system, luggage space..."
                placeholderTextColor={COLORS.textMuted}
                multiline
              />
            </>
          ) : null}

          <Text style={styles.label}>Vehicle Images (Multiple)</Text>
          <TouchableOpacity
            onPress={handlePickVehicleImages}
            disabled={uploadingPhotos}
            style={styles.uploadBtn}
          >
            {uploadingPhotos ? (
              <ActivityIndicator size="small" color={COLORS.primary} />
            ) : (
              <>
                <Plus size={15} color={COLORS.primary} />
                <Text style={styles.uploadBtnText}>Upload Vehicle Photos</Text>
              </>
            )}
          </TouchableOpacity>
          {vehicleImages.length > 0 ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 8 }}>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                {vehicleImages.map((img) => (
                  <View key={img} style={{ position: 'relative' }}>
                    <Image source={{ uri: img }} style={styles.thumbImg} />
                    <TouchableOpacity
                      onPress={() =>
                        setVehicleImages((prev) => prev.filter((u) => u !== img))
                      }
                      style={styles.removeImgBtn}
                    >
                      <Trash2 size={12} color="#FFFFFF" />
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            </ScrollView>
          ) : null}
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>2. Routes, Trips &amp; Pricing</Text>
          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Starting Location *</Text>
              <TextInput
                style={styles.input}
                value={startingLocation}
                onChangeText={setStartingLocation}
                placeholder="Udumalpet"
                placeholderTextColor={COLORS.textMuted}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Destination Locations *</Text>
              <TextInput
                style={styles.input}
                value={destination}
                onChangeText={setDestination}
                placeholder="Munnar / Valparai / Ooty"
                placeholderTextColor={COLORS.textMuted}
              />
            </View>
          </View>

          <Text style={styles.label}>Available Routes (comma separated)</Text>
          <TextInput
            style={styles.input}
            value={availableRoutes}
            onChangeText={setAvailableRoutes}
            placeholder="Pollachi, Aliyar, Topslip, Palani, Kodaikanal"
            placeholderTextColor={COLORS.textMuted}
          />

          <Text style={styles.label}>Trip Packages</Text>
          <View style={styles.daysWrap}>
            {TRIP_DURATIONS.map((t) => (
              <TouchableOpacity
                key={t}
                style={[styles.dayPill, tripDuration === t && styles.chipActive]}
                onPress={() => setTripDuration(t)}
              >
                <Text
                  style={[
                    styles.chipText,
                    tripDuration === t && styles.chipTextActive,
                  ]}
                >
                  {t}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.label}>Operating Days</Text>
          <View style={styles.daysWrap}>
            {WEEK_DAYS.map((day) => {
              const active = operatingDays.includes(day);
              return (
                <TouchableOpacity
                  key={day}
                  style={[styles.dayPill, active && styles.chipActive]}
                  onPress={() => toggleDay(day)}
                >
                  <Text
                    style={[
                      styles.chipText,
                      active && styles.chipTextActive,
                    ]}
                  >
                    {day}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={styles.label}>Rental Pricing</Text>
          <TextInput
            style={styles.input}
            value={ticketPrice}
            onChangeText={setTicketPrice}
            placeholder="e.g. ₹22/km or ₹4,500/day"
            placeholderTextColor={COLORS.textMuted}
          />
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>3. Location, Contact &amp; Socials</Text>
          <Text style={styles.label}>Launch Location *</Text>
          <View style={styles.daysWrap}>
            {LAUNCH_LOCATIONS.map((loc) => (
              <TouchableOpacity
                key={loc}
                style={[styles.dayPill, district === loc && styles.chipActive]}
                onPress={() => setDistrict(loc)}
              >
                <Text
                  style={[
                    styles.chipText,
                    district === loc && styles.chipTextActive,
                  ]}
                >
                  {loc === 'Udumalpet' ? 'Udumalai (Udumalpet)' : loc}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.label}>Address / Office Location</Text>
          <TextInput
            style={styles.input}
            value={location}
            onChangeText={setLocation}
            placeholder="Full office / stand address"
            placeholderTextColor={COLORS.textMuted}
          />

          <Text style={styles.label}>Contact Number *</Text>
          <TextInput
            style={styles.input}
            value={bookingContact}
            onChangeText={setBookingContact}
            placeholder="+91 98422 00000"
            placeholderTextColor={COLORS.textMuted}
            keyboardType="phone-pad"
          />

          <Text style={styles.label}>WhatsApp Number</Text>
          <TextInput
            style={styles.input}
            value={whatsappNumber}
            onChangeText={setWhatsappNumber}
            placeholder="+91 98422 00000"
            placeholderTextColor={COLORS.textMuted}
            keyboardType="phone-pad"
          />

          <Text style={styles.label}>Google Maps Location URL</Text>
          <TextInput
            style={styles.input}
            value={googleMapsUrl}
            onChangeText={setGoogleMapsUrl}
            placeholder="https://maps.google.com/..."
            placeholderTextColor={COLORS.textMuted}
            autoCapitalize="none"
          />

          <Text style={styles.label}>Instagram URL / Handle</Text>
          <TextInput
            style={styles.input}
            value={instagramUrl}
            onChangeText={setInstagramUrl}
            placeholder="https://instagram.com/..."
            placeholderTextColor={COLORS.textMuted}
            autoCapitalize="none"
          />

          <Text style={styles.label}>Facebook URL</Text>
          <TextInput
            style={styles.input}
            value={facebookUrl}
            onChangeText={setFacebookUrl}
            placeholder="https://facebook.com/..."
            placeholderTextColor={COLORS.textMuted}
            autoCapitalize="none"
          />

          <Text style={styles.label}>Website URL</Text>
          <TextInput
            style={styles.input}
            value={websiteUrl}
            onChangeText={setWebsiteUrl}
            placeholder="https://..."
            placeholderTextColor={COLORS.textMuted}
            autoCapitalize="none"
          />
        </View>

        <View style={styles.actionsRow}>
          <TouchableOpacity
            style={styles.draftBtn}
            onPress={() => handleSave(false)}
            disabled={saving}
          >
            <Check size={16} color={COLORS.textSecondary} />
            <Text style={styles.draftBtnText}>Save Draft</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.submitBtn}
            onPress={() => handleSave(true)}
            disabled={saving}
          >
            {saving ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <>
                <Send size={16} color="#FFFFFF" />
                <Text style={styles.submitBtnText}>Publish Travels</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { fontSize: 16, fontWeight: '700', color: COLORS.textPrimary },
  spacer: { width: 38 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  body: { padding: SPACING.lg, gap: SPACING.md },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 8,
    ...SHADOWS.subtle,
  },
  sectionTitle: { fontSize: 15, fontWeight: '800', color: COLORS.textPrimary, marginBottom: 4 },
  label: { fontSize: 12.5, fontWeight: '700', color: COLORS.textSecondary, marginTop: 4 },
  input: {
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13.5,
    color: COLORS.textPrimary,
  },
  textArea: { minHeight: 74, textAlignVertical: 'top' },
  row: { flexDirection: 'row', gap: 10 },
  chipRow: { flexDirection: 'row', gap: 8, paddingVertical: 4 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText: { fontSize: 12, fontWeight: '700', color: COLORS.textPrimary },
  chipTextActive: { color: '#FFFFFF' },
  daysWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 7, paddingVertical: 2 },
  dayPill: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  uploadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: RADIUS.md,
    borderWidth: 1.2,
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primaryLight,
  },
  uploadBtnText: { fontSize: 13, fontWeight: '800', color: COLORS.primary },
  thumbImg: { width: 78, height: 78, borderRadius: 10, backgroundColor: COLORS.borderLight },
  removeImgBtn: {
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
  errorBox: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: RADIUS.md,
    padding: 12,
  },
  errorText: { color: '#DC2626', fontSize: 12.5, fontWeight: '600' },
  actionsRow: { flexDirection: 'row', gap: 10 },
  draftBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 13,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  draftBtnText: { fontSize: 13.5, fontWeight: '700', color: COLORS.textSecondary },
  submitBtn: {
    flex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 13,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primary,
  },
  submitBtnText: { fontSize: 14, fontWeight: '800', color: '#FFFFFF' },
});
