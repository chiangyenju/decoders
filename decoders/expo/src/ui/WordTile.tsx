// decoders/src/ui/WordTile.tsx
// Atomic unit of the Grid board. State drives background + shape marker.

import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { colors, type, radius, space } from '../design/tokens';
import { CircleShape, SquareShape, CrossShape, LineShape } from '../design/primitives';

export type TileState = 'unrevealed' | 'teamA' | 'teamB' | 'bystander' | 'assassin';

type Props = {
  word: string;
  state?: TileState;
  onPress?: () => void;
  compact?: boolean;
};

export const WordTile: React.FC<Props> = ({ word, state = 'unrevealed', onPress, compact }) => {
  let bg = colors.surface;
  let border: string | null = colors.hair;
  let textColor = colors.ink;
  let marker: React.ReactNode = null;

  if (state === 'teamA') { bg = colors.teamA; border = null; textColor = colors.tileInk; marker = <CircleShape size={8} color={colors.tileInk} />; }
  if (state === 'teamB') { bg = colors.teamB; border = null; textColor = colors.tileInk; marker = <SquareShape size={8} color={colors.tileInk} />; }
  if (state === 'bystander') { bg = colors.bystander; border = null; textColor = colors.inkSoft; marker = <LineShape size={8} color={colors.inkSoft} />; }
  if (state === 'assassin') { bg = colors.assassin; border = colors.hairStrong; textColor = colors.inkSoft; marker = <CrossShape size={8} color={colors.inkSoft} />; }

  return (
    <Pressable
      onPress={onPress}
      style={{
        flex: 1,
        aspectRatio: compact ? 1.4 : 1.5,
        backgroundColor: bg,
        borderRadius: compact ? radius.xs : radius.sm,
        borderWidth: border ? 1 : 0,
        borderColor: border ?? 'transparent',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {marker && (
        <View style={{ position: 'absolute', top: space.xs + 2, left: space.xs + 2 }}>
          {marker}
        </View>
      )}
      <Text style={{ ...type.label, color: textColor, textTransform: 'uppercase', letterSpacing: 0.4, fontSize: compact ? 10 : 13 }}>
        {word}
      </Text>
    </Pressable>
  );
};
