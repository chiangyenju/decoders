// Join room screen — enter room code
import { View, Text, TextInput, Pressable, Keyboard } from 'react-native';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { colors, type, space, radius, fonts } from '../src/design/tokens';
import { Pill } from '../src/ui/Pill';
import { useAuth } from '../src/contexts/AuthContext';
import { joinRoomByCode } from '../src/services/rooms';

export default function JoinScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [joining, setJoining] = useState(false);

  async function handleJoin() {
    if (!user || code.length < 5) return;

    Keyboard.dismiss();
    setJoining(true);
    setError(null);

    const room = await joinRoomByCode(code, user.id);

    if (room) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.replace(`/lobby/${room.id}`);
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      setError('Room not found or already started');
      setJoining(false);
    }
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={{ flex: 1, paddingHorizontal: space.lg + 4 }}>
        {/* Header */}
        <View style={{ marginTop: space.xl }}>
          <Text style={{ ...type.caption, color: colors.inkMute, textTransform: 'uppercase' }}>
            Join Room
          </Text>
          <Text style={{ ...type.displayLg, color: colors.ink, marginTop: space.sm }}>
            Enter the{'\n'}
            <Text style={{ fontFamily: 'InstrumentSerif_400Regular_Italic', color: colors.inkSoft }}>
              room code.
            </Text>
          </Text>
        </View>

        {/* Code input */}
        <View style={{ marginTop: space['2xl'] }}>
          <TextInput
            value={code}
            onChangeText={(text) => {
              setCode(text.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5));
              setError(null);
            }}
            placeholder="XXXXX"
            placeholderTextColor={colors.inkFaint}
            autoCapitalize="characters"
            autoCorrect={false}
            maxLength={5}
            style={{
              fontFamily: fonts.mono,
              fontSize: 32,
              letterSpacing: 8,
              color: colors.ink,
              textAlign: 'center',
              backgroundColor: colors.surface,
              borderWidth: 1,
              borderColor: error ? colors.signal : colors.hair,
              borderRadius: radius.lg,
              padding: space.lg,
            }}
          />
          {error && (
            <Text style={{ ...type.bodyLg, color: colors.signal, textAlign: 'center', marginTop: space.md }}>
              {error}
            </Text>
          )}
        </View>

        {/* Bottom buttons */}
        <View style={{ position: 'absolute', bottom: space['2xl'], left: space.lg + 4, right: space.lg + 4, gap: space.sm }}>
          <Pill
            label={joining ? 'Joining...' : 'Join room'}
            onPress={handleJoin}
            disabled={code.length < 5 || joining}
            full
          />
          <Pill
            label="Back"
            variant="ghost"
            onPress={() => router.back()}
            full
          />
        </View>
      </View>
    </SafeAreaView>
  );
}
