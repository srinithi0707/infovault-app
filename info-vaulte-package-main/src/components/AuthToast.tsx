import React, { useEffect, useState } from 'react';
import {
  Animated,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { AlertCircle, CheckCircle2, X } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, RADIUS, SHADOWS } from '../theme/theme';

export type ToastKind = 'success' | 'error' | 'info';

export interface ToastMessage {
  id: number;
  kind: ToastKind;
  title: string;
  message?: string;
}

interface AuthToastProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

const USE_NATIVE_DRIVER = Platform.OS !== 'web';

export const AuthToast: React.FC<AuthToastProps> = ({ toast, onDismiss }) => {
  const insets = useSafeAreaInsets();
  const [translateY] = useState(() => new Animated.Value(-80));
  const [opacity] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (!toast) return;

    Animated.parallel([
      Animated.spring(translateY, {
        toValue: 0,
        friction: 8,
        tension: 65,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
      Animated.timing(opacity, {
        toValue: 1,
        duration: 200,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
    ]).start();

    const timer = setTimeout(() => {
      Animated.parallel([
        Animated.timing(translateY, {
          toValue: -80,
          duration: 200,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.timing(opacity, {
          toValue: 0,
          duration: 200,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
      ]).start(() => onDismiss());
    }, 3400);

    return () => clearTimeout(timer);
  }, [toast, onDismiss, opacity, translateY]);

  if (!toast) return null;

  const isError = toast.kind === 'error';

  return (
    <Animated.View
      style={[
        styles.wrapper,
        {
          top: Math.max(insets.top + 8, 14),
          opacity,
          transform: [{ translateY }],
        },
      ]}
    >
      <View style={[styles.card, isError ? styles.cardError : styles.cardSuccess]}>
        {isError ? (
          <AlertCircle size={20} color={COLORS.badgeRed} />
        ) : (
          <CheckCircle2 size={20} color={COLORS.primary} />
        )}
        <View style={styles.textWrap}>
          <Text style={styles.title}>{toast.title}</Text>
          {toast.message ? (
            <Text style={styles.message}>{toast.message}</Text>
          ) : null}
        </View>
        <TouchableOpacity onPress={onDismiss} style={styles.closeBtn}>
          <X size={16} color={COLORS.textInverse} />
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 16,
    right: 16,
    zIndex: 2000,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.secondary,
    borderRadius: RADIUS.lg,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1.5,
    ...SHADOWS.floating,
  },
  cardSuccess: {
    borderColor: COLORS.primary,
  },
  cardError: {
    borderColor: COLORS.badgeRed,
  },
  textWrap: {
    flex: 1,
  },
  title: {
    color: COLORS.textInverse,
    fontSize: 13.5,
    fontWeight: '800',
  },
  message: {
    color: '#D1D5DB',
    fontSize: 12,
    marginTop: 1,
  },
  closeBtn: {
    padding: 4,
  },
});
