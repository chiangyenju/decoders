// decoders/src/ui/PlayerChip.tsx
// Row representing a player in a lobby. Team identity via shape + color.

import React from 'react';
import { View, Text } from 'react-native';
import { colors, type, radius, space } from '../design/tokens';
import { CircleShape, SquareShape } from '../design/primitives';

type Props = {
  name: string;
  team: 'A' | 'B';
  role?: string;
  ready?: boolean;
};

export const PlayerChip: React.FC<Props> = ({ name, team, role, ready }) => (
  <View
    style={{
      flexDirection: 'row',
      alignItems: 'center',
      gap: space.sm + 4,
      paddingHorizontal: space.md - 2,
      paddingVertical: space.sm + 4,
      borderRadius: radius.md - 2,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.hair,
    }}
  >
    <View
      style={{
        width: 8, height: 8, borderRadius: 4,
        backgroundColor: ready ? colors.success : colors.inkMute,
      }}
    />
    {team === 'A' ? <CircleShape size={16} color={colors.teamA} /> : <SquareShape size={16} color={colors.teamB} />}
    <Text style={{ ...type.body, color: colors.ink, flex: 1, fontFamily: colors.ink ? type.label.fontFamily : undefined }}>
      {name}
    </Text>
    {role && (
      <Text style={{ ...type.caption, color: colors.inkMute, textTransform: 'uppercase' }}>
        {role}
      </Text>
    )}
  </View>
);
