import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Image,
  Platform,
  StyleSheet,
  Text,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS } from '../theme/theme';

interface AnimatedLaunchScreenProps {
  onReady?: () => void;
  onFinish: () => void;
}

const USE_NATIVE_DRIVER = Platform.OS !== 'web';
const LOGO_ASSET = require('../../assets/upm-logo.png');

export const AnimatedLaunchScreen: React.FC<AnimatedLaunchScreenProps> = ({
  onReady,
  onFinish,
}) => {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const logoSize = Math.min(width * 0.72, 280);

  const [containerOpacity] = useState(() => new Animated.Value(1));
  const [logoOpacity] = useState(() => new Animated.Value(0));
  const [logoScale] = useState(() => new Animated.Value(0.88));
  const [taglineOpacity] = useState(() => new Animated.Value(0));
  const [taglineY] = useState(() => new Animated.Value(8));

  const hasStartedRef = useRef(false);
  const hasCompletedRef = useRef(false);
  const readyCalledRef = useRef(false);

  const notifyReady = useCallback(() => {
    if (!readyCalledRef.current) {
      readyCalledRef.current = true;
      onReady?.();
    }
  }, [onReady]);

  useEffect(() => {
    if (hasStartedRef.current) return;
    hasStartedRef.current = true;
    let isMounted = true;

    const readyTimer = setTimeout(notifyReady, 80);

    const finishOnce = () => {
      if (isMounted && !hasCompletedRef.current) {
        hasCompletedRef.current = true;
        onFinish();
      }
    };

    const safetyTimer = setTimeout(finishOnce, 2400);

    const runAnimation = async () => {
      let reduceMotion = false;
      try {
        reduceMotion = await AccessibilityInfo.isReduceMotionEnabled();
      } catch {
        reduceMotion = false;
      }

      if (!isMounted) return;

      if (reduceMotion) {
        logoOpacity.setValue(1);
        logoScale.setValue(1);
        taglineOpacity.setValue(1);
        taglineY.setValue(0);

        Animated.sequence([
          Animated.delay(900),
          Animated.timing(containerOpacity, {
            toValue: 0,
            duration: 250,
            easing: Easing.out(Easing.quad),
            useNativeDriver: USE_NATIVE_DRIVER,
          }),
        ]).start(({ finished }) => {
          if (finished) finishOnce();
        });
        return;
      }

      Animated.sequence([
        // 1. Smooth brand entrance + tagline reveal (~760ms)
        Animated.parallel([
          Animated.timing(logoOpacity, {
            toValue: 1,
            duration: 450,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: USE_NATIVE_DRIVER,
          }),
          Animated.sequence([
            Animated.timing(logoScale, {
              toValue: 1.02,
              duration: 520,
              easing: Easing.out(Easing.cubic),
              useNativeDriver: USE_NATIVE_DRIVER,
            }),
            Animated.timing(logoScale, {
              toValue: 1.0,
              duration: 240,
              easing: Easing.out(Easing.quad),
              useNativeDriver: USE_NATIVE_DRIVER,
            }),
          ]),
          Animated.sequence([
            Animated.delay(220),
            Animated.parallel([
              Animated.timing(taglineOpacity, {
                toValue: 1,
                duration: 420,
                easing: Easing.out(Easing.cubic),
                useNativeDriver: USE_NATIVE_DRIVER,
              }),
              Animated.timing(taglineY, {
                toValue: 0,
                duration: 420,
                easing: Easing.out(Easing.cubic),
                useNativeDriver: USE_NATIVE_DRIVER,
              }),
            ]),
          ]),
        ]),
        // 2. Clean hold (~900ms)
        Animated.delay(900),
        // 3. Smooth fade out (~350ms) -> total ~2.0s
        Animated.timing(containerOpacity, {
          toValue: 0,
          duration: 350,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
      ]).start(({ finished }) => {
        if (finished) finishOnce();
      });
    };

    runAnimation();

    return () => {
      isMounted = false;
      clearTimeout(readyTimer);
      clearTimeout(safetyTimer);
    };
  }, [
    containerOpacity,
    logoOpacity,
    logoScale,
    notifyReady,
    onFinish,
    taglineOpacity,
    taglineY,
  ]);

  return (
    <Animated.View
      style={[
        styles.overlay,
        {
          opacity: containerOpacity,
          paddingTop: insets.top,
          paddingBottom: insets.bottom,
        },
      ]}
      pointerEvents="none"
      accessibilityLabel="UPM APP Launch Screen"
    >
      <Animated.View
        style={[
          styles.centerWrap,
          {
            opacity: logoOpacity,
            transform: [{ scale: logoScale }],
          },
        ]}
      >
        <Image
          source={LOGO_ASSET}
          style={{ width: logoSize, height: logoSize }}
          resizeMode="contain"
          onLoadEnd={notifyReady}
        />

        <Animated.Text
          style={[
            styles.brandTitle,
            {
              opacity: taglineOpacity,
              transform: [{ translateY: taglineY }],
            },
          ]}
        >
          <Text style={{ color: '#0F172A' }}>UPM </Text>
          <Text style={{ color: COLORS.primary }}>App</Text>
        </Animated.Text>

        <Animated.Text
          style={[
            styles.tagline,
            {
              opacity: taglineOpacity,
              transform: [{ translateY: taglineY }],
            },
          ]}
        >
          Everything Around You
        </Animated.Text>
      </Animated.View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#FFFFFF',
    zIndex: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  brandTitle: {
    fontSize: 26,
    fontWeight: '900',
    letterSpacing: 0.6,
    marginTop: 10,
  },
  tagline: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.secondary,
    letterSpacing: 0.4,
    marginTop: 4,
  },
});
