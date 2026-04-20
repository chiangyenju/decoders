// decoders/src/ui/Pill.tsx
// Primary / secondary / ghost pill button.

import React from 'react';
import { Pressable, Text, View, ViewStyle, StyleProp } from 'react-native';
import * as Haptics from 'expo-haptics';
import { colors, type, radius, space } from '../design/tokens';

type Variant = 'primary' | 'secondary' | 'ghost';

type Props = {
  label: string;
  onPress?: () => void;
  variant?: Variant;
  leading?: React.ReactNode;
  trailing?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  disabled?: boolean;
  full?: boolean;
};

export const Pill: React.FC<Props> = ({
  label, onPress, variant = 'primary', leading, trailing, style, disabled, full,
}) => {
  const vStyle: ViewStyle = variant === 'primary'
    ? { backgroundColor: colors.ink, borderWidth: 0 }
    : variant === 'secondary'
      ? { backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.hair }
      : { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.hair };

  const labelColor = variant === 'primary' ? colors.bg : colors.ink;

  return (
    <Pressable
      onPress={() => { if (!disabled) { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); onPress?.(); } }}
      disabled={disabled}
      style={({ pressed }) => [
        {
          height: 48,
          paddingHorizontal: space.lg,
          borderRadius: radius.pill,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: space.sm + 2,
          opacity: disabled ? 0.4 : pressed ? 0.8 : 1,
          alignSelf: full ? 'stretch' : 'flex-start',
        },
        vStyle,
        style,
      ]}
    >
      {leading}
      <Text style={[type.label, { color: labelColor }]}>{label}</Text>
      {trailing}
    </Pressable>
  );
};
