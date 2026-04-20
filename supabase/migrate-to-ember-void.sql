-- Migration: Update to ember/void teams and decrypt/decode game types
-- Run this in Supabase SQL Editor

-- 1. Drop old game tables (if they exist)
DROP TABLE IF EXISTS public.code_rounds CASCADE;
DROP TABLE IF EXISTS public.code_games CASCADE;

-- 2. Update room_players team constraint
ALTER TABLE public.room_players
  DROP CONSTRAINT IF EXISTS room_players_team_check;
ALTER TABLE public.room_players
  ADD CONSTRAINT room_players_team_check
  CHECK (team IN ('ember', 'void', NULL));

-- 3. Update rooms game_type constraint
ALTER TABLE public.rooms
  DROP CONSTRAINT IF EXISTS rooms_game_type_check;
ALTER TABLE public.rooms
  ADD CONSTRAINT rooms_game_type_check
  CHECK (game_type IN ('decrypt', 'decode'));

-- 4. Create new decrypt_games table
CREATE TABLE public.decrypt_games (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  room_id uuid REFERENCES public.rooms(id) ON DELETE CASCADE UNIQUE NOT NULL,

  -- Team secret words (4 words each, only visible to own team)
  ember_words text[] NOT NULL,
  void_words text[] NOT NULL,

  -- Game progress
  current_round int DEFAULT 1 NOT NULL,
  current_phase text DEFAULT 'encoding' NOT NULL
    CHECK (current_phase IN ('encoding', 'team_guess', 'intercept', 'reveal', 'finished')),
  current_team text DEFAULT 'ember' NOT NULL CHECK (current_team IN ('ember', 'void')),

  -- The encoder for current round (player_id)
  ember_encoder_id uuid REFERENCES public.profiles(id),
  void_encoder_id uuid REFERENCES public.profiles(id),

  -- Score tracking
  ember_interceptions int DEFAULT 0 NOT NULL,
  void_interceptions int DEFAULT 0 NOT NULL,
  ember_miscommunications int DEFAULT 0 NOT NULL,
  void_miscommunications int DEFAULT 0 NOT NULL,

  -- Winner (null until game ends)
  winner text CHECK (winner IN ('ember', 'void', NULL)),

  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 5. Create new decrypt_rounds table
CREATE TABLE public.decrypt_rounds (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  game_id uuid REFERENCES public.decrypt_games(id) ON DELETE CASCADE NOT NULL,
  round_number int NOT NULL,
  team text NOT NULL CHECK (team IN ('ember', 'void')),

  -- The secret code for this round (e.g., [2, 4, 1] meaning word2, word4, word1)
  secret_code int[] NOT NULL,

  -- Clues given by encoder (3 clues corresponding to secret_code)
  clues text[],

  -- Team's guess of their own code
  team_guess int[],
  team_guess_correct boolean,

  -- Opponent's interception attempt
  intercept_guess int[],
  intercept_correct boolean,

  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,

  UNIQUE(game_id, round_number, team)
);

-- 6. Enable RLS
ALTER TABLE public.decrypt_games ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.decrypt_rounds ENABLE ROW LEVEL SECURITY;

-- 7. RLS Policies for decrypt_games
CREATE POLICY "Game visible to room players"
  ON public.decrypt_games FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.room_players rp
      WHERE rp.room_id = decrypt_games.room_id
      AND rp.player_id = auth.uid()
    )
  );

CREATE POLICY "Host can create game"
  ON public.decrypt_games FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.rooms r
      WHERE r.id = room_id
      AND r.host_id = auth.uid()
    )
  );

CREATE POLICY "Players can update game"
  ON public.decrypt_games FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM public.room_players rp
      WHERE rp.room_id = decrypt_games.room_id
      AND rp.player_id = auth.uid()
    )
  );

-- 8. RLS Policies for decrypt_rounds
CREATE POLICY "Rounds visible to room players"
  ON public.decrypt_rounds FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.decrypt_games g
      JOIN public.room_players rp ON rp.room_id = g.room_id
      WHERE g.id = decrypt_rounds.game_id
      AND rp.player_id = auth.uid()
    )
  );

CREATE POLICY "Players can create rounds"
  ON public.decrypt_rounds FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.decrypt_games g
      JOIN public.room_players rp ON rp.room_id = g.room_id
      WHERE g.id = game_id
      AND rp.player_id = auth.uid()
    )
  );

CREATE POLICY "Players can update rounds"
  ON public.decrypt_rounds FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM public.decrypt_games g
      JOIN public.room_players rp ON rp.room_id = g.room_id
      WHERE g.id = decrypt_rounds.game_id
      AND rp.player_id = auth.uid()
    )
  );

-- 9. Enable Realtime
ALTER PUBLICATION supabase_realtime ADD TABLE public.decrypt_games;
ALTER PUBLICATION supabase_realtime ADD TABLE public.decrypt_rounds;

-- 10. Indexes
CREATE INDEX idx_decrypt_games_room ON public.decrypt_games(room_id);
CREATE INDEX idx_decrypt_rounds_game ON public.decrypt_rounds(game_id);

-- Done! Now you can use ember/void teams and decrypt/decode games.
