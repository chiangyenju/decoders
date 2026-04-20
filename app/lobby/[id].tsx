// Lobby screen — team selection, ready up, start game
import { View, Text, Pressable, ScrollView, Animated, Easing } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useEffect, useState, useCallback, useRef } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { colors, type, space, radius, fonts } from '../../src/design/tokens';
import { CircleShape, SquareShape } from '../../src/design/primitives';
import { Pill } from '../../src/ui/Pill';
import { useAuth } from '../../src/contexts/AuthContext';
import {
  getRoom,
  getRoomPlayers,
  setTeam,
  setReady,
  leaveRoom,
  subscribeToRoom,
  subscribeToRoomPlayers,
  Room,
  RoomPlayer,
  Team,
} from '../../src/services/rooms';
import { startGame } from '../../src/services/decrypt';

export default function LobbyScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();

  const [room, setRoom] = useState<Room | null>(null);
  const [players, setPlayers] = useState<RoomPlayer[]>([]);
  const [myPlayer, setMyPlayer] = useState<RoomPlayer | null>(null);

  const fetchPlayers = useCallback(async () => {
    if (!id) return;
    const data = await getRoomPlayers(id);
    setPlayers(data);
    if (user) {
      setMyPlayer(data.find((p) => p.player_id === user.id) || null);
    }
  }, [id, user]);

  useEffect(() => {
    async function init() {
      if (!id) return;
      const roomData = await getRoom(id);
      setRoom(roomData);
      await fetchPlayers();
    }
    init();
  }, [id, fetchPlayers]);

  // Subscribe to realtime updates
  useEffect(() => {
    if (!id) return;

    const roomSub = subscribeToRoom(id, (updated) => {
      setRoom(updated);
      // Redirect to game when it starts
      if (updated.status === 'playing') {
        router.replace(`/game/${id}`);
      }
    });
    const playersSub = subscribeToRoomPlayers(id, fetchPlayers);

    return () => {
      roomSub.unsubscribe();
      playersSub.unsubscribe();
    };
  }, [id, fetchPlayers, router]);

  async function handleTeamSelect(team: Team) {
    if (!id || !user) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await setTeam(id, user.id, team);
    await fetchPlayers();
  }

  async function handleReady() {
    if (!id || !user || !myPlayer) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await setReady(id, user.id, !myPlayer.is_ready);
    await fetchPlayers();
  }

  async function handleLeave() {
    if (!id || !user) return;
    await leaveRoom(id, user.id);
    router.replace('/');
  }

  const teamEmber = players.filter((p) => p.team === 'ember');
  const teamVoid = players.filter((p) => p.team === 'void');
  const unassigned = players.filter((p) => !p.team);
  // Require at least 1 player per team (2 total minimum), all must be ready and on a team
  const allReady = teamEmber.length >= 1 && teamVoid.length >= 1 &&
    players.every((p) => p.is_ready && p.team);
  const isHost = room?.host_id === user?.id;

  // Auto-start game when everyone is ready
  const [starting, setStarting] = useState(false);
  useEffect(() => {
    async function autoStart() {
      if (!allReady || !room || !id || starting || room.status !== 'waiting') return;
      if (room.game_type !== 'decrypt') return;
      if (!myPlayer?.is_ready) return; // Only trigger if I'm ready

      // Small delay to let other clients catch up, then start
      const timer = setTimeout(async () => {
        setStarting(true);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        const emberIds = teamEmber.map((p) => p.player_id);
        const voidIds = teamVoid.map((p) => p.player_id);
        const game = await startGame(id, emberIds, voidIds);
        if (game) {
          router.replace(`/game/${id}`);
        } else {
          setStarting(false);
        }
      }, 500);

      return () => clearTimeout(timer);
    }
    autoStart();
  }, [allReady, room, id, myPlayer?.is_ready, starting, teamEmber, teamVoid, router]);

  if (!room) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ ...type.body, color: colors.inkSoft }}>Loading...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingHorizontal: space.lg }}>
        {/* Header */}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: space.lg }}>
          <Text style={{ ...type.caption, color: colors.inkMute, textTransform: 'uppercase' }}>
            Room
          </Text>
          <Text style={{ ...type.mono, color: colors.ink, letterSpacing: 2 }}>
            {room.code}
          </Text>
        </View>

        <Text style={{ ...type.displayLg, color: colors.ink, marginTop: space.sm }}>
          {players.length < 4 ? (
            <>Waiting for <Text style={{ fontFamily: 'InstrumentSerif_400Regular_Italic', color: colors.inkSoft }}>{4 - players.length} more.</Text></>
          ) : allReady ? (
            <>Ready to <Text style={{ fontFamily: 'InstrumentSerif_400Regular_Italic', color: colors.success }}>start.</Text></>
          ) : (
            <>Pick your <Text style={{ fontFamily: 'InstrumentSerif_400Regular_Italic', color: colors.inkSoft }}>team.</Text></>
          )}
        </Text>

        {/* Teams */}
        <View style={{ flexDirection: 'row', gap: space.md, marginTop: space.xl }}>
          {/* Ember */}
          <TeamCard
            team="ember"
            players={teamEmber}
            userId={user?.id}
            isMyTeam={myPlayer?.team === 'ember'}
            onJoin={() => handleTeamSelect('ember')}
          />

          {/* Void */}
          <TeamCard
            team="void"
            players={teamVoid}
            userId={user?.id}
            isMyTeam={myPlayer?.team === 'void'}
            onJoin={() => handleTeamSelect('void')}
          />
        </View>

        {/* Unassigned players */}
        {unassigned.length > 0 && (
          <View style={{ marginTop: space.xl }}>
            <Text style={{ ...type.caption, color: colors.inkMute, textTransform: 'uppercase', marginBottom: space.sm }}>
              Unassigned
            </Text>
            <View style={{ gap: space.sm }}>
              {unassigned.map((p) => (
                <PlayerSlot key={p.id} player={p} isMe={p.player_id === user?.id} />
              ))}
            </View>
          </View>
        )}

        {/* Game type */}
        <View style={{
          marginTop: space.xl,
          padding: space.md + 2,
          borderRadius: radius.md,
          backgroundColor: colors.surface,
          borderWidth: 1,
          borderColor: colors.hair,
        }}>
          <Text style={{ ...type.caption, color: colors.inkMute, textTransform: 'uppercase', marginBottom: space.xs }}>
            Game
          </Text>
          <Text style={{ ...type.displaySm, color: colors.ink }}>
            {room.game_type === 'decode' ? 'Decode' : 'Decrypt'} · Standard
          </Text>
        </View>
      </ScrollView>

      {/* Bottom buttons */}
      <View style={{ paddingHorizontal: space.lg, paddingBottom: space.xl, gap: space.sm }}>
        {starting ? (
          <View style={{ paddingVertical: space.md, alignItems: 'center' }}>
            <Text style={{ ...type.body, color: colors.success }}>Starting game...</Text>
          </View>
        ) : (
          <>
            {myPlayer?.team && (
              <Pill
                label={myPlayer.is_ready ? 'Not ready' : 'Ready'}
                leading={myPlayer.is_ready ? undefined : <CircleShape size={8} color={colors.bg} />}
                variant={myPlayer.is_ready ? 'secondary' : 'primary'}
                onPress={handleReady}
                full
              />
            )}
            {allReady && room.game_type === 'decrypt' && (
              <Pill
                label="Start game"
                onPress={async () => {
                  if (!id || starting) return;
                  setStarting(true);
                  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                  const emberIds = teamEmber.map((p) => p.player_id);
                  const voidIds = teamVoid.map((p) => p.player_id);
                  const game = await startGame(id, emberIds, voidIds);
                  if (game) {
                    router.replace(`/game/${id}`);
                  } else {
                    setStarting(false);
                  }
                }}
                full
              />
            )}
            <Pill
              label="Leave"
              variant="ghost"
              onPress={handleLeave}
              full
            />
          </>
        )}
      </View>
    </SafeAreaView>
  );
}

