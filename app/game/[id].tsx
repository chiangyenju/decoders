// Decrypt game screen — simultaneous team play
import { View, Text, TextInput, Pressable, ScrollView, Modal, Alert, Animated, Easing, AppState, KeyboardAvoidingView, Platform } from 'react-native';
import { useRouter, useLocalSearchParams, useFocusEffect } from 'expo-router';
import { useEffect, useState, useCallback, useRef } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { colors, type, space, radius, fonts } from '../../src/design/tokens';
import { CircleShape, SquareShape, DiamondShape } from '../../src/design/primitives';
import { Pill } from '../../src/ui/Pill';
import { useAuth } from '../../src/contexts/AuthContext';
import { getRoomPlayers, RoomPlayer, Team } from '../../src/services/rooms';
import {
  DecryptGame,
  DecryptRound,
  getGameByRoom,
  getCurrentRounds,
  getAllRounds,
  submitClues,
  submitTeamGuess,
  submitInterceptGuess,
  processReveal,
  advanceToNextRound,
  leaveGame,
  subscribeToGame,
  subscribeToRounds,
} from '../../src/services/decrypt';

const ACTIVE_GAME_KEY = 'decoders_active_game';

// Team section component - shows score and words/clues (compact)
function TeamSection({
  team,
  isMyTeam,
  interceptions,
  miscommunications,
  words,
  rounds,
}: {
  team: Team;
  isMyTeam: boolean;
  interceptions: number;
  miscommunications: number;
  words: string[] | null;
  rounds: DecryptRound[];
}) {
  const isEmber = team === 'ember';
  const teamColor = isEmber ? colors.teamA : colors.teamB;
  const Shape = isEmber ? CircleShape : SquareShape;

  // Get clue history for each position with round numbers
  const getCluesForPosition = (position: number): { round: number; clue: string }[] => {
    const clues: { round: number; clue: string }[] = [];
    rounds.forEach((round) => {
      if (round.clues && round.secret_code) {
        const clueIndex = round.secret_code.indexOf(position);
        if (clueIndex !== -1 && round.clues[clueIndex]) {
          clues.push({ round: round.round_number, clue: round.clues[clueIndex] });
        }
      }
    });
    return clues;
  };

  return (
    <View
      style={{
        backgroundColor: colors.surface,
        borderRadius: radius.sm,
        padding: space.sm,
        borderWidth: isMyTeam ? 2 : 1,
        borderColor: isMyTeam ? teamColor : colors.hair,
      }}
    >
      {/* Header */}
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
          <Shape size={8} color={teamColor} />
          <Text style={{ ...type.caption, color: teamColor, textTransform: 'uppercase', fontSize: 9 }}>
            {isMyTeam ? 'Your team' : 'Opponent'}
          </Text>
        </View>
        <View style={{ flexDirection: 'row', gap: space.sm }}>
          <Text style={{ ...type.monoSm, color: colors.success }}>{interceptions} <Text style={{ color: colors.inkMute }}>int</Text></Text>
          <Text style={{ ...type.monoSm, color: colors.signal }}>{miscommunications} <Text style={{ color: colors.inkMute }}>mis</Text></Text>
        </View>
      </View>

      {/* Words/Positions - compact grid */}
      <View style={{ gap: 4 }}>
        {[1, 2, 3, 4].map((position) => {
          const clueHistory = getCluesForPosition(position);
          const word = words ? words[position - 1] : null;

          return (
            <View
              key={position}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                backgroundColor: colors.surfaceAlt,
                borderRadius: radius.xs,
                paddingHorizontal: space.sm,
                paddingVertical: 6,
                gap: 6,
              }}
            >
              {/* Position number */}
              <Text style={{ fontFamily: fonts.displayItalic, fontSize: 13, color: colors.inkMute, width: 14 }}>
                {position}
              </Text>

              {/* Word or unknown */}
              {word ? (
                <Text style={{ fontFamily: fonts.display, fontSize: 16, color: colors.ink, minWidth: 70 }} numberOfLines={1}>
                  {word}
                </Text>
              ) : (
                <Text style={{ ...type.monoSm, color: colors.inkFaint, minWidth: 70 }}>???</Text>
              )}

              {/* Clue history inline */}
              {clueHistory.length > 0 && (
                <View style={{ flex: 1, flexDirection: 'row', flexWrap: 'wrap', gap: 4 }}>
                  {clueHistory.map((item, idx) => (
                    <Text key={idx} style={{ ...type.monoSm, color: colors.inkSoft, fontSize: 11 }}>
                      <Text style={{ color: colors.inkFaint }}>{item.round}:</Text>{item.clue}
                    </Text>
                  ))}
                </View>
              )}
            </View>
          );
        })}
      </View>
    </View>
  );
}

