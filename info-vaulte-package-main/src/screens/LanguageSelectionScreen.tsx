import React, { useState } from 'react';
import {
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { ArrowRight, Check } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppLanguage } from '../i18n/translations';
import { COLORS, RADIUS, SPACING } from '../theme/theme';

interface LanguageSelectionScreenProps {
  initialLanguage?: AppLanguage;
  onContinue: (language: AppLanguage) => void;
}

const LANGUAGE_OPTIONS: {
  code: AppLanguage;
  title: string;
  nativeTitle: string;
}[] = [
  {
    code: 'en',
    title: 'English',
    nativeTitle: 'English',
  },
  {
    code: 'ta',
    title: 'Tamil',
    nativeTitle: 'தமிழ்',
  },
];

export const LanguageSelectionScreen: React.FC<
  LanguageSelectionScreenProps
> = ({ initialLanguage = 'en', onContinue }) => {
  const insets = useSafeAreaInsets();
  const [selected, setSelected] = useState<AppLanguage>(initialLanguage);

  return (
    <View
      style={[
        styles.root,
        {
          paddingTop: Math.max(insets.top, 20),
          paddingBottom: Math.max(insets.bottom, 24),
        },
      ]}
    >
      {/* Top Bar: InfoVault logo + 3-step indicator */}
      <View style={styles.topRow}>
        <View style={styles.brandCol}>
          <Image
            source={require('../../assets/infovault-logo.png')}
            style={styles.miniLogo}
            resizeMode="contain"
          />
          <Text style={styles.brandWordmark}>
            <Text style={styles.brandStore}>INFO</Text>
            <Text style={styles.brandMate}>VAULT</Text>
          </Text>
        </View>
        <View style={styles.stepsRow}>
          <View style={[styles.stepBar, styles.stepBarActive]} />
          <View style={styles.stepBar} />
          <View style={styles.stepBar} />
        </View>
      </View>

      <View style={styles.content}>
        <Text style={styles.stepLabel}>STEP 1 OF 3</Text>
        <Text style={styles.title}>Choose Your Language</Text>
        <Text style={styles.subtitle}>
          Select your preferred language for InfoVault. You can change this
          anytime in Settings.
        </Text>

        <View style={styles.cardsWrap}>
          {LANGUAGE_OPTIONS.map((option) => {
            const isSelected = selected === option.code;
            return (
              <TouchableOpacity
                key={option.code}
                activeOpacity={0.85}
                onPress={() => setSelected(option.code)}
                style={[styles.langCard, isSelected && styles.langCardSelected]}
                accessibilityRole="button"
                accessibilityState={{ selected: isSelected }}
              >
                <View style={styles.langTextWrap}>
                  <Text style={styles.langTitle}>{option.title}</Text>
                  <Text style={styles.langSub}>{option.nativeTitle}</Text>
                </View>

                <View
                  style={[
                    styles.radioCircle,
                    isSelected && styles.radioCircleSelected,
                  ]}
                >
                  {isSelected ? (
                    <Check size={14} color="#FFFFFF" strokeWidth={3} />
                  ) : null}
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <TouchableOpacity
        activeOpacity={0.9}
        onPress={() => onContinue(selected)}
        style={styles.continueBtn}
      >
        <Text style={styles.continueText}>Continue</Text>
        <ArrowRight size={18} color="#FFFFFF" strokeWidth={2.5} />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: SPACING.lg,
    justifyContent: 'space-between',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  brandCol: {
    alignItems: 'center',
  },
  miniLogo: {
    width: 44,
    height: 30,
  },
  brandWordmark: {
    fontSize: 22,
    fontWeight: '900',
    letterSpacing: -0.4,
    marginTop: 2,
  },
  brandStore: { color: COLORS.primary },
  brandMate: { color: '#111827' },
  stepsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  stepBar: {
    width: 22,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#E5E7EB',
  },
  stepBarActive: {
    backgroundColor: COLORS.primary,
  },
  content: {
    flex: 1,
    paddingTop: 12,
  },
  stepLabel: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.primary,
    letterSpacing: 0.8,
    marginBottom: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: '900',
    color: '#111827',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 14.5,
    color: '#6B7280',
    lineHeight: 21,
    marginTop: 8,
    marginBottom: 24,
  },
  cardsWrap: {
    gap: 14,
  },
  langCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 16,
    borderRadius: RADIUS.lg,
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
  },
  langCardSelected: {
    borderColor: COLORS.primary,
    backgroundColor: '#FFF7ED',
  },
  langTextWrap: {
    gap: 2,
  },
  langTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#111827',
  },
  langSub: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500',
  },
  radioCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#9CA3AF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioCircleSelected: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primary,
  },
  continueBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.pill,
    paddingVertical: 15,
  },
  continueText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
  },
});