function TeamCard({
  team,
  players,
  userId,
  isMyTeam,
  onJoin,
}: {
  team: Team;
  players: RoomPlayer[];
  userId?: string;
  isMyTeam: boolean;
  onJoin: () => void;
}) {
  const isEmber = team === 'ember';
  const teamColor = isEmber ? colors.teamA : colors.teamB;
  const Shape = isEmber ? CircleShape : SquareShape;

  // Pulsing glow animation
  const pulseAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!isMyTeam) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1500,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: false,
          }),
          Animated.timing(pulseAnim, {
            toValue: 0,
            duration: 1500,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: false,
          }),
        ])
      ).start();
    } else {
      pulseAnim.setValue(0);
    }
  }, [isMyTeam]);

  const glowOpacity = pulseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.08, 0.25],
  });

  return (
    <View style={{ flex: 1 }}>
      <Animated.View
        style={{
          borderRadius: radius.lg,
          borderWidth: isMyTeam ? 2 : 1,
          borderColor: isMyTeam ? teamColor : colors.hair,
          backgroundColor: colors.surface,
          overflow: 'hidden',
        }}
      >
        {/* Glow overlay for non-selected teams */}
        {!isMyTeam && (
          <Animated.View
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: teamColor,
              opacity: glowOpacity,
              borderRadius: radius.lg - 1,
            }}
            pointerEvents="none"
          />
        )}

        {/* Team header */}
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: space.sm,
            paddingHorizontal: space.md,
            paddingTop: space.md,
            paddingBottom: space.sm,
          }}
        >
          <Shape size={14} color={teamColor} />
          <Text style={{ ...type.caption, color: colors.inkMute, textTransform: 'uppercase' }}>
            {team}
          </Text>
          {isMyTeam && (
            <Text style={{ ...type.caption, color: teamColor, marginLeft: 'auto' }}>✓</Text>
          )}
        </View>

        {/* Player slots */}
        <View style={{ paddingHorizontal: space.sm, gap: space.xs }}>
          {players.map((p) => (
            <PlayerSlot key={p.id} player={p} isMe={p.player_id === userId} />
          ))}
          {players.length < 4 && <EmptySlot />}
        </View>

        {/* Join button */}
        {!isMyTeam && (
          <Pressable
            onPress={onJoin}
            style={({ pressed }) => ({
              marginHorizontal: space.sm,
              marginTop: space.sm,
              marginBottom: space.md,
              paddingVertical: space.sm,
              borderRadius: radius.sm,
              backgroundColor: pressed ? teamColor : 'transparent',
              borderWidth: 1,
              borderColor: teamColor,
              alignItems: 'center',
              justifyContent: 'center',
              opacity: pressed ? 1 : 0.9,
            })}
          >
            {({ pressed }) => (
              <Text
                style={{
                  fontFamily: fonts.uiMedium,
                  fontSize: 13,
                  color: pressed ? colors.bg : teamColor,
                  textTransform: 'uppercase',
                  letterSpacing: 1,
                }}
              >
                Join
              </Text>
            )}
          </Pressable>
        )}

        {/* Spacer when already on team */}
        {isMyTeam && <View style={{ height: space.md }} />}
      </Animated.View>
    </View>
  );
}

