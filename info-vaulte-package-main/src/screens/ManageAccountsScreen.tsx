import React, { useCallback, useEffect, useState } from 'react';
import {
  Image,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  ArrowLeft,
  Briefcase,
  ChevronRight,
  Edit3,
  MapPin,
  Phone,
  ShieldAlert,
  Store,
  Trash2,
  UserCheck,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  clearApiReadCache,
  deleteBusinessProfileApi,
  deleteEmergencyProviderApi,
  deletePortfolioProfileApi,
  getMyRankingsApi,
  ProfileRankingDTO,
} from '../api/backendApi';
import { CategoryPaymentModal } from '../components/CategoryPaymentModal';
import {
  resolveBusinessPricing,
  resolveEmergencyPricing,
  resolvePortfolioPricing,
} from '../data/pricingConfig';
import { ErrorRetryCard } from '../components/ErrorRetryCard';
import { useAuth } from '../context/AuthContext';
import { notifyModal } from '../context/NotificationModalContext';
import {
  AccountKind,
  fetchAndCacheMyAccounts,
  getInstantMyAccounts,
  hydrateMyAccountsFromStorage,
  invalidateMyAccountsCache,
  ManagedAccountItem,
} from '../services/accountsCacheService';
import { COLORS, RADIUS, SHADOWS, SPACING } from '../theme/theme';

interface ManageAccountsScreenProps {
  onBack: () => void;
  onEditBusiness: (profileId: string) => void;
  onEditPortfolio: (profileId: string) => void;
  onEditEmergency?: (profileId: string) => void;
  onChanged: () => void;
}

