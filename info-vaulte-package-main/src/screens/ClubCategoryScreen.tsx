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
  Award,
  ChevronRight,
  MapPin,
  Phone,
  PlusCircle,
  Search,
  X,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ClubDTO, fetchClubs } from '../api/clubApi';
import { LikeButton } from '../components/LikeButton';
import { LocationSelector } from '../components/LocationSelector';
import { MenuCategoryIcon } from '../components/MenuCategoryIcon';
import { MenuIconKey } from '../data/menuCategories';
import {
  COLORS,
  RADIUS,
  SEARCH_INPUT_BASE,
  SHADOWS,
  SPACING,
} from '../theme/theme';

interface ClubCategoryScreenProps {
  clubTypeId: string;
  clubTypeName: string;
  clubTypeIcon?: string;
  selectedDistrict: string;
  onSelectDistrict: (district: string) => void;
  onBack: () => void;
  onSelectClub: (clubId: string) => void;
  onCreateClub: () => void;
}

export const ClubCategoryScreen: React.FC<ClubCategoryScreenProps> = ({
  clubTypeId,
  clubTypeName,
  clubTypeIcon,
  selectedDistrict,
  onSelectDistrict,
  onBack,
  onSelectClub,
  onCreateClub,
}) => {
  const insets = useSafeAreaInsets();
  const [clubs, setClubs] = useState<ClubDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const loadClubs = useCallback(async () => {
    try {
      const res = await fetchClubs({
        clubTypeId,
        district: selectedDistrict,
        search: searchQuery.trim() || undefined,
      });
      setClubs(res.clubs || []);
    } catch {
      setClubs([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [clubTypeId, selectedDistrict, searchQuery]);

  useEffect(() => {
    let active = true;
    fetchClubs({
      clubTypeId,
      district: selectedDistrict,
      search: searchQuery.trim() || undefined,
    })
      .then((res) => {
        if (active) setClubs(res.clubs || []);
      })
      .catch(() => {
        if (active) setClubs([]);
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
  }, [clubTypeId, selectedDistrict, searchQuery]);

  return (
    <View style={styles.screen}>
      {/* Fixed Header */}
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 14) }]}>
        <View style={styles.headerTop}>
          <TouchableOpacity
            onPress={onBack}
            style={styles.backBtn}
            activeOpacity={0.8}
          >
            <ArrowLeft size={20} color={COLORS.textPrimary} />
          </TouchableOpacity>
          <View style={styles.catIconWrap}>
            <MenuCategoryIcon
              name={(clubTypeIcon as MenuIconKey) || 'award'}
              size={20}
              color={COLORS.primary}
            />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.headerTitle} numberOfLines={1}>
              {clubTypeName}
            </Text>
            <Text style={styles.headerSubtitle}>
              {clubs.length} {clubs.length === 1 ? 'club' : 'clubs'} registered
            </Text>
          </View>
          <TouchableOpacity
            style={styles.addBtn}
            onPress={onCreateClub}
            activeOpacity={0.85}
          >
            <PlusCircle size={15} color="#FFFFFF" />
            <Text style={styles.addBtnText}>Add Club</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.searchBar}>
          <Search size={16} color={COLORS.primary} />
          <TextInput
            style={styles.searchInput}
            placeholder={`Search ${clubTypeName}...`}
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

        <View style={{ marginTop: 10 }}>
          <LocationSelector
            selectedDistrict={selectedDistrict}
            onSelectDistrict={onSelectDistrict}
          />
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
              loadClubs();
            }}
            tintColor={COLORS.primary}
          />
        }
      >
        {loading ? (
          <View style={{ gap: 12 }}>
            {[1, 2, 3].map((i) => (
              <View key={i} style={styles.skeletonCard} />
            ))}
          </View>
        ) : clubs.length === 0 ? (
          <View style={styles.emptyCard}>
            <Award size={32} color={COLORS.primary} />
            <Text style={styles.emptyTitle}>No clubs found here</Text>
            <Text style={styles.emptySubtitle}>
              No approved clubs match this filter in {selectedDistrict}.
            </Text>
          </View>
        ) : (
          clubs.map((club) => (
            <TouchableOpacity
              key={club.id}
              style={styles.clubCard}
              activeOpacity={0.9}
              onPress={() => onSelectClub(club.id)}
            >
              <View style={styles.cardTopRow}>
                {club.logo ? (
                  <Image source={{ uri: club.logo }} style={styles.logoImg} />
                ) : (
                  <View style={styles.logoFallback}>
                    <Text style={styles.logoInitial}>
                      {club.clubName.charAt(0).toUpperCase()}
                    </Text>
                  </View>
                )}
                <View style={{ flex: 1 }}>
                  <View style={styles.typePill}>
                    <Text style={styles.typePillText}>{club.clubTypeName}</Text>
                  </View>
                  <Text style={styles.clubName}>{club.clubName}</Text>
                  <View style={styles.locRow}>
                    <MapPin size={13} color={COLORS.primary} />
                    <Text style={styles.locText}>
                      {club.city}, {club.district}
                    </Text>
                  </View>
                </View>
              </View>

              <Text style={styles.description} numberOfLines={2}>
                {club.description}
              </Text>

              <View style={styles.cardFooter}>
                <View style={styles.phoneRow}>
                  <Phone size={13} color={COLORS.textSecondary} />
                  <Text style={styles.phoneText}>{club.phone}</Text>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <LikeButton cardId={club.id} cardType="club" compact />
                  <View style={styles.viewBtn}>
                    <Text style={styles.viewBtnText}>View Profile</Text>
                    <ChevronRight size={14} color="#FFFFFF" />
                  </View>
                </View>
              </View>
            </TouchableOpacity>
          ))
        )}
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
    ...SHADOWS.subtle,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  catIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  headerSubtitle: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
  },
  addBtnText: {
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
    paddingVertical: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: COLORS.textPrimary,
    ...SEARCH_INPUT_BASE,
  },
  scrollContent: {
    padding: SPACING.md,
    gap: 12,
    paddingBottom: 40,
  },
  skeletonCard: {
    height: 150,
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
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginTop: 10,
  },
  emptySubtitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: 4,
  },
  clubCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.subtle,
  },
  cardTopRow: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  logoImg: {
    width: 64,
    height: 64,
    borderRadius: 16,
    backgroundColor: '#F3F4F6',
  },
  logoFallback: {
    width: 64,
    height: 64,
    borderRadius: 16,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoInitial: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.primary,
  },
  typePill: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: RADIUS.pill,
    marginBottom: 4,
  },
  typePillText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primary,
  },
  clubName: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  locRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 3,
  },
  locText: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  description: {
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 19,
    marginTop: 10,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  phoneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  phoneText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  viewBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 14,
    paddingVertical: 8,
    minHeight: 34,
    minWidth: 94,
    flexShrink: 0,
    borderRadius: RADIUS.pill,
  },
  viewBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
});
