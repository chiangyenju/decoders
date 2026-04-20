// Decrypt game service — simultaneous team play
import { supabase } from './supabase';
import { getRandomWords } from '../data/words';
import type { Team } from './rooms';

export type GamePhase = 'encoding' | 'team_guess' | 'intercept' | 'reveal' | 'finished';

export type DecryptGame = {
  id: string;
  room_id: string;
  ember_words: string[];
  void_words: string[];
  current_round: number;
  current_phase: GamePhase;
  ember_encoder_id: string | null;
  void_encoder_id: string | null;
  ember_interceptions: number;
  void_interceptions: number;
  ember_miscommunications: number;
  void_miscommunications: number;
  winner: Team | null;
  created_at: string;
  updated_at: string;
};

export type DecryptRound = {
  id: string;
  game_id: string;
  round_number: number;
  team: Team;
  secret_code: number[];
  clues: string[] | null;
  clues_submitted: boolean;
  team_guess: number[] | null;
  team_guess_correct: boolean | null;
  team_guess_submitted: boolean;
  intercept_guess: number[] | null;
  intercept_correct: boolean | null;
  intercept_submitted: boolean;
  created_at: string;
};

// Generate a random 3-digit code using numbers 1-4 (no repeats)
function generateSecretCode(): number[] {
  const available = [1, 2, 3, 4];
  const code: number[] = [];
  for (let i = 0; i < 3; i++) {
    const idx = Math.floor(Math.random() * available.length);
    code.push(available[idx]);
    available.splice(idx, 1);
  }
  return code;
}

// Start a new game
export async function startGame(
  roomId: string,
  emberPlayerIds: string[],
  voidPlayerIds: string[],
  language: 'en' | 'zh' = 'en'
): Promise<DecryptGame | null> {
  const allWords = getRandomWords(8, language);
  const emberWords = allWords.slice(0, 4);
  const voidWords = allWords.slice(4, 8);

  const emberEncoderId = emberPlayerIds[0] || null;
  const voidEncoderId = voidPlayerIds[0] || null;

  const { data: game, error: gameError } = await supabase
    .from('decrypt_games')
    .insert({
      room_id: roomId,
      ember_words: emberWords,
      void_words: voidWords,
      ember_encoder_id: emberEncoderId,
      void_encoder_id: voidEncoderId,
      current_round: 1,
      current_phase: 'encoding',
    })
    .select()
    .single();

  if (gameError || !game) {
    console.error('Error creating game:', gameError);
    return null;
  }

  // Create round entries for both teams
  const emberCode = generateSecretCode();
  const voidCode = generateSecretCode();

  const { error: roundError } = await supabase.from('decrypt_rounds').insert([
    { game_id: game.id, round_number: 1, team: 'ember', secret_code: emberCode },
    { game_id: game.id, round_number: 1, team: 'void', secret_code: voidCode },
  ]);

  if (roundError) {
    console.error('Error creating rounds:', roundError);
    return null;
  }

  await supabase.from('rooms').update({ status: 'playing' }).eq('id', roomId);

  return game;
}

// Get game by room ID
export async function getGameByRoom(roomId: string): Promise<DecryptGame | null> {
  const { data, error } = await supabase
    .from('decrypt_games')
    .select('*')
    .eq('room_id', roomId)
    .single();

  if (error) {
    console.error('Error fetching game:', error);
    return null;
  }
  return data;
}

// Get current rounds for both teams
export async function getCurrentRounds(
  gameId: string,
  roundNumber: number
): Promise<{ ember: DecryptRound | null; void: DecryptRound | null }> {
  const { data, error } = await supabase
    .from('decrypt_rounds')
    .select('*')
    .eq('game_id', gameId)
    .eq('round_number', roundNumber);

  if (error) {
    console.error('Error fetching rounds:', error);
    return { ember: null, void: null };
  }

  const ember = data?.find((r) => r.team === 'ember') || null;
  const voidRound = data?.find((r) => r.team === 'void') || null;

  return { ember, void: voidRound };
}