export const ManageAccountsScreen: React.FC<ManageAccountsScreenProps> = ({
  onBack,
  onEditBusiness,
  onEditPortfolio,
  onEditEmergency,
  onChanged,
}) => {
  const insets = useSafeAreaInsets();
  const { accessToken, user } = useAuth();
  const userId = user?.id;
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] = useState<unknown>(null);
  const [accounts, setAccounts] = useState<ManagedAccountItem[]>(() =>
    getInstantMyAccounts(userId)
  );
  const [selected, setSelected] = useState<ManagedAccountItem | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [rankingsByTarget, setRankingsByTarget] = useState<Record<string, ProfileRankingDTO>>({});
  const [upgradeTarget, setUpgradeTarget] = useState<{
    item: ManagedAccountItem;
    pricingKey: string;
    label: string;
    upgradeInr: number;
    targetType: 'business_profile' | 'portfolio_profile' | 'emergency_provider';
  } | null>(null);

  const loadAccounts = useCallback(
    async (isRefresh = false) => {
      if (!accessToken) {
        setAccounts([]);
        setLoadError(null);
        return;
      }
      if (isRefresh) {
        setRefreshing(true);
      }
      setLoadError(null);

      try {
        const instant = getInstantMyAccounts(userId);
        if (instant.length === 0) {
          const hydrated = await hydrateMyAccountsFromStorage(userId);
          if (hydrated.length > 0) {
            setAccounts(hydrated);
          }
        }

        const [fresh, rankRes] = await Promise.all([
          fetchAndCacheMyAccounts(accessToken, userId),
          getMyRankingsApi(accessToken).catch(() => ({ rankings: [] as ProfileRankingDTO[] })),
        ]);
        setAccounts(fresh);
        const rMap: Record<string, ProfileRankingDTO> = {};
        for (const r of rankRes.rankings || []) {
          rMap[r.targetId] = r;
        }
        setRankingsByTarget(rMap);
      } catch (err) {
        setLoadError(err);
      } finally {
        setRefreshing(false);
      }
    },
    [accessToken, userId]
  );

  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => {
      if (active) {
        return loadAccounts();
      }
    });
    return () => {
      active = false;
    };
  }, [loadAccounts]);

  const handleDelete = (item: ManagedAccountItem) => {
    if (!accessToken || deleting) return;
    notifyModal({
      kind: 'confirm',
      destructive: true,
      title: `Delete ${item.accountTypeLabel}?`,
      message: `Are you sure you want to delete "${item.name}"? It will be permanently removed from Home and all category listings.`,
      confirmLabel: 'Delete',
      cancelLabel: 'Cancel',
      onConfirm: async () => {
        setDeleting(true);
        try {
          if (item.kind === 'business') {
            await deleteBusinessProfileApi(item.id, accessToken);
          } else if (item.kind === 'portfolio') {
            await deletePortfolioProfileApi(item.id, accessToken);
          } else {
            await deleteEmergencyProviderApi(item.id, accessToken);
          }
          setSelected(null);
          setAccounts((prev) => prev.filter((a) => a.id !== item.id));
          invalidateMyAccountsCache(user?.id);
          clearApiReadCache();
          onChanged();
          notifyModal({
            kind: 'success',
            title: 'Account Deleted',
            message: `"${item.name}" has been deleted successfully.`,
          });
        } catch (err) {
          notifyModal({
            kind: 'error',
            title: 'Delete Failed',
            message:
              err instanceof Error
                ? err.message
                : 'Unable to delete this account right now.',
          });
        } finally {
          setDeleting(false);
        }
      },
    });
  };

  const renderKindIcon = (kind: AccountKind) => {
    if (kind === 'business') return <Store size={18} color={COLORS.primary} />;
    if (kind === 'portfolio') return <Briefcase size={18} color={COLORS.primary} />;
    return <ShieldAlert size={18} color={COLORS.primary} />;
  };

  if (selected) {
    return (
      <View style={styles.screen}>
        <View style={[styles.header, { paddingTop: Math.max(insets.top, 14) }]}>
          <TouchableOpacity onPress={() => setSelected(null)} style={styles.backBtn}>
            <ArrowLeft size={20} color={COLORS.textPrimary} />
          </TouchableOpacity>
          <View style={{ flex: 1 }}>
            <Text style={styles.headerTitle} numberOfLines={1}>
              {selected.name}
            </Text>
            <Text style={styles.headerSub}>{selected.accountTypeLabel}</Text>
          </View>
        </View>

        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: Math.max(insets.bottom, 24) + 24 },
          ]}
        >
          <View style={styles.detailCard}>
            <View style={styles.detailTop}>
              {selected.imageUrl ? (
                <Image source={{ uri: selected.imageUrl }} style={styles.detailAvatar} />
              ) : (
                <View style={styles.detailAvatarFallback}>
                  {renderKindIcon(selected.kind)}
                </View>
              )}
              <View style={{ flex: 1, gap: 4 }}>
                <Text style={styles.detailName}>{selected.name}</Text>
                <Text style={styles.detailType}>{selected.accountTypeLabel}</Text>
                <View style={styles.statusBadge}>
                  <Text style={styles.statusText}>{selected.status}</Text>
                </View>
              </View>
            </View>

            <View style={styles.infoBlock}>
              <Text style={styles.infoLabel}>Category</Text>
              <Text style={styles.infoValue}>{selected.category}</Text>
            </View>

            {selected.location ? (
              <View style={styles.infoBlock}>
                <Text style={styles.infoLabel}>Location</Text>
                <View style={styles.inlineRow}>
                  <MapPin size={14} color={COLORS.primary} />
                  <Text style={styles.infoValue}>{selected.location}</Text>
                </View>
              </View>
            ) : null}

            {selected.contactNumber ? (
              <View style={styles.infoBlock}>
                <Text style={styles.infoLabel}>Contact Number</Text>
                <View style={styles.inlineRow}>
                  <Phone size={14} color={COLORS.primary} />
                  <Text style={styles.infoValue}>{selected.contactNumber}</Text>
                </View>
              </View>
            ) : null}

            {selected.description ? (
              <View style={styles.infoBlock}>
                <Text style={styles.infoLabel}>Description</Text>
                <Text style={styles.infoDesc}>{selected.description}</Text>
              </View>
            ) : null}

            {(() => {
              const rank = rankingsByTarget[selected.id];
              const resolved =
                selected.kind === 'business'
                  ? resolveBusinessPricing(selected.category)
                  : selected.kind === 'emergency'
                    ? resolveEmergencyPricing(selected.category)
                    : resolvePortfolioPricing(selected.category);
              const upgradeInr = resolved.rankingUpgradeInr;
              const targetType =
                selected.kind === 'business'
                  ? 'business_profile'
                  : selected.kind === 'emergency'
                    ? 'emergency_provider'
                    : 'portfolio_profile';

              if (rank) {
                return (
                  <View
                    style={{
                      marginTop: 10,
                      padding: 10,
                      borderRadius: RADIUS.sm,
                      backgroundColor: '#FFF7ED',
                      borderWidth: 1,
                      borderColor: '#FED7AA',
                    }}
                  >
                    <Text style={{ fontSize: 12.5, fontWeight: '800', color: COLORS.primary }}>
                      Paid Ranking Active • Priority Sequence #{rank.rankingSequence}
                    </Text>
                  </View>
                );
              }

              if (upgradeInr !== null && upgradeInr !== undefined && upgradeInr > 0) {
                return (
                  <TouchableOpacity
                    style={{
                      marginTop: 10,
                      paddingVertical: 11,
                      borderRadius: RADIUS.pill,
                      backgroundColor: '#111827',
                      alignItems: 'center',
                    }}
                    onPress={() =>
                      setUpgradeTarget({
                        item: selected,
                        pricingKey: resolved.pricingKey,
                        label: resolved.label,
                        upgradeInr,
                        targetType,
                      })
                    }
                  >
                    <Text style={{ color: '#FFFFFF', fontSize: 13, fontWeight: '800' }}>
                      Upgrade to Paid Ranking (₹{upgradeInr})
                    </Text>
                  </TouchableOpacity>
                );
              }
              return null;
            })()}

            <View style={styles.actionRow}>
              <TouchableOpacity
                style={styles.editBtn}
                onPress={() => {
                  if (selected.kind === 'business') {
                    onEditBusiness(selected.id);
                  } else if (selected.kind === 'portfolio') {
                    onEditPortfolio(selected.id);
                  } else if (selected.kind === 'emergency' && onEditEmergency) {
                    onEditEmergency(selected.id);
                  }
                }}
              >
                <Edit3 size={16} color="#FFFFFF" />
                <Text style={styles.editBtnText}>Edit Account</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.deleteBtn}
                disabled={deleting}
                onPress={() => handleDelete(selected)}
              >
                <Trash2 size={16} color="#FFFFFF" />
                <Text style={styles.deleteBtnText}>
                  {deleting ? 'Deleting...' : 'Delete'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 14) }]}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <ArrowLeft size={20} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>Manage Accounts</Text>
          <Text style={styles.headerSub}>
            Tap any account to view details, edit, or delete
          </Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, 24) + 24 },
        ]}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => void loadAccounts(true)}
            colors={[COLORS.primary]}
          />
        }
      >
        {loadError && accounts.length === 0 ? (
          <ErrorRetryCard
            error={loadError}
            onRetry={() => void loadAccounts(true)}
          />
        ) : accounts.length === 0 ? (
            <View style={styles.emptyBox}>
              <UserCheck size={34} color={COLORS.textMuted} />
              <Text style={styles.emptyTitle}>No Accounts Created Yet</Text>
              <Text style={styles.emptySub}>
                Profiles you create under Business, Portfolio, or Emergency will appear here.
              </Text>
            </View>
          ) : (
            accounts.map((item) => (
              <TouchableOpacity
                key={`${item.kind}-${item.id}`}
                style={styles.card}
                activeOpacity={0.82}
                onPress={() => setSelected(item)}
              >
                {item.imageUrl ? (
                  <Image source={{ uri: item.imageUrl }} style={styles.avatar} />
                ) : (
                  <View style={styles.avatarFallback}>
                    {renderKindIcon(item.kind)}
                  </View>
                )}

                <View style={styles.cardMiddle}>
                  <View style={styles.cardTopRow}>
                    <Text style={styles.cardName} numberOfLines={1}>
                      {item.name}
                    </Text>
                    <View style={styles.statusPill}>
                      <Text style={styles.statusPillText}>{item.status}</Text>
                    </View>
                  </View>
                  <Text style={styles.cardType}>{item.accountTypeLabel}</Text>
                  <Text style={styles.cardCategory} numberOfLines={1}>
                    {item.category}
                  </Text>
                  {item.location ? (
                    <View style={styles.inlineRow}>
                      <MapPin size={12} color={COLORS.primary} />
                      <Text style={styles.cardLoc} numberOfLines={1}>
                        {item.location}
                      </Text>
                    </View>
                  ) : null}
                </View>

                <ChevronRight size={18} color="#9CA3AF" />
              </TouchableOpacity>
            ))
          )}
        </ScrollView>

        {upgradeTarget ? (
          <CategoryPaymentModal
            visible
            pricingKey={upgradeTarget.pricingKey}
            pricingMode="ranking_upgrade"
            targetType={upgradeTarget.targetType}
            targetId={upgradeTarget.item.id}
            fallbackLabel={`${upgradeTarget.label} – Ranking Upgrade`}
            fallbackPriceInr={upgradeTarget.upgradeInr}
            accessToken={accessToken}
            onClose={() => setUpgradeTarget(null)}
            onSuccess={() => {
              setUpgradeTarget(null);
              void loadAccounts(true);
            }}
          />
        ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: SPACING.md,
    paddingBottom: 14,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  headerSub: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  centerBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    padding: SPACING.md,
    gap: 12,
  },
  emptyBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 56,
    paddingHorizontal: 24,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 8,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  emptySub: {
    fontSize: 13,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 19,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 13,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.subtle,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.borderLight,
  },
  avatarFallback: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#FFF7ED',
    borderWidth: 1,
    borderColor: '#FED7AA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardMiddle: {
    flex: 1,
    gap: 3,
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  cardName: {
    flex: 1,
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  statusPill: {
    backgroundColor: '#FFF7ED',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#FED7AA',
  },
  statusPillText: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.primary,
  },
  cardType: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
  },
  cardCategory: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  inlineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  cardLoc: {
    fontSize: 11.5,
    color: COLORS.textMuted,
    flex: 1,
  },
  detailCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 16,
    ...SHADOWS.card,
  },
  detailTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  detailAvatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: COLORS.borderLight,
  },
  detailAvatarFallback: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#FFF7ED',
    borderWidth: 1,
    borderColor: '#FED7AA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailName: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  detailType: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
  },
  statusBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#FFF7ED',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#FED7AA',
  },
  statusText: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.primary,
  },
  infoBlock: {
    gap: 4,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
  },
  infoLabel: {
    fontSize: 11.5,
    fontWeight: '700',
    color: COLORS.textMuted,
    textTransform: 'uppercase',
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  infoDesc: {
    fontSize: 14,
    lineHeight: 20,
    color: COLORS.textSecondary,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
    paddingTop: 8,
  },
  editBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.primary,
    paddingVertical: 13,
    borderRadius: RADIUS.pill,
  },
  editBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  deleteBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.badgeRed,
    paddingVertical: 13,
    borderRadius: RADIUS.pill,
  },
  deleteBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
});
