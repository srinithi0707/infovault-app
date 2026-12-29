import React, { useState } from 'react';
import {
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Share, Smartphone, X } from 'lucide-react-native';
import { COLORS, RADIUS, SHADOWS } from '../theme/theme';

const DISMISS_STORAGE_KEY = 'infovault_ios_pwa_dismissed_v1';

function shouldShowIosPwaBanner(): boolean {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return false;
  try {
    if (window.localStorage?.getItem(DISMISS_STORAGE_KEY) === '1') return false;
    const ua = window.navigator.userAgent || '';
    const isIos =
      /iPad|iPhone|iPod/i.test(ua) ||
      (window.navigator.platform === 'MacIntel' &&
        window.navigator.maxTouchPoints > 1);
    const isSafari =
      /Safari/i.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS/i.test(ua);
    const isStandalone =
      Boolean((window.navigator as { standalone?: boolean }).standalone) ||
      Boolean(
        window.matchMedia &&
          window.matchMedia('(display-mode: standalone)').matches
      );
    return isIos && isSafari && !isStandalone;
  } catch {
    return false;
  }
}

export const IosPwaInstallBanner: React.FC = () => {
  const [visible, setVisible] = useState(shouldShowIosPwaBanner);
  const [expanded, setExpanded] = useState(false);

  if (Platform.OS !== 'web' || !visible) return null;

  const dismiss = () => {
    setVisible(false);
    try {
      window.localStorage?.setItem(DISMISS_STORAGE_KEY, '1');
    } catch {
      // ignore
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <View style={styles.topRow}>
          <View style={styles.iconWrap}>
            <Smartphone size={18} color={COLORS.primary} />
          </View>
          <View style={styles.textBlock}>
            <Text style={styles.title}>Install InfoVault on iPhone</Text>
            <Text style={styles.subtitle}>
              Add to your Home Screen for a full-screen app experience.
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => setExpanded((prev) => !prev)}
            style={styles.guideBtn}
            activeOpacity={0.85}
          >
            <Text style={styles.guideBtnText}>
              {expanded ? 'Hide' : 'How'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={dismiss}
            style={styles.closeBtn}
            accessibilityLabel="Dismiss install guide"
          >
            <X size={16} color={COLORS.textMuted} />
          </TouchableOpacity>
        </View>

        {expanded ? (
          <View style={styles.stepsBox}>
            <View style={styles.stepRow}>
              <Share size={14} color={COLORS.primary} />
              <Text style={styles.stepText}>
                1. Tap Safari&apos;s <Text style={styles.bold}>Share</Text> button at the bottom of your screen.
              </Text>
            </View>
            <Text style={styles.stepText}>
              2. Scroll down and tap <Text style={styles.bold}>Add to Home Screen</Text>.
            </Text>
            <Text style={styles.stepText}>
              3. Tap <Text style={styles.bold}>Add</Text> to launch InfoVault from your Home Screen.
            </Text>
          </View>
        ) : null}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 12,
    right: 12,
    bottom: 74,
    zIndex: 40,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: '#FED7AA',
    padding: 12,
    gap: 10,
    ...SHADOWS.floating,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#FFF7ED',
    alignItems: 'center',
    justifyContent: 'center',
  },
  textBlock: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontSize: 13.5,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  subtitle: {
    fontSize: 11.5,
    color: COLORS.textSecondary,
  },
  guideBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 8,
  },
  guideBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  closeBtn: {
    padding: 4,
  },
  stepsBox: {
    backgroundColor: '#FFFBF5',
    borderRadius: 10,
    padding: 10,
    gap: 6,
    borderWidth: 1,
    borderColor: '#FFEDD5',
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  stepText: {
    flex: 1,
    fontSize: 12,
    color: '#374151',
    lineHeight: 17,
  },
  bold: {
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
});