// Typewriter effect - types out text letter by letter then fades out smoothly
function TypewriterText({ text, color = colors.ink }: { text: string; color?: string }) {
  const fullText = text + '...';
  const [displayedLength, setDisplayedLength] = useState(0);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const isMounted = useRef(true);

  useEffect(() => {
    isMounted.current = true;
    let charIndex = 0;
    let timeout: ReturnType<typeof setTimeout>;

    const startTyping = () => {
      if (!isMounted.current) return;

      // Fade in first
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 400,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }).start(() => {
        if (isMounted.current) {
          typeNextChar();
        }
      });
    };

    const typeNextChar = () => {
      if (!isMounted.current) return;

      if (charIndex <= fullText.length) {
        setDisplayedLength(charIndex);
        charIndex++;
        const delay = 70 + Math.random() * 30;
        timeout = setTimeout(typeNextChar, delay);
      } else {
        // Finished typing, hold then fade out
        timeout = setTimeout(() => {
          if (!isMounted.current) return;

          Animated.timing(fadeAnim, {
            toValue: 0,
            duration: 800,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }).start(() => {
            if (!isMounted.current) return;
            // Reset and start again
            charIndex = 0;
            setDisplayedLength(0);
            timeout = setTimeout(startTyping, 400);
          });
        }, 1200);
      }
    };

    timeout = setTimeout(startTyping, 200);

    return () => {
      isMounted.current = false;
      clearTimeout(timeout);
    };
  }, [fullText]);

  const displayedText = fullText.slice(0, displayedLength);
  const hiddenText = fullText.slice(displayedLength);

  return (
    <Animated.Text style={{ ...type.displayMd, color, opacity: fadeAnim }}>
      {displayedText}
      <Text style={{ color: 'transparent' }}>{hiddenText}</Text>
    </Animated.Text>
  );
}