// Get all rounds for a game (for clue history)
export async function getAllRounds(gameId: string): Promise<DecryptRound[]> {
  const { data, error } = await supabase
    .from('decrypt_rounds')
    .select('*')
    .eq('game_id', gameId)
    .order('round_number', { ascending: true });

  if (error) {
    console.error('Error fetching rounds:', error);
    return [];
  }
  return data || [];
}

// Submit clues (encoder action)
export async function submitClues(
  gameId: string,
  roundId: string,
  clues: string[]
): Promise<boolean> {
  const { error } = await supabase
    .from('decrypt_rounds')
    .update({ clues, clues_submitted: true })
    .eq('id', roundId);

  if (error) {
    console.error('Error submitting clues:', error);
    return false;
  }

  // Check if both teams have submitted, then advance phase
  await checkAndAdvancePhase(gameId, 'encoding');
  return true;
}

// Submit team guess
export async function submitTeamGuess(
  gameId: string,
  roundId: string,
  guess: number[],
  secretCode: number[]
): Promise<boolean> {
  const isCorrect = arraysEqual(guess, secretCode);

  const { error } = await supabase
    .from('decrypt_rounds')
    .update({
      team_guess: guess,
      team_guess_correct: isCorrect,
      team_guess_submitted: true,
    })
    .eq('id', roundId);

  if (error) {
    console.error('Error submitting team guess:', error);
    return false;
  }

  await checkAndAdvancePhase(gameId, 'team_guess');
  return true;
}

// Submit intercept guess
export async function submitInterceptGuess(
  gameId: string,
  roundId: string,
  guess: number[],
  secretCode: number[]
): Promise<boolean> {
  const isCorrect = arraysEqual(guess, secretCode);

  const { error } = await supabase
    .from('decrypt_rounds')
    .update({
      intercept_guess: guess,
      intercept_correct: isCorrect,
      intercept_submitted: true,
    })
    .eq('id', roundId);

  if (error) {
    console.error('Error submitting intercept guess:', error);
    return false;
  }

  await checkAndAdvancePhase(gameId, 'intercept');
  return true;
}

// Check if both teams completed current phase and advance
async function checkAndAdvancePhase(gameId: string, currentPhase: GamePhase): Promise<void> {
  const { data: game } = await supabase
    .from('decrypt_games')
    .select('*')
    .eq('id', gameId)
    .single();

  if (!game) return;

  const { ember, void: voidRound } = await getCurrentRounds(gameId, game.current_round);
  if (!ember || !voidRound) return;

  let bothDone = false;
  let nextPhase: GamePhase = currentPhase;

  if (currentPhase === 'encoding') {
    bothDone = ember.clues_submitted && voidRound.clues_submitted;
    nextPhase = 'team_guess';
  } else if (currentPhase === 'team_guess') {
    bothDone = ember.team_guess_submitted && voidRound.team_guess_submitted;
    nextPhase = 'intercept';
  } else if (currentPhase === 'intercept') {
    bothDone = ember.intercept_submitted && voidRound.intercept_submitted;
    nextPhase = 'reveal';
  }

  if (bothDone && nextPhase !== currentPhase) {
    await supabase
      .from('decrypt_games')
      .update({ current_phase: nextPhase })
      .eq('id', gameId);
  }
}

