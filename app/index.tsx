// Home screen — game selection, create/join room
import { View, Text, Pressable, TextInput, Modal, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { colors, type, space, radius, fonts } from '../src/design/tokens';
import { Pill } from '../src/ui/Pill';
import { useAuth } from '../src/contexts/AuthContext';
import { getRoom, joinRoomByCode } from '../src/services/rooms';

const ACTIVE_GAME_KEY = 'decoders_active_game';

export default function HomeScreen() {
  const router = useRouter();
  const { user, loading, signInAnonymously, profile, updateUsername } = useAuth();
  const [showNameModal, setShowNameModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [checkingGame, setCheckingGame] = useState(true);
  const [roomCode, setRoomCode] = useState('');
  const [joinError, setJoinError] = useState('');
  const [joining, setJoining] = useState(false);

  // Check for active game on mount
  useEffect(() => {
    async function checkActiveGame() {
      try {
        const activeRoomId = await AsyncStorage.getItem(ACTIVE_GAME_KEY);
        if (activeRoomId) {
          // Verify the room still exists and is playing
          const room = await getRoom(activeRoomId);
          if (room && room.status === 'playing') {
            router.replace(`/game/${activeRoomId}`);
            return;
          } else {
            // Room no longer active, clear storage
            await AsyncStorage.removeItem(ACTIVE_GAME_KEY);
          }
        }
      } catch (e) {
        console.error('Error checking active game:', e);
      }
      setCheckingGame(false);
    }
    checkActiveGame();
  }, []);

  // Auto sign-in anonymously if not signed in
  useEffect(() => {
    if (!loading && !user) {
      signInAnonymously();
    }
  }, [loading, user]);

  const handleSaveName = async () => {
    if (newName.trim()) {
      await updateUsername(newName.trim());
      setShowNameModal(false);
      setNewName('');
    }
  };

  const handleJoinRoom = async () => {
    if (!roomCode.trim() || !user) return;

    setJoining(true);
    setJoinError('');

    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      const room = await joinRoomByCode(roomCode.trim(), user.id);
      if (room) {
        router.push(`/lobby/${room.id}`);
      } else {
        setJoinError('Room not found');
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      }
    } catch (e) {
      setJoinError('Failed to join');
    } finally {
      setJoining(false);
    }
  };

  // Show loading while checking for active game
  if (checkingGame) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ ...type.body, color: colors.inkSoft }}>Loading...</Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <SafeAreaView style={{ flex: 1 }} edges={['top', 'left', 'right']}>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <ScrollView
            style={{ flex: 1 }}
            contentContainerStyle={{ paddingHorizontal: space.lg, paddingBottom: space['3xl'] }}
            keyboardShouldPersistTaps="handled"
          >
            {/* Header */}
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: space.lg }}>
              <Text style={{ ...type.displayLg, color: colors.ink }}>
                Decoders
              </Text>

              {/* Player name - top right */}
              <Pressable
                onPress={() => {
                  setNewName(profile?.username || '');
                  setShowNameModal(true);
                }}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 6,
                  paddingVertical: space.xs,
                  paddingHorizontal: space.sm,
                  backgroundColor: colors.surface,
                  borderRadius: radius.sm,
                  borderWidth: 1,
                  borderColor: colors.hair,
                }}
              >
                <Text style={{ ...type.mono, color: colors.inkSoft, fontSize: 12 }}>
                  {profile?.username || 'Guest'}
                </Text>
                <Text style={{ color: colors.inkMute, fontSize: 10 }}>✎</Text>
              </Pressable>
            </View>

            {/* Game Cards */}
            <Text style={{ ...type.caption, color: colors.inkMute, textTransform: 'uppercase', marginTop: space['2xl'], marginBottom: space.sm }}>
              Tap to create
            </Text>
            <View style={{ gap: 14 }}>
              {/* Grid Card (Codenames-style) */}
              <Pressable
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  router.push('/create?game=decode');
                }}
                style={({ pressed }) => ({
                  backgroundColor: colors.surface,
                  borderWidth: 1,
                  borderColor: colors.hair,
                  borderRadius: radius.lg,
                  padding: 22,
                  opacity: pressed ? 0.8 : 1,
                })}
              >
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 18 }}>
                  <View style={{ flex: 1 }}>
                    <Text style={{ ...type.displayMd, color: colors.ink }}>Grid</Text>
                    <Text style={{ ...type.body, color: colors.inkSoft, marginTop: 2 }}>
                      Hint a word. Find your agents.
                    </Text>
                  </View>
                  <Text style={{ ...type.body, color: colors.inkMute, marginLeft: space.sm }}>→</Text>
                </View>
                {/* Mini grid preview - 5 columns x 2 rows */}
                <View style={{ gap: 4, height: 56 }}>
                  {[
                    ['teamA','','','teamB',''],
                    ['','teamA','assassin','','teamB'],
                  ].map((row, rowIdx) => (
                    <View key={rowIdx} style={{ flexDirection: 'row', gap: 4, flex: 1 }}>
                      {row.map((s, colIdx) => (
                        <View
                          key={colIdx}
                          style={{
                            flex: 1,
                            borderRadius: 3,
                            backgroundColor: s === 'teamA' ? colors.teamA : s === 'teamB' ? colors.teamB : s === 'assassin' ? colors.ink : colors.surfaceAlt,
                          }}
                        />
                      ))}
                    </View>
                  ))}
                </View>
              </Pressable>

              {/* Code Card (Decrypto-style) */}
              <Pressable
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  router.push('/create?game=decrypt');
                }}
                style={({ pressed }) => ({
                  backgroundColor: colors.surface,
                  borderWidth: 1,
                  borderColor: colors.hair,
                  borderRadius: radius.lg,
                  padding: 22,
                  opacity: pressed ? 0.8 : 1,
                })}
              >
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 18 }}>
                  <View style={{ flex: 1 }}>
                    <Text style={{ ...type.displayMd, color: colors.ink }}>Code</Text>
                    <Text style={{ ...type.body, color: colors.inkSoft, marginTop: 2 }}>
                      Encrypt clues. Intercept the enemy.
                    </Text>
                  </View>
                  <Text style={{ ...type.body, color: colors.inkMute, marginLeft: space.sm }}>→</Text>
                </View>
                {/* Code digits preview */}
                <View style={{ flexDirection: 'row', gap: space.sm, height: 56 }}>
                  {[4, 2, 1].map((digit) => (
                    <View
                      key={digit}
                      style={{
                        width: 40,
                        height: 52,
                        borderRadius: radius.sm,
                        backgroundColor: colors.surfaceAlt,
                        borderWidth: 1,
                        borderColor: colors.hair,
                        justifyContent: 'center',
                        alignItems: 'center',
                      }}
                    >
                      <Text style={{ ...type.displaySm, color: colors.ink }}>{digit}</Text>
                    </View>
                  ))}
                </View>
              </Pressable>
            </View>

            {/* Join Game Section */}
            <View style={{ marginTop: space['2xl'] }}>
              <Text style={{ ...type.caption, color: colors.inkMute, textTransform: 'uppercase', marginBottom: space.sm }}>
                Join a game
              </Text>
              <View
                style={{
                  backgroundColor: colors.surface,
                  borderWidth: 1,
                  borderColor: colors.hair,
                  borderRadius: radius.lg,
                  padding: space.md,
                }}
              >
                <View style={{ flexDirection: 'row', gap: space.sm }}>
                  <TextInput
                    value={roomCode}
                    onChangeText={(text) => {
                      setRoomCode(text.toUpperCase());
                      setJoinError('');
                    }}
                    placeholder="ROOM CODE"
                    placeholderTextColor={colors.inkFaint}
                    autoCapitalize="characters"
                    autoCorrect={false}
                    maxLength={6}
                    style={{
                      flex: 1,
                      fontFamily: fonts.mono,
                      fontSize: 18,
                      letterSpacing: 4,
                      color: colors.ink,
                      backgroundColor: colors.surfaceAlt,
                      borderRadius: radius.sm,
                      paddingHorizontal: space.md,
                      paddingVertical: space.md,
                      textAlign: 'center',
                    }}
                  />
                  <Pressable
                    onPress={handleJoinRoom}
                    disabled={!roomCode.trim() || joining}
                    style={({ pressed }) => ({
                      backgroundColor: roomCode.trim() ? colors.ink : colors.surfaceAlt,
                      borderRadius: radius.sm,
                      paddingHorizontal: space.lg,
                      justifyContent: 'center',
                      alignItems: 'center',
                      opacity: pressed ? 0.8 : roomCode.trim() ? 1 : 0.5,
                    })}
                  >
                    <Text style={{
                      fontFamily: fonts.uiMedium,
                      fontSize: 15,
                      color: roomCode.trim() ? colors.bg : colors.inkMute
                    }}>
                      {joining ? '...' : 'Join'}
                    </Text>
                  </Pressable>
                </View>
                {joinError ? (
                  <Text style={{ ...type.body, color: colors.signal, marginTop: space.sm, textAlign: 'center' }}>
                    {joinError}
                  </Text>
                ) : null}
              </View>
            </View>

          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>

      {/* Name Edit Modal */}
      <Modal
        visible={showNameModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowNameModal(false)}
      >
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <Pressable
            style={{
              flex: 1,
              backgroundColor: 'rgba(0,0,0,0.6)',
              justifyContent: 'center',
              alignItems: 'center',
              padding: space.lg,
            }}
            onPress={() => setShowNameModal(false)}
          >
            <Pressable
              style={{
                backgroundColor: colors.surface,
                borderRadius: radius.md,
                padding: space.lg,
                width: '100%',
                maxWidth: 320,
                borderWidth: 1,
                borderColor: colors.hair,
              }}
              onPress={(e) => e.stopPropagation()}
            >
              <Text style={{ ...type.title, color: colors.ink, marginBottom: space.md }}>
                Change name
              </Text>
              <TextInput
                value={newName}
                onChangeText={setNewName}
                placeholder="Enter your name"
                placeholderTextColor={colors.inkFaint}
                autoFocus
                returnKeyType="done"
                onSubmitEditing={handleSaveName}
                style={{
                  ...type.body,
                  color: colors.ink,
                  backgroundColor: colors.surfaceAlt,
                  borderRadius: radius.sm,
                  paddingHorizontal: space.md,
                  paddingVertical: space.sm,
                  marginBottom: space.md,
                }}
              />
              <View style={{ flexDirection: 'row', gap: space.sm }}>
                <Pill
                  label="Cancel"
                  variant="ghost"
                  onPress={() => setShowNameModal(false)}
                  style={{ flex: 1 }}
                  full
                />
                <Pill
                label="Save"
                onPress={handleSaveName}
                style={{ flex: 1 }}
                full
              />
              </View>
            </Pressable>
          </Pressable>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}
