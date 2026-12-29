import React from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Crown,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import {
  hasActiveVipAccess,
  MEMBERSHIP_PLAN_CONFIGS,
} from '../data/membershipData';
import { RADIUS, SHADOWS, SPACING } from '../theme/theme';

interface EBadgeDetailsScreenProps {
  onBack: () => void;
  onPressUpgrade: () => void;
  onPressDirectory: () => void;
}

export const EBadgeDetailsScreen: React.FC<EBadgeDetailsScreenProps> = ({
  onBack,
  onPressUpgrade,
  onPressDirectory,
}) => {
  const insets = useSafeAreaInsets();
  const { user, membership } = useAuth();
  const plan = MEMBERSHIP_PLAN_CONFIGS.elite;
  const isActive = hasActiveVipAccess(membership);
  const activeSub = undefined as
    | { plan_name?: string; status?: string; expires_at?: string }
    | undefined;

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 14) }]}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <ArrowLeft size={20} color="#FBBF24" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>E Badge Membership</Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.body,
          { paddingBottom: Math.max(insets.bottom, 24) + 28 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero Card with Large E Badge */}
        <View style={styles.heroCard}>
          <View style={styles.largeBadge}>
            <Text style={styles.largeBadgeText}>E</Text>
          </View>
          <Text style={styles.heroTitle}>{plan.title}</Text>
          <Text style={styles.heroPrice}>₹{plan.priceInr.toLocaleString('en-IN')} / Year</Text>
          <View style={[styles.statusPill, isActive && styles.statusPillActive]}>
            <Crown size={13} color={isActive ? '#080808' : '#FBBF24'} />
            <Text style={[styles.statusText, isActive && { color: '#080808' }]}>
              {isActive ? 'ACTIVE MEMBERSHIP' : 'AVAILABLE TO ACTIVATE'}
            </Text>
          </View>
        </View>

        {/* User Membership Details */}
        <View style={styles.darkCard}>
          <View style={styles.cardHeader}>
            <ShieldCheck size={18} color="#FBBF24" />
            <Text style={styles.cardTitle}>Membership Details</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailKey}>Member Name</Text>
            <Text style={styles.detailVal}>{user?.fullName || 'StoreMate User'}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailKey}>Plan Status</Text>
            <Text style={styles.detailVal}>
              {membership?.membershipStatus?.toUpperCase() ||
                activeSub?.status?.toUpperCase() ||
                'BASIC / INACTIVE'}
            </Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailKey}>Validity Period</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
              <Calendar size={13} color="#FBBF24" />
              <Text style={styles.detailVal}>
                {membership?.expiryDate
                  ? `Expires ${membership.expiryDate.slice(0, 10)}`
                  : activeSub?.expires_at
                    ? `Expires ${activeSub.expires_at.slice(0, 10)}`
                    : `${plan.validityDays} Days`}
              </Text>
            </View>
          </View>
          {membership?.transactionId ? (
            <View style={[styles.detailRow, { borderBottomWidth: 0 }]}>
              <Text style={styles.detailKey}>Transaction ID</Text>
              <Text style={styles.detailVal}>{membership.transactionId}</Text>
            </View>
          ) : null}
        </View>

        {/* Privileges & Benefits */}
        <View style={styles.darkCard}>
          <View style={styles.cardHeader}>
            <Sparkles size={18} color="#FBBF24" />
            <Text style={styles.cardTitle}>Privileges & Benefits</Text>
          </View>
          {plan.features.map((feat) => (
            <View key={feat} style={styles.benefitRow}>
              <CheckCircle2 size={16} color="#FBBF24" />
              <Text style={styles.benefitText}>{feat}</Text>
            </View>
          ))}
        </View>

        {/* Actions */}
        {!isActive ? (
          <TouchableOpacity
            style={styles.goldBtn}
            onPress={onPressUpgrade}
            activeOpacity={0.85}
          >
            <Crown size={17} color="#080808" />
            <Text style={styles.goldBtnText}>Activate E Badge Membership</Text>
          </TouchableOpacity>
        ) : null}

        <TouchableOpacity
          style={styles.outlineGoldBtn}
          onPress={onPressDirectory}
          activeOpacity={0.85}
        >
          <Users size={16} color="#FBBF24" />
          <Text style={styles.outlineGoldBtnText}>Explore Member Directory</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#050505' },
  header: {
    backgroundColor: '#0A0A0A',
    paddingHorizontal: SPACING.lg,
    paddingBottom: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: '#27272A',
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#18181B',
    borderWidth: 1,
    borderColor: '#D4AF37',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { color: '#FBBF24', fontSize: 17, fontWeight: '800' },
  body: {
    padding: SPACING.lg,
    gap: 16,
    maxWidth: 680,
    width: '100%',
    alignSelf: 'center',
  },
  heroCard: {
    backgroundColor: '#111111',
    borderRadius: RADIUS.lg,
    padding: 22,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#D4AF37',
    gap: 8,
    ...SHADOWS.card,
  },
  largeBadge: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#080808',
    borderWidth: 2.5,
    borderColor: '#FBBF24',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
    overflow: 'hidden',
  },
  largeBadgeText: {
    color: '#FBBF24',
    fontSize: 40,
    fontWeight: '900',
  },
  heroTitle: { color: '#FFFFFF', fontSize: 20, fontWeight: '800', textAlign: 'center' },
  heroPrice: { color: '#FBBF24', fontSize: 24, fontWeight: '900' },
  statusPill: {
    marginTop: 4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    borderColor: '#D4AF37',
    backgroundColor: '#18181B',
  },
  statusPillActive: {
    backgroundColor: '#FBBF24',
  },
  statusText: { color: '#FBBF24', fontSize: 11.5, fontWeight: '800' },
  darkCard: {
    backgroundColor: '#111111',
    borderRadius: RADIUS.lg,
    padding: 18,
    borderWidth: 1,
    borderColor: '#27272A',
    gap: 10,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  cardTitle: { color: '#FFFFFF', fontSize: 16, fontWeight: '800' },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#27272A',
  },
  detailKey: { color: '#9CA3AF', fontSize: 13, fontWeight: '600' },
  detailVal: { color: '#FFFFFF', fontSize: 13.5, fontWeight: '700' },
  benefitRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  benefitText: { color: '#E5E7EB', fontSize: 13.5, flex: 1, lineHeight: 19 },
  goldBtn: {
    backgroundColor: '#FBBF24',
    borderRadius: RADIUS.md,
    minHeight: 48,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  goldBtnText: { color: '#080808', fontSize: 15, fontWeight: '900' },
  outlineGoldBtn: {
    borderRadius: RADIUS.md,
    minHeight: 46,
    paddingHorizontal: 16,
    borderWidth: 1.5,
    borderColor: '#D4AF37',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  outlineGoldBtnText: { color: '#FBBF24', fontSize: 14, fontWeight: '800' },
});
