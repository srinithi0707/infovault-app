import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { ArrowLeft, Clock, RefreshCw } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AccountHistoryItem, getAccountHistoryApi } from '../api/backendApi';
import { useAuth } from '../context/AuthContext';
import { COLORS, RADIUS, SHADOWS, SPACING } from '../theme/theme';

interface AccountHistoryScreenProps {
  onBack: () => void;
}

export const AccountHistoryScreen: React.FC<AccountHistoryScreenProps> = ({
  onBack,
}) => {
  const insets = useSafeAreaInsets();
  const { accessToken } = useAuth();
  const [history, setHistory] = useState<AccountHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadHistory = useCallback(async () => {
    if (!accessToken) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await getAccountHistoryApi(accessToken);
      setHistory(res.history || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to load account history.'
      );
    } finally {
      setLoading(false);
    }
  }, [accessToken]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadHistory();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadHistory]);

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 14) }]}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <ArrowLeft size={20} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>Account History</Text>
          <Text style={styles.headerSub}>Recent account & profile activity</Text>
        </View>
        <TouchableOpacity onPress={loadHistory} style={styles.backBtn}>
          <RefreshCw size={18} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, 24) + 20 },
        ]}
      >
        {loading ? (
          <View style={styles.centerBox}>
            <ActivityIndicator size="small" color={COLORS.primary} />
            <Text style={styles.mutedText}>Loading account history...</Text>
          </View>
        ) : error ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : history.length === 0 ? (
          <View style={styles.centerBox}>
            <Clock size={28} color="#9CA3AF" />
            <Text style={styles.mutedText}>No account activity recorded yet.</Text>
          </View>
        ) : (
          <View style={styles.card}>
            {history.map((item, idx) => (
              <View
                key={item.id}
                style={[styles.row, idx > 0 && styles.rowBorder]}
              >
                <View style={styles.dot} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.title}>{item.activityDescription}</Text>
                  <Text style={styles.meta}>
                    {item.activityType} •{' '}
                    {new Date(item.createdAt).toLocaleString()}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F8F9FA' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingBottom: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    gap: 10,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { fontSize: 17, fontWeight: '800', color: COLORS.textPrimary },
  headerSub: { fontSize: 12, color: COLORS.textSecondary, marginTop: 1 },
  scrollContent: { padding: SPACING.md },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    paddingHorizontal: 14,
    ...SHADOWS.subtle,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14 },
  rowBorder: { borderTopWidth: 1, borderTopColor: '#F3F4F6' },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.primary },
  title: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary },
  meta: { fontSize: 11.5, color: COLORS.textSecondary, marginTop: 2 },
  centerBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    padding: 28,
    alignItems: 'center',
    gap: 8,
  },
  mutedText: { fontSize: 13, color: COLORS.textSecondary, fontWeight: '600' },
  errorBox: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 12,
    padding: 12,
  },
  errorText: { color: '#DC2626', fontSize: 13 },
});
