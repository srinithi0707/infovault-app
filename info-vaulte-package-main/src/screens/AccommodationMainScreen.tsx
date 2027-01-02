import React, { useCallback, useEffect, useState } from 'react';
import {
  Image,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  ArrowLeft,
  BedDouble,
  Calendar,
  Check,
  ChevronRight,
  MapPin,
  PlusCircle,
  Search,
  X,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  AccommodationBookingDTO,
  AccommodationDTO,
  fetchAccommodations,
  fetchMyAccommodationBookings,
  fetchMyAccommodations,
  updateAccommodationBookingStatusApi,
} from '../api/eduAccomApi';
import { LocationSelector } from '../components/LocationSelector';
import { SearchableCategoryDropdown } from '../components/SearchableCategoryDropdown';
import { useAuth } from '../context/AuthContext';
import { ACCOMMODATION_CATEGORY_NAMES } from '../data/accommodationConfig';
import {
  COLORS,
  getHeaderTopPadding,
  RADIUS,
  SHADOWS,
  SPACING,
} from '../theme/theme';

interface AccommodationMainScreenProps {
  selectedDistrict: string;
  onSelectDistrict: (d: string) => void;
  onBack: () => void;
  onCreateProperty: (editingId?: string, initialSubcategory?: string) => void;
  onSelectProperty: (id: string) => void;
  onRequireAuth: () => void;
}

export const AccommodationMainScreen: React.FC<
  AccommodationMainScreenProps
