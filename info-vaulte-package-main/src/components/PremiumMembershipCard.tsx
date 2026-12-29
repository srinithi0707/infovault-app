import React from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {
  CheckCircle2,
  Crown,
  Lock,
  Sparkles,
} from 'lucide-react-native';

export type MetallicTier = 'silver' | 'gold' | 'platinum' | 'diamond';

export type MembershipCardStatus = 'Active' | 'Expired' | 'Pending' | 'Available';

export interface PremiumMembershipCardProps {
  tier: MetallicTier;
  tierBadge?: string;
  title: string;
  subtitle?: string;
  priceInr: number;
  validityLabel: string;
  benefits: string[];
  status?: MembershipCardStatus;
  actionLabel?: string;
  onPressAction?: () => void;
  disabled?: boolean;
}

const TIER_THEMES: Record<
  MetallicTier,
  {
    colors: [string, string, string];
    badgeBg: string;
    emblemBg: string;
    emblemRing: string;
    accentText: string;
    ctaBg: string;
    ctaText: string;
    defaultTierBadge: string;
  }
> = {
  silver: {
    colors: ['#565E6B', '#8791A0', '#C4CAD4'],
    badgeBg: 'rgba(17, 24, 39, 0.36)',
    emblemBg: 'rgba(255, 255, 255, 0.22)',
    emblemRing: 'rgba(255, 255, 255, 0.45)',
    accentText: '#F9FAFB',
    ctaBg: '#FFFFFF',
    ctaText: '#1F2937',
    defaultTierBadge: 'Tier 2',
  },
  gold: {
    colors: ['#915A07', '#C88915', '#E8BD55'],
    badgeBg: 'rgba(69, 26, 3, 0.34)',
    emblemBg: 'rgba(255, 247, 214, 0.28)',
    emblemRing: 'rgba(254, 243, 199, 0.65)',
    accentText: '#FFFBEB',
    ctaBg: '#FFFFFF',
    ctaText: '#78350F',
    defaultTierBadge: 'Tier 3',
  },
  platinum: {
    colors: ['#1E393F', '#4A6970', '#819CA3'],
    badgeBg: 'rgba(15, 23, 42, 0.38)',
    emblemBg: 'rgba(255, 255, 255, 0.20)',
    emblemRing: 'rgba(226, 232, 240, 0.55)',
    accentText: '#F8FAFC',
    ctaBg: '#FFFFFF',
    ctaText: '#0F172A',
    defaultTierBadge: 'Tier 4',
  },
  diamond: {
    colors: ['#0369A1', '#079CD0', '#4BD7EC'],
    badgeBg: 'rgba(7, 89, 133, 0.38)',
    emblemBg: 'rgba(255, 255, 255, 0.24)',
    emblemRing: 'rgba(186, 230, 253, 0.72)',
    accentText: '#F0F9FF',
    ctaBg: '#FFFFFF',
    ctaText: '#0369A1',
    defaultTierBadge: 'Tier 5',
  },
};

export function resolveMetallicTier(input: {
  tier?: string;
  name?: string;
  priceInr?: number;
  isElite?: boolean;
}): MetallicTier {
  const hay = `${input.tier || ''} ${input.name || ''}`.toLowerCase();
  if (hay.includes('diamond') || hay.includes('vip') || hay.includes('government')) {
    return 'diamond';
  }
  if (hay.includes('platinum') || hay.includes('elite') || input.isElite) {
    return 'platinum';
  }
  if (hay.includes('gold') || hay.includes('premium') || (input.priceInr ?? 0) >= 1500) {
    return 'gold';
  }
  return 'silver';
}

