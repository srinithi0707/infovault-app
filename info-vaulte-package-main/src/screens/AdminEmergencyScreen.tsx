import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  ArrowLeft,
  CheckCircle2,
  PauseCircle,
  ShieldCheck,
  XCircle,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  adminListEmergencyProvidersApi,
  adminModerateEmergencyProviderApi,
  EmergencyProviderDTO,
} from '../api/backendApi';
import { useAuth } from '../context/AuthContext';
import { COLORS } from '../theme/theme';

const STATUS_TABS = ['PENDING', 'APPROVED', 'REJECTED', 'SUSPENDED', 'REPORTED', 'ALL'] as const;

interface AdminEmergencyScreenProps {
  onBack: () => void;
}

export const AdminEmergencyScreen: React.FC<AdminEmergencyScreenProps> = ({
  onBack,
}) => {
  const insets = useSafeAreaInsets();
  const { accessToken } = useAuth();

  const [statusFilter, setStatusFilter] = useState<string>('PENDING');
  const [providers, setProviders] = useState<EmergencyProviderDTO[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const loadProviders = useCallback(async () => {
    if (!accessToken) return;
    setLoading(true);
    setError('');
    try {
      const res = await adminListEmergencyProvidersApi(statusFilter, accessToken);
      setProviders(res.providers || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to load emergency submissions.'
      );
    } finally {
      setLoading(false);
    }
  }, [accessToken, statusFilter]);

  useEffect(() => {
    Promise.resolve().then(() => {
      void loadProviders();
    });
  }, [loadProviders]);

  const handleModerate = async (
    id: string,
    action: 'APPROVE' | 'REJECT' | 'SUSPEND'
  ) => {
    if (!accessToken) return;
    try {
      await adminModerateEmergencyProviderApi(
        id,
        action,
        accessToken,
        action === 'APPROVE'
      );
      await loadProviders();
    } catch (err) {
      Alert.alert('Error', err instanceof Error ? err.message : 'Action failed.');
    }
  };

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 14) }]}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <ArrowLeft size={20} color="#111827" />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>Emergency Verification</Text>
          <Text style={styles.headerSub}>Admin Approval & Moderation</Text>
        </View>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.tabBar}
        contentContainerStyle={styles.tabBarContent}
      >
        {STATUS_TABS.map((st) => (
          <TouchableOpacity
            key={st}
            style={[styles.tabChip, statusFilter === st && styles.tabChipActive]}
            onPress={() => setStatusFilter(st)}
          >
            <Text
              style={[
                styles.tabText,
                statusFilter === st && styles.tabTextActive,
              ]}
            >
              {st}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, 24) + 20 },
        ]}
      >
        {error ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        {loading ? (
          <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 24 }} />
        ) : providers.length === 0 ? (
          <View style={styles.emptyBox}>
            <ShieldCheck size={34} color={COLORS.primary} />
            <Text style={styles.emptyText}>
              No emergency profiles in {statusFilter} status.
            </Text>
          </View>
        ) : (
          providers.map((p) => {
            const docs = (p.verificationDocsJson || {}) as Record<string, unknown>;
            return (
              <View key={p.id} style={styles.card}>
                <View style={styles.cardTop}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.cardName}>{p.name}</Text>
                    <Text style={styles.cardMeta}>
                      {p.category?.name} • {[p.town?.name, p.district?.name].filter(Boolean).join(', ')}
                    </Text>
                    <Text style={styles.cardMeta}>Phone: {p.phone}</Text>
                  </View>
                  <View style={styles.statusPill}>
                    <Text style={styles.statusPillText}>
                      {p.verificationStatus}
                      {p.isVerified ? ' • VERIFIED' : ''}
                    </Text>
                  </View>
                </View>

                <Text style={styles.docHeading}>Private Verification Details:</Text>
                <Text style={styles.docText}>
                  Registration: {String(docs.registrationDetails || 'Not provided')}
                </Text>
                {docs.licencePermit ? (
                  <Text style={styles.docText}>
                    Licence/Permit: {String(docs.licencePermit)}
                  </Text>
                ) : null}
                {p.reportCount > 0 ? (
                  <Text style={styles.reportText}>
                    Reports received: {p.reportCount}
                  </Text>
                ) : null}

                <View style={styles.actionRow}>
                  <TouchableOpacity
                    style={[styles.actBtn, { backgroundColor: '#16A34A' }]}
                    onPress={() => handleModerate(p.id, 'APPROVE')}
                  >
                    <CheckCircle2 size={14} color="#FFFFFF" />
                    <Text style={styles.actBtnText}>Approve & Verify</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.actBtn, { backgroundColor: '#DC2626' }]}
                    onPress={() => handleModerate(p.id, 'REJECT')}
                  >
                    <XCircle size={14} color="#FFFFFF" />
                    <Text style={styles.actBtnText}>Reject</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.actBtn, { backgroundColor: '#6B7280' }]}
                    onPress={() => handleModerate(p.id, 'SUSPEND')}
                  >
                    <PauseCircle size={14} color="#FFFFFF" />
                    <Text style={styles.actBtnText}>Suspend</Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          })
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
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
  headerTitle: { fontSize: 17, fontWeight: '800', color: '#111827' },
  headerSub: { fontSize: 12, color: '#6B7280' },
  tabBar: { maxHeight: 54, backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: '#E5E7EB' },
  tabBarContent: { paddingHorizontal: 14, paddingVertical: 10, gap: 8 },
  tabChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: '#F3F4F6',
  },
  tabChipActive: { backgroundColor: COLORS.primary },
  tabText: { fontSize: 12, fontWeight: '700', color: '#374151' },
  tabTextActive: { color: '#FFFFFF' },
  scrollContent: { padding: 16, gap: 12 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 8,
  },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  cardName: { fontSize: 15.5, fontWeight: '800', color: '#111827' },
  cardMeta: { fontSize: 12.5, color: '#4B5563', marginTop: 2 },
  statusPill: {
    alignSelf: 'flex-start',
    backgroundColor: '#FFF7ED',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
  },
  statusPillText: { fontSize: 10.5, fontWeight: '800', color: COLORS.primary },
  docHeading: { fontSize: 12, fontWeight: '800', color: '#111827', marginTop: 4 },
  docText: { fontSize: 12.5, color: '#374151' },
  reportText: { fontSize: 12, fontWeight: '800', color: '#DC2626' },
  actionRow: { flexDirection: 'row', gap: 8, marginTop: 4 },
  actBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 9,
    borderRadius: 10,
  },
  actBtnText: { fontSize: 11.5, fontWeight: '800', color: '#FFFFFF' },
  emptyBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    gap: 8,
  },
  emptyText: { fontSize: 13.5, fontWeight: '700', color: '#4B5563' },
  errorBox: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 12,
    padding: 12,
  },
  errorText: { fontSize: 13, color: '#DC2626' },
});
