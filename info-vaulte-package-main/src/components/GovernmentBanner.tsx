import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { ArrowRight, Landmark } from 'lucide-react-native';
import { COLORS, RADIUS, SHADOWS, SPACING } from '../theme/theme';

interface GovernmentBannerProps {
  onPressViewDetails: () => void;
}

export const GovernmentBanner: React.FC<GovernmentBannerProps> = ({
  onPressViewDetails,
}) => {
  return (
    <View style={styles.section}>
      <View style={styles.banner}>
        <View style={styles.leftIconWrap}>
          <Landmark size={28} color={COLORS.textInverse} strokeWidth={2} />
        </View>

        <View style={styles.textWrap}>
          <Text style={styles.title}>Government Updates</Text>
          <Text style={styles.subtitle} numberOfLines={2}>
            Bus & Train Timings • Government Services • Alerts
          </Text>
        </View>

        <View style={styles.rightWrap}>
          <Image
            source={{
              uri: 'https://images.unsplash.com/photo-1474487548417-781cb71495f3?auto=format&fit=crop&w=400&q=80',
            }}
            style={styles.trainImage}
            resizeMode="cover"
          />
          <TouchableOpacity
            onPress={onPressViewDetails}
            activeOpacity={0.85}
            style={styles.ctaButton}
          >
            <Text style={styles.ctaText}>View Details</Text>
            <ArrowRight size={13} color={COLORS.textInverse} strokeWidth={2.5} />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  section: {
    marginTop: SPACING.xl,
    paddingHorizontal: SPACING.lg,
  },
  banner: {
    backgroundColor: COLORS.secondary,
    borderRadius: RADIUS.lg,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    overflow: 'hidden',
    ...SHADOWS.card,
  },
  leftIconWrap: {
    width: 46,
    height: 46,
    borderRadius: 12,
    backgroundColor: '#1F2937',
    alignItems: 'center',
    justifyContent: 'center',
  },
  textWrap: {
    flex: 1,
  },
  title: {
    color: COLORS.primary,
    fontSize: 15,
    fontWeight: '800',
  },
  subtitle: {
    color: '#E5E7EB',
    fontSize: 11,
    fontWeight: '500',
    marginTop: 2,
    lineHeight: 15,
  },
  rightWrap: {
    alignItems: 'flex-end',
    gap: 6,
  },
  trainImage: {
    width: 82,
    height: 36,
    borderRadius: RADIUS.sm,
  },
  ctaButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
  },
  ctaText: {
    color: COLORS.textInverse,
    fontSize: 11,
    fontWeight: '800',
  },
});