function PlayerSlot({ player, isMe }: { player: RoomPlayer; isMe: boolean }) {
  const name = player.profiles?.username || 'Player';
  return (
    <View style={{
      flexDirection: 'row',
      alignItems: 'center',
      gap: space.sm,
      paddingHorizontal: space.sm,
      paddingVertical: space.sm,
      borderRadius: radius.sm,
      backgroundColor: colors.surfaceAlt,
    }}>
      <View style={{
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: player.is_ready ? colors.success : colors.inkMute,
      }} />
      <Text style={{ ...type.body, color: colors.ink, flex: 1, fontSize: 14 }} numberOfLines={1}>
        {name}{isMe ? ' (you)' : ''}
      </Text>
    </View>
  );
}

function EmptySlot() {
  return (
    <View style={{
      flexDirection: 'row',
      alignItems: 'center',
      gap: space.sm,
      paddingHorizontal: space.sm,
      paddingVertical: space.sm,
      borderRadius: radius.sm,
      backgroundColor: 'transparent',
      borderWidth: 1,
      borderColor: colors.hair,
      borderStyle: 'dashed',
      opacity: 0.5,
    }}>
      <View style={{
        width: 8,
        height: 8,
        borderRadius: 4,
        borderWidth: 1,
        borderColor: colors.inkMute,
        borderStyle: 'dashed',
      }} />
      <Text style={{ ...type.body, color: colors.inkMute, fontSize: 14 }}>—</Text>
    </View>
  );
}
