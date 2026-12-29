import React, { useEffect, useMemo, useState } from 'react';
import {
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  ArrowLeft,
  ArrowRight,
  ExternalLink,
  Landmark,
  Search,
  X,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  fetchGovApplications,
  GovernmentApplicationDTO,
} from '../api/categoryProfileApi';
import { GovIcon } from '../components/GovIcon';
import { GovOfficialEmblem } from '../components/GovOfficialEmblem';
import { LocationSelector } from '../components/LocationSelector';
import { ALL_DISTRICTS_OPTION } from '../data/districts';
import { GOV_APP_CATEGORIES_24 } from '../data/govCategoriesData';
import {
  GovAnnouncementItem,
  GovApplicationItem,
} from '../data/governmentData';
import {
  COLORS,
  getHeaderTopPadding,
  RADIUS,
  SEARCH_INPUT_BASE,
  SHADOWS,
  SPACING,
} from '../theme/theme';

interface GovernmentScreenProps {
  selectedDistrict: string;
  onSelectDistrict: (district: string) => void;
  unreadCount: number;
  onPressNotifications: () => void;
  onSelectAppCategory?: (categoryId: string) => void;
  onSelectOfficeCategory: (categoryName: string) => void;
  onSelectApplication: (app: GovApplicationItem) => void;
  onSelectAnnouncement: (ann: GovAnnouncementItem) => void;
  onOpenBusTimings?: (categoryName?: string) => void;
  onOpenTrainTimings?: (categoryName?: string) => void;
  onRequireAuth?: () => void;
  onBack?: () => void;
}

