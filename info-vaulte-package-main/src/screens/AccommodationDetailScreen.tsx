import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Linking,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  BedDouble,
  Calendar,
  Check,
  Edit3,
  MapPin,
  Users,
  Wifi,
  X,
} from 'lucide-react-native';
import {
  AccommodationBookingDTO,
  AccommodationDTO,
  createAccommodationBookingApi,
  fetchAccommodationById,
  fetchMyAccommodationBookings,
  updateAccommodationBookingStatusApi,
} from '../api/eduAccomApi';
import { SocialPlatform } from '../components/BrandSocialIcons';
import { UniversalProfileDetailLayout } from '../components/UniversalProfileDetailLayout';
import { useAuth } from '../context/AuthContext';
import { getAccommodationFieldsForSubcategory } from '../data/accommodationConfig';
import { COLORS, RADIUS, SHADOWS, SPACING } from '../theme/theme';

interface AccommodationDetailScreenProps {
  propertyId: string;
  onBack: () => void;
  onEdit?: (propertyId: string) => void;
}

export const AccommodationDetailScreen: React.FC<
  AccommodationDetailScreenProps
> = ({ propertyId, onBack, onEdit }) => {
  const { user, customerToken: token } = useAuth();
  const [property, setProperty] = useState<AccommodationDTO | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Book Now Modal state
  const [bookModalOpen, setBookModalOpen] = useState(false);
  const [selectedRoomId, setSelectedRoomId] = useState('');
  const [guestName, setGuestName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [email, setEmail] = useState('');
  const [checkInDate, setCheckInDate] = useState('');
  const [checkOutDate, setCheckOutDate] = useState('');
  const [adults, setAdults] = useState('2');
  const [children, setChildren] = useState('0');
  const [roomCount, setRoomCount] = useState('1');
  const [specialRequirements, setSpecialRequirements] = useState('');
  const [submittingBooking, setSubmittingBooking] = useState(false);
  const [bookingError, setBookingError] = useState('');

  // Owner Bookings state
  const [ownerBookings, setOwnerBookings] = useState<
    AccommodationBookingDTO[]
  >([]);

  const loadBookings = useCallback(async () => {
    if (!token) return;
    try {
      const res = await fetchMyAccommodationBookings(token);
      setOwnerBookings(
        (res.incomingOwnerBookings || []).filter(
          (b) => b.propertyId === propertyId
        )
      );
    } catch {
      // ignore
    }
  }, [token, propertyId]);

  useEffect(() => {
    let active = true;
    fetchAccommodationById(propertyId)
      .then((res) => {
        if (!active) return;
        setProperty(res.property);
        const firstAvail = (res.property.roomTypes || []).find(
          (r) => r.availabilityStatus !== 'Unavailable' && r.availableRooms > 0
        );
        if (firstAvail) setSelectedRoomId(firstAvail.id);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Unable to load accommodation');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [propertyId]);

  useEffect(() => {
    if (!user?.id || property?.ownerId !== user.id || !token) return;
    let active = true;
    fetchMyAccommodationBookings(token)
      .then((res) => {
        if (active) {
          setOwnerBookings(
            (res.incomingOwnerBookings || []).filter(
              (b) => b.propertyId === propertyId
            )
          );
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [user?.id, property?.ownerId, token, propertyId]);

  const fieldLabelMap = useMemo(() => {
    const map: Record<string, string> = {};
    if (!property) return map;
    for (const f of getAccommodationFieldsForSubcategory(
      property.accommodationSubcategory
    )) {
      map[f.key] = f.label;
    }
    return map;
  }, [property]);

  const calculatedNights = useMemo(() => {
    if (!checkInDate.trim() || !checkOutDate.trim()) return 0;
    const d1 = new Date(checkInDate.trim());
    const d2 = new Date(checkOutDate.trim());
    if (Number.isNaN(d1.getTime()) || Number.isNaN(d2.getTime())) return 0;
    const diff = Math.round((d2.getTime() - d1.getTime()) / (1000 * 60 * 60 * 24));
    return diff > 0 ? diff : 0;
  }, [checkInDate, checkOutDate]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  if (!property || error) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>{error || 'Property not found'}</Text>
        <TouchableOpacity style={styles.backFallbackBtn} onPress={onBack}>
          <Text style={styles.backFallbackText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const isOwner = Boolean(user?.id && property.ownerId === user.id);
  const propInfoEntries = Object.entries(property.propertyInformation || {}).filter(
    ([, v]) => Boolean(v && String(v).trim())
  );

  const bannerImages = Array.from(
    new Set(
      [
        ...(property.coverImage ? [property.coverImage] : []),
        ...(property.gallery || []),
        ...(property.logo && !property.coverImage && (!property.gallery || property.gallery.length === 0)
          ? [property.logo]
          : []),
      ].filter(Boolean)
    )
  );

  const socialLinks = Object.entries(property.socialMedia || {})
    .filter(([k, v]) => k !== 'other' && Boolean(v && String(v).trim()))
    .map(([platform, url]) => ({
      platform: platform.toLowerCase() as SocialPlatform,
      url: String(url),
    }));

  const selectedRoom = property.roomTypes.find((r) => r.id === selectedRoomId);

  const handleSubmitBooking = async () => {
    setBookingError('');
    if (!selectedRoomId) {
      setBookingError('Please select an available room type.');
      return;
    }
    if (!guestName.trim() || !mobileNumber.trim()) {
      setBookingError('Guest Name and Mobile Number are required.');
      return;
    }
    if (calculatedNights <= 0) {
      setBookingError(
        'Please enter valid Check-in and Check-out dates (YYYY-MM-DD) with Check-out after Check-in.'
      );
      return;
    }
    setSubmittingBooking(true);
    try {
      const res = await createAccommodationBookingApi(
        property.id,
        {
          roomTypeId: selectedRoomId,
          guestName: guestName.trim(),
          mobileNumber: mobileNumber.trim(),
          whatsappNumber: whatsappNumber.trim() || mobileNumber.trim(),
          email: email.trim() || undefined,
          checkInDate: checkInDate.trim(),
          checkOutDate: checkOutDate.trim(),
          adults: Math.max(1, Number(adults || 1)),
          children: Math.max(0, Number(children || 0)),
          roomCount: Math.max(1, Number(roomCount || 1)),
          specialRequirements: specialRequirements.trim() || undefined,
        },
        token
      );
      setBookModalOpen(false);
      Alert.alert(
        'Booking Request Submitted',
        `Request ID: ${res.booking.id.slice(0, 8)} • ${res.booking.nights} night(s) • Status: ${res.booking.bookingStatus}`
      );
      if (isOwner) loadBookings();
    } catch (err: unknown) {
      setBookingError(
        err instanceof Error ? err.message : 'Failed to submit booking.'
      );
    } finally {
      setSubmittingBooking(false);
    }
  };

  return (
    <View style={{ flex: 1 }}>
      <UniversalProfileDetailLayout
        targetId={property.id}
        profileType="business"
        name={property.propertyName}
        categoryLabel={property.accommodationSubcategory}
        badgeText={
          property.approvalStatus === 'APPROVED'
            ? 'Verified Stay'
            : property.approvalStatus
        }
        bannerImages={bannerImages}
        avatarUrl={property.logo || null}
        about={property.description}
        infoRows={[
          ...(property.contactInformation?.contactPerson
            ? [
                {
                  label: 'Contact Person',
                  value: property.contactInformation.contactPerson,
                },
              ]
            : []),
          ...(property.roomTypes.length > 0
            ? [
                {
                  label: 'Room Types',
                  value: `${property.roomTypes.length} option(s)`,
                },
              ]
            : []),
        ]}
        phone={property.contactInformation?.phone}
        whatsapp={
          property.contactInformation?.whatsapp ||
          property.contactInformation?.phone
        }
        email={property.contactInformation?.email}
        address={[
          property.address,
          property.pinCode ? `PIN: ${property.pinCode}` : '',
        ]
          .filter(Boolean)
          .join(', ')}
        locationText={[property.town, property.district, property.state]
          .filter(Boolean)
          .join(', ')}
        mapQuery={
          property.googleMapsLocation ||
          `${property.propertyName} ${property.town}`
        }
        website={property.contactInformation?.website}
        socialLinks={socialLinks}
        onBack={onBack}
      >
        {/* Prominent BOOK NOW button */}
        <TouchableOpacity
          style={styles.bookNowBtn}
          onPress={() => setBookModalOpen(true)}
        >
          <Calendar size={18} color="#FFFFFF" />
          <Text style={styles.bookNowText}>BOOK NOW</Text>
        </TouchableOpacity>

        {isOwner && onEdit ? (
          <TouchableOpacity
            style={styles.ownerEditBtn}
            onPress={() => onEdit(property.id)}
          >
            <Edit3 size={16} color={COLORS.primary} />
            <Text style={styles.ownerEditText}>
              Edit Property & Room Availability
            </Text>
          </TouchableOpacity>
        ) : null}

        {property.googleMapsLocation ? (
          <TouchableOpacity
            style={styles.mapLinkBtn}
            onPress={() => Linking.openURL(property.googleMapsLocation)}
          >
            <MapPin size={16} color={COLORS.primary} />
            <Text style={styles.mapLinkText}>Open Google Maps Location</Text>
          </TouchableOpacity>
        ) : null}

        {/* Available Room Types */}
        {property.roomTypes.length > 0 ? (
          <View style={styles.sectionCard}>
            <View style={styles.titleRow}>
              <BedDouble size={16} color={COLORS.primary} />
              <Text style={styles.sectionTitle}>Available Room Types</Text>
            </View>
            {property.roomTypes.map((r) => (
              <View key={r.id} style={styles.roomCard}>
                <View style={styles.roomHeader}>
                  <Text style={styles.roomName}>{r.roomName}</Text>
                  <Text style={styles.roomPrice}>₹{r.pricePerNight}/night</Text>
                </View>
                <Text style={styles.roomMeta}>
                  {r.acType} • {r.occupancyType} • {r.bedType || 'Standard Bed'} •
                  Max {r.maxGuestCapacity} Guests
                </Text>
                <Text style={styles.roomMeta}>
                  Available: {r.availableRooms} • Status: {r.availabilityStatus}
                </Text>
                {r.description ? (
                  <Text style={styles.bodyText}>{r.description}</Text>
                ) : null}
                <View style={styles.roomBadges}>
                  {r.attachedBathroom ? (
                    <Text style={styles.roomBadge}>Attached Bath</Text>
                  ) : null}
                  {r.wifiAvailable ? (
                    <Text style={styles.roomBadge}>
                      <Wifi size={10} color={COLORS.primary} /> Wi-Fi
                    </Text>
                  ) : null}
                  {r.parkingAvailable ? (
                    <Text style={styles.roomBadge}>Parking</Text>
                  ) : null}
                </View>
                {r.images && r.images.length > 0 ? (
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={{ gap: 8, marginTop: 6 }}
                  >
                    {r.images.map((img, i) => (
                      <Image key={i} source={{ uri: img }} style={styles.roomImg} />
                    ))}
                  </ScrollView>
                ) : null}
              </View>
            ))}
          </View>
        ) : null}

        {/* Property & Facilities Information */}
        {propInfoEntries.length > 0 ? (
          <View style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>
              {property.accommodationSubcategory} Details & Facilities
            </Text>
            {propInfoEntries.map(([k, v]) => (
              <View key={k} style={styles.kvRow}>
                <Text style={styles.kvLabel}>{fieldLabelMap[k] || k}</Text>
                <Text style={styles.kvValue}>{v}</Text>
              </View>
            ))}
          </View>
        ) : null}

        {/* Gallery */}
        {property.gallery && property.gallery.length > 0 ? (
          <View style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>Property Gallery</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 10 }}
            >
              {property.gallery.map((img, idx) => (
                <Image key={idx} source={{ uri: img }} style={styles.galleryImg} />
              ))}
            </ScrollView>
          </View>
        ) : null}

        {/* Owner Booking Requests Dashboard */}
        {isOwner ? (
          <View style={styles.sectionCard}>
            <View style={styles.titleRow}>
              <Users size={16} color={COLORS.primary} />
              <Text style={styles.sectionTitle}>
                Owner Booking Requests ({ownerBookings.length})
              </Text>
            </View>
            {ownerBookings.length === 0 ? (
              <Text style={styles.bodyText}>No booking requests yet.</Text>
            ) : (
              ownerBookings.map((b) => (
                <View key={b.id} style={styles.bookingCard}>
                  <Text style={styles.roomName}>
                    {b.guestInformation.guestName} ({b.guestInformation.mobileNumber})
                  </Text>
                  <Text style={styles.roomMeta}>
                    {b.roomTypeName} • {b.roomCount} room(s) • {b.nights} night(s)
                  </Text>
                  <Text style={styles.roomMeta}>
                    {b.checkInDate} → {b.checkOutDate} • Est. ₹{b.estimatedTotalInr}
                  </Text>
                  <Text style={styles.statusText}>
                    Status: {b.bookingStatus}
                  </Text>
                  {b.bookingStatus === 'Pending' && token ? (
                    <View style={styles.ownerActions}>
                      <TouchableOpacity
                        style={styles.confirmBtn}
                        onPress={async () => {
                          await updateAccommodationBookingStatusApi(
                            b.id,
                            'Confirmed',
                            token
                          );
                          loadBookings();
                        }}
                      >
                        <Check size={14} color="#FFFFFF" />
                        <Text style={styles.confirmBtnText}>Confirm</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={styles.rejectBtn}
                        onPress={async () => {
                          await updateAccommodationBookingStatusApi(
                            b.id,
                            'Rejected',
                            token
                          );
                          loadBookings();
                        }}
                      >
                        <X size={14} color="#FFFFFF" />
                        <Text style={styles.confirmBtnText}>Reject</Text>
                      </TouchableOpacity>
                    </View>
                  ) : null}
                </View>
              ))
            )}
          </View>
        ) : null}
      </UniversalProfileDetailLayout>

      {/* Book Now Modal */}
      <Modal
        visible={bookModalOpen}
        animationType="slide"
        transparent
        onRequestClose={() => setBookModalOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Book Now — {property.propertyName}</Text>
              <TouchableOpacity onPress={() => setBookModalOpen(false)}>
                <X size={20} color={COLORS.textPrimary} />
              </TouchableOpacity>
            </View>
            <ScrollView keyboardShouldPersistTaps="handled">
              {bookingError ? (
                <Text style={styles.modalError}>{bookingError}</Text>
              ) : null}

              <Text style={styles.label}>Select Room Type *</Text>
              {property.roomTypes.length === 0 ? (
                <Text style={styles.bodyText}>
                  No room types configured yet. Contact property directly.
                </Text>
              ) : (
                property.roomTypes.map((r) => {
                  const active = r.id === selectedRoomId;
                  const disabled =
                    r.availabilityStatus === 'Unavailable' ||
                    r.availableRooms <= 0;
                  return (
                    <TouchableOpacity
                      key={r.id}
                      disabled={disabled}
                      style={[
                        styles.roomOption,
                        active && styles.roomOptionActive,
                        disabled && { opacity: 0.45 },
                      ]}
                      onPress={() => setSelectedRoomId(r.id)}
                    >
                      <Text style={styles.roomName}>
                        {r.roomName} — ₹{r.pricePerNight}/night
                      </Text>
                      <Text style={styles.roomMeta}>
                        {r.availableRooms} available • {r.availabilityStatus}
                      </Text>
                    </TouchableOpacity>
                  );
                })
              )}

              <Text style={styles.label}>Guest Name *</Text>
              <TextInput
                style={styles.input}
                value={guestName}
                onChangeText={setGuestName}
                placeholder="Full name"
                placeholderTextColor={COLORS.textMuted}
              />

              <View style={styles.row2}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.label}>Mobile Number *</Text>
                  <TextInput
                    style={styles.input}
                    value={mobileNumber}
                    onChangeText={setMobileNumber}
                    placeholder="Phone"
                    keyboardType="phone-pad"
                    placeholderTextColor={COLORS.textMuted}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.label}>WhatsApp Number</Text>
                  <TextInput
                    style={styles.input}
                    value={whatsappNumber}
                    onChangeText={setWhatsappNumber}
                    placeholder="WhatsApp"
                    keyboardType="phone-pad"
                    placeholderTextColor={COLORS.textMuted}
                  />
                </View>
              </View>

              <Text style={styles.label}>Email Address (optional)</Text>
              <TextInput
                style={styles.input}
                value={email}
                onChangeText={setEmail}
                placeholder="guest@example.com"
                autoCapitalize="none"
                placeholderTextColor={COLORS.textMuted}
              />

              <View style={styles.row2}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.label}>Check-in (YYYY-MM-DD) *</Text>
                  <TextInput
                    style={styles.input}
                    value={checkInDate}
                    onChangeText={setCheckInDate}
                    placeholder="2026-12-31"
                    placeholderTextColor={COLORS.textMuted}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.label}>Check-out (YYYY-MM-DD) *</Text>
                  <TextInput
                    style={styles.input}
                    value={checkOutDate}
                    onChangeText={setCheckOutDate}
                    placeholder="2027-01-02"
                    placeholderTextColor={COLORS.textMuted}
                  />
                </View>
              </View>

              <View style={styles.row2}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.label}>Adults</Text>
                  <TextInput
                    style={styles.input}
                    value={adults}
                    onChangeText={setAdults}
                    keyboardType="numeric"
                    placeholderTextColor={COLORS.textMuted}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.label}>Children</Text>
                  <TextInput
                    style={styles.input}
                    value={children}
                    onChangeText={setChildren}
                    keyboardType="numeric"
                    placeholderTextColor={COLORS.textMuted}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.label}>Rooms</Text>
                  <TextInput
                    style={styles.input}
                    value={roomCount}
                    onChangeText={setRoomCount}
                    keyboardType="numeric"
                    placeholderTextColor={COLORS.textMuted}
                  />
                </View>
              </View>

              <Text style={styles.label}>Special Requirements (optional)</Text>
              <TextInput
                style={styles.input}
                value={specialRequirements}
                onChangeText={setSpecialRequirements}
                placeholder="Early check-in, extra bed, etc."
                placeholderTextColor={COLORS.textMuted}
              />

              {calculatedNights > 0 && selectedRoom ? (
                <View style={styles.priceSummary}>
                  <Text style={styles.roomName}>
                    {calculatedNights} night(s) × {Math.max(1, Number(roomCount || 1))} room(s)
                  </Text>
                  <Text style={styles.roomPrice}>
                    Estimated Total: ₹
                    {selectedRoom.pricePerNight *
                      calculatedNights *
                      Math.max(1, Number(roomCount || 1))}
                  </Text>
                </View>
              ) : null}

              <TouchableOpacity
                style={[styles.bookNowBtn, submittingBooking && { opacity: 0.65 }]}
                disabled={submittingBooking || property.roomTypes.length === 0}
                onPress={handleSubmitBooking}
              >
                {submittingBooking ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text style={styles.bookNowText}>Submit Booking Request</Text>
                )}
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: COLORS.background,
  },
  errorText: { fontSize: 15, color: COLORS.textSecondary, marginBottom: 12 },
  backFallbackBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: RADIUS.pill,
  },
  backFallbackText: { color: '#FFFFFF', fontWeight: '700' },
  bookNowBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    borderRadius: RADIUS.md,
    marginTop: 4,
  },
  bookNowText: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },
  ownerEditBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.primaryLight,
    paddingVertical: 11,
    borderRadius: RADIUS.md,
  },
  ownerEditText: { color: COLORS.primary, fontSize: 13.5, fontWeight: '800' },
  mapLinkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 10,
    borderRadius: RADIUS.md,
  },
  mapLinkText: { color: COLORS.primary, fontSize: 13, fontWeight: '700' },
  sectionCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.subtle,
    gap: 8,
  },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  sectionTitle: { fontSize: 15, fontWeight: '800', color: COLORS.textPrimary },
  roomCard: {
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.md,
    padding: 12,
    gap: 4,
  },
  roomHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  roomName: { fontSize: 14, fontWeight: '800', color: COLORS.textPrimary, flex: 1 },
  roomPrice: { fontSize: 14, fontWeight: '800', color: COLORS.primary },
  roomMeta: { fontSize: 12, color: COLORS.textSecondary },
  bodyText: { fontSize: 13, color: COLORS.textSecondary, lineHeight: 19 },
  roomBadges: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 4 },
  roomBadge: {
    backgroundColor: COLORS.primaryLight,
    color: COLORS.primary,
    fontSize: 11,
    fontWeight: '700',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.pill,
  },
  roomImg: { width: 120, height: 84, borderRadius: 8 },
  kvRow: {
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.background,
  },
  kvLabel: { fontSize: 11.5, fontWeight: '700', color: COLORS.textMuted },
  kvValue: { fontSize: 13.5, fontWeight: '600', color: COLORS.textPrimary, marginTop: 2 },
  galleryImg: { width: 170, height: 118, borderRadius: RADIUS.md },
  bookingCard: {
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.md,
    padding: 10,
    gap: 4,
  },
  statusText: { fontSize: 12.5, fontWeight: '800', color: COLORS.primary },
  ownerActions: { flexDirection: 'row', gap: 8, marginTop: 6 },
  confirmBtn: {
    flex: 1,
    flexDirection: 'row',
    gap: 4,
    backgroundColor: '#16A34A',
    paddingVertical: 8,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rejectBtn: {
    flex: 1,
    flexDirection: 'row',
    gap: 4,
    backgroundColor: '#DC2626',
    paddingVertical: 8,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmBtnText: { color: '#FFFFFF', fontSize: 12.5, fontWeight: '700' },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: SPACING.md,
    maxHeight: '88%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  modalTitle: { fontSize: 16, fontWeight: '800', color: COLORS.textPrimary, flex: 1 },
  modalError: {
    backgroundColor: '#FEF2F2',
    color: '#B91C1C',
    padding: 10,
    borderRadius: RADIUS.md,
    marginBottom: 10,
    fontSize: 12.5,
    fontWeight: '600',
  },
  roomOption: {
    padding: 10,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 8,
  },
  roomOptionActive: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primaryLight,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 4,
    marginTop: 6,
  },
  input: {
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: 10,
    paddingVertical: 9,
    fontSize: 13.5,
    color: COLORS.textPrimary,
    marginBottom: 8,
  },
  row2: { flexDirection: 'row', gap: 8 },
  priceSummary: {
    backgroundColor: COLORS.primaryLight,
    borderRadius: RADIUS.md,
    padding: 12,
    marginVertical: 8,
    gap: 2,
  },
});
