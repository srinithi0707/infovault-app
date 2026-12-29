import React from 'react';
import {
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Home, RefreshCw } from 'lucide-react-native';
import { COLORS, RADIUS, SHADOWS, SPACING } from '../theme/theme';
import { AppErrorInfo, AppErrorKind, classifyAppError } from '../utils/errorHandler';

const APOLOGY_ILLUSTRATION = require('../../assets/error-apology.jpg');

interface AppErrorScreenProps {
  error?: unknown;
  kind?: AppErrorKind;
  heading?: string;
  message?: string;
  secondaryMessage?: string;
  context?: 'load' | 'action';
  compact?: boolean;
  onRetry?: () => void;
  onBackHome?: () => void;
}

const PRESET_BY_KIND: Record<AppErrorKind, AppErrorInfo> = {
  offline: {
    kind: 'offline',
    heading: "You're Offline!",
    message: 'Please check your internet connection and try again.',
    retryable: true,
  },
  server: {
    kind: 'server',
    heading: 'Sorry for the interruption!',
    message: "We're experiencing a temporary issue. Please try again shortly.",
    secondaryMessage: 'Please try again in a moment.',
    retryable: true,
  },
  data: {
    kind: 'data',
    heading: 'Unable to Load Data',
    message: "We couldn't load the information right now.",
    secondaryMessage: 'Please try again in a moment.',
    retryable: true,
  },
  validation: {
    kind: 'validation',
    heading: 'Unable to Complete',
    message: 'Please review your details and try again.',
    retryable: false,
  },
  unexpected: {
    kind: 'unexpected',
    heading: 'Oops! Something went wrong.',
    message: "We couldn't complete your request. Please try again.",
    retryable: true,
  },
};

export const AppErrorScreen: React.FC<AppErrorScreenProps> = ({
  error,
  kind,
  heading,
  message,
  secondaryMessage,
  context = 'load',
  compact = false,
  onRetry,
  onBackHome,
}) => {
  const resolved: AppErrorInfo = error
    ? classifyAppError(error, context)
    : kind
      ? PRESET_BY_KIND[kind]
      : PRESET_BY_KIND.server;

  const finalHeading = heading || resolved.heading;
  const finalMessage = message || resolved.message;
  const finalSecondary = secondaryMessage ?? resolved.secondaryMessage;

  return (
    <View style={[styles.container, compact && styles.containerCompact]}>
      <View style={styles.illustrationWrap}>
        <Image
          source={APOLOGY_ILLUSTRATION}
          style={[styles.illustration, compact && styles.illustrationCompact]}
          resizeMode="contain"
        />
      </View>

      <Text style={[styles.heading, compact && styles.headingCompact]}>
        {finalHeading}
      </Text>
      <Text style={styles.message}>{finalMessage}</Text>
      {finalSecondary ? (
        <Text style={styles.secondary}>{finalSecondary}</Text>
      ) : null}

      <View style={styles.actionsRow}>
        {onRetry ? (
          <TouchableOpacity
            style={styles.retryBtn}
            onPress={onRetry}
            activeOpacity={0.85}
          >
            <RefreshCw size={15} color={COLORS.textInverse} />
            <Text style={styles.retryBtnText}>Retry</Text>
          </TouchableOpacity>
        ) : null}

        {onBackHome ? (
          <TouchableOpacity
            style={styles.homeBtn}
            onPress={onBackHome}
            activeOpacity={0.85}
          >
            <Home size={15} color={COLORS.primary} />
            <Text style={styles.homeBtnText}>Back to Home</Text>
          </TouchableOpacity>
        ) : null}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.xl,
    paddingVertical: 32,
  },
  containerCompact: {
    flex: 0,
    marginHorizontal: SPACING.lg,
    marginTop: SPACING.md,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: '#FED7AA',
    paddingHorizontal: 20,
    paddingVertical: 22,
    ...SHADOWS.subtle,
  },
  illustrationWrap: {
    backgroundColor: '#FFF7ED',
    borderRadius: 999,
    padding: 12,
    marginBottom: 14,
  },
  illustration: {
    width: 148,
    height: 148,
    borderRadius: 74,
  },
  illustrationCompact: {
    width: 104,
    height: 104,
    borderRadius: 52,
  },
  heading: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.textPrimary,
    textAlign: 'center',
    marginBottom: 6,
  },
  headingCompact: {
    fontSize: 17,
  },
  message: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    maxWidth: 320,
  },
  secondary: {
    fontSize: 13,
    fontWeight: '500',
    color: COLORS.textMuted,
    textAlign: 'center',
    marginTop: 4,
  },
  actionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 10,
    marginTop: 18,
  },
  retryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 20,
    paddingVertical: 11,
    borderRadius: RADIUS.pill,
  },
  retryBtnText: {
    color: COLORS.textInverse,
    fontSize: 14,
    fontWeight: '800',
  },
  homeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: '#FFF7ED',
    borderWidth: 1,
    borderColor: '#FED7AA',
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: RADIUS.pill,
  },
  homeBtnText: {
    color: COLORS.primary,
    fontSize: 14,
    fontWeight: '700',
  },
});