> = ({
  selectedDistrict,
  onSelectDistrict,
  onBack,
  onCreateProperty,
  onSelectProperty,
  onRequireAuth,
}) => {
  const insets = useSafeAreaInsets();
  const { authStatus, customerToken: token } = useAuth();
  const isAuthenticated = authStatus === 'authenticated';

  const [selectedSubcategory, setSelectedSubcategory] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [properties, setProperties] = useState<AccommodationDTO[]>([]);
  const [myProperties, setMyProperties] = useState<AccommodationDTO[]>([]);
  const [incomingBookings, setIncomingBookings] = useState<
    AccommodationBookingDTO[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const res = await fetchAccommodations({
        subcategory: selectedSubcategory || undefined,
        town: selectedDistrict,
        search: searchQuery.trim() || undefined,
      });
      setProperties(res.properties || []);

      if (isAuthenticated && token) {
        const [myRes, bookRes] = await Promise.all([
          fetchMyAccommodations(token).catch(() => ({ properties: [] })),
          fetchMyAccommodationBookings(token).catch(() => ({
            incomingOwnerBookings: [],
            myGuestBookings: [],
          })),
        ]);
        setMyProperties(myRes.properties || []);
        setIncomingBookings(bookRes.incomingOwnerBookings || []);
      } else {
        setMyProperties([]);
        setIncomingBookings([]);
      }
    } catch {
      setProperties([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [
    selectedSubcategory,
    selectedDistrict,
    searchQuery,
    isAuthenticated,
    token,
  ]);

  useEffect(() => {
    let active = true;
    fetchAccommodations({
      subcategory: selectedSubcategory || undefined,
      town: selectedDistrict,
      search: searchQuery.trim() || undefined,
    })
      .then(async (res) => {
        if (!active) return;
        setProperties(res.properties || []);
        if (isAuthenticated && token) {
          const [myRes, bookRes] = await Promise.all([
            fetchMyAccommodations(token).catch(() => ({ properties: [] })),
            fetchMyAccommodationBookings(token).catch(() => ({
              incomingOwnerBookings: [],
              myGuestBookings: [],
            })),
          ]);
          if (active) {
            setMyProperties(myRes.properties || []);
            setIncomingBookings(bookRes.incomingOwnerBookings || []);
          }
        } else if (active) {
          setMyProperties([]);
          setIncomingBookings([]);
        }
      })
      .catch(() => {
        if (active) setProperties([]);
      })
      .finally(() => {
        if (active) {
          setLoading(false);
          setRefreshing(false);
        }
      });
    return () => {
      active = false;
    };
  }, [selectedSubcategory, selectedDistrict, searchQuery, isAuthenticated, token]);

  const handleCreate = () => {
    if (!isAuthenticated) {
      onRequireAuth();
      return;
    }
    onCreateProperty(undefined, selectedSubcategory || undefined);
  };

  return (
    <View style={styles.screen}>
      <View
        style={[styles.header, { paddingTop: getHeaderTopPadding(insets.top) }]}
      >
        <View style={styles.headerTopRow}>
          <TouchableOpacity onPress={onBack} style={styles.backBtn}>
            <ArrowLeft size={20} color={COLORS.textPrimary} />
          </TouchableOpacity>
          <View style={{ flex: 1 }}>
            <Text style={styles.headerTitle}>Rooms &amp; Accommodation</Text>
            <Text style={styles.headerSubtitle}>
              Hotels, Lodges, Resorts, PG &amp; Rentals
            </Text>
          </View>
          <TouchableOpacity
            style={styles.createHeaderBtn}
            onPress={handleCreate}
          >
            <PlusCircle size={15} color="#FFFFFF" />
            <Text style={styles.createHeaderBtnText}>Add Stay</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.searchBar}>
          <Search size={17} color={COLORS.primary} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search hotels, lodges, rooms..."
            placeholderTextColor={COLORS.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery ? (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <X size={16} color={COLORS.textMuted} />
            </TouchableOpacity>
          ) : null}
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              loadData();
            }}
            tintColor={COLORS.primary}
          />
        }
      >
        <LocationSelector
          selectedDistrict={selectedDistrict}
          onSelectDistrict={onSelectDistrict}
        />

        <View style={styles.card}>
          <SearchableCategoryDropdown
            label="Filter by Accommodation Category"
            placeholder="Search Hotels, Lodges, Resorts, PG / Hostel..."
            modalTitle="Accommodation Categories"
            options={ACCOMMODATION_CATEGORY_NAMES}
            value={selectedSubcategory || null}
            onSelect={(val) => setSelectedSubcategory(val)}
          />
          {selectedSubcategory ? (
            <TouchableOpacity onPress={() => setSelectedSubcategory('')}>
              <Text style={styles.clearLink}>Show all accommodation types</Text>
            </TouchableOpacity>
          ) : null}
        </View>

        {/* Owner Dashboard: Incoming Bookings */}
        {incomingBookings.length > 0 ? (
          <View style={styles.card}>
            <View style={styles.titleRow}>
              <Calendar size={16} color={COLORS.primary} />
              <Text style={styles.sectionHeading}>
                Booking Requests ({incomingBookings.length})
              </Text>
            </View>
            {incomingBookings.map((b) => (
              <View key={b.id} style={styles.bookingCard}>
                <Text style={styles.propName}>
                  {b.propertyName || 'Property'} — {b.guestInformation.guestName}
                </Text>
                <Text style={styles.propMeta}>
                  {b.roomTypeName} • {b.roomCount} room(s) • {b.checkInDate} →{' '}
                  {b.checkOutDate} • ₹{b.estimatedTotalInr}
                </Text>
                <Text style={styles.statusText}>Status: {b.bookingStatus}</Text>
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
                        loadData();
                      }}
                    >
                      <Check size={14} color="#FFFFFF" />
                      <Text style={styles.actionText}>Confirm</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.rejectBtn}
                      onPress={async () => {
                        await updateAccommodationBookingStatusApi(
                          b.id,
                          'Rejected',
                          token
                        );
                        loadData();
                      }}
                    >
                      <X size={14} color="#FFFFFF" />
                      <Text style={styles.actionText}>Reject</Text>
                    </TouchableOpacity>
                  </View>
                ) : null}
              </View>
            ))}
          </View>
        ) : null}

        {/* My Properties */}
        {myProperties.length > 0 ? (
          <View style={styles.card}>
            <Text style={styles.sectionHeading}>
              My Properties ({myProperties.length})
            </Text>
            {myProperties.map((p) => (
              <TouchableOpacity
                key={p.id}
                style={styles.myCard}
                onPress={() => onSelectProperty(p.id)}
              >
                <View style={{ flex: 1 }}>
                  <Text style={styles.propName}>{p.propertyName}</Text>
                  <Text style={styles.propMeta}>
                    {p.accommodationSubcategory} • {p.town} • {p.roomTypes.length}{' '}
                    room type(s)
                  </Text>
                </View>
                <TouchableOpacity
                  style={styles.editBadge}
                  onPress={() => onCreateProperty(p.id)}
                >
                  <Text style={styles.editBadgeText}>Edit</Text>
                </TouchableOpacity>
              </TouchableOpacity>
            ))}
          </View>
        ) : null}

        {/* Public Accommodations */}
        <View style={styles.card}>
          <Text style={styles.sectionHeading}>
            Available Stays ({properties.length})
          </Text>
          {loading ? (
            <Text style={styles.emptyText}>Loading accommodations...</Text>
          ) : properties.length === 0 ? (
            <View style={styles.emptyBox}>
              <BedDouble size={30} color={COLORS.primary} />
              <Text style={styles.emptyText}>
                No accommodations listed for this filter yet.
              </Text>
              <TouchableOpacity style={styles.ctaBtn} onPress={handleCreate}>
                <Text style={styles.ctaBtnText}>List Your Property</Text>
              </TouchableOpacity>
            </View>
          ) : (
            properties.map((p) => {
              const minPrice =
                p.roomTypes && p.roomTypes.length > 0
                  ? Math.min(...p.roomTypes.map((r) => r.pricePerNight))
                  : null;
              return (
                <TouchableOpacity
                  key={p.id}
                  style={styles.listCard}
                  onPress={() => onSelectProperty(p.id)}
                >
                  {p.coverImage || p.logo ? (
                    <Image
                      source={{ uri: p.coverImage || p.logo || '' }}
                      style={styles.thumb}
                    />
                  ) : (
                    <View style={styles.thumbPlaceholder}>
                      <BedDouble size={22} color={COLORS.primary} />
                    </View>
                  )}
                  <View style={{ flex: 1 }}>
                    <Text style={styles.propName}>{p.propertyName}</Text>
                    <Text style={styles.propSub}>
                      {p.accommodationSubcategory}
                      {minPrice !== null ? ` • From ₹${minPrice}/night` : ''}
                    </Text>
                    <View style={styles.locRow}>
                      <MapPin size={12} color={COLORS.primary} />
                      <Text style={styles.propMeta}>{p.town}</Text>
                    </View>
                  </View>
                  <View style={styles.bookPill}>
                    <Text style={styles.bookPillText}>Book</Text>
                    <ChevronRight size={14} color="#FFFFFF" />
                  </View>
                </TouchableOpacity>
              );
            })
          )}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  header: {
    backgroundColor: COLORS.surface,
    paddingHorizontal: SPACING.md,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    gap: 10,
  },
  headerTopRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { fontSize: 17, fontWeight: '800', color: COLORS.textPrimary },
  headerSubtitle: { fontSize: 11.5, color: COLORS.textSecondary },
  createHeaderBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
  },
  createHeaderBtnText: { color: '#FFFFFF', fontSize: 12, fontWeight: '800' },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  searchInput: { flex: 1, fontSize: 14, color: COLORS.textPrimary },
  scrollContent: { padding: SPACING.md, gap: 12, paddingBottom: 32 },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    ...SHADOWS.subtle,
    gap: 8,
  },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  sectionHeading: { fontSize: 15, fontWeight: '800', color: COLORS.textPrimary },
  clearLink: { fontSize: 12, fontWeight: '700', color: COLORS.primary },
  bookingCard: {
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.md,
    padding: 10,
    gap: 4,
  },
  statusText: { fontSize: 12, fontWeight: '800', color: COLORS.primary },
  ownerActions: { flexDirection: 'row', gap: 8, marginTop: 4 },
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
  actionText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  myCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 10,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.background,
  },
  editBadge: {
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
  },
  editBadgeText: { fontSize: 12, fontWeight: '700', color: COLORS.primary },
  listCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  thumb: { width: 58, height: 58, borderRadius: RADIUS.md },
  thumbPlaceholder: {
    width: 58,
    height: 58,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  propName: { fontSize: 14.5, fontWeight: '800', color: COLORS.textPrimary },
  propSub: { fontSize: 12.5, fontWeight: '700', color: COLORS.primary, marginTop: 2 },
  locRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 3 },
  propMeta: { fontSize: 12, color: COLORS.textSecondary },
  bookPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
  },
  bookPillText: { color: '#FFFFFF', fontSize: 12, fontWeight: '800' },
  emptyBox: { alignItems: 'center', padding: 18, gap: 10 },
  emptyText: { fontSize: 13, color: COLORS.textSecondary, textAlign: 'center' },
  ctaBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: RADIUS.pill,
  },
  ctaBtnText: { color: '#FFFFFF', fontSize: 13, fontWeight: '800' },
});
