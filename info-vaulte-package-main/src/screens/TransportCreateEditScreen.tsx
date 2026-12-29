import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { ArrowLeft, Check, Send } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  createCategoryProfile,
  fetchTransportDetail,
  TRANSPORT_SUBCATEGORIES,
  updateCategoryProfile,
  WEEK_DAYS,
} from '../api/categoryProfileApi';
import { useAuth } from '../context/AuthContext';
import { COLORS, RADIUS, SHADOWS, SPACING } from '../theme/theme';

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
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [businessName, setBusinessName] = useState('');
  const [transportType, setTransportType] = useState<string>(
    TRANSPORT_SUBCATEGORIES[0]
  );
  const [vehicleType, setVehicleType] = useState('');
  const [startingLocation, setStartingLocation] = useState('');
  const [destination, setDestination] = useState('');
  const [intermediateStopsText, setIntermediateStopsText] = useState('');
  const [routeDescription, setRouteDescription] = useState('');
  const [departureTime, setDepartureTime] = useState('');
  const [arrivalTime, setArrivalTime] = useState('');
  const [operatingDays, setOperatingDays] = useState<string[]>(['Daily']);
  const [ticketPrice, setTicketPrice] = useState('');
  const [bookingContact, setBookingContact] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [district, setDistrict] = useState('Coimbatore');
  const [location, setLocation] = useState('');
  const [vehicleImageUrl, setVehicleImageUrl] = useState('');
  const [routeInfo, setRouteInfo] = useState('');

  useEffect(() => {
    if (!profileId) return;
    let active = true;
    fetchTransportDetail(profileId, customerToken)
      .then(({ transport }) => {
        if (!active) return;
        setBusinessName(transport.businessName || '');
        setTransportType(transport.transportType || TRANSPORT_SUBCATEGORIES[0]);
        setVehicleType(transport.vehicleType || '');
        setStartingLocation(transport.startingLocation || '');
        setDestination(transport.destination || '');
        setIntermediateStopsText((transport.intermediateStops || []).join(', '));
        setRouteDescription(transport.routeDescription || '');
        setDepartureTime(transport.departureTime || '');
        setArrivalTime(transport.arrivalTime || '');
        setOperatingDays(transport.operatingDays || ['Daily']);
        setTicketPrice(transport.ticketPrice || '');
        setBookingContact(transport.bookingContact || '');
        setWhatsappNumber(transport.whatsappNumber || '');
        setDistrict(transport.district || 'Coimbatore');
        setLocation(transport.location || '');
        setVehicleImageUrl(transport.vehicleImages?.[0] || '');
        setRouteInfo(transport.routeInfo || '');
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
        'Transport Business Name, Starting Location, and Destination are required.'
      );
      return;
    }
    const stops = intermediateStopsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      categoryKey: 'transport',
      businessName: businessName.trim(),
      transportType,
      vehicleType: vehicleType.trim() || null,
      startingLocation: startingLocation.trim(),
      destination: destination.trim(),
      intermediateStops: stops,
      routeDescription: routeDescription.trim() || null,
      departureTime: departureTime.trim() || null,
      arrivalTime: arrivalTime.trim() || null,
      operatingDays: operatingDays.length ? operatingDays : ['Daily'],
      ticketPrice: ticketPrice.trim() || null,
      bookingContact: bookingContact.trim() || null,
      whatsappNumber: whatsappNumber.trim() || null,
      location: location.trim() || null,
      district: district.trim() || null,
      vehicleImages: vehicleImageUrl.trim() ? [vehicleImageUrl.trim()] : [],
      routeInfo: routeInfo.trim() || null,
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
          : 'Unable to save transport profile.'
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
          <Text style={styles.headerTitle}>Transport Profile</Text>
          <View style={styles.spacer} />
        </View>
        <View style={styles.center}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <ArrowLeft size={20} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {profileId ? 'Edit Transport Listing' : 'Create Transport Listing'}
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
          <Text style={styles.sectionTitle}>1. Transport Business & Type</Text>
          <Text style={styles.label}>Transport Business Name *</Text>
          <TextInput
            style={styles.input}
            value={businessName}
            onChangeText={setBusinessName}
            placeholder="e.g. Sri Annamalai Travels"
            placeholderTextColor={COLORS.textMuted}
          />

          <Text style={styles.label}>Transport Subcategory *</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipRow}
          >
            {TRANSPORT_SUBCATEGORIES.map((sub) => (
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

          <Text style={styles.label}>Vehicle Type</Text>
          <TextInput
            style={styles.input}
            value={vehicleType}
            onChangeText={setVehicleType}
            placeholder="e.g. AC Sleeper / 52-Seater / Innova Crysta"
            placeholderTextColor={COLORS.textMuted}
          />

          <Text style={styles.label}>Vehicle Image URL</Text>
          <TextInput
            style={styles.input}
            value={vehicleImageUrl}
            onChangeText={setVehicleImageUrl}
            placeholder="https://..."
            placeholderTextColor={COLORS.textMuted}
            autoCapitalize="none"
          />
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>2. Route & Schedule</Text>
          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Starting Location *</Text>
              <TextInput
                style={styles.input}
                value={startingLocation}
                onChangeText={setStartingLocation}
                placeholder="Coimbatore"
                placeholderTextColor={COLORS.textMuted}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Destination *</Text>
              <TextInput
                style={styles.input}
                value={destination}
                onChangeText={setDestination}
                placeholder="Chennai"
                placeholderTextColor={COLORS.textMuted}
              />
            </View>
          </View>

          <Text style={styles.label}>Intermediate Stops (comma separated)</Text>
          <TextInput
            style={styles.input}
            value={intermediateStopsText}
            onChangeText={setIntermediateStopsText}
            placeholder="Tiruppur, Erode, Salem, Villupuram"
            placeholderTextColor={COLORS.textMuted}
          />

          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Departure Time</Text>
              <TextInput
                style={styles.input}
                value={departureTime}
                onChangeText={setDepartureTime}
                placeholder="09:30 PM"
                placeholderTextColor={COLORS.textMuted}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Arrival Time</Text>
              <TextInput
                style={styles.input}
                value={arrivalTime}
                onChangeText={setArrivalTime}
                placeholder="06:15 AM"
                placeholderTextColor={COLORS.textMuted}
              />
            </View>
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

          <Text style={styles.label}>Route Description & Information</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={routeDescription}
            onChangeText={setRouteDescription}
            placeholder="Boarding points, amenities, highway route..."
            placeholderTextColor={COLORS.textMuted}
            multiline
          />
          <TextInput
            style={styles.input}
            value={routeInfo}
            onChangeText={setRouteInfo}
            placeholder="Additional route note (e.g. Via NH-544)"
            placeholderTextColor={COLORS.textMuted}
          />
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>3. Pricing & Booking Contact</Text>
          <Text style={styles.label}>Ticket Price (Optional)</Text>
          <TextInput
            style={styles.input}
            value={ticketPrice}
            onChangeText={setTicketPrice}
            placeholder="e.g. ₹650 per seat"
            placeholderTextColor={COLORS.textMuted}
          />
          <Text style={styles.label}>Booking Contact Number</Text>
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
          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>District</Text>
              <TextInput
                style={styles.input}
                value={district}
                onChangeText={setDistrict}
                placeholder="Coimbatore"
                placeholderTextColor={COLORS.textMuted}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Stand / Office Location</Text>
              <TextInput
                style={styles.input}
                value={location}
                onChangeText={setLocation}
                placeholder="Gandhipuram"
                placeholderTextColor={COLORS.textMuted}
              />
            </View>
          </View>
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
                <Text style={styles.submitBtnText}>Submit for Approval</Text>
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
  errorBox: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FCA5A5',
    borderRadius: RADIUS.md,
    padding: SPACING.md,
  },
  errorText: { color: '#B91C1C', fontSize: 13, fontWeight: '600' },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    gap: 8,
    ...SHADOWS.subtle,
  },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginTop: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: COLORS.textPrimary,
    backgroundColor: COLORS.background,
  },
  textArea: { minHeight: 74, textAlignVertical: 'top' },
  chipRow: { gap: 8, paddingVertical: 4 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText: { fontSize: 12, fontWeight: '600', color: COLORS.textSecondary },
  chipTextActive: { color: '#FFFFFF' },
  daysWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 4 },
  dayPill: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  row: { flexDirection: 'row', gap: SPACING.md },
  actionsRow: { flexDirection: 'row', gap: SPACING.md, marginTop: 4 },
  draftBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    paddingVertical: 13,
  },
  draftBtnText: { fontSize: 14, fontWeight: '700', color: COLORS.textSecondary },
  submitBtn: {
    flex: 1.4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    paddingVertical: 13,
  },
  submitBtnText: { fontSize: 14, fontWeight: '700', color: '#FFFFFF' },
});