export const GovernmentScreen: React.FC<GovernmentScreenProps> = ({
  selectedDistrict,
  onSelectDistrict,
  unreadCount,
  onPressNotifications,
  onSelectAppCategory,
  onSelectApplication,
  onBack,
}) => {
  const insets = useSafeAreaInsets();

  const [searchQuery, setSearchQuery] = useState('');
  const [dbApps, setDbApps] = useState<GovernmentApplicationDTO[]>([]);

  useEffect(() => {
    let active = true;
    fetchGovApplications({
      district:
        selectedDistrict !== ALL_DISTRICTS_OPTION ? selectedDistrict : undefined,
      search: searchQuery.trim() || undefined,
    })
      .then((res) => {
        if (active) setDbApps(res.applications || []);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [selectedDistrict, searchQuery]);

  const q = searchQuery.trim().toLowerCase();

  const filteredCategories = useMemo(() => {
    if (!q) return GOV_APP_CATEGORIES_24;
    return GOV_APP_CATEGORIES_24.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.subtitle.toLowerCase().includes(q) ||
        c.applications.some(
          (a) =>
            a.name.toLowerCase().includes(q) ||
            a.department.toLowerCase().includes(q)
        )
    );
  }, [q]);

  const matchingApps = useMemo(() => {
    if (!q) return [];
    const list: (GovApplicationItem & { officialDomain: string })[] = [];
    for (const cat of GOV_APP_CATEGORIES_24) {
      for (const app of cat.applications) {
        if (
          app.name.toLowerCase().includes(q) ||
          app.shortExplanation.toLowerCase().includes(q) ||
          app.department.toLowerCase().includes(q)
        ) {
          list.push(app);
        }
      }
    }
    return list;
  }, [q]);

  return (
    <View style={styles.screen}>
      {/* Fixed Header */}
      <View style={[styles.header, { paddingTop: getHeaderTopPadding(insets.top) }]}>
        <View style={styles.headerTop}>
          <View style={styles.titleRow}>
            {onBack ? (
              <TouchableOpacity
                onPress={onBack}
                style={styles.bellBtn}
                accessibilityLabel="Back"
              >
                <ArrowLeft size={19} color={COLORS.textInverse} />
              </TouchableOpacity>
            ) : null}
            <Landmark size={21} color={COLORS.primary} strokeWidth={2.3} />
            <View style={{ flex: 1 }}>
              <Text style={styles.headerTitle}>Government Applications</Text>
              <Text style={styles.headerSub}>
                Official Applications, Schemes & Government Services
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.searchPill}>
          <Search size={18} color={COLORS.primary} strokeWidth={2.2} />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search government applications, schemes & portals..."
            placeholderTextColor={COLORS.textMuted}
            style={styles.searchInput}
          />
          {searchQuery.length > 0 ? (
            <TouchableOpacity
              onPress={() => setSearchQuery('')}
              style={{ padding: 4 }}
            >
              <X size={16} color={COLORS.textMuted} />
            </TouchableOpacity>
          ) : null}
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, 24) + 88 },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <LocationSelector
          selectedDistrict={selectedDistrict}
          onSelectDistrict={onSelectDistrict}
        />

        {/* SECTION 1: GOVERNMENT APPLICATIONS & SCHEMES */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Government Applications & Schemes
          </Text>
          <Text style={styles.sectionSub}>
            Verified .gov.in & .nic.in portals across 24 categories
          </Text>

          {matchingApps.length > 0 ? (
            <View style={{ gap: 10, marginTop: 6 }}>
              {matchingApps.map((app) => (
                <TouchableOpacity
                  key={app.id}
                  style={styles.appMatchCard}
                  onPress={() => onSelectApplication(app)}
                >
                  <GovOfficialEmblem domain={app.officialDomain} size={44} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.appMatchTitle}>{app.name}</Text>
                    <Text style={styles.appMatchDomain}>
                      {app.officialDomain}
                    </Text>
                  </View>
                  <ArrowRight size={16} color={COLORS.primary} />
                </TouchableOpacity>
              ))}
            </View>
          ) : null}

          {dbApps.length > 0 ? (
            <View style={{ gap: 8, marginTop: 6 }}>
              {dbApps.map((item) => (
                <View key={item.id} style={styles.dbAppCard}>
                  <GovOfficialEmblem domain={item.officialSourceUrl} size={44} />
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={styles.appMatchTitle}>
                      {item.applicationName}
                    </Text>
                    <Text style={styles.appMatchSub} numberOfLines={2}>
                      {item.departmentName} • {item.description}
                    </Text>
                    <TouchableOpacity
                      onPress={() =>
                        Linking.openURL(item.officialLink).catch(() => {})
                      }
                      style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}
                    >
                      <Text style={styles.appMatchDomain}>Official Portal</Text>
                      <ExternalLink size={11} color="#1E3A8A" />
                    </TouchableOpacity>
                  </View>
                </View>
              ))}
            </View>
          ) : null}

          {filteredCategories.length === 0 ? (
            <View style={styles.emptyBox}>
              <Text style={styles.emptyText}>
                No government categories match “{searchQuery}”.
              </Text>
            </View>
          ) : (
            <View style={styles.grid3}>
              {filteredCategories.map((cat) => (
                <TouchableOpacity
                  key={cat.id}
                  style={styles.catTile}
                  onPress={() =>
                    onSelectAppCategory
                      ? onSelectAppCategory(cat.id)
                      : onSelectApplication(cat.applications[0])
                  }
                  activeOpacity={0.84}
                >
                  <View style={styles.catIconCircle}>
                    <GovIcon
                      name={cat.icon}
                      size={18}
                      color={COLORS.textInverse}
                    />
                  </View>
                  <Text style={styles.catTileTitle} numberOfLines={2}>
                    {cat.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>

      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  header: {
    backgroundColor: COLORS.secondary,
    paddingHorizontal: SPACING.lg,
    paddingBottom: 14,
    gap: 12,
  },
  headerTop: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  titleRow: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  headerTitle: { color: '#FFFFFF', fontSize: 19, fontWeight: '800' },
  headerSub: { color: '#D1D5DB', fontSize: 11.5, marginTop: 1 },
  bellBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#1F2937',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    top: -3,
    right: -3,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeText: { color: '#FFFFFF', fontSize: 9, fontWeight: '800' },
  searchPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    paddingHorizontal: 14,
    height: 46,
    borderWidth: 1.5,
    borderColor: COLORS.primary,
  },
  searchInput: {
    ...SEARCH_INPUT_BASE,
    marginLeft: 8,
    fontSize: 13.5,
    color: COLORS.textPrimary,
  },
  scrollContent: {
    width: '100%',
    maxWidth: 760,
    alignSelf: 'center',
  },
  section: { padding: SPACING.lg, gap: 10 },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  sectionTitle: { fontSize: 17, fontWeight: '800', color: COLORS.textPrimary },
  sectionSub: { fontSize: 12, color: COLORS.textMuted },
  grid3: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 4,
  },
  catTile: {
    width: '31.8%',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 8,
    alignItems: 'center',
    gap: 8,
    ...SHADOWS.subtle,
  },
  catIconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  catTileTitle: {
    fontSize: 11.5,
    fontWeight: '700',
    color: COLORS.textPrimary,
    textAlign: 'center',
    lineHeight: 15,
  },
  appMatchCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 12,
    ...SHADOWS.subtle,
  },
  dbAppCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 12,
    ...SHADOWS.subtle,
  },
  appMatchTitle: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary },
  appMatchSub: { fontSize: 12, color: COLORS.textSecondary },
  appMatchDomain: { fontSize: 11.5, fontWeight: '700', color: '#1E3A8A' },
  submitUpdateBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 999,
  },
  submitUpdateText: { color: '#FFFFFF', fontSize: 11.5, fontWeight: '800' },
  transportGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  transportCard: {
    width: '31.8%',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 12,
    gap: 6,
    ...SHADOWS.subtle,
  },
  transportIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 12,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  transportTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  transportSub: { fontSize: 10.5, color: COLORS.textMuted },
  feedHeading: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginTop: 6,
  },
  updateCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    gap: 6,
    ...SHADOWS.subtle,
  },
  updateBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  officialBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#CCFBF1',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  officialBadgeText: { fontSize: 10.5, fontWeight: '700', color: '#0F766E' },
  communityBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  communityBadgeText: { fontSize: 10.5, fontWeight: '700', color: '#B45309' },
  reportBtn: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  reportText: { fontSize: 11, fontWeight: '700', color: '#DC2626' },
  updateTitle: { fontSize: 14.5, fontWeight: '800', color: COLORS.textPrimary },
  routeLine: { fontSize: 12.5, fontWeight: '700', color: COLORS.primary },
  updateDesc: { fontSize: 12.5, color: COLORS.textSecondary, lineHeight: 18 },
  updImg: { width: '100%', height: 150, borderRadius: 12, marginTop: 4 },
  timeMetaRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 2 },
  updateTime: { fontSize: 11, color: COLORS.textMuted },
  emptyBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 18,
    alignItems: 'center',
  },
  emptyText: { fontSize: 12.5, color: COLORS.textMuted, textAlign: 'center' },
  modalRoot: { flex: 1, backgroundColor: '#FFFFFF' },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  modalTitle: { fontSize: 16, fontWeight: '800', color: COLORS.textPrimary },
  modalBody: {
    padding: SPACING.lg,
    gap: 10,
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
  },
  noticeInfo: {
    backgroundColor: COLORS.primaryLight,
    color: COLORS.textPrimary,
    padding: 10,
    borderRadius: 10,
    fontSize: 12,
  },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText: { fontSize: 12, fontWeight: '600', color: COLORS.textSecondary },
  chipTextActive: { color: '#FFFFFF' },
  fieldLabel: { fontSize: 12, fontWeight: '600', color: COLORS.textSecondary },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    backgroundColor: COLORS.background,
    color: COLORS.textPrimary,
  },
  submitBtnFull: {
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 8,
  },
  submitBtnFullText: { color: '#FFFFFF', fontSize: 14.5, fontWeight: '800' },
});
