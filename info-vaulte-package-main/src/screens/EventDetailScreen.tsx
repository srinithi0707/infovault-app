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
import { Calendar, Check, Edit3, Users, X } from 'lucide-react-native';
import {
  createEventBookingApi,
  EventBookingDTO,
  EventProviderDTO,
  fetchEventProviderById,
  fetchMyEventBookings,
  updateEventBookingStatusApi,
} from '../api/eventsRealEstateApi';
import { SocialPlatform } from '../components/BrandSocialIcons';
import { UniversalProfileDetailLayout } from '../components/UniversalProfileDetailLayout';
import { useAuth } from '../context/AuthContext';
import {
  EVENT_FIELD_SCHEMAS,
  EVENT_GROUPS,
  resolveEventGroupKey,
} from '../data/eventsCategoriesConfig';
import { COLORS, RADIUS, SHADOWS, SPACING } from '../theme/theme';

interface EventDetailScreenProps {
  providerId: string;
  onBack: () => void;
  onEdit?: (providerId: string) => void;
}

export const EventDetailScreen: React.FC<EventDetailScreenProps> = ({
  providerId,
  onBack,
  onEdit,
}) => {
  const { user, customerToken: token } = useAuth();
  const [provider, setProvider] = useState<EventProviderDTO | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Book Now Modal
  const [bookOpen, setBookOpen] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [email, setEmail] = useState('');
  const [eventType, setEventType] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [eventTime, setEventTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [eventLocation, setEventLocation] = useState('');
  const [guestCount, setGuestCount] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [requirements, setRequirements] = useState('');
  const [budget, setBudget] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [bookErr, setBookErr] = useState('');

  const [ownerBookings, setOwnerBookings] = useState<EventBookingDTO[]>([]);

  useEffect(() => {
    let active = true;
    fetchEventProviderById(providerId)
      .then((res) => {
        if (active) setProvider(res.provider);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Unable to load event provider');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [providerId]);

  useEffect(() => {
    if (!user?.id || provider?.ownerId !== user.id || !token) return;
    let active = true;
    fetchMyEventBookings(token)
      .then((res) => {
        if (active) {
          setOwnerBookings((res.incomingBookings || []).filter((b) => b.providerId === providerId));
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [user?.id, provider?.ownerId, token, providerId]);

  const groupKey = useMemo(
    () => resolveEventGroupKey(provider?.eventCategory),
    [provider?.eventCategory]
  );

  const bookingKind = useMemo(
    () => EVENT_GROUPS.find((g) => g.key === groupKey)?.bookingKind || 'service',
    [groupKey]
  );

  const fieldLabelMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const f of EVENT_FIELD_SCHEMAS[groupKey] || []) {
      map[f.key] = f.label;
    }
    return map;
  }, [groupKey]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  if (!provider || error) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>{error || 'Provider not found'}</Text>
        <TouchableOpacity style={styles.backFallbackBtn} onPress={onBack}>
          <Text style={styles.backFallbackText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const isOwner = Boolean(user?.id && provider.ownerId === user.id);
  const specEntries = Object.entries(provider.categorySpecificInformation || {}).filter(
    ([, v]) => Boolean(v && String(v).trim())
  );

  const bannerImages = Array.from(
    new Set(
      [
        ...(provider.coverImage ? [provider.coverImage] : []),
        ...(provider.gallery || []),
        ...(provider.logo && !provider.coverImage && (!provider.gallery || provider.gallery.length === 0)
          ? [provider.logo]
          : []),
      ].filter(Boolean)
    )
  );

  const socialLinks = Object.entries(provider.socialMedia || {})
    .filter(([k, v]) => k !== 'other' && Boolean(v && String(v).trim()))
    .map(([platform, url]) => ({
      platform: platform.toLowerCase() as SocialPlatform,
      url: String(url),
    }));

  const submitBooking = async () => {
    setBookErr('');
    if (!customerName.trim() || !mobileNumber.trim() || !eventDate.trim()) {
      setBookErr('Customer Name, Mobile Number, and Event/Start Date (YYYY-MM-DD) are required.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await createEventBookingApi(
        provider.id,
        {
          bookingKind,
          customerName: customerName.trim(),
          mobileNumber: mobileNumber.trim(),
          whatsappNumber: whatsappNumber.trim() || mobileNumber.trim(),
          email: email.trim(),
          eventDate: eventDate.trim(),
          endDate: endDate.trim(),
          eventDetails: {
            eventType: eventType.trim(),
            eventTime: eventTime.trim(),
            endTime: endTime.trim(),
            eventLocation: eventLocation.trim(),
            guestCount: guestCount.trim(),
            quantity: quantity.trim(),
            requirements: requirements.trim(),
            budget: budget.trim(),
            selectedService: provider.eventSubcategory,
          },
        },
        token
      );
      setBookOpen(false);
      Alert.alert(
        'Booking Request Submitted',
        `Request ID: ${res.booking.id.slice(0, 8)} • Status: ${res.booking.bookingStatus}`
      );
    } catch (err: unknown) {
      setBookErr(err instanceof Error ? err.message : 'Failed to submit booking.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={{ flex: 1 }}>
      <UniversalProfileDetailLayout
        targetId={provider.id}
        profileType="business"
        name={provider.providerName}
        categoryLabel={`${provider.eventCategory} • ${provider.eventSubcategory}`}
        badgeText={provider.approvalStatus === 'APPROVED' ? 'Verified Event Service' : provider.approvalStatus}
        bannerImages={bannerImages}
        avatarUrl={provider.logo || null}
        about={provider.description}
        infoRows={[
          ...(provider.contactInformation?.contactPerson
            ? [{ label: 'Contact Person', value: provider.contactInformation.contactPerson }]
            : []),
          ...(provider.availability?.notes
            ? [{ label: 'Availability', value: String(provider.availability.notes) }]
            : []),
        ]}
        phone={provider.contactInformation?.phone}
        whatsapp={provider.contactInformation?.whatsapp || provider.contactInformation?.phone}
        email={provider.contactInformation?.email}
        address={provider.address}
        locationText={[provider.town, provider.district].filter(Boolean).join(', ')}
        website={provider.contactInformation?.website}
        socialLinks={socialLinks}
        onBack={onBack}
      >
        <TouchableOpacity style={styles.bookNowBtn} onPress={() => setBookOpen(true)}>
          <Calendar size={18} color="#FFFFFF" />
          <Text style={styles.bookNowText}>BOOK NOW</Text>
        </TouchableOpacity>

        {isOwner && onEdit ? (
          <TouchableOpacity style={styles.ownerEditBtn} onPress={() => onEdit(provider.id)}>
            <Edit3 size={16} color={COLORS.primary} />
            <Text style={styles.ownerEditText}>Edit Event Profile</Text>
          </TouchableOpacity>
        ) : null}

        {provider.services.length > 0 ? (
          <View style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>Services Offered</Text>
            <View style={styles.chipWrap}>
              {provider.services.map((s, i) => (
                <View key={i} style={styles.pill}><Text style={styles.pillText}>{s}</Text></View>
              ))}
            </View>
          </View>
        ) : null}

        {provider.packages.length > 0 ? (
          <View style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>Packages</Text>
            <View style={styles.chipWrap}>
              {provider.packages.map((p, i) => (
                <View key={i} style={styles.pill}><Text style={styles.pillText}>{p}</Text></View>
              ))}
            </View>
          </View>
        ) : null}

        {specEntries.length > 0 ? (
          <View style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>{provider.eventSubcategory} Details</Text>
            {specEntries.map(([k, v]) => (
              <View key={k} style={styles.kvRow}>
                <Text style={styles.kvLabel}>{fieldLabelMap[k] || k}</Text>
                <Text style={styles.kvValue}>{v}</Text>
              </View>
            ))}
          </View>
        ) : null}

        {provider.gallery.length > 0 ? (
          <View style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>Gallery</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
              {provider.gallery.map((img, idx) => (
                <Image key={idx} source={{ uri: img }} style={styles.galleryImg} />
              ))}
            </ScrollView>
          </View>
        ) : null}

        {isOwner ? (
          <View style={styles.sectionCard}>
            <View style={styles.titleRow}>
              <Users size={16} color={COLORS.primary} />
              <Text style={styles.sectionTitle}>Booking Requests ({ownerBookings.length})</Text>
            </View>
            {ownerBookings.length === 0 ? (
              <Text style={styles.bodyText}>No booking requests yet.</Text>
            ) : (
              ownerBookings.map((b) => (
                <View key={b.id} style={styles.bookingCard}>
                  <Text style={styles.kvValue}>{b.customerInformation.customerName} ({b.customerInformation.mobileNumber})</Text>
                  <Text style={styles.kvLabel}>Date: {b.eventDate}{b.endDate ? ` → ${b.endDate}` : ''} • Status: {b.bookingStatus}</Text>
                  {b.bookingStatus === 'Pending' && token ? (
                    <View style={styles.ownerActions}>
                      <TouchableOpacity
                        style={styles.confirmBtn}
                        onPress={async () => {
                          await updateEventBookingStatusApi(b.id, 'Confirmed', token);
                          setOwnerBookings((prev) => prev.map((x) => x.id === b.id ? { ...x, bookingStatus: 'Confirmed' } : x));
                        }}
                      >
                        <Check size={14} color="#FFFFFF" />
                        <Text style={styles.actionText}>Confirm</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={styles.rejectBtn}
                        onPress={async () => {
                          await updateEventBookingStatusApi(b.id, 'Rejected', token);
                          setOwnerBookings((prev) => prev.map((x) => x.id === b.id ? { ...x, bookingStatus: 'Rejected' } : x));
                        }}
                      >
                        <X size={14} color="#FFFFFF" />
                        <Text style={styles.actionText}>Reject</Text>
                      </TouchableOpacity>
                    </View>
                  ) : null}
                </View>
              ))
            )}
          </View>
        ) : null}
      </UniversalProfileDetailLayout>

      <Modal visible={bookOpen} animationType="slide" transparent onRequestClose={() => setBookOpen(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Book {provider.providerName}</Text>
              <TouchableOpacity onPress={() => setBookOpen(false)}><X size={20} color={COLORS.textPrimary} /></TouchableOpacity>
            </View>
            <ScrollView keyboardShouldPersistTaps="handled">
              {bookErr ? <Text style={styles.modalError}>{bookErr}</Text> : null}
              <Text style={styles.label}>Customer Name *</Text>
              <TextInput style={styles.input} value={customerName} onChangeText={setCustomerName} placeholder="Full name" placeholderTextColor={COLORS.textMuted} />
              <View style={styles.row2}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.label}>Mobile Number *</Text>
                  <TextInput style={styles.input} value={mobileNumber} onChangeText={setMobileNumber} placeholder="Phone" keyboardType="phone-pad" placeholderTextColor={COLORS.textMuted} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.label}>WhatsApp Number</Text>
                  <TextInput style={styles.input} value={whatsappNumber} onChangeText={setWhatsappNumber} placeholder="WhatsApp" keyboardType="phone-pad" placeholderTextColor={COLORS.textMuted} />
                </View>
              </View>
              <Text style={styles.label}>Email (optional)</Text>
              <TextInput style={styles.input} value={email} onChangeText={setEmail} placeholder="Email" autoCapitalize="none" placeholderTextColor={COLORS.textMuted} />
              <Text style={styles.label}>{bookingKind === 'rental' ? 'Rental Start Date (YYYY-MM-DD) *' : 'Event Date (YYYY-MM-DD) *'}</Text>
              <TextInput style={styles.input} value={eventDate} onChangeText={setEventDate} placeholder="2027-01-15" placeholderTextColor={COLORS.textMuted} />
              {bookingKind === 'rental' ? (
                <>
                  <Text style={styles.label}>Rental End Date (YYYY-MM-DD)</Text>
                  <TextInput style={styles.input} value={endDate} onChangeText={setEndDate} placeholder="2027-01-16" placeholderTextColor={COLORS.textMuted} />
                  <Text style={styles.label}>Quantity</Text>
                  <TextInput style={styles.input} value={quantity} onChangeText={setQuantity} keyboardType="numeric" placeholderTextColor={COLORS.textMuted} />
                </>
              ) : (
                <View style={styles.row2}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.label}>Start Time</Text>
                    <TextInput style={styles.input} value={eventTime} onChangeText={setEventTime} placeholder="9:00 AM" placeholderTextColor={COLORS.textMuted} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.label}>{bookingKind === 'venue' ? 'End Time' : 'Guests'}</Text>
                    <TextInput style={styles.input} value={bookingKind === 'venue' ? endTime : guestCount} onChangeText={bookingKind === 'venue' ? setEndTime : setGuestCount} placeholder={bookingKind === 'venue' ? '5:00 PM' : '300'} placeholderTextColor={COLORS.textMuted} />
                  </View>
                </View>
              )}
              <Text style={styles.label}>{bookingKind === 'rental' ? 'Delivery Location' : 'Event Type & Location'}</Text>
              <TextInput style={styles.input} value={eventLocation} onChangeText={setEventLocation} placeholder="Udumalpet / Palani / Pollachi / Madathukulam" placeholderTextColor={COLORS.textMuted} />
              <Text style={styles.label}>Event Type</Text>
              <TextInput style={styles.input} value={eventType} onChangeText={setEventType} placeholder="Wedding / Reception / Birthday / Corporate" placeholderTextColor={COLORS.textMuted} />
              <Text style={styles.label}>Requirements / Description</Text>
              <TextInput style={styles.input} value={requirements} onChangeText={setRequirements} placeholder="Specific details" multiline placeholderTextColor={COLORS.textMuted} />
              <Text style={styles.label}>Budget (optional)</Text>
              <TextInput style={styles.input} value={budget} onChangeText={setBudget} placeholder="Approximate budget" placeholderTextColor={COLORS.textMuted} />
              <TouchableOpacity style={[styles.bookNowBtn, submitting && { opacity: 0.65 }]} disabled={submitting} onPress={submitBooking}>
                {submitting ? <ActivityIndicator size="small" color="#FFFFFF" /> : <Text style={styles.bookNowText}>Submit Booking Request</Text>}
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, backgroundColor: COLORS.background },
  errorText: { fontSize: 15, color: COLORS.textSecondary, marginBottom: 12 },
  backFallbackBtn: { backgroundColor: COLORS.primary, paddingHorizontal: 18, paddingVertical: 10, borderRadius: RADIUS.pill },
  backFallbackText: { color: '#FFFFFF', fontWeight: '700' },
  bookNowBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: COLORS.primary, paddingVertical: 14, borderRadius: RADIUS.md },
  bookNowText: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },
  ownerEditBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: COLORS.primaryLight, paddingVertical: 11, borderRadius: RADIUS.md },
  ownerEditText: { color: COLORS.primary, fontSize: 13.5, fontWeight: '800' },
  sectionCard: { backgroundColor: COLORS.surface, borderRadius: RADIUS.lg, padding: SPACING.md, borderWidth: 1, borderColor: COLORS.border, ...SHADOWS.subtle, gap: 8 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  sectionTitle: { fontSize: 15, fontWeight: '800', color: COLORS.textPrimary },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  pill: { backgroundColor: COLORS.primaryLight, paddingHorizontal: 10, paddingVertical: 5, borderRadius: RADIUS.pill },
  pillText: { fontSize: 12, fontWeight: '700', color: COLORS.primary },
  kvRow: { paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: COLORS.background },
  kvLabel: { fontSize: 11.5, fontWeight: '700', color: COLORS.textMuted },
  kvValue: { fontSize: 13.5, fontWeight: '600', color: COLORS.textPrimary, marginTop: 2 },
  galleryImg: { width: 170, height: 118, borderRadius: RADIUS.md },
  bodyText: { fontSize: 13, color: COLORS.textSecondary },
  bookingCard: { backgroundColor: COLORS.background, borderRadius: RADIUS.md, padding: 10, gap: 4 },
  ownerActions: { flexDirection: 'row', gap: 8, marginTop: 6 },
  confirmBtn: { flex: 1, flexDirection: 'row', gap: 4, backgroundColor: '#16A34A', paddingVertical: 8, borderRadius: RADIUS.md, alignItems: 'center', justifyContent: 'center' },
  rejectBtn: { flex: 1, flexDirection: 'row', gap: 4, backgroundColor: '#DC2626', paddingVertical: 8, borderRadius: RADIUS.md, alignItems: 'center', justifyContent: 'center' },
  actionText: { color: '#FFFFFF', fontSize: 12.5, fontWeight: '700' },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalSheet: { backgroundColor: COLORS.surface, borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: SPACING.md, maxHeight: '88%' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  modalTitle: { fontSize: 16, fontWeight: '800', color: COLORS.textPrimary, flex: 1 },
  modalError: { backgroundColor: '#FEF2F2', color: '#B91C1C', padding: 10, borderRadius: RADIUS.md, marginBottom: 10, fontSize: 12.5, fontWeight: '600' },
  label: { fontSize: 12, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 4, marginTop: 6 },
  input: { backgroundColor: COLORS.background, borderWidth: 1, borderColor: COLORS.border, borderRadius: RADIUS.md, paddingHorizontal: 10, paddingVertical: 9, fontSize: 13.5, color: COLORS.textPrimary, marginBottom: 8 },
  row2: { flexDirection: 'row', gap: 8 },
});
