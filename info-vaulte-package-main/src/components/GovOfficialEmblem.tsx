import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

interface GovOfficialEmblemProps {
  domain?: string;
  size?: number;
}

export const GovOfficialEmblem: React.FC<GovOfficialEmblemProps> = ({
  domain = 'gov.in',
  size = 44,
}) => {
  const isState = domain.includes('tn.gov') || domain.includes('tnpsc');
  const accent = isState ? '#0F766E' : '#1E3A8A';

  return (
    <View
      style={[
        styles.wrap,
        {
          width: size,
          height: size,
          borderRadius: size * 0.26,
          borderColor: `${accent}33`,
          backgroundColor: `${accent}10`,
        },
      ]}
    >
      <Svg width={size * 0.62} height={size * 0.62} viewBox="0 0 24 24" fill="none">
        <Rect x="3" y="19" width="18" height="2" rx="1" fill={accent} />
        <Path d="M12 2L4 6.5V8h16V6.5L12 2z" fill={accent} />
        <Rect x="5.5" y="9.5" width="2.2" height="8" rx="0.5" fill={accent} />
        <Rect x="10.9" y="9.5" width="2.2" height="8" rx="0.5" fill={accent} />
        <Rect x="16.3" y="9.5" width="2.2" height="8" rx="0.5" fill={accent} />
        <Circle cx="12" cy="5.5" r="1" fill="#FFFFFF" />
      </Svg>
      <Text style={[styles.badgeText, { color: accent }]} numberOfLines={1}>
        {domain.includes('tn.') ? 'TN GOV' : 'GOV.IN'}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 2,
  },
  badgeText: {
    fontSize: 7.5,
    fontWeight: '800',
    letterSpacing: 0.3,
    marginTop: 1,
  },
});