export default function GameScreen() {
  const router = useRouter();
  const { id: roomId } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();

  const [game, setGame] = useState<DecryptGame | null>(null);
  const [myRound, setMyRound] = useState<DecryptRound | null>(null);
  const [opponentRound, setOpponentRound] = useState<DecryptRound | null>(null);
  const [allRounds, setAllRounds] = useState<DecryptRound[]>([]);
  const [players, setPlayers] = useState<RoomPlayer[]>([]);
  const [myTeam, setMyTeam] = useState<Team | null>(null);
  const [showLeaveModal, setShowLeaveModal] = useState(false);

  // Input states
  const [clues, setClues] = useState<string[]>(['', '', '']);
  const [guess, setGuess] = useState<(number | null)[]>([null, null, null]);

  // Save active game to storage
  useEffect(() => {
    if (roomId) {
      AsyncStorage.setItem(ACTIVE_GAME_KEY, roomId);
    }
  }, [roomId]);

  const fetchGame = useCallback(async () => {
    if (!roomId) return;
    const gameData = await getGameByRoom(roomId);
    setGame(gameData);
    if (gameData && myTeam) {
      const rounds = await getCurrentRounds(gameData.id, gameData.current_round);
      setMyRound(myTeam === 'ember' ? rounds.ember : rounds.void);
      setOpponentRound(myTeam === 'ember' ? rounds.void : rounds.ember);
      const all = await getAllRounds(gameData.id);
      setAllRounds(all);
    }
  }, [roomId, myTeam]);

  const fetchPlayers = useCallback(async () => {
    if (!roomId) return;
    const data = await getRoomPlayers(roomId);
    setPlayers(data);
    if (user) {
      const me = data.find((p) => p.player_id === user.id);
      setMyTeam(me?.team || null);
    }
  }, [roomId, user]);

  useEffect(() => {
    fetchPlayers();
  }, [fetchPlayers]);

  useEffect(() => {
    if (myTeam) {
      fetchGame();
    }
  }, [myTeam, fetchGame]);

  // Refetch when screen gains focus
  useFocusEffect(
    useCallback(() => {
      fetchPlayers();
      if (myTeam) {
        fetchGame();
      }
    }, [fetchPlayers, fetchGame, myTeam])
  );

  // Refetch when app comes back to foreground
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextAppState) => {
      if (nextAppState === 'active') {
        fetchPlayers();
        if (myTeam) {
          fetchGame();
        }
      }
    });

    return () => subscription.remove();
  }, [fetchPlayers, fetchGame, myTeam]);

  // Realtime subscriptions
  useEffect(() => {
    if (!game?.id) return;

    const gameSub = subscribeToGame(game.id, (updated) => {
      setGame(updated);
      // Reset inputs on phase change
      setClues(['', '', '']);
      setGuess([null, null, null]);
      fetchGame();
    });

    const roundSub = subscribeToRounds(game.id, fetchGame);

    return () => {
      gameSub.unsubscribe();
      roundSub.unsubscribe();
    };
  }, [game?.id, fetchGame]);

  const handleLeaveGame = async () => {
    if (!roomId || !user) return;
    await leaveGame(roomId, user.id);
    await AsyncStorage.removeItem(ACTIVE_GAME_KEY);
    router.replace('/');
  };

  if (!game || !user || !myTeam) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ ...type.body, color: colors.inkSoft }}>Loading...</Text>
      </SafeAreaView>
    );
  }

  const isEmber = myTeam === 'ember';
  const isEncoder = isEmber ? game.ember_encoder_id === user.id : game.void_encoder_id === user.id;
  const myWords = isEmber ? game.ember_words : game.void_words;
  const teamColor = isEmber ? colors.teamA : colors.teamB;
  const TeamShape = isEmber ? CircleShape : SquareShape;

  const emberPlayers = players.filter((p) => p.team === 'ember');
  const voidPlayers = players.filter((p) => p.team === 'void');

  // Check submission status
  const mySubmitted = game.current_phase === 'encoding' ? myRound?.clues_submitted :
    game.current_phase === 'team_guess' ? myRound?.team_guess_submitted :
    game.current_phase === 'intercept' ? myRound?.intercept_submitted : false;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ padding: space.lg, paddingBottom: 120 }}
          keyboardShouldPersistTaps="handled"
        >
        {/* Header */}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
            <TeamShape size={14} color={teamColor} />
            <Text style={{ ...type.label, color: colors.ink }}>
              Round {game.current_round}
            </Text>
          </View>
          <Pressable onPress={() => setShowLeaveModal(true)}>
            <Text style={{ ...type.mono, color: colors.inkMute, fontSize: 12 }}>Leave</Text>
          </Pressable>
        </View>

        {/* Phase indicator */}
        <Text style={{ ...type.caption, color: colors.inkMute, textTransform: 'uppercase', marginTop: space.sm }}>
          {game.current_phase.replace('_', ' ')}
        </Text>

        {/* Team Sections - Stacked */}
        <View style={{ gap: space.md, marginTop: space.lg }}>
          {/* My Team */}
          <TeamSection
            team={myTeam}
            isMyTeam={true}
            interceptions={isEmber ? game.ember_interceptions : game.void_interceptions}
            miscommunications={isEmber ? game.ember_miscommunications : game.void_miscommunications}
            words={myWords}
            rounds={allRounds.filter((r) => r.team === myTeam)}
          />

          {/* Opponent Team */}
          <TeamSection
            team={isEmber ? 'void' : 'ember'}
            isMyTeam={false}
            interceptions={isEmber ? game.void_interceptions : game.ember_interceptions}
            miscommunications={isEmber ? game.void_miscommunications : game.ember_miscommunications}
            words={null}
            rounds={allRounds.filter((r) => r.team !== myTeam)}
          />
        </View>

        {/* Phase Content */}
        {game.current_phase === 'encoding' && (
          <EncodingPhase
            isEncoder={isEncoder}
            secretCode={myRound?.secret_code || []}
            clues={clues}
            setClues={setClues}
            submitted={myRound?.clues_submitted || false}
            onSubmit={async () => {
              if (!myRound || !game) return;
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              await submitClues(game.id, myRound.id, clues);
            }}
            words={myWords}
          />
        )}

        {game.current_phase === 'team_guess' && (
          <TeamGuessPhase
            canGuess={!isEncoder}
            clues={myRound?.clues || []}
            guess={guess}
            setGuess={setGuess}
            submitted={myRound?.team_guess_submitted || false}
            onSubmit={async () => {
              if (!myRound || !game) return;
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              const guessNums = guess.filter((g): g is number => g !== null);
              await submitTeamGuess(game.id, myRound.id, guessNums, myRound.secret_code);
            }}
          />
        )}

        {game.current_phase === 'intercept' && (
          <InterceptPhase
            opponentClues={opponentRound?.clues || []}
            guess={guess}
            setGuess={setGuess}
            submitted={myRound?.intercept_submitted || false}
            onSubmit={async () => {
              if (!opponentRound || !game || !myRound) return;
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              const guessNums = guess.filter((g): g is number => g !== null);
              await submitInterceptGuess(game.id, myRound.id, guessNums, opponentRound.secret_code);
            }}
          />
        )}

        {game.current_phase === 'reveal' && (
          <RevealPhase
            myRound={myRound}
            opponentRound={opponentRound}
            game={game}
            myTeam={myTeam}
            onContinue={async () => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              // First process reveal to update scores
              const result = await processReveal(
                game.id,
                emberPlayers.map((p) => p.player_id),
                voidPlayers.map((p) => p.player_id)
              );
              if (result?.winner) {
                // Game over
                await AsyncStorage.removeItem(ACTIVE_GAME_KEY);
              } else {
                // Next round
                await advanceToNextRound(
                  game.id,
                  game.current_round,
                  emberPlayers.map((p) => p.player_id),
                  voidPlayers.map((p) => p.player_id)
                );
              }
            }}
          />
        )}

        {game.current_phase === 'finished' && (
          <FinishedPhase
            winner={game.winner}
            myTeam={myTeam}
            onExit={async () => {
              await AsyncStorage.removeItem(ACTIVE_GAME_KEY);
              router.replace('/');
            }}
          />
        )}
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Waiting indicator */}
      {mySubmitted && game.current_phase !== 'reveal' && game.current_phase !== 'finished' && (
        <View style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          backgroundColor: colors.surface,
          borderTopWidth: 1,
          borderTopColor: colors.hair,
          padding: space.lg,
        }}>
          <Text style={{ ...type.body, color: colors.inkSoft, textAlign: 'center' }}>
            Waiting for other team...
          </Text>
        </View>
      )}

      {/* Leave Game Modal */}
      <Modal
        visible={showLeaveModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowLeaveModal(false)}
      >
        <Pressable
          style={{
            flex: 1,
            backgroundColor: 'rgba(0,0,0,0.6)',
            justifyContent: 'center',
            alignItems: 'center',
            padding: space.lg,
          }}
          onPress={() => setShowLeaveModal(false)}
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
            <Text style={{ ...type.title, color: colors.ink, marginBottom: space.sm }}>
              Leave game?
            </Text>
            <Text style={{ ...type.body, color: colors.inkSoft, marginBottom: space.lg }}>
              You will abandon your team and cannot rejoin this game.
            </Text>
            <View style={{ flexDirection: 'row', gap: space.sm }}>
              <Pill
                label="Stay"
                variant="secondary"
                onPress={() => setShowLeaveModal(false)}
                style={{ flex: 1 }}
                full
              />
              <Pill
                label="Leave"
                onPress={handleLeaveGame}
                style={{ flex: 1 }}
                full
              />
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}


