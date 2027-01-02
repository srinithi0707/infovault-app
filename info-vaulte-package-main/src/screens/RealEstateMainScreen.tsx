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
  Building2,
  ChevronRight,
  Hammer,
  Home,
  MapPin,
  PlusCircle,
  Search,
  X,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  fetchMyREBusinesses,
  fetchMyREEnquiries,
  fetchPropertyListingsApi,
  fetchREBusinesses,
  PropertyListingDTO,
  REBusinessDTO,
  REEnquiryDTO,
} from '../api/eventsRealEstateApi';
import { LocationSelector } from '../components/LocationSelector';
import { SearchableCategoryDropdown } from '../components/SearchableCategoryDropdown';
import { useAuth } from '../context/AuthContext';
import {
  ALL_CONSTRUCTION_SUBCATEGORIES,
  PROPERTY_LISTING_TYPES_18,
  REAL_ESTATE_CATEGORIES_25,
  RealEstateMainSection,
} from '../data/realEstateConstructionConfig';
import { COLORS, getHeaderTopPadding, RADIUS, SHADOWS, SPACING } from '../theme/theme';

interface RealEstateMainScreenProps {
  selectedDistrict: string;
  onSelectDistrict: (d: string) => void;
  onBack: () => void;
  onCreateBusiness: (editingId?: string, initialSection?: RealEstateMainSection) => void;
  onSelectBusiness: (id: string) => void;
  onRequireAuth: () => void;
}

