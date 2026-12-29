import React, { useMemo, useState } from 'react';
import {
  Image,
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
  Crown,
  Lock,
  MapPin,
  Phone,
  Search,
  X,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { EliteBadge } from '../components/EliteBadge';
import { ALL_DISTRICTS_OPTION } from '../data/districts';
import {
  hasActiveVipAccess,
  MembershipRecord,
  SAMPLE_VIP_MEMBERS,
  VipMemberItem,
} from '../data/membershipData';
import { AppLanguage, TRANSLATIONS } from '../i18n/translations';
import { COLORS, RADIUS, SEARCH_INPUT_BASE, SHADOWS, SPACING } from '../theme/theme';

interface VipMembersScreenProps {
  language: AppLanguage;
  currentMembership: MembershipRecord | null;
  onBack: () => void;
  onPressUpgrade: () => void;
}

export const VipMembersScreen: React.FC<VipMembersScreenProps> = ({
  language,
  currentMembership,
  onBack,
  onPressUpgrade,
}) => {
  const insets = useSafeAreaInsets();
  const t = TRANSLATIONS[language];
  const isVipAllowed = hasActiveVipAccess(currentMembership);

  const [nowTs] = useState(() => Date.now());
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDistrict, setSelectedDistrict] =
    useState<string>(ALL_DISTRICTS_OPTION);
  const [selectedProfession, setSelectedProfession] = useState<string>('All');
  const [sortRecent, setSortRecent] = useState(true);
  const [selectedMember, setSelectedMember] = useState<VipMemberItem | null>(
    null
  );

  const professions = useMemo(() => {
    const set = new Set(SAMPLE_VIP_MEMBERS.map((m) => m.profession));
    return ['All', ...Array.from(set)];
  }, []);

  const districts = useMemo(() => {
    const set = new Set(SAMPLE_VIP_MEMBERS.map((m) => m.district));
    return [ALL_DISTRICTS_OPTION, ...Array.from(set)];
  }, []);

  const activeVipMembers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = SAMPLE_VIP_MEMBERS.filter((m) => {
      // Strictly active & verified VIPs only
      if (m.membershipStatus !== 'active' || m.paymentStatus !== 'verified') {
        return false;
      }
      if (new Date(m.expiryDate).getTime() <= nowTs) {
        return false;
      }
      if (
        selectedDistrict !== ALL_DISTRICTS_OPTION &&
        m.district !== selectedDistrict
      ) {
        return false;
      }
      if (
        selectedProfession !== 'All' &&
        m.profession !== selectedProfession
      ) {
        return false;
      }
      if (q) {
        return (
          m.fullName.toLowerCase().includes(q) ||
          m.profession.toLowerCase().includes(q) ||
          m.location.toLowerCase().includes(q)
        );
      }
      return true;
    });

    if (sortRecent) {
      return [...filtered].sort(
        (a, b) =>
          new Date(b.joinedDate).getTime() - new Date(a.joinedDate).getTime()
      );
    }
    return filtered;
  }, [searchQuery, selectedDistrict, selectedProfession, sortRecent, nowTs]);

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 12) }]}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <ArrowLeft size={20} color={COLORS.textInverse} />
        </TouchableOpacity>
        <View style={styles.headerTextWrap}>
          <View style={styles.titleRow}>
            <Crown size={18} color={COLORS.primary} />
            <Text style={styles.headerTitle}>{t.vipMembersTitle}</Text>
          </View>
          <Text style={styles.headerSubtitle}>{t.vipMembersSub}</Text>
        </View>
        <View style={{ width: 36 }} />
      </View>

      {!isVipAllowed ? (
        <View style={styles.lockedWrap}>
          <View style={styles.lockedCard}>
            <View style={styles.lockedIcon}>
              <Lock size={26} color={COLORS.primary} />
            </View>
            <Text style={styles.lockedTitle}>Elite Access Required</Text>
            <Text style={styles.lockedText}>
              Only verified active Elite members can access the exclusive
              StoreMate Elite Members directory.
            </Text>
            <TouchableOpacity
              onPress={onPressUpgrade}
              style={styles.upgradeBtn}
            >
              <Crown size={16} color={COLORS.textInverse} />
              <Text style={styles.upgradeBtnText}>
                {t.upgradeToVip} (₹2,000)
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Search VIP Members */}
          <View style={styles.searchPill}>
            <Search size={18} color={COLORS.primary} />
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search Elite Members..."
              placeholderTextColor={COLORS.textMuted}
              style={styles.searchInput}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery('')}>
                <X size={16} color={COLORS.textMuted} />
              </TouchableOpacity>
            )}
          </View>

          {/* District Filter */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipsRow}
          >
            {districts.map((d) => {
              const active = selectedDistrict === d;
              return (
                <TouchableOpacity
                  key={d}
                  onPress={() => setSelectedDistrict(d)}
                  style={[styles.chip, active && styles.chipActive]}
                >
                  <Text
                    style={[styles.chipText, active && styles.chipTextActive]}
                  >
                    {d}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* Profession & Recently Joined Filters */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipsRow}
          >
            <TouchableOpacity
              onPress={() => setSortRecent((r) => !r)}
              style={[styles.chip, sortRecent && styles.chipBlack]}
            >
              <Text
                style={[styles.chipText, sortRecent && styles.chipTextActive]}
              >
                Recently Joined
              </Text>
            </TouchableOpacity>

            {professions.map((prof) => {
              const active = selectedProfession === prof;
              return (
                <TouchableOpacity
                  key={prof}
                  onPress={() => setSelectedProfession(prof)}
                  style={[styles.chip, active && styles.chipActive]}
                >
                  <Text
                    style={[styles.chipText, active && styles.chipTextActive]}
                  >
                    {prof}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* VIP Member Cards */}
          <View style={styles.list}>
            {activeVipMembers.map((member) => (
              <View key={member.id} style={styles.vipCard}>
                <View style={styles.vipBadge}>
                  <EliteBadge compact />
                </View>

                <View style={styles.cardRow}>
                  <Image
                    source={{ uri: member.profileImage }}
                    style={styles.avatar}
                  />
                  <View style={styles.memberInfo}>
                    <Text style={styles.memberName}>{member.fullName}</Text>
                    <Text style={styles.memberProf}>{member.profession}</Text>
                    <View style={styles.locRow}>
                      <MapPin size={12} color={COLORS.primary} />
                      <Text style={styles.locText}>{member.location}</Text>
                    </View>
                  </View>
                  <TouchableOpacity
                    onPress={() =>
                      setSelectedMember(
                        selectedMember?.id === member.id ? null : member
                      )
                    }
                    style={styles.viewBtn}
                  >
                    <Text style={styles.viewBtnText}>{t.viewProfile}</Text>
                  </TouchableOpacity>
                </View>

                {selectedMember?.id === member.id && (
                  <View style={styles.expandedBox}>
                    <Text style={styles.aboutText}>{member.about}</Text>
                    <Text style={styles.joinedText}>
                      Joined: {member.joinedDate} • Valid till:{' '}
                      {member.expiryDate}
                    </Text>
                    {member.phone && (
                      <TouchableOpacity
                        onPress={() =>
                          Linking.openURL(
                            `tel:${member.phone!.replace(/[^+\d]/g, '')}`
                          ).catch(() => {})
                        }
                        style={styles.callRow}
                      >
                        <Phone size={13} color={COLORS.primary} />
                        <Text style={styles.callText}>{member.phone}</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                )}
              </View>
            ))}
          </View>
        </ScrollView>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    backgroundColor: COLORS.secondary,
    paddingHorizontal: SPACING.lg,
    paddingBottom: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#1F2937',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTextWrap: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  headerTitle: {
    color: COLORS.textInverse,
    fontSize: 18,
    fontWeight: '800',
  },
  headerSubtitle: {
    color: '#D1D5DB',
    fontSize: 11.5,
    marginTop: 1,
  },
  lockedWrap: {
    flex: 1,
    padding: SPACING.lg,
    justifyContent: 'center',
  },
  lockedCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 24,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    gap: 12,
    ...SHADOWS.card,
  },
  lockedIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lockedTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  lockedText: {
    fontSize: 13.5,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 19,
  },
  upgradeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: RADIUS.pill,
  },
  upgradeBtnText: {
    color: COLORS.textInverse,
    fontSize: 14,
    fontWeight: '800',
  },
  scrollContent: {
    padding: SPACING.lg,
    gap: 10,
    paddingBottom: 36,
  },
  searchPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 24,
    paddingHorizontal: 14,
    height: 46,
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    ...SHADOWS.subtle,
  },
  searchInput: {
    ...SEARCH_INPUT_BASE,
    marginLeft: 8,
    fontSize: 13.5,
    color: COLORS.textPrimary,
  },
  chipsRow: {
    gap: 8,
    paddingVertical: 2,
  },
  chip: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
  },
  chipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  chipBlack: {
    backgroundColor: COLORS.secondary,
    borderColor: COLORS.secondary,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  chipTextActive: {
    color: COLORS.textInverse,
  },
  list: {
    gap: 10,
    marginTop: 4,
  },
  vipCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 12,
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    position: 'relative',
    ...SHADOWS.subtle,
  },
  vipBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  vipBadgeText: {
    color: COLORS.primary,
    fontSize: 10,
    fontWeight: '800',
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 2,
    borderColor: COLORS.primary,
  },
  memberInfo: {
    flex: 1,
    gap: 2,
  },
  memberName: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  memberProf: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.primary,
  },
  locRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  locText: {
    fontSize: 11.5,
    color: COLORS.textMuted,
  },
  viewBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 13,
    paddingVertical: 8,
    minHeight: 34,
    minWidth: 86,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    borderRadius: RADIUS.pill,
    marginTop: 18,
  },
  viewBtnText: {
    color: COLORS.textInverse,
    fontSize: 11.5,
    fontWeight: '800',
  },
  expandedBox: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
    gap: 5,
  },
  aboutText: {
    fontSize: 12.5,
    color: COLORS.textSecondary,
    lineHeight: 18,
  },
  joinedText: {
    fontSize: 11.5,
    color: COLORS.textMuted,
  },
  callRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 2,
  },
  callText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.primary,
  },
});