// Process reveal and calculate scores
export async function processReveal(
  gameId: string,
  emberPlayerIds: string[],
  voidPlayerIds: string[]
): Promise<{ winner: Team | null } | null> {
  const { data: game } = await supabase
    .from('decrypt_games')
    .select('*')
    .eq('id', gameId)
    .single();

  if (!game) return null;

  const { ember, void: voidRound } = await getCurrentRounds(gameId, game.current_round);
  if (!ember || !voidRound) return null;

  // Calculate new scores
  let emberMiscomm = game.ember_miscommunications;
  let voidMiscomm = game.void_miscommunications;
  let emberIntercept = game.ember_interceptions;
  let voidIntercept = game.void_interceptions;

  // Miscommunications (team failed to guess own code)
  if (!ember.team_guess_correct) emberMiscomm++;
  if (!voidRound.team_guess_correct) voidMiscomm++;

  // Interceptions (opponent correctly guessed your code)
  if (voidRound.intercept_correct) voidIntercept++; // Void intercepted Ember's code
  if (ember.intercept_correct) emberIntercept++; // Ember intercepted Void's code

  // Check win conditions
  let winner: Team | null = null;

  // 2 miscommunications = lose
  if (emberMiscomm >= 2 && voidMiscomm < 2) winner = 'void';
  else if (voidMiscomm >= 2 && emberMiscomm < 2) winner = 'ember';
  else if (emberMiscomm >= 2 && voidMiscomm >= 2) {
    // Both lose at same time - check interceptions
    if (emberIntercept > voidIntercept) winner = 'ember';
    else if (voidIntercept > emberIntercept) winner = 'void';
    // Tie goes to... nobody? Or first to miscomm? For now, ember wins ties
    else winner = 'ember';
  }

  // 2 interceptions = win (takes priority)
  if (emberIntercept >= 2) winner = 'ember';
  else if (voidIntercept >= 2) winner = 'void';

  const finalPhase = winner ? 'finished' : 'reveal';

  await supabase
    .from('decrypt_games')
    .update({
      current_phase: finalPhase,
      ember_miscommunications: emberMiscomm,
      void_miscommunications: voidMiscomm,
      ember_interceptions: emberIntercept,
      void_interceptions: voidIntercept,
      winner,
    })
    .eq('id', gameId);

  return { winner };
}

// Advance to next round
export async function advanceToNextRound(
  gameId: string,
  currentRound: number,
  emberPlayerIds: string[],
  voidPlayerIds: string[]
): Promise<boolean> {
  const newRound = currentRound + 1;

  // Rotate encoders
  const encoderIndex = (newRound - 1) % Math.max(emberPlayerIds.length, voidPlayerIds.length);
  const newEmberEncoder = emberPlayerIds[encoderIndex % emberPlayerIds.length];
  const newVoidEncoder = voidPlayerIds[encoderIndex % voidPlayerIds.length];

  const { error: gameError } = await supabase
    .from('decrypt_games')
    .update({
      current_round: newRound,
      current_phase: 'encoding',
      ember_encoder_id: newEmberEncoder,
      void_encoder_id: newVoidEncoder,
    })
    .eq('id', gameId);

  if (gameError) {
    console.error('Error advancing round:', gameError);
    return false;
  }

  // Create new round entries
  const emberCode = generateSecretCode();
  const voidCode = generateSecretCode();

  const { error: roundError } = await supabase.from('decrypt_rounds').insert([
    { game_id: gameId, round_number: newRound, team: 'ember', secret_code: emberCode },
    { game_id: gameId, round_number: newRound, team: 'void', secret_code: voidCode },
  ]);

  if (roundError) {
    console.error('Error creating new round:', roundError);
    return false;
  }

  return true;
}

// Leave game
export async function leaveGame(roomId: string, playerId: string): Promise<boolean> {
  const { error } = await supabase
    .from('room_players')
    .delete()
    .eq('room_id', roomId)
    .eq('player_id', playerId);

  if (error) {
    console.error('Error leaving game:', error);
    return false;
  }
  return true;
}

// Subscribe to game updates
export function subscribeToGame(gameId: string, callback: (game: DecryptGame) => void) {
  return supabase
    .channel(`decrypt_game:${gameId}`)
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'decrypt_games', filter: `id=eq.${gameId}` },
      (payload) => callback(payload.new as DecryptGame)
    )
    .subscribe();
}

// Subscribe to round updates
export function subscribeToRounds(gameId: string, callback: () => void) {
  return supabase
    .channel(`decrypt_rounds:${gameId}`)
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'decrypt_rounds', filter: `game_id=eq.${gameId}` },
      () => callback()
    )
    .subscribe();
}

// Helper
function arraysEqual(a: number[], b: number[]): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}
