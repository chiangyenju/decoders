-- Migration: Simultaneous team play
-- Both teams encode/guess/intercept at the same time

-- Update phase options to support simultaneous play
ALTER TABLE public.decrypt_games
  DROP CONSTRAINT IF EXISTS decrypt_games_current_phase_check;

ALTER TABLE public.decrypt_games
  ADD CONSTRAINT decrypt_games_current_phase_check
  CHECK (current_phase IN ('encoding', 'team_guess', 'intercept', 'reveal', 'finished'));

-- Remove current_team (no longer needed - both teams play simultaneously)
ALTER TABLE public.decrypt_games
  DROP COLUMN IF EXISTS current_team;

-- Add completion tracking to rounds
ALTER TABLE public.decrypt_rounds
  ADD COLUMN IF NOT EXISTS clues_submitted boolean DEFAULT false,
  ADD COLUMN IF NOT EXISTS team_guess_submitted boolean DEFAULT false,
  ADD COLUMN IF NOT EXISTS intercept_submitted boolean DEFAULT false;