export const RealEstateMainScreen: React.FC<RealEstateMainScreenProps> = ({
  selectedDistrict,
  onSelectDistrict,
  onBack,
  onCreateBusiness,
  onSelectBusiness,
  onRequireAuth,
}) => {
  const insets = useSafeAreaInsets();
  const { authStatus, customerToken: token } = useAuth();
  const isAuthenticated = authStatus === 'authenticated';

  const [section, setSection] = useState<RealEstateMainSection>('real_estate');
  const [selectedSubcategory, setSelectedSubcategory] = useState('');
  const [listingCatFilter, setListingCatFilter] = useState<'ALL' | 'Sale' | 'Rent' | 'Lease'>('ALL');
  const [propTypeFilter, setPropTypeFilter] = useState('');
  const [maxPriceFilter, setMaxPriceFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const [businesses, setBusinesses] = useState<REBusinessDTO[]>([]);
  const [properties, setProperties] = useState<PropertyListingDTO[]>([]);
  const [myBusinesses, setMyBusinesses] = useState<REBusinessDTO[]>([]);
  const [myEnquiries, setMyEnquiries] = useState<REEnquiryDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadAll = useCallback(async () => {
    try {
      const [bizRes, propRes] = await Promise.all([
        fetchREBusinesses({
          mainSection: section,
          subcategory: selectedSubcategory || undefined,
          town: selectedDistrict,
          search: searchQuery.trim() || undefined,
        }),
        section === 'real_estate'
          ? fetchPropertyListingsApi({
              propertyType: propTypeFilter || undefined,
              listingCategory: listingCatFilter === 'ALL' ? undefined : listingCatFilter,
              town: selectedDistrict,
              maxPrice: maxPriceFilter ? Number(maxPriceFilter) : undefined,
              search: searchQuery.trim() || undefined,
            })
          : Promise.resolve({ properties: [] }),
      ]);
      setBusinesses(bizRes.businesses || []);
      setProperties(propRes.properties || []);

      if (isAuthenticated && token) {
        const [myRes, enqRes] = await Promise.all([
          fetchMyREBusinesses(token).catch(() => ({ businesses: [] })),
          fetchMyREEnquiries(token).catch(() => ({ enquiries: [] })),
        ]);
        setMyBusinesses(myRes.businesses || []);
        setMyEnquiries(enqRes.enquiries || []);
      } else {
        setMyBusinesses([]);
        setMyEnquiries([]);
      }
    } catch {
      setBusinesses([]);
      setProperties([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [
    section,
    selectedSubcategory,
    selectedDistrict,
    searchQuery,
    propTypeFilter,
    listingCatFilter,
    maxPriceFilter,
    isAuthenticated,
    token,
  ]);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetchREBusinesses({
        mainSection: section,
        subcategory: selectedSubcategory || undefined,
        town: selectedDistrict,
        search: searchQuery.trim() || undefined,
      }),
      section === 'real_estate'
        ? fetchPropertyListingsApi({
            propertyType: propTypeFilter || undefined,
            listingCategory: listingCatFilter === 'ALL' ? undefined : listingCatFilter,
            town: selectedDistrict,
            maxPrice: maxPriceFilter ? Number(maxPriceFilter) : undefined,
            search: searchQuery.trim() || undefined,
          })
        : Promise.resolve({ properties: [] }),
    ])
      .then(async ([bizRes, propRes]) => {
        if (!active) return;
        setBusinesses(bizRes.businesses || []);
        setProperties(propRes.properties || []);
        if (isAuthenticated && token) {
          const [myRes, enqRes] = await Promise.all([
            fetchMyREBusinesses(token).catch(() => ({ businesses: [] })),
            fetchMyREEnquiries(token).catch(() => ({ enquiries: [] })),
          ]);
          if (active) {
            setMyBusinesses(myRes.businesses || []);
            setMyEnquiries(enqRes.enquiries || []);
          }
        } else if (active) {
          setMyBusinesses([]);
          setMyEnquiries([]);
        }
      })
      .catch(() => {
        if (active) {
          setBusinesses([]);
          setProperties([]);
        }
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
  }, [
    section,
    selectedSubcategory,
    selectedDistrict,
    searchQuery,
    propTypeFilter,
    listingCatFilter,
    maxPriceFilter,
    isAuthenticated,
    token,
  ]);

  const handleCreate = () => {
    if (!isAuthenticated) {
      onRequireAuth();
      return;
    }
    onCreateBusiness(undefined, section);
  };

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: getHeaderTopPadding(insets.top) }]}>
        <View style={styles.headerTopRow}>
          <TouchableOpacity onPress={onBack} style={styles.backBtn}>
            <ArrowLeft size={20} color={COLORS.textPrimary} />
          </TouchableOpacity>
          <View style={{ flex: 1 }}>
            <Text style={styles.headerTitle}>Real Estate &amp; Construction</Text>
            <Text style={styles.headerSubtitle}>Properties, Builders, Architects &amp; Materials</Text>
          </View>
          <TouchableOpacity style={styles.createBtn} onPress={handleCreate}>
            <PlusCircle size={15} color="#FFFFFF" />
            <Text style={styles.createBtnText}>Add Listing</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.searchBar}>
          <Search size={17} color={COLORS.primary} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search properties, builders, materials..."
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
              loadAll();
            }}
            tintColor={COLORS.primary}
          />
        }
      >
        <LocationSelector selectedDistrict={selectedDistrict} onSelectDistrict={onSelectDistrict} />

        {/* Two Major Sections: A. Real Estate vs B. Construction */}
        <View style={styles.sectionToggle}>
          <TouchableOpacity
            style={[styles.toggleBtn, section === 'real_estate' && styles.toggleBtnActive]}
            onPress={() => {
              setSection('real_estate');
              setSelectedSubcategory('');
            }}
          >
            <Home size={16} color={section === 'real_estate' ? '#FFFFFF' : COLORS.textPrimary} />
            <Text style={[styles.toggleText, section === 'real_estate' && styles.toggleTextActive]}>
              Real Estate
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.toggleBtn, section === 'construction' && styles.toggleBtnActive]}
            onPress={() => {
              setSection('construction');
              setSelectedSubcategory('');
            }}
          >
            <Hammer size={16} color={section === 'construction' ? '#FFFFFF' : COLORS.textPrimary} />
            <Text style={[styles.toggleText, section === 'construction' && styles.toggleTextActive]}>
              Construction
            </Text>
          </TouchableOpacity>
        </View>

        {/* Separate Searchable Dropdowns (never mixed) */}
        <View style={styles.card}>
          {section === 'real_estate' ? (
            <SearchableCategoryDropdown
              label="Real Estate Categories (25)"
              placeholder="Search Real Estate Agencies, Land Brokers..."
              modalTitle="Real Estate Categories"
              options={REAL_ESTATE_CATEGORIES_25}
              value={selectedSubcategory || null}
              onSelect={(val) => setSelectedSubcategory(val)}
            />
          ) : (
            <SearchableCategoryDropdown
              label="Construction, Architecture & Materials (65)"
              placeholder="Search Contractors, Architects, Suppliers..."
              modalTitle="Construction & Allied Categories"
              options={ALL_CONSTRUCTION_SUBCATEGORIES}
              value={selectedSubcategory || null}
              onSelect={(val) => setSelectedSubcategory(val)}
            />
          )}

          {selectedSubcategory ? (
            <TouchableOpacity onPress={() => setSelectedSubcategory('')}>
              <Text style={styles.clearLink}>Clear category filter</Text>
            </TouchableOpacity>
          ) : null}

          {section === 'real_estate' ? (
            <View style={{ marginTop: 10, gap: 8 }}>
              <Text style={styles.filterLabel}>Property Filters</Text>
              <View style={styles.chipRow}>
                {(['ALL', 'Sale', 'Rent', 'Lease'] as const).map((cat) => (
                  <TouchableOpacity
                    key={cat}
                    style={[styles.chip, listingCatFilter === cat && styles.chipActive]}
                    onPress={() => setListingCatFilter(cat)}
                  >
                    <Text style={[styles.chipText, listingCatFilter === cat && styles.chipTextActive]}>
                      {cat === 'ALL' ? 'All (Sale/Rent/Lease)' : cat}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
              <SearchableCategoryDropdown
                label="Filter by Property Type (18)"
                placeholder="All Property Types (Plots, Villas, Houses...)"
                modalTitle="Property Types"
                options={PROPERTY_LISTING_TYPES_18}
                value={propTypeFilter || null}
                onSelect={(val) => setPropTypeFilter(val)}
              />
              <TextInput
                style={styles.priceInput}
                value={maxPriceFilter}
                onChangeText={setMaxPriceFilter}
                placeholder="Max Price in ₹ (optional)"
                keyboardType="numeric"
                placeholderTextColor={COLORS.textMuted}
              />
            </View>
          ) : null}
        </View>

        {/* Owner Enquiries */}
        {myEnquiries.length > 0 ? (
          <View style={styles.card}>
            <Text style={styles.sectionHeading}>Customer Enquiries ({myEnquiries.length})</Text>
            {myEnquiries.map((e) => (
              <View key={e.id} style={styles.myCard}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.title}>{e.customerInformation.customerName} ({e.customerInformation.mobileNumber})</Text>
                  <Text style={styles.meta}>
                    {e.companyName} • {e.enquiryKind.replace(/_/g, ' ')} • {e.enquiryStatus}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        ) : null}

        {/* My Businesses */}
        {myBusinesses.length > 0 ? (
          <View style={styles.card}>
            <Text style={styles.sectionHeading}>My Listings ({myBusinesses.length})</Text>
            {myBusinesses.map((b) => (
              <TouchableOpacity key={b.id} style={styles.myCard} onPress={() => onSelectBusiness(b.id)}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.title}>{b.companyName}</Text>
                  <Text style={styles.meta}>{b.subcategory} • {b.town}</Text>
                </View>
                <TouchableOpacity style={styles.editBadge} onPress={() => onCreateBusiness(b.id)}>
                  <Text style={styles.editBadgeText}>Edit</Text>
                </TouchableOpacity>
              </TouchableOpacity>
            ))}
          </View>
        ) : null}

        {/* Individual Property Listings (Real Estate tab) */}
        {section === 'real_estate' && properties.length > 0 ? (
          <View style={styles.card}>
            <Text style={styles.sectionHeading}>Property Listings ({properties.length})</Text>
            {properties.map((p) => (
              <TouchableOpacity key={p.id} style={styles.listCard} onPress={() => onSelectBusiness(p.businessId)}>
                {p.images && p.images[0] ? (
                  <Image source={{ uri: p.images[0] }} style={styles.thumb} />
                ) : (
                  <View style={styles.thumbPlaceholder}>
                    <Home size={22} color={COLORS.primary} />
                  </View>
                )}
                <View style={{ flex: 1 }}>
                  <Text style={styles.title}>{p.propertyTitle}</Text>
                  <Text style={styles.sub}>{p.propertyType} • {p.listingCategory} • ₹{p.priceInr.toLocaleString('en-IN')}</Text>
                  <View style={styles.locRow}>
                    <MapPin size={12} color={COLORS.primary} />
                    <Text style={styles.meta}>{p.town}{p.companyName ? ` • ${p.companyName}` : ''}</Text>
                  </View>
                </View>
                <ChevronRight size={18} color={COLORS.textMuted} />
              </TouchableOpacity>
            ))}
          </View>
        ) : null}

        {/* Businesses */}
        <View style={styles.card}>
          <Text style={styles.sectionHeading}>
            {section === 'real_estate' ? 'Real Estate Agencies & Developers' : 'Construction, Architecture & Suppliers'} ({businesses.length})
          </Text>
          {loading ? (
            <Text style={styles.emptyText}>Loading...</Text>
          ) : businesses.length === 0 ? (
            <View style={styles.emptyBox}>
              <Building2 size={30} color={COLORS.primary} />
              <Text style={styles.emptyText}>No businesses listed for this filter yet.</Text>
              <TouchableOpacity style={styles.ctaBtn} onPress={handleCreate}>
                <Text style={styles.ctaBtnText}>Register Business</Text>
              </TouchableOpacity>
            </View>
          ) : (
            businesses.map((b) => (
              <TouchableOpacity key={b.id} style={styles.listCard} onPress={() => onSelectBusiness(b.id)}>
                {b.coverImage || b.logo ? (
                  <Image source={{ uri: b.coverImage || b.logo || '' }} style={styles.thumb} />
                ) : (
                  <View style={styles.thumbPlaceholder}>
                    <Building2 size={22} color={COLORS.primary} />
                  </View>
                )}
                <View style={{ flex: 1 }}>
                  <Text style={styles.title}>{b.companyName}</Text>
                  <Text style={styles.sub}>{b.subcategory}</Text>
                  <View style={styles.locRow}>
                    <MapPin size={12} color={COLORS.primary} />
                    <Text style={styles.meta}>{b.town}</Text>
                  </View>
                </View>
                <ChevronRight size={18} color={COLORS.textMuted} />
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
  header: { backgroundColor: COLORS.surface, paddingHorizontal: SPACING.md, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: COLORS.border, gap: 10 },
  headerTopRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  backBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: COLORS.background, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: 17, fontWeight: '800', color: COLORS.textPrimary },
  headerSubtitle: { fontSize: 11.5, color: COLORS.textSecondary },
  createBtn: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: COLORS.primary, paddingHorizontal: 12, paddingVertical: 8, borderRadius: RADIUS.pill },
  createBtnText: { color: '#FFFFFF', fontSize: 12, fontWeight: '800' },
  searchBar: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: COLORS.background, borderWidth: 1, borderColor: COLORS.border, borderRadius: RADIUS.md, paddingHorizontal: 12, paddingVertical: 8 },
  searchInput: { flex: 1, fontSize: 14, color: COLORS.textPrimary },
  scrollContent: { padding: SPACING.md, gap: 12, paddingBottom: 32 },
  sectionToggle: { flexDirection: 'row', gap: 10 },
  toggleBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 12, borderRadius: RADIUS.md, backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border },
  toggleBtnActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  toggleText: { fontSize: 13.5, fontWeight: '800', color: COLORS.textPrimary },
  toggleTextActive: { color: '#FFFFFF' },
  card: { backgroundColor: COLORS.surface, borderRadius: RADIUS.lg, padding: SPACING.md, ...SHADOWS.subtle, gap: 8 },
  sectionHeading: { fontSize: 15, fontWeight: '800', color: COLORS.textPrimary },
  filterLabel: { fontSize: 12.5, fontWeight: '700', color: COLORS.textPrimary },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: RADIUS.pill, backgroundColor: COLORS.background, borderWidth: 1, borderColor: COLORS.border },
  chipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText: { fontSize: 12, fontWeight: '700', color: COLORS.textPrimary },
  chipTextActive: { color: '#FFFFFF' },
  priceInput: { backgroundColor: COLORS.background, borderWidth: 1, borderColor: COLORS.border, borderRadius: RADIUS.md, paddingHorizontal: 12, paddingVertical: 9, fontSize: 13.5, color: COLORS.textPrimary },
  clearLink: { fontSize: 12, fontWeight: '700', color: COLORS.primary },
  myCard: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 10, borderRadius: RADIUS.md, backgroundColor: COLORS.background },
  editBadge: { backgroundColor: COLORS.primaryLight, paddingHorizontal: 12, paddingVertical: 6, borderRadius: RADIUS.pill },
  editBadgeText: { fontSize: 12, fontWeight: '700', color: COLORS.primary },
  listCard: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: RADIUS.md, borderWidth: 1, borderColor: COLORS.border },
  thumb: { width: 58, height: 58, borderRadius: RADIUS.md },
  thumbPlaceholder: { width: 58, height: 58, borderRadius: RADIUS.md, backgroundColor: COLORS.primaryLight, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 14.5, fontWeight: '800', color: COLORS.textPrimary },
  sub: { fontSize: 12.5, fontWeight: '700', color: COLORS.primary, marginTop: 2 },
  locRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 3 },
  meta: { fontSize: 12, color: COLORS.textSecondary },
  emptyBox: { alignItems: 'center', padding: 18, gap: 10 },
  emptyText: { fontSize: 13, color: COLORS.textSecondary, textAlign: 'center' },
  ctaBtn: { backgroundColor: COLORS.primary, paddingHorizontal: 16, paddingVertical: 10, borderRadius: RADIUS.pill },
  ctaBtnText: { color: '#FFFFFF', fontSize: 13, fontWeight: '800' },
});
