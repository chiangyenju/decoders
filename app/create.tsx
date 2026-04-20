// Create room screen
import { View, Text, ActivityIndicator } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, type, space } from '../src/design/tokens';
import { useAuth } from '../src/contexts/AuthContext';
import { createRoom, GameType } from '../src/services/rooms';

export default function CreateScreen() {
  const router = useRouter();
  const { game } = useLocalSearchParams<{ game?: string }>();
  const { user } = useAuth();
  const [creating, setCreating] = useState(true);

  useEffect(() => {
    async function create() {
      if (!user) return;

      const gameType: GameType = game === 'decode' ? 'decode' : 'decrypt';
      const room = await createRoom(gameType, user.id);

      if (room) {
        router.replace(`/lobby/${room.id}`);
      } else {
        setCreating(false);
      }
    }

    create();
  }, [user, game]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center' }}>
      {creating ? (
        <>
          <ActivityIndicator color={colors.ink} size="large" />
          <Text style={{ ...type.body, color: colors.inkSoft, marginTop: space.md }}>
            Creating room...
          </Text>
        </>
      ) : (
        <Text style={{ ...type.body, color: colors.signal }}>
          Failed to create room. Please try again.
        </Text>
      )}
    </SafeAreaView>
  );
}
