import React from 'react';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

interface IconProps {
  size?: number;
  color?: string;
}

export const InstagramIcon: React.FC<IconProps> = ({
  size = 14,
  color = '#080808',
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Rect
      x={2}
      y={2}
      width={20}
      height={20}
      rx={5}
      ry={5}
      stroke={color}
      strokeWidth={2}
    />
    <Circle cx={12} cy={12} r={4} stroke={color} strokeWidth={2} />
    <Circle cx={17.5} cy={6.5} r={1.2} fill={color} />
  </Svg>
);

export const FacebookIcon: React.FC<IconProps> = ({
  size = 14,
  color = '#080808',
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

export const LinkedInIcon: React.FC<IconProps> = ({
  size = 14,
  color = '#080808',
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Rect
      x={2}
      y={9}
      width={4}
      height={12}
      stroke={color}
      strokeWidth={2}
    />
    <Circle cx={4} cy={4} r={2} stroke={color} strokeWidth={2} />
  </Svg>
);
