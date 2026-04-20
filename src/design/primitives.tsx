// decoders/src/design/primitives.tsx
// Geometric icon language — circle, square, triangle, diamond, line, ring, cross.
// All six are our vocabulary. Use these instead of text labels wherever possible.

import React from 'react';
import Svg, { Circle, Rect, Path, Line as SvgLine } from 'react-native-svg';

type Props = {
  size?: number;
  color?: string;
  fill?: boolean;
};

export const CircleShape: React.FC<Props> = ({ size = 14, color = '#EDE4E8', fill = true }) => (
  <Svg width={size} height={size} viewBox="0 0 14 14">
    <Circle
      cx={7} cy={7} r={fill ? 5 : 5.5}
      fill={fill ? color : 'none'}
      stroke={color}
      strokeWidth={fill ? 0 : 1.25}
    />
  </Svg>
);

export const SquareShape: React.FC<Props> = ({ size = 14, color = '#EDE4E8', fill = true }) => (
  <Svg width={size} height={size} viewBox="0 0 14 14">
    <Rect
      x={fill ? 2 : 1.5} y={fill ? 2 : 1.5}
      width={fill ? 10 : 11} height={fill ? 10 : 11}
      fill={fill ? color : 'none'} stroke={color}
      strokeWidth={fill ? 0 : 1.25}
    />
  </Svg>
);

export const TriangleShape: React.FC<Props> = ({ size = 14, color = '#EDE4E8', fill = true }) => (
  <Svg width={size} height={size} viewBox="0 0 14 14">
    <Path
      d="M7 2L12 12H2L7 2Z"
      fill={fill ? color : 'none'} stroke={color}
      strokeWidth={fill ? 0 : 1.25} strokeLinejoin="round"
    />
  </Svg>
);

export const DiamondShape: React.FC<Props> = ({ size = 14, color = '#EDE4E8', fill = true }) => (
  <Svg width={size} height={size} viewBox="0 0 14 14">
    <Path
      d="M7 1.5L12.5 7L7 12.5L1.5 7Z"
      fill={fill ? color : 'none'} stroke={color}
      strokeWidth={fill ? 0 : 1.25} strokeLinejoin="round"
    />
  </Svg>
);

export const LineShape: React.FC<Props> = ({ size = 14, color = '#EDE4E8' }) => (
  <Svg width={size} height={size} viewBox="0 0 14 14">
    <SvgLine x1={2} y1={7} x2={12} y2={7} stroke={color} strokeWidth={1.5} strokeLinecap="round" />
  </Svg>
);

export const RingShape: React.FC<Props> = ({ size = 14, color = '#EDE4E8' }) => (
  <Svg width={size} height={size} viewBox="0 0 14 14">
    <Circle cx={7} cy={7} r={5} fill="none" stroke={color} strokeWidth={1.25} />
    <Circle cx={7} cy={7} r={1.5} fill={color} />
  </Svg>
);

export const CrossShape: React.FC<Props> = ({ size = 14, color = '#EDE4E8' }) => (
  <Svg width={size} height={size} viewBox="0 0 14 14">
    <Path d="M3 3L11 11M11 3L3 11" stroke={color} strokeWidth={1.5} strokeLinecap="round" />
  </Svg>
);