export const PremiumMembershipCard: React.FC<PremiumMembershipCardProps> = ({
  tier,
  tierBadge,
  title,
  subtitle,
  priceInr,
  validityLabel,
  benefits,
  status = 'Available',
  actionLabel,
  onPressAction,
  disabled = false,
}) => {
  const theme = TIER_THEMES[tier];
  const isActive = status === 'Active';
  const isPending = status === 'Pending';
  const isExpired = status === 'Expired';

  const statusPillBg = isActive
    ? 'rgba(22, 163, 74, 0.92)'
    : isPending
    ? 'rgba(245, 158, 11, 0.92)'
    : isExpired
    ? 'rgba(220, 38, 38, 0.9)'
    : 'rgba(255, 255, 255, 0.18)';

  return (
    <LinearGradient
      colors={theme.colors}
      start={{ x: 0.05, y: 0.05 }}
      end={{ x: 0.95, y: 0.95 }}
      style={styles.card}
    >
      {/* Subtle metallic top sheen */}
      <View pointerEvents="none" style={styles.sheenOverlay} />

      <View style={styles.topRow}>
        <View style={styles.leftCol}>
          <View style={styles.pillRow}>
            <View style={[styles.tierPill, { backgroundColor: theme.badgeBg }]}>
              <Text style={styles.tierPillText}>
                {tierBadge || theme.defaultTierBadge}
              </Text>
            </View>
            {status !== 'Available' && (
              <View style={[styles.statusPill, { backgroundColor: statusPillBg }]}>
                <Text style={styles.statusPillText}>{status.toUpperCase()}</Text>
              </View>
            )}
          </View>

          <Text style={[styles.title, { color: theme.accentText }]} numberOfLines={2}>
            {title}
          </Text>
          {!!subtitle && (
            <Text style={styles.subtitle} numberOfLines={1}>
              {subtitle}
            </Text>
          )}
        </View>

        <View
          style={[
            styles.emblemOuter,
            {
              backgroundColor: theme.emblemBg,
              borderColor: theme.emblemRing,
            },
          ]}
        >
          <View style={styles.emblemInner}>
            {tier === 'diamond' ? (
              <Sparkles size={24} color="#FFFFFF" strokeWidth={2.2} />
            ) : (
              <Crown size={24} color="#FFFFFF" strokeWidth={2.2} />
            )}
          </View>
        </View>
      </View>

      <View style={styles.priceRow}>
        <Text style={styles.priceText}>₹{Number(priceInr || 0).toLocaleString()}</Text>
        <Text style={styles.validityText}>/ {validityLabel}</Text>
      </View>

      <View style={styles.benefitsBox}>
        <Text style={styles.benefitsHeading}>Rewards & Benefits</Text>
        {benefits.slice(0, 4).map((b, idx) => (
          <View key={`${idx}-${b}`} style={styles.benefitRow}>
            {isActive ? (
              <CheckCircle2 size={14} color="#FFFFFF" strokeWidth={2.3} />
            ) : (
              <Lock size={13} color="rgba(255,255,255,0.88)" strokeWidth={2.2} />
            )}
            <Text style={styles.benefitText}>{b}</Text>
          </View>
        ))}
      </View>

      {onPressAction && (
        <TouchableOpacity
          activeOpacity={0.88}
          disabled={disabled || isActive}
          onPress={onPressAction}
          style={[
            styles.ctaBtn,
            { backgroundColor: isActive ? 'rgba(255,255,255,0.22)' : theme.ctaBg },
            (disabled || isActive) && styles.ctaDisabled,
          ]}
        >
          <Text
            style={[
              styles.ctaText,
              { color: isActive ? '#FFFFFF' : theme.ctaText },
            ]}
          >
            {actionLabel ||
              (isActive
                ? 'Active Membership'
                : isPending
                ? 'Payment Pending — Retry'
                : isExpired
                ? 'Renew Membership'
                : 'Subscribe / Upgrade')}
          </Text>
        </TouchableOpacity>
      )}
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 22,
    padding: 18,
    marginBottom: 14,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.28)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.16,
    shadowRadius: 16,
    elevation: 6,
  },
  sheenOverlay: {
    position: 'absolute',
    top: -40,
    right: -30,
    width: 170,
    height: 170,
    borderRadius: 85,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  leftCol: {
    flex: 1,
  },
  pillRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  tierPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  tierPillText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  statusPill: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  statusPillText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  subtitle: {
    color: 'rgba(255,255,255,0.86)',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },
  emblemOuter: {
    width: 56,
    height: 56,
    borderRadius: 20,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emblemInner: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
    marginTop: 12,
  },
  priceText: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: -0.6,
  },
  validityText: {
    color: 'rgba(255,255,255,0.88)',
    fontSize: 13,
    fontWeight: '600',
  },
  benefitsBox: {
    marginTop: 12,
    gap: 6,
  },
  benefitsHeading: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 2,
  },
  benefitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  benefitText: {
    flex: 1,
    color: 'rgba(255,255,255,0.95)',
    fontSize: 12.5,
    fontWeight: '500',
    lineHeight: 17,
  },
  ctaBtn: {
    marginTop: 16,
    borderRadius: 999,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaDisabled: {
    opacity: 0.9,
  },
  ctaText: {
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
});
