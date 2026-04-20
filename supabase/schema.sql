-- Decoders Database Schema
-- Run this in Supabase SQL Editor (Dashboard > SQL Editor > New Query)

-- ============================================
-- 1. PROFILES TABLE
-- ============================================
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  username text,
  avatar_url text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, username)
  values (new.id, 'Player_' || substr(new.id::text, 1, 6));
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ============================================
-- 2. ROOMS TABLE (Game Lobbies)
-- ============================================
create table public.rooms (
  id uuid default gen_random_uuid() primary key,
  code text unique not null,
  host_id uuid references public.profiles(id) on delete set null,
  game_type text not null check (game_type in ('decrypt', 'decode')),
  status text not null default 'waiting' check (status in ('waiting', 'playing', 'finished')),
  max_players int default 8,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Generate unique room code
create or replace function public.generate_room_code()
returns text as $$
declare
  chars text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  result text := '';
  i int;
begin
  for i in 1..5 loop
    result := result || substr(chars, floor(random() * length(chars) + 1)::int, 1);
  end loop;
  return result;
end;
$$ language plpgsql;

-- Auto-generate room code on insert (simple version - collision handled by unique constraint)
create or replace function public.set_room_code()
returns trigger as $$
begin
  new.code := public.generate_room_code();
  return new;
end;
$$ language plpgsql;

create trigger before_room_insert
  before insert on public.rooms
  for each row
  when (new.code is null)
  execute procedure public.set_room_code();

-- ============================================
-- 3. ROOM PLAYERS TABLE
-- ============================================
create table public.room_players (
  id uuid default gen_random_uuid() primary key,
  room_id uuid references public.rooms(id) on delete cascade not null,
  player_id uuid references public.profiles(id) on delete cascade not null,
  team text check (team in ('ember', 'void', null)),
  is_ready boolean default false,
  joined_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(room_id, player_id)
);

-- ============================================
-- 4. DECRYPT GAMES TABLE (Decrypto-style)
-- ============================================
create table public.decrypt_games (
  id uuid default gen_random_uuid() primary key,
  room_id uuid references public.rooms(id) on delete cascade unique not null,

  -- Team secret words (4 words each, only visible to own team)
  ember_words text[] not null,
  void_words text[] not null,

  -- Game progress
  current_round int default 1 not null,
  current_phase text default 'encoding' not null
    check (current_phase in ('encoding', 'team_guess', 'intercept', 'reveal', 'finished')),
  current_team text default 'ember' not null check (current_team in ('ember', 'void')),

  -- The encoder for current round (player_id)
  ember_encoder_id uuid references public.profiles(id),
  void_encoder_id uuid references public.profiles(id),

  -- Score tracking
  ember_interceptions int default 0 not null,
  void_interceptions int default 0 not null,
  ember_miscommunications int default 0 not null,
  void_miscommunications int default 0 not null,

  -- Winner (null until game ends)
  winner text check (winner in ('ember', 'void', null)),

  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- ============================================
-- 5. DECRYPT ROUNDS TABLE (Per-round data)
-- ============================================
create table public.decrypt_rounds (
  id uuid default gen_random_uuid() primary key,
  game_id uuid references public.decrypt_games(id) on delete cascade not null,
  round_number int not null,
  team text not null check (team in ('ember', 'void')),

  -- The secret code for this round (e.g., [2, 4, 1] meaning word2, word4, word1)
  secret_code int[] not null,

  -- Clues given by encoder (3 clues corresponding to secret_code)
  clues text[],

  -- Team's guess of their own code
  team_guess int[],
  team_guess_correct boolean,

  -- Opponent's interception attempt
  intercept_guess int[],
  intercept_correct boolean,

  created_at timestamp with time zone default timezone('utc'::text, now()) not null,

  unique(game_id, round_number, team)
);

-- ============================================
-- 6. ROW LEVEL SECURITY (RLS)
-- ============================================

-- Enable RLS on all tables
alter table public.profiles enable row level security;
alter table public.rooms enable row level security;
alter table public.room_players enable row level security;
alter table public.decrypt_games enable row level security;
alter table public.decrypt_rounds enable row level security;

-- Profiles: users can read all, update own
create policy "Profiles are viewable by everyone"
  on public.profiles for select using (true);

create policy "Users can update own profile"
  on public.profiles for update using (auth.uid() = id);

-- Rooms: anyone can read, authenticated can create
create policy "Rooms are viewable by everyone"
  on public.rooms for select using (true);

create policy "Authenticated users can create rooms"
  on public.rooms for insert with check (auth.uid() is not null);

create policy "Host can update room"
  on public.rooms for update using (auth.uid() = host_id);

-- Room Players: anyone can read, authenticated can join/leave
create policy "Room players are viewable by everyone"
  on public.room_players for select using (true);

create policy "Authenticated users can join rooms"
  on public.room_players for insert with check (auth.uid() = player_id);

create policy "Players can leave rooms"
  on public.room_players for delete using (auth.uid() = player_id);

create policy "Players can update their own status"
  on public.room_players for update using (auth.uid() = player_id);

-- Decrypt Games: players in room can read, host can manage
create policy "Game visible to room players"
  on public.decrypt_games for select using (
    exists (
      select 1 from public.room_players rp
      where rp.room_id = decrypt_games.room_id
      and rp.player_id = auth.uid()
    )
  );

create policy "Host can create game"
  on public.decrypt_games for insert with check (
    exists (
      select 1 from public.rooms r
      where r.id = room_id
      and r.host_id = auth.uid()
    )
  );

create policy "Players can update game"
  on public.decrypt_games for update using (
    exists (
      select 1 from public.room_players rp
      where rp.room_id = decrypt_games.room_id
      and rp.player_id = auth.uid()
    )
  );

-- Decrypt Rounds: same as games
create policy "Rounds visible to room players"
  on public.decrypt_rounds for select using (
    exists (
      select 1 from public.decrypt_games g
      join public.room_players rp on rp.room_id = g.room_id
      where g.id = decrypt_rounds.game_id
      and rp.player_id = auth.uid()
    )
  );

create policy "Players can create rounds"
  on public.decrypt_rounds for insert with check (
    exists (
      select 1 from public.decrypt_games g
      join public.room_players rp on rp.room_id = g.room_id
      where g.id = game_id
      and rp.player_id = auth.uid()
    )
  );

create policy "Players can update rounds"
  on public.decrypt_rounds for update using (
    exists (
      select 1 from public.decrypt_games g
      join public.room_players rp on rp.room_id = g.room_id
      where g.id = decrypt_rounds.game_id
      and rp.player_id = auth.uid()
    )
  );

-- ============================================
-- 7. ENABLE REALTIME
-- ============================================
-- Run these after creating tables, or enable via Dashboard > Database > Replication

alter publication supabase_realtime add table public.rooms;
alter publication supabase_realtime add table public.room_players;
alter publication supabase_realtime add table public.decrypt_games;
alter publication supabase_realtime add table public.decrypt_rounds;

-- ============================================
-- 8. INDEXES FOR PERFORMANCE
-- ============================================
create index idx_rooms_code on public.rooms(code);
create index idx_rooms_status on public.rooms(status);
create index idx_room_players_room on public.room_players(room_id);
create index idx_room_players_player on public.room_players(player_id);
create index idx_decrypt_games_room on public.decrypt_games(room_id);
create index idx_decrypt_rounds_game on public.decrypt_rounds(game_id);
