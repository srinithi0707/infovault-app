import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  CreditCard,
  Receipt,
  RotateCcw,
  X,
  XCircle,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  fetchMyPaymentHistoryApi,
  PaymentTransactionDTO,
} from '../api/backendApi';
import { useAuth } from '../context/AuthContext';
import { COLORS, RADIUS, SHADOWS, SPACING } from '../theme/theme';

interface PaymentHistoryScreenProps {
  onBack: () => void;
}

const STATUS_FILTERS = ['ALL', 'SUCCESS', 'PENDING', 'FAILED', 'REFUNDED'] as const;
const DATE_FILTERS = [
  { key: 'ALL', label: 'All Time' },
  { key: '7D', label: 'Last 7 Days' },
  { key: '30D', label: 'Last 30 Days' },
] as const;

function formatPaise(paise?: number, fallbackInr?: number): string {
  const value =
    typeof paise === 'number' && paise > 0
      ? paise / 100
      : typeof fallbackInr === 'number'
        ? fallbackInr
        : 0;
  return `₹${value.toFixed(value % 1 === 0 ? 0 : 2)}`;
}

export const PaymentHistoryScreen: React.FC<PaymentHistoryScreenProps> = ({
  onBack,
}) => {
  const insets = useSafeAreaInsets();
  const { accessToken } = useAuth();
  const [statusFilter, setStatusFilter] = useState<(typeof STATUS_FILTERS)[number]>('ALL');
  const [dateFilter, setDateFilter] = useState<(typeof DATE_FILTERS)[number]['key']>('ALL');
  const [transactions, setTransactions] = useState<PaymentTransactionDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [receiptTx, setReceiptTx] = useState<PaymentTransactionDTO | null>(null);

  const loadHistory = useCallback(
    async (isRefresh = false) => {
      if (!accessToken) {
        setLoading(false);
        return;
      }
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      setError('');
      try {
        const fromDateIso =
          dateFilter === 'ALL'
            ? undefined
            : new Date(
                Date.now() - (dateFilter === '7D' ? 7 : 30) * 24 * 60 * 60 * 1000
              ).toISOString();
        const res = await fetchMyPaymentHistoryApi(accessToken, {
          status: statusFilter,
          fromDate: fromDateIso,
        });
        setTransactions(res.transactions || []);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Unable to load payment history.');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [accessToken, dateFilter, statusFilter]
  );

  useEffect(() => {
    let active = true;
    if (!accessToken) return;
    const fromDateIso =
      dateFilter === 'ALL'
        ? undefined
        : new Date(
            Date.now() - (dateFilter === '7D' ? 7 : 30) * 24 * 60 * 60 * 1000
          ).toISOString();
    fetchMyPaymentHistoryApi(accessToken, {
      status: statusFilter,
      fromDate: fromDateIso,
    })
      .then((res) => {
        if (active) setTransactions(res.transactions || []);
      })
      .catch((e) => {
        if (active) setError(e instanceof Error ? e.message : 'Unable to load payment history.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [accessToken, dateFilter, statusFilter]);

  const renderStatusBadge = (status: string) => {
    const s = status.toUpperCase();
    if (s === 'SUCCESS') {
      return (
        <View style={[styles.badge, { backgroundColor: '#DCFCE7' }]}>
          <CheckCircle2 size={12} color="#15803D" />
          <Text style={[styles.badgeText, { color: '#15803D' }]}>Success</Text>
        </View>
      );
    }
    if (s === 'REFUNDED') {
      return (
        <View style={[styles.badge, { backgroundColor: '#DBEAFE' }]}>
          <RotateCcw size={12} color="#1D4ED8" />
          <Text style={[styles.badgeText, { color: '#1D4ED8' }]}>Refunded</Text>
        </View>
      );
    }
    if (s === 'PENDING') {
      return (
        <View style={[styles.badge, { backgroundColor: '#FEF3C7' }]}>
          <Clock size={12} color="#B45309" />
          <Text style={[styles.badgeText, { color: '#B45309' }]}>Pending</Text>
        </View>
      );
    }
    return (
      <View style={[styles.badge, { backgroundColor: '#FEE2E2' }]}>
        <XCircle size={12} color="#B91C1C" />
        <Text style={[styles.badgeText, { color: '#B91C1C' }]}>
          {s === 'CANCELLED' ? 'Cancelled' : 'Failed'}
        </Text>
      </View>
    );
  };

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 14) }]}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <ArrowLeft size={20} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>Payment History</Text>
          <Text style={styles.headerSub}>Your InfoVault transactions & receipts</Text>
        </View>
      </View>

      <View style={styles.filterWrap}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
        >
          {STATUS_FILTERS.map((st) => {
            const active = statusFilter === st;
            return (
              <TouchableOpacity
                key={st}
                onPress={() => setStatusFilter(st)}
                style={[styles.chip, active && styles.chipActive]}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>
                  {st === 'ALL' ? 'All Status' : st.charAt(0) + st.slice(1).toLowerCase()}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
        >
          {DATE_FILTERS.map((df) => {
            const active = dateFilter === df.key;
            return (
              <TouchableOpacity
                key={df.key}
                onPress={() => setDateFilter(df.key)}
                style={[styles.chip, active && styles.chipActive]}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>
                  {df.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.body,
          { paddingBottom: Math.max(insets.bottom, 24) + 20 },
        ]}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadHistory(true)}
            colors={[COLORS.primary]}
          />
        }
      >
        {loading ? (
          <View style={styles.centerBox}>
            <ActivityIndicator size="large" color={COLORS.primary} />
          </View>
        ) : error ? (
          <View style={styles.emptyCard}>
            <Text style={styles.errText}>{error}</Text>
            <TouchableOpacity onPress={() => loadHistory(false)} style={styles.retryBtn}>
              <Text style={styles.retryBtnText}>Retry</Text>
            </TouchableOpacity>
          </View>
        ) : transactions.length === 0 ? (
          <View style={styles.emptyCard}>
            <CreditCard size={30} color={COLORS.textMuted} />
            <Text style={styles.emptyTitle}>No Payments Found</Text>
            <Text style={styles.emptySub}>
              No payment transactions match the selected filters yet.
            </Text>
          </View>
        ) : (
          transactions.map((tx) => (
            <View key={tx.id} style={styles.txCard}>
              <View style={styles.txTopRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.txTitle} numberOfLines={1}>
                    {tx.categoryLabel}
                  </Text>
                  <Text style={styles.txMeta}>
                    {new Date(tx.createdAt).toLocaleString()}
                  </Text>
                </View>
                <Text style={styles.txAmount}>
                  {formatPaise(tx.amountPaise, tx.amountInr)}
                </Text>
              </View>

              <View style={styles.txBottomRow}>
                {renderStatusBadge(tx.status)}
                <Text style={styles.txIdText} numberOfLines={1}>
                  ID: {tx.razorpayPaymentId || tx.razorpayOrderId}
                </Text>
              </View>

              <View style={styles.txFooter}>
                <Text style={styles.txMethod}>
                  Method: {(tx.paymentMethod || 'Razorpay').toUpperCase()}
                </Text>
                <TouchableOpacity
                  onPress={() => setReceiptTx(tx)}
                  style={styles.receiptBtn}
                >
                  <Receipt size={13} color={COLORS.primary} />
                  <Text style={styles.receiptBtnText}>Receipt</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}
      </ScrollView>

      <Modal
        visible={Boolean(receiptTx)}
        transparent
        animationType="slide"
        onRequestClose={() => setReceiptTx(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Payment Receipt</Text>
              <TouchableOpacity onPress={() => setReceiptTx(null)}>
                <X size={20} color="#4B5563" />
              </TouchableOpacity>
            </View>
            {receiptTx ? (
              <View style={{ gap: 8 }}>
                <View style={styles.receiptRow}>
                  <Text style={styles.rLabel}>Receipt No</Text>
                  <Text style={styles.rVal}>{receiptTx.receiptNumber || receiptTx.id.slice(0, 8)}</Text>
                </View>
                <View style={styles.receiptRow}>
                  <Text style={styles.rLabel}>Purpose / Plan</Text>
                  <Text style={styles.rVal}>{receiptTx.categoryLabel}</Text>
                </View>
                <View style={styles.receiptRow}>
                  <Text style={styles.rLabel}>Status</Text>
                  <Text style={styles.rVal}>{receiptTx.status}</Text>
                </View>
                <View style={styles.receiptRow}>
                  <Text style={styles.rLabel}>Payment Method</Text>
                  <Text style={styles.rVal}>{(receiptTx.paymentMethod || 'Razorpay').toUpperCase()}</Text>
                </View>
                <View style={styles.receiptRow}>
                  <Text style={styles.rLabel}>Base Amount</Text>
                  <Text style={styles.rVal}>{formatPaise(receiptTx.baseAmountPaise, receiptTx.amountInr)}</Text>
                </View>
                {receiptTx.platformFeePaise > 0 ? (
                  <View style={styles.receiptRow}>
                    <Text style={styles.rLabel}>Platform Fee</Text>
                    <Text style={styles.rVal}>{formatPaise(receiptTx.platformFeePaise)}</Text>
                  </View>
                ) : null}
                {receiptTx.taxPaise > 0 ? (
                  <View style={styles.receiptRow}>
                    <Text style={styles.rLabel}>Taxes</Text>
                    <Text style={styles.rVal}>{formatPaise(receiptTx.taxPaise)}</Text>
                  </View>
                ) : null}
                <View style={[styles.receiptRow, styles.receiptTotalRow]}>
                  <Text style={styles.rTotalLabel}>Total Paid</Text>
                  <Text style={styles.rTotalVal}>{formatPaise(receiptTx.amountPaise, receiptTx.amountInr)}</Text>
                </View>
                <View style={styles.receiptRow}>
                  <Text style={styles.rLabel}>Transaction ID</Text>
                  <Text style={[styles.rVal, { fontSize: 11 }]} numberOfLines={1}>
                    {receiptTx.razorpayPaymentId || receiptTx.razorpayOrderId}
                  </Text>
                </View>
                <View style={styles.receiptRow}>
                  <Text style={styles.rLabel}>Date & Time</Text>
                  <Text style={styles.rVal}>{new Date(receiptTx.createdAt).toLocaleString()}</Text>
                </View>
              </View>
            ) : null}
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F9FAFB' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: SPACING.md,
    paddingBottom: 14,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { fontSize: 18, fontWeight: '800', color: COLORS.textPrimary },
  headerSub: { fontSize: 12, color: COLORS.textSecondary, marginTop: 1 },
  filterWrap: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 10,
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  filterRow: { paddingHorizontal: SPACING.md, gap: 8 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: '#F3F4F6',
  },
  chipActive: { backgroundColor: COLORS.primary },
  chipText: { fontSize: 12, fontWeight: '700', color: '#4B5563' },
  chipTextActive: { color: '#FFFFFF' },
  body: { padding: SPACING.md, gap: 12 },
  centerBox: { paddingVertical: 40, alignItems: 'center' },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    padding: 28,
    alignItems: 'center',
    gap: 8,
    ...SHADOWS.card,
  },
  emptyTitle: { fontSize: 16, fontWeight: '800', color: COLORS.textPrimary },
  emptySub: { fontSize: 13, color: COLORS.textSecondary, textAlign: 'center' },
  errText: { fontSize: 13, fontWeight: '600', color: '#DC2626', textAlign: 'center' },
  retryBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 10,
    marginTop: 4,
  },
  retryBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
  txCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    padding: 14,
    gap: 10,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    ...SHADOWS.subtle,
  },
  txTopRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 },
  txTitle: { fontSize: 14.5, fontWeight: '800', color: COLORS.textPrimary },
  txMeta: { fontSize: 11.5, color: COLORS.textSecondary, marginTop: 2 },
  txAmount: { fontSize: 16, fontWeight: '800', color: COLORS.primary },
  txBottomRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
  },
  badgeText: { fontSize: 11.5, fontWeight: '700' },
  txIdText: { fontSize: 11, color: '#6B7280', flex: 1, textAlign: 'right' },
  txFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    paddingTop: 8,
  },
  txMethod: { fontSize: 11.5, fontWeight: '600', color: '#4B5563' },
  receiptBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: '#FFF7ED',
  },
  receiptBtnText: { fontSize: 12, fontWeight: '700', color: COLORS.primary },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(17,24,39,0.5)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    gap: 12,
  },
  modalHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  modalTitle: { fontSize: 17, fontWeight: '800', color: '#111827' },
  receiptRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 },
  rLabel: { fontSize: 13, color: '#6B7280', fontWeight: '600' },
  rVal: { fontSize: 13, color: '#111827', fontWeight: '700', flexShrink: 1, textAlign: 'right' },
  receiptTotalRow: {
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    paddingTop: 8,
    marginTop: 4,
  },
  rTotalLabel: { fontSize: 14.5, fontWeight: '800', color: '#111827' },
  rTotalVal: { fontSize: 16, fontWeight: '800', color: COLORS.primary },
});