// Encoding phase
function EncodingPhase({
  isEncoder,
  secretCode,
  clues,
  setClues,
  submitted,
  onSubmit,
  words,
}: {
  isEncoder: boolean;
  secretCode: number[];
  clues: string[];
  setClues: (clues: string[]) => void;
  submitted: boolean;
  onSubmit: () => void;
  words: string[];
}) {
  if (submitted) {
    return (
      <View style={{ marginTop: space.xl, alignItems: 'center' }}>
        <Text style={{ ...type.body, color: colors.success }}>
          Clues submitted! Waiting for other team...
        </Text>
      </View>
    );
  }

  if (!isEncoder) {
    return (
      <View style={{ marginTop: space.xl, alignItems: 'center' }}>
        <Text style={{ ...type.body, color: colors.inkSoft }}>
          Waiting for your encoder to submit clues...
        </Text>
      </View>
    );
  }

  const canSubmit = clues.every((c) => c.trim().length > 0);

  return (
    <View style={{ marginTop: space.xl }}>
      <View style={{ marginBottom: space.md }}>
        <Text style={{ ...type.caption, color: colors.teamA, textTransform: 'uppercase' }}>
          Your turn
        </Text>
        <Text style={{ ...type.displayMd, color: colors.ink, marginTop: 6 }}>
          Encode the code
        </Text>
      </View>

      {/* Secret code display */}
      <View style={{ flexDirection: 'row', gap: space.sm, marginBottom: space.lg }}>
        {secretCode.map((num, i) => (
          <View
            key={i}
            style={{
              width: 56,
              height: 72,
              borderRadius: radius.sm,
              backgroundColor: colors.surface,
              borderWidth: 1,
              borderColor: colors.inkSoft,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text style={{ fontFamily: fonts.displayItalic, fontSize: 36, color: colors.ink }}>
              {num}
            </Text>
          </View>
        ))}
      </View>

      {/* Clue inputs */}
      <Text style={{ ...type.caption, color: colors.inkMute, textTransform: 'uppercase', marginBottom: space.sm }}>
        Enter a clue for each number
      </Text>
      <View style={{ gap: space.sm }}>
        {secretCode.map((num, i) => (
          <View
            key={i}
            style={{
              backgroundColor: colors.surface,
              borderRadius: radius.sm,
              padding: space.md,
              borderWidth: 1,
              borderColor: colors.hair,
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: space.sm }}>
              <Text style={{ ...type.mono, color: colors.inkMute, marginRight: space.sm }}>{num}</Text>
              <Text style={{ ...type.displaySm, color: colors.ink }}>{words[num - 1]}</Text>
            </View>
            <TextInput
              value={clues[i]}
              onChangeText={(text) => {
                const newClues = [...clues];
                newClues[i] = text;
                setClues(newClues);
              }}
              placeholder="Enter clue..."
              placeholderTextColor={colors.inkFaint}
              returnKeyType={i === secretCode.length - 1 ? 'done' : 'next'}
              blurOnSubmit={i === secretCode.length - 1}
              style={{
                ...type.body,
                color: colors.ink,
                backgroundColor: colors.surfaceAlt,
                borderRadius: radius.xs,
                paddingHorizontal: space.sm,
                paddingVertical: space.sm,
              }}
            />
          </View>
        ))}
      </View>

      <Pill
        label="Submit clues"
        onPress={onSubmit}
        full
        style={{ marginTop: space.lg }}
        disabled={!canSubmit}
      />
    </View>
  );
}

// Team guess phase
function TeamGuessPhase({
  canGuess,
  clues,
  guess,
  setGuess,
  submitted,
  onSubmit,
}: {
  canGuess: boolean;
  clues: string[];
  guess: (number | null)[];
  setGuess: (guess: (number | null)[]) => void;
  submitted: boolean;
  onSubmit: () => void;
}) {
  if (submitted) {
    return (
      <View style={{ marginTop: space.xl, alignItems: 'center' }}>
        <Text style={{ ...type.body, color: colors.success }}>
          Guess submitted! Waiting for other team...
        </Text>
      </View>
    );
  }

  if (!canGuess) {
    return (
      <View style={{ marginTop: space.xl, alignItems: 'center' }}>
        <Text style={{ ...type.body, color: colors.inkSoft }}>
          You're the encoder. Wait for your team to guess.
        </Text>
      </View>
    );
  }

  const canSubmit = guess.every((g) => g !== null) && new Set(guess).size === 3;

  return (
    <View style={{ marginTop: space.xl }}>
      <View style={{ marginBottom: space.md }}>
        <Text style={{ ...type.caption, color: colors.teamA, textTransform: 'uppercase' }}>
          Your turn
        </Text>
        <Text style={{ ...type.displayMd, color: colors.ink, marginTop: 6 }}>
          Guess your code
        </Text>
      </View>

      <ClueGuessUI clues={clues} guess={guess} setGuess={setGuess} />

      <Pill
        label="Submit guess"
        onPress={onSubmit}
        full
        style={{ marginTop: space.lg }}
        disabled={!canSubmit}
      />
    </View>
  );
}

// Intercept phase
function InterceptPhase({
  opponentClues,
  guess,
  setGuess,
  submitted,
  onSubmit,
}: {
  opponentClues: string[];
  guess: (number | null)[];
  setGuess: (guess: (number | null)[]) => void;
  submitted: boolean;
  onSubmit: () => void;
}) {
  if (submitted) {
    return (
      <View style={{ marginTop: space.xl, alignItems: 'center' }}>
        <Text style={{ ...type.body, color: colors.success }}>
          Intercept submitted! Waiting for other team...
        </Text>
      </View>
    );
  }

  const canSubmit = guess.every((g) => g !== null) && new Set(guess).size === 3;

  return (
    <View style={{ marginTop: space.xl }}>
      <View style={{ marginBottom: space.md }}>
        <Text style={{ ...type.caption, color: colors.teamB, textTransform: 'uppercase' }}>
          Your turn
        </Text>
        <View style={{ marginTop: 6 }}>
          <TypewriterText text="Intercept enemy" color={colors.ink} />
        </View>
      </View>

      <ClueGuessUI clues={opponentClues} guess={guess} setGuess={setGuess} />

      <Pill
        label="Submit intercept"
        onPress={onSubmit}
        full
        style={{ marginTop: space.lg }}
        disabled={!canSubmit}
      />
    </View>
  );
}

// Shared clue + guess UI
function ClueGuessUI({
  clues,
  guess,
  setGuess,
}: {
  clues: string[];
  guess: (number | null)[];
  setGuess: (guess: (number | null)[]) => void;
}) {
  return (
    <View style={{ gap: space.sm }}>
      {clues.map((clue, i) => (
        <View
          key={i}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: space.sm,
            backgroundColor: colors.surface,
            borderRadius: radius.sm,
            padding: space.md,
            borderWidth: 1,
            borderColor: colors.hair,
          }}
        >
          <Text style={{ ...type.body, color: colors.ink, flex: 1 }}>{clue || '—'}</Text>
          <View style={{ flexDirection: 'row', gap: space.xs }}>
            {[1, 2, 3, 4].map((num) => (
              <Pressable
                key={num}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  const newGuess = [...guess];
                  newGuess[i] = num;
                  setGuess(newGuess);
                }}
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: radius.xs,
                  backgroundColor: guess[i] === num ? colors.ink : colors.surfaceAlt,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Text
                  style={{
                    ...type.label,
                    color: guess[i] === num ? colors.bg : colors.inkSoft,
                  }}
                >
                  {num}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      ))}
    </View>
  );
}

// Reveal phase
function RevealPhase({
  myRound,
  opponentRound,
  game,
  myTeam,
  onContinue,
}: {
  myRound: DecryptRound | null;
  opponentRound: DecryptRound | null;
  game: DecryptGame;
  myTeam: Team;
  onContinue: () => void;
}) {
  if (!myRound || !opponentRound) return null;

  return (
    <View style={{ marginTop: space.xl }}>
      <Text style={{ ...type.title, color: colors.ink, marginBottom: space.lg }}>
        Round {game.current_round} Results
      </Text>

      {/* Your team results */}
      <View style={{ marginBottom: space.lg }}>
        <Text style={{ ...type.caption, color: colors.inkMute, textTransform: 'uppercase', marginBottom: space.sm }}>
          Your team
        </Text>
        <ResultCard
          label="Secret code"
          value={myRound.secret_code.join(' - ')}
          correct={null}
        />
        <ResultCard
          label="Team guess"
          value={myRound.team_guess?.join(' - ') || '—'}
          correct={myRound.team_guess_correct}
        />
        <ResultCard
          label="Opponent intercept"
          value={opponentRound.intercept_guess?.join(' - ') || '—'}
          correct={opponentRound.intercept_correct}
          invertColor
        />
      </View>

      {/* Opponent team results */}
      <View style={{ marginBottom: space.lg }}>
        <Text style={{ ...type.caption, color: colors.inkMute, textTransform: 'uppercase', marginBottom: space.sm }}>
          Opponent team
        </Text>
        <ResultCard
          label="Secret code"
          value={opponentRound.secret_code.join(' - ')}
          correct={null}
        />
        <ResultCard
          label="Team guess"
          value={opponentRound.team_guess?.join(' - ') || '—'}
          correct={opponentRound.team_guess_correct}
        />
        <ResultCard
          label="Your intercept"
          value={myRound.intercept_guess?.join(' - ') || '—'}
          correct={myRound.intercept_correct}
        />
      </View>

      <Pill
        label="Next round"
        onPress={onContinue}
        full
      />
    </View>
  );
}

function ResultCard({
  label,
  value,
  correct,
  invertColor,
}: {
  label: string;
  value: string;
  correct: boolean | null;
  invertColor?: boolean;
}) {
  let borderColor = colors.hair;
  if (correct === true) borderColor = invertColor ? colors.signal : colors.success;
  if (correct === false) borderColor = invertColor ? colors.success : colors.signal;

  return (
    <View
      style={{
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: colors.surface,
        borderRadius: radius.sm,
        padding: space.md,
        marginBottom: space.xs,
        borderWidth: 1,
        borderColor,
      }}
    >
      <Text style={{ ...type.body, color: colors.inkSoft }}>{label}</Text>
      <Text style={{ ...type.mono, color: colors.ink }}>{value}</Text>
    </View>
  );
}

// Finished phase
function FinishedPhase({
  winner,
  myTeam,
  onExit,
}: {
  winner: Team | null;
  myTeam: Team;
  onExit: () => void;
}) {
  const won = winner === myTeam;
  const Shape = winner === 'ember' ? CircleShape : SquareShape;
  const winnerColor = winner === 'ember' ? colors.teamA : colors.teamB;

  return (
    <View style={{ marginTop: space['2xl'], alignItems: 'center' }}>
      <Shape size={48} color={winnerColor} />
      <Text style={{ ...type.displayLg, color: colors.ink, textAlign: 'center', marginTop: space.lg }}>
        {won ? 'Victory!' : 'Defeat'}
      </Text>
      <Text style={{ ...type.body, color: colors.inkSoft, marginTop: space.sm, textAlign: 'center' }}>
        {winner === 'ember' ? 'Ember' : 'Void'} wins the game.
      </Text>
      <Pill
        label="Back to home"
        onPress={onExit}
        full
        style={{ marginTop: space.xl }}
      />
    </View>
  );
}
