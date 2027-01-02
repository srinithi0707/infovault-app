import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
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
  Award,
  ChevronRight,
  PlusCircle,
  Search,
  Sparkles,
  X,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ClubDTO,
  ClubTypeDTO,
  fetchClubCategories,
  fetchMyClubs,
} from '../api/clubApi';
import { MenuCategoryIcon } from '../components/MenuCategoryIcon';
import { useAuth } from '../context/AuthContext';
import { MenuIconKey } from '../data/menuCategories';
import {
  COLORS,
  getHeaderTopPadding,
  RADIUS,
  SEARCH_INPUT_BASE,
  SHADOWS,
  SPACING,
} from '../theme/theme';

interface ClubsMainScreenProps {
  onBack: () => void;
  onCreateClub: (editingClubId?: string) => void;
  onSelectClubCategory: (category: ClubTypeDTO) => void;
  onSelectClubDetail: (clubId: string) => void;
  onRequireAuth: () => void;
}

export const ClubsMainScreen: React.FC<ClubsMainScreenProps> = ({
  onBack,
  onCreateClub,
  onSelectClubCategory,
  onSelectClubDetail,
  onRequireAuth,
}) => {
  const insets = useSafeAreaInsets();
  const { customerToken, authStatus } = useAuth();
  const isAuthenticated = authStatus === 'authenticated';
  const token = customerToken;
  const [categories, setCategories] = useState<ClubTypeDTO[]>([]);
  const [myClubs, setMyClubs] = useState<ClubDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const loadData = useCallback(async () => {
    try {
      const catRes = await fetchClubCategories();
      setCategories(catRes.categories || []);
      if (isAuthenticated && token) {
        const myRes = await fetchMyClubs(token).catch(() => ({ clubs: [] }));
        setMyClubs(myRes.clubs || []);
      } else {
        setMyClubs([]);
      }
    } catch {
      setCategories([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [isAuthenticated, token]);

  useEffect(() => {
    let active = true;
    fetchClubCategories()
      .then(async (catRes) => {
        if (!active) return;
        setCategories(catRes.categories || []);
        if (isAuthenticated && token) {
          const myRes = await fetchMyClubs(token).catch(() => ({ clubs: [] }));
          if (active) setMyClubs(myRes.clubs || []);
        } else if (active) {
          setMyClubs([]);
        }
      })
      .catch(() => {
        if (active) setCategories([]);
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
  }, [isAuthenticated, token]);

  const filteredCategories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return categories;
    return categories.filter((c) => c.name.toLowerCase().includes(q));
  }, [categories, searchQuery]);

  const handleCreatePress = () => {
    if (!isAuthenticated) {
      onRequireAuth();
      return;
    }
    onCreateClub();
  };

  return (
    <View style={styles.screen}>
      {/* Fixed Header */}
      <View style={[styles.header, { paddingTop: getHeaderTopPadding(insets.top) }]}>
        <View style={styles.headerTopRow}>
          <TouchableOpacity
            onPress={onBack}
            style={styles.backBtn}
            activeOpacity={0.8}
          >
            <ArrowLeft size={20} color={COLORS.textPrimary} />
          </TouchableOpacity>
          <View style={styles.headerTitleWrap}>
            <Text style={styles.headerTitle}>Clubs</Text>
            <Text style={styles.headerSubtitle}>
              User-created clubs & community categories
            </Text>
          </View>
          <TouchableOpacity
            style={styles.createHeaderBtn}
            onPress={handleCreatePress}
            activeOpacity={0.85}
          >
            <PlusCircle size={16} color="#FFFFFF" />
            <Text style={styles.createHeaderBtnText}>Create Your Club</Text>
          </TouchableOpacity>
        </View>

        {/* Search Bar */}
        <View style={styles.searchBar}>
          <Search size={17} color={COLORS.primary} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search club categories..."
            placeholderTextColor={COLORS.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 ? (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <X size={16} color={COLORS.textMuted} />
            </TouchableOpacity>
          ) : null}
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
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
        {/* User's own club registrations (shows separate registrationStatus & paymentStatus) */}
        {myClubs.length > 0 ? (
          <View style={styles.myClubsSection}>
            <Text style={styles.sectionHeading}>My Club Registrations</Text>
            {myClubs.map((club) => (
              <TouchableOpacity
                key={club.id}
                style={styles.myClubCard}
                activeOpacity={0.85}
                onPress={() => {
                  if (
                    club.registrationStatus === 'DRAFT' ||
                    club.registrationStatus === 'PENDING_PAYMENT' ||
                    club.paymentStatus === 'UNPAID' ||
                    club.paymentStatus === 'FAILED'
                  ) {
                    onCreateClub(club.id);
                  } else {
                    onSelectClubDetail(club.id);
                  }
                }}
              >
                <View style={{ flex: 1 }}>
                  <Text style={styles.myClubName}>{club.clubName}</Text>
                  <Text style={styles.myClubType}>
                    {club.clubTypeName} • {club.district}
                  </Text>
                  <View style={styles.statusRow}>
                    <View style={styles.statusPill}>
                      <Text style={styles.statusPillText}>
                        Reg: {club.registrationStatus.replace(/_/g, ' ')}
                      </Text>
                    </View>
                    <View
                      style={[
                        styles.statusPill,
                        club.paymentStatus === 'PAID'
                          ? styles.paidPill
                          : styles.unpaidPill,
                      ]}
                    >
                      <Text
                        style={[
                          styles.statusPillText,
                          club.paymentStatus === 'PAID'
                            ? styles.paidPillText
                            : styles.unpaidPillText,
                        ]}
                      >
                        Pay: {club.paymentStatus}
                      </Text>
                    </View>
                  </View>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <TouchableOpacity
                    onPress={(e) => {
                      e.stopPropagation?.();
                      onCreateClub(club.id);
                    }}
                    style={{
                      backgroundColor: COLORS.primaryLight,
                      paddingHorizontal: 10,
                      paddingVertical: 6,
                      borderRadius: RADIUS.pill,
                    }}
                  >
                    <Text style={{ fontSize: 12, fontWeight: '700', color: COLORS.primary }}>
                      Edit
                    </Text>
                  </TouchableOpacity>
                  <ChevronRight size={18} color={COLORS.textMuted} />
                </View>
              </TouchableOpacity>
            ))}
          </View>
        ) : null}

        {/* Dynamic Club Categories */}
        <View style={styles.categoriesSection}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionHeading}>Club Categories</Text>
            {categories.length > 0 ? (
              <Text style={styles.countBadge}>
                {filteredCategories.length} active
              </Text>
            ) : null}
          </View>

          {loading ? (
            <View style={styles.skeletonGrid}>
              {[1, 2, 3, 4].map((i) => (
                <View key={i} style={styles.skeletonCard} />
              ))}
            </View>
          ) : filteredCategories.length === 0 ? (
            <View style={styles.emptyCard}>
              <View style={styles.emptyIconWrap}>
                <Award size={32} color={COLORS.primary} />
              </View>
              <Text style={styles.emptyTitle}>
                {searchQuery.trim()
                  ? 'No matching club categories'
                  : 'No clubs available yet. Be the first to create a club.'}
              </Text>
              <Text style={styles.emptySubtitle}>
                {searchQuery.trim()
                  ? 'Try another search term or register a new club type.'
                  : 'Register your club, select or create your club type, and your category will appear here automatically once approved.'}
              </Text>
              <TouchableOpacity
                style={styles.emptyCtaBtn}
                onPress={handleCreatePress}
                activeOpacity={0.85}
              >
                <Sparkles size={16} color="#FFFFFF" />
                <Text style={styles.emptyCtaText}>Create Your Club</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.categoryGrid}>
              {filteredCategories.map((cat) => (
                <TouchableOpacity
                  key={cat.id}
                  style={styles.categoryCard}
                  activeOpacity={0.85}
                  onPress={() => onSelectClubCategory(cat)}
                >
                  <View style={styles.categoryIconBox}>
                    <MenuCategoryIcon
                      name={(cat.icon as MenuIconKey) || 'award'}
                      size={22}
                      color={COLORS.primary}
                    />
                  </View>
                  <Text style={styles.categoryName} numberOfLines={2}>
                    {cat.name}
                  </Text>
                  <Text style={styles.categoryCount}>
                    {cat.clubCount ?? 0}{' '}
                    {(cat.clubCount ?? 0) === 1 ? 'Club' : 'Clubs'}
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
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    backgroundColor: COLORS.surface,
    paddingHorizontal: SPACING.md,
    paddingBottom: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    ...SHADOWS.subtle,
  },
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  headerTitleWrap: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  headerSubtitle: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 1,
  },
  createHeaderBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: RADIUS.pill,
  },
  createHeaderBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.surface,
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: COLORS.textPrimary,
    ...SEARCH_INPUT_BASE,
  },
  scrollContent: {
    padding: SPACING.md,
    paddingBottom: 40,
    gap: 20,
  },
  myClubsSection: {
    gap: 10,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  sectionHeading: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  countBadge: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: RADIUS.pill,
  },
  myClubCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.subtle,
  },
  myClubName: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  myClubType: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  statusRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
    flexWrap: 'wrap',
  },
  statusPill: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.pill,
  },
  paidPill: {
    backgroundColor: '#DCFCE7',
  },
  unpaidPill: {
    backgroundColor: '#FEF3C7',
  },
  statusPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#374151',
  },
  paidPillText: {
    color: '#166534',
  },
  unpaidPillText: {
    color: '#92400E',
  },
  categoriesSection: {
    gap: 4,
  },
  skeletonGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  skeletonCard: {
    width: '48%',
    height: 120,
    borderRadius: RADIUS.lg,
    backgroundColor: '#E5E7EB',
  },
  emptyCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: 28,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.subtle,
  },
  emptyIconWrap: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.textPrimary,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 19,
  },
  emptyCtaBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: RADIUS.pill,
    marginTop: 18,
  },
  emptyCtaText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  categoryCard: {
    width: '48%',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.subtle,
  },
  categoryIconBox: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  categoryName: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  categoryCount: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 4,
    fontWeight: '600',
  },
});
