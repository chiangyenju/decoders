// decoders/src/ui/CodeDigit.tsx
// Single-digit cell for the Decrypto encryptor flow.

import React from 'react';
import { View, Text } from 'react-native';
import { colors, fonts, radius } from '../design/tokens';

type Props = {
  digit?: string | number | null;
  active?: boolean;
  revealed?: boolean;
};

export const CodeDigit: React.FC<Props> = ({ digit, active, revealed }) => (
  <View
    style={{
      width: 56,
      height: 72,
      borderRadius: radius.xs + 2,
      backgroundColor: revealed ? colors.teamA : active ? colors.surface : 'transparent',
      borderWidth: 1.5,
      borderColor: active ? colors.inkSoft : colors.hair,
      alignItems: 'center',
      justifyContent: 'center',
    }}
  >
    <Text
      style={{
        fontFamily: fonts.displayItalic,
        fontSize: 36,
        color: revealed ? colors.tileInk : active ? colors.ink : colors.inkMute,
      }}
    >
      {digit ?? '—'}
    </Text>
  </View>
);
