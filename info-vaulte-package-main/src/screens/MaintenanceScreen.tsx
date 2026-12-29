import React from 'react';
import {
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Clock, RefreshCw, Wrench } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, RADIUS, SHADOWS, SPACING } from '../theme/theme';

interface MaintenanceScreenProps {
  reason: string | null;
  endsAt: string | null;
  onRetry: () => void;
}

const LOGO_ASSET = require('../../assets/storemate-logo.png');

export const MaintenanceScreen: React.FC<MaintenanceScreenProps> = ({
  reason,
  endsAt,
  onRetry,
}) => {
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.screen,
        {
          paddingTop: Math.max(insets.top, 24),
          paddingBottom: Math.max(insets.bottom, 24),
        },
      ]}
    >
      <Image source={LOGO_ASSET} style={styles.logo} resizeMode="contain" />

      <View style={styles.card}>
        <View style={styles.iconCircle}>
          <Wrench size={26} color={COLORS.textInverse} />
        </View>
        <Text style={styles.title}>Scheduled Maintenance</Text>
        <Text style={styles.subtitle}>
          InfoVault is temporarily unavailable while we perform essential
          upgrades. Your account, payments, and data are completely safe.
        </Text>

        {reason && (
          <View style={styles.infoBox}>
            <Text style={styles.infoLabel}>Reason</Text>
            <Text style={styles.infoValue}>{reason}</Text>
          </View>
        )}

        {endsAt && (
          <View style={styles.timeRow}>
            <Clock size={15} color={COLORS.primary} />
            <Text style={styles.timeText}>
              Estimated Reopening: {new Date(endsAt).toLocaleString()}
            </Text>
          </View>
        )}

        <TouchableOpacity
          onPress={onRetry}
          activeOpacity={0.85}
          style={styles.retryBtn}
        >
          <RefreshCw size={16} color={COLORS.textInverse} />
          <Text style={styles.retryText}>Check Again</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingHorizontal: SPACING.lg,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 20,
  },
  logo: {
    width: 120,
    height: 120,
  },
  card: {
    width: '100%',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 22,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    gap: 12,
    ...SHADOWS.card,
  },
  iconCircle: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.textPrimary,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 13.5,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
  infoBox: {
    width: '100%',
    backgroundColor: COLORS.primaryLight,
    borderRadius: RADIUS.md,
    padding: 12,
    gap: 2,
  },
  infoLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.primary,
    textTransform: 'uppercase',
  },
  infoValue: {
    fontSize: 13.5,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  timeText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  retryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: RADIUS.pill,
    marginTop: 4,
  },
  retryText: {
    color: COLORS.textInverse,
    fontSize: 14,
    fontWeight: '800',
  },
});
