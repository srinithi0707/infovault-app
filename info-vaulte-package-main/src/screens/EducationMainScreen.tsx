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
  ChevronRight,
  GraduationCap,
  MapPin,
  PlusCircle,
  Search,
  X,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  EducationInstitutionDTO,
  fetchEducationInstitutions,
  fetchMyEducationInstitutions,
} from '../api/eduAccomApi';
import { LocationSelector } from '../components/LocationSelector';
import { SearchableCategoryDropdown } from '../components/SearchableCategoryDropdown';
import { useAuth } from '../context/AuthContext';
import {
  EDUCATION_INSTITUTION_TYPES,
  EducationInstitutionTypeKey,
} from '../data/educationCategoriesConfig';
import {
  COLORS,
  getHeaderTopPadding,
  RADIUS,
  SHADOWS,
  SPACING,
} from '../theme/theme';

interface EducationMainScreenProps {
  selectedDistrict: string;
  onSelectDistrict: (d: string) => void;
  onBack: () => void;
  onCreateInstitution: (
    editingId?: string,
    initialTypeKey?: EducationInstitutionTypeKey
  ) => void;
  onSelectInstitution: (id: string) => void;
  onRequireAuth: () => void;
}

export const EducationMainScreen: React.FC<EducationMainScreenProps> = ({
  selectedDistrict,
  onSelectDistrict,
  onBack,
  onCreateInstitution,
  onSelectInstitution,
  onRequireAuth,
}) => {
  const insets = useSafeAreaInsets();
  const { authStatus, customerToken: token } = useAuth();
  const isAuthenticated = authStatus === 'authenticated';

  const [selectedTypeKey, setSelectedTypeKey] =
    useState<EducationInstitutionTypeKey | ''>('');
  const [selectedSubcategory, setSelectedSubcategory] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');
  const [institutions, setInstitutions] = useState<EducationInstitutionDTO[]>(
    []
  );
  const [myInstitutions, setMyInstitutions] = useState<
    EducationInstitutionDTO[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const selectedTypeDef = EDUCATION_INSTITUTION_TYPES.find(
    (t) => t.key === selectedTypeKey
  );
  const selectedTypeLabel = selectedTypeDef?.label;

  const loadData = useCallback(async () => {
    try {
      const res = await fetchEducationInstitutions({
        institutionType: selectedTypeLabel,
        subcategory: selectedSubcategory || undefined,
        town: selectedDistrict,
        search: searchQuery.trim() || undefined,
      });
      setInstitutions(res.institutions || []);
      if (isAuthenticated && token) {
        const myRes = await fetchMyEducationInstitutions(token).catch(() => ({
          institutions: [],
        }));
        setMyInstitutions(myRes.institutions || []);
      } else {
        setMyInstitutions([]);
      }
    } catch {
      setInstitutions([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [
    selectedTypeLabel,
    selectedSubcategory,
    selectedDistrict,
    searchQuery,
    isAuthenticated,
    token,
  ]);

  useEffect(() => {
    let active = true;
    fetchEducationInstitutions({
      institutionType: selectedTypeLabel,
      subcategory: selectedSubcategory || undefined,
      town: selectedDistrict,
      search: searchQuery.trim() || undefined,
    })
      .then(async (res) => {
        if (!active) return;
        setInstitutions(res.institutions || []);
        if (isAuthenticated && token) {
          const myRes = await fetchMyEducationInstitutions(token).catch(() => ({
            institutions: [],
          }));
          if (active) setMyInstitutions(myRes.institutions || []);
        } else if (active) {
          setMyInstitutions([]);
        }
      })
      .catch(() => {
        if (active) setInstitutions([]);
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
  }, [selectedTypeLabel, selectedSubcategory, selectedDistrict, searchQuery, isAuthenticated, token]);

  const handleCreate = () => {
    if (!isAuthenticated) {
      onRequireAuth();
      return;
    }
    onCreateInstitution(undefined, selectedTypeKey || undefined);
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
            <Text style={styles.headerTitle}>Education &amp; Institutions</Text>
            <Text style={styles.headerSubtitle}>
              Schools, Colleges, Coaching &amp; Academies
            </Text>
          </View>
          <TouchableOpacity
            style={styles.createHeaderBtn}
            onPress={handleCreate}
          >
            <PlusCircle size={15} color="#FFFFFF" />
            <Text style={styles.createHeaderBtnText}>Add Institution</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.searchBar}>
          <Search size={17} color={COLORS.primary} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search institutions by name or course..."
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

        {/* 7 Institution Types */}
        <View style={styles.card}>
          <Text style={styles.sectionHeading}>Select Institution Type</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 8, paddingVertical: 4 }}
          >
            <TouchableOpacity
              style={[
                styles.typeChip,
                !selectedTypeKey && styles.typeChipActive,
              ]}
              onPress={() => {
                setSelectedTypeKey('');
                setSelectedSubcategory('');
              }}
            >
              <Text
                style={[
                  styles.typeChipText,
                  !selectedTypeKey && styles.typeChipTextActive,
                ]}
              >
                All Types
              </Text>
            </TouchableOpacity>
            {EDUCATION_INSTITUTION_TYPES.map((t) => {
              const active = t.key === selectedTypeKey;
              return (
                <TouchableOpacity
                  key={t.key}
                  style={[styles.typeChip, active && styles.typeChipActive]}
                  onPress={() => {
                    setSelectedTypeKey(t.key);
                    setSelectedSubcategory('');
                  }}
                >
                  <Text
                    style={[
                      styles.typeChipText,
                      active && styles.typeChipTextActive,
                    ]}
                  >
                    {t.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {selectedTypeDef ? (
            <View style={{ marginTop: 10 }}>
              <SearchableCategoryDropdown
                label={`${selectedTypeDef.label} Subcategory`}
                placeholder={`Filter ${selectedTypeDef.label} (${selectedTypeDef.subcategories.length} options)...`}
                modalTitle={selectedTypeDef.label}
                options={selectedTypeDef.subcategories}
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

        {/* My Institutions */}
        {myInstitutions.length > 0 ? (
          <View style={styles.card}>
            <Text style={styles.sectionHeading}>
              My Institutions ({myInstitutions.length})
            </Text>
            {myInstitutions.map((inst) => (
              <TouchableOpacity
                key={inst.id}
                style={styles.myCard}
                onPress={() => onSelectInstitution(inst.id)}
              >
                <View style={{ flex: 1 }}>
                  <Text style={styles.instName}>{inst.institutionName}</Text>
                  <Text style={styles.instMeta}>
                    {inst.institutionType} • {inst.institutionSubcategory} •{' '}
                    {inst.town}
                  </Text>
                </View>
                <TouchableOpacity
                  style={styles.editBadge}
                  onPress={() => onCreateInstitution(inst.id)}
                >
                  <Text style={styles.editBadgeText}>Edit</Text>
                </TouchableOpacity>
              </TouchableOpacity>
            ))}
          </View>
        ) : null}

        {/* Public Institutions */}
        <View style={styles.card}>
          <Text style={styles.sectionHeading}>
            Institutions ({institutions.length})
          </Text>
          {loading ? (
            <Text style={styles.emptyText}>Loading institutions...</Text>
          ) : institutions.length === 0 ? (
            <View style={styles.emptyBox}>
              <GraduationCap size={30} color={COLORS.primary} />
              <Text style={styles.emptyText}>
                No educational institutions listed for this filter yet.
              </Text>
              <TouchableOpacity style={styles.ctaBtn} onPress={handleCreate}>
                <Text style={styles.ctaBtnText}>Register Institution</Text>
              </TouchableOpacity>
            </View>
          ) : (
            institutions.map((inst) => (
              <TouchableOpacity
                key={inst.id}
                style={styles.listCard}
                onPress={() => onSelectInstitution(inst.id)}
              >
                {inst.logo ? (
                  <Image source={{ uri: inst.logo }} style={styles.logo} />
                ) : (
                  <View style={styles.logoPlaceholder}>
                    <GraduationCap size={22} color={COLORS.primary} />
                  </View>
                )}
                <View style={{ flex: 1 }}>
                  <Text style={styles.instName}>{inst.institutionName}</Text>
                  <Text style={styles.instSub}>
                    {inst.institutionSubcategory}
                  </Text>
                  <View style={styles.locRow}>
                    <MapPin size={12} color={COLORS.primary} />
                    <Text style={styles.instMeta}>
                      {inst.town}
                      {inst.establishedYear
                        ? ` • Est. ${inst.establishedYear}`
                        : ''}
                    </Text>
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
  sectionHeading: { fontSize: 15, fontWeight: '800', color: COLORS.textPrimary },
  typeChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  typeChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  typeChipText: { fontSize: 12.5, fontWeight: '700', color: COLORS.textPrimary },
  typeChipTextActive: { color: '#FFFFFF' },
  clearLink: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
    marginTop: 6,
  },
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
  logo: { width: 52, height: 52, borderRadius: 26 },
  logoPlaceholder: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  instName: { fontSize: 14.5, fontWeight: '800', color: COLORS.textPrimary },
  instSub: { fontSize: 12.5, fontWeight: '700', color: COLORS.primary, marginTop: 2 },
  locRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 3 },
  instMeta: { fontSize: 12, color: COLORS.textSecondary },
  emptyBox: { alignItems: 'center', padding: 18, gap: 10 },
  emptyText: {
    fontSize: 13,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  ctaBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: RADIUS.pill,
  },
  ctaBtnText: { color: '#FFFFFF', fontSize: 13, fontWeight: '800' },
});
