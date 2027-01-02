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
  Calendar,
  Check,
  ChevronRight,
  MapPin,
  PartyPopper,
  PlusCircle,
  Search,
  X,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  EventBookingDTO,
  EventProviderDTO,
  fetchEventProviders,
  fetchMyEventBookings,
  fetchMyEventProviders,
  updateEventBookingStatusApi,
} from '../api/eventsRealEstateApi';
import { LocationSelector } from '../components/LocationSelector';
import { SearchableCategoryDropdown } from '../components/SearchableCategoryDropdown';
import { useAuth } from '../context/AuthContext';
import { EVENT_GROUPS, EventGroupKey } from '../data/eventsCategoriesConfig';
import { COLORS, getHeaderTopPadding, RADIUS, SHADOWS, SPACING } from '../theme/theme';

interface EventsMainScreenProps {
  selectedDistrict: string;
  onSelectDistrict: (d: string) => void;
  onBack: () => void;
  onCreateProvider: (editingId?: string, initialGroupKey?: EventGroupKey) => void;
  onSelectProvider: (id: string) => void;
  onRequireAuth: () => void;
}

export const EventsMainScreen: React.FC<EventsMainScreenProps> = ({
  selectedDistrict,
  onSelectDistrict,
  onBack,
  onCreateProvider,
  onSelectProvider,
  onRequireAuth,
}) => {
  const insets = useSafeAreaInsets();
  const { authStatus, customerToken: token } = useAuth();
  const isAuthenticated = authStatus === 'authenticated';

  const [selectedGroupKey, setSelectedGroupKey] = useState<EventGroupKey | ''>('');
  const [selectedSubcategory, setSelectedSubcategory] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [providers, setProviders] = useState<EventProviderDTO[]>([]);
  const [myProviders, setMyProviders] = useState<EventProviderDTO[]>([]);
  const [incomingBookings, setIncomingBookings] = useState<EventBookingDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const selectedGroupDef = EVENT_GROUPS.find((g) => g.key === selectedGroupKey);
  const selectedGroupLabel = selectedGroupDef?.label;

  const refreshAll = useCallback(async () => {
    try {
      const res = await fetchEventProviders({
        eventCategory: selectedGroupLabel,
        eventSubcategory: selectedSubcategory || undefined,
        town: selectedDistrict,
        search: searchQuery.trim() || undefined,
      });
      setProviders(res.providers || []);
      if (isAuthenticated && token) {
        const [myRes, bookRes] = await Promise.all([
          fetchMyEventProviders(token).catch(() => ({ providers: [] })),
          fetchMyEventBookings(token).catch(() => ({ incomingBookings: [], myBookings: [] })),
        ]);
        setMyProviders(myRes.providers || []);
        setIncomingBookings(bookRes.incomingBookings || []);
      } else {
        setMyProviders([]);
        setIncomingBookings([]);
      }
    } catch {
      setProviders([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [selectedGroupLabel, selectedSubcategory, selectedDistrict, searchQuery, isAuthenticated, token]);

  useEffect(() => {
    let active = true;
    fetchEventProviders({
      eventCategory: selectedGroupLabel,
      eventSubcategory: selectedSubcategory || undefined,
      town: selectedDistrict,
      search: searchQuery.trim() || undefined,
    })
      .then(async (res) => {
        if (!active) return;
        setProviders(res.providers || []);
        if (isAuthenticated && token) {
          const [myRes, bookRes] = await Promise.all([
            fetchMyEventProviders(token).catch(() => ({ providers: [] })),
            fetchMyEventBookings(token).catch(() => ({ incomingBookings: [], myBookings: [] })),
          ]);
          if (active) {
            setMyProviders(myRes.providers || []);
            setIncomingBookings(bookRes.incomingBookings || []);
          }
        } else if (active) {
          setMyProviders([]);
          setIncomingBookings([]);
        }
      })
      .catch(() => {
        if (active) setProviders([]);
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
  }, [selectedGroupLabel, selectedSubcategory, selectedDistrict, searchQuery, isAuthenticated, token]);

  const handleCreate = () => {
    if (!isAuthenticated) {
      onRequireAuth();
      return;
    }
    onCreateProvider(undefined, selectedGroupKey || undefined);
  };

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: getHeaderTopPadding(insets.top) }]}>
        <View style={styles.headerTopRow}>
          <TouchableOpacity onPress={onBack} style={styles.backBtn}>
            <ArrowLeft size={20} color={COLORS.textPrimary} />
          </TouchableOpacity>
          <View style={{ flex: 1 }}>
            <Text style={styles.headerTitle}>Events &amp; Functions</Text>
            <Text style={styles.headerSubtitle}>Catering, DJ, Venues, Decor &amp; More</Text>
          </View>
          <TouchableOpacity style={styles.createBtn} onPress={handleCreate}>
            <PlusCircle size={15} color="#FFFFFF" />
            <Text style={styles.createBtnText}>Add Service</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.searchBar}>
          <Search size={17} color={COLORS.primary} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search event services, venues, catering..."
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
              refreshAll();
            }}
            tintColor={COLORS.primary}
          />
        }
      >
        <LocationSelector selectedDistrict={selectedDistrict} onSelectDistrict={onSelectDistrict} />

        {/* 9 Event Groups */}
        <View style={styles.card}>
          <Text style={styles.sectionHeading}>Select Event Category Group</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingVertical: 4 }}>
            <TouchableOpacity
              style={[styles.chip, !selectedGroupKey && styles.chipActive]}
              onPress={() => {
                setSelectedGroupKey('');
                setSelectedSubcategory('');
              }}
            >
              <Text style={[styles.chipText, !selectedGroupKey && styles.chipTextActive]}>All 9 Groups</Text>
            </TouchableOpacity>
            {EVENT_GROUPS.map((g) => {
              const active = g.key === selectedGroupKey;
              return (
                <TouchableOpacity
                  key={g.key}
                  style={[styles.chip, active && styles.chipActive]}
                  onPress={() => {
                    setSelectedGroupKey(g.key);
                    setSelectedSubcategory('');
                  }}
                >
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>{g.label}</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {selectedGroupDef ? (
            <View style={{ marginTop: 10 }}>
              <SearchableCategoryDropdown
                label={`${selectedGroupDef.label} (${selectedGroupDef.subcategories.length})`}
                placeholder={`Search ${selectedGroupDef.label}...`}
                modalTitle={selectedGroupDef.label}
                options={selectedGroupDef.subcategories}
                value={selectedSubcategory || null}
                onSelect={(val) => setSelectedSubcategory(val)}
              />
              {selectedSubcategory ? (
                <TouchableOpacity onPress={() => setSelectedSubcategory('')}>
                  <Text style={styles.clearLink}>Clear subcategory filter</Text>
                </TouchableOpacity>
              ) : null}
            </View>
          ) : null}
        </View>

        {/* Provider Incoming Bookings */}
        {incomingBookings.length > 0 ? (
          <View style={styles.card}>
            <View style={styles.titleRow}>
              <Calendar size={16} color={COLORS.primary} />
              <Text style={styles.sectionHeading}>Incoming Booking Requests ({incomingBookings.length})</Text>
            </View>
            {incomingBookings.map((b) => (
              <View key={b.id} style={styles.bookingCard}>
                <Text style={styles.title}>{b.providerName || 'Event Service'} — {b.customerInformation.customerName}</Text>
                <Text style={styles.meta}>
                  {b.customerInformation.mobileNumber} • Event Date: {b.eventDate}
                  {b.endDate ? ` → ${b.endDate}` : ''}
                </Text>
                <Text style={styles.statusText}>Status: {b.bookingStatus}</Text>
                {b.bookingStatus === 'Pending' && token ? (
                  <View style={styles.actionsRow}>
                    <TouchableOpacity
                      style={styles.confirmBtn}
                      onPress={async () => {
                        await updateEventBookingStatusApi(b.id, 'Confirmed', token);
                        refreshAll();
                      }}
                    >
                      <Check size={14} color="#FFFFFF" />
                      <Text style={styles.actionBtnText}>Accept</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.rejectBtn}
                      onPress={async () => {
                        await updateEventBookingStatusApi(b.id, 'Rejected', token);
                        refreshAll();
                      }}
                    >
                      <X size={14} color="#FFFFFF" />
                      <Text style={styles.actionBtnText}>Reject</Text>
                    </TouchableOpacity>
                  </View>
                ) : null}
              </View>
            ))}
          </View>
        ) : null}

        {/* My Event Providers */}
        {myProviders.length > 0 ? (
          <View style={styles.card}>
            <Text style={styles.sectionHeading}>My Event Services ({myProviders.length})</Text>
            {myProviders.map((p) => (
              <TouchableOpacity key={p.id} style={styles.myCard} onPress={() => onSelectProvider(p.id)}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.title}>{p.providerName}</Text>
                  <Text style={styles.meta}>{p.eventSubcategory} • {p.town}</Text>
                </View>
                <TouchableOpacity style={styles.editBadge} onPress={() => onCreateProvider(p.id)}>
                  <Text style={styles.editBadgeText}>Edit</Text>
                </TouchableOpacity>
              </TouchableOpacity>
            ))}
          </View>
        ) : null}

        {/* Public Event Providers */}
        <View style={styles.card}>
          <Text style={styles.sectionHeading}>Event Service Providers ({providers.length})</Text>
          {loading ? (
            <Text style={styles.emptyText}>Loading event services...</Text>
          ) : providers.length === 0 ? (
            <View style={styles.emptyBox}>
              <PartyPopper size={30} color={COLORS.primary} />
              <Text style={styles.emptyText}>No event services listed for this filter yet.</Text>
              <TouchableOpacity style={styles.ctaBtn} onPress={handleCreate}>
                <Text style={styles.ctaBtnText}>Register Event Service</Text>
              </TouchableOpacity>
            </View>
          ) : (
            providers.map((p) => (
              <TouchableOpacity key={p.id} style={styles.listCard} onPress={() => onSelectProvider(p.id)}>
                {p.coverImage || p.logo ? (
                  <Image source={{ uri: p.coverImage || p.logo || '' }} style={styles.thumb} />
                ) : (
                  <View style={styles.thumbPlaceholder}>
                    <PartyPopper size={22} color={COLORS.primary} />
                  </View>
                )}
                <View style={{ flex: 1 }}>
                  <Text style={styles.title}>{p.providerName}</Text>
                  <Text style={styles.sub}>{p.eventSubcategory}</Text>
                  <View style={styles.locRow}>
                    <MapPin size={12} color={COLORS.primary} />
                    <Text style={styles.meta}>{p.town}</Text>
                  </View>
                </View>
                <View style={styles.bookPill}>
                  <Text style={styles.bookPillText}>Book</Text>
                  <ChevronRight size={14} color="#FFFFFF" />
                </View>
              </TouchableOpacity>
            ))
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
  createBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
  },
  createBtnText: { color: '#FFFFFF', fontSize: 12, fontWeight: '800' },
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
  clearLink: { fontSize: 12, fontWeight: '700', color: COLORS.primary, marginTop: 6 },
  bookingCard: { backgroundColor: COLORS.background, borderRadius: RADIUS.md, padding: 10, gap: 4 },
  statusText: { fontSize: 12, fontWeight: '800', color: COLORS.primary },
  actionsRow: { flexDirection: 'row', gap: 8, marginTop: 4 },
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
  actionBtnText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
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
  title: { fontSize: 14.5, fontWeight: '800', color: COLORS.textPrimary },
  sub: { fontSize: 12.5, fontWeight: '700', color: COLORS.primary, marginTop: 2 },
  locRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 3 },
  meta: { fontSize: 12, color: COLORS.textSecondary },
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
