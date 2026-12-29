import React from 'react';
import { StyleSheet, TouchableOpacity } from 'react-native';
import { Crown } from 'lucide-react-native';
import { useEliteMode } from '../context/EliteModeContext';

interface EliteBadgeProps {
  compact?: boolean;
  onPress?: () => void;
}

export const EliteBadge: React.FC<EliteBadgeProps> = ({
  compact = false,
  onPress,
}) => {
  const { openEBadgeDetails } = useEliteMode();

  return (
    <TouchableOpacity
      onPress={onPress ?? openEBadgeDetails}
      activeOpacity={0.85}
      accessibilityRole="button"
      accessibilityLabel="VIP Membership Crown Badge"
      style={[styles.badge, compact && styles.badgeCompact]}
    >
      <Crown
        size={compact ? 13 : 16}
        color="#FBBF24"
        fill="#FBBF24"
        strokeWidth={2}
      />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  badge: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#080808',
    borderWidth: 1.5,
    borderColor: '#D4AF37',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    shadowColor: '#D4AF37',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.35,
    shadowRadius: 3,
    elevation: 3,
  },
  badgeCompact: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.4,
  },
});
