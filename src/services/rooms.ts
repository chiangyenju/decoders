// Room service — create, join, leave rooms
import { supabase } from './supabase';

export type GameType = 'decrypt' | 'decode';
export type RoomStatus = 'waiting' | 'playing' | 'finished';
export type Team = 'ember' | 'void';

export type Room = {
  id: string;
  code: string;
  host_id: string;
  game_type: GameType;
  status: RoomStatus;
  max_players: number;
  created_at: string;
};

export type RoomPlayer = {
  id: string;
  room_id: string;
  player_id: string;
  team: Team | null;
  is_ready: boolean;
  joined_at: string;
  profiles?: {
    username: string;
    avatar_url: string | null;
  };
};

export async function createRoom(gameType: GameType, hostId: string): Promise<Room | null> {
  const { data, error } = await supabase
    .from('rooms')
    .insert({
      host_id: hostId,
      game_type: gameType,
      status: 'waiting',
    })
    .select()
    .single();

  if (error) {
    console.error('Error creating room:', error);
    return null;
  }

  // Auto-join the host
  await joinRoom(data.id, hostId);

  return data;
}

export async function joinRoom(roomId: string, playerId: string): Promise<boolean> {
  const { error } = await supabase
    .from('room_players')
    .insert({
      room_id: roomId,
      player_id: playerId,
    });

  if (error) {
    console.error('Error joining room:', error);
    return false;
  }
  return true;
}

export async function joinRoomByCode(code: string, playerId: string): Promise<Room | null> {
  // Find room by code
  const { data: room, error: roomError } = await supabase
    .from('rooms')
    .select('*')
    .eq('code', code.toUpperCase())
    .eq('status', 'waiting')
    .single();

  if (roomError || !room) {
    console.error('Room not found:', roomError);
    return null;
  }

  // Check if already in room
  const { data: existing } = await supabase
    .from('room_players')
    .select('id')
    .eq('room_id', room.id)
    .eq('player_id', playerId)
    .single();

  if (!existing) {
    const joined = await joinRoom(room.id, playerId);
    if (!joined) return null;
  }

  return room;
}

export async function leaveRoom(roomId: string, playerId: string): Promise<boolean> {
  const { error } = await supabase
    .from('room_players')
    .delete()
    .eq('room_id', roomId)
    .eq('player_id', playerId);

  if (error) {
    console.error('Error leaving room:', error);
    return false;
  }
  return true;
}

export async function setTeam(roomId: string, playerId: string, team: Team | null): Promise<boolean> {
  const { error } = await supabase
    .from('room_players')
    .update({ team })
    .eq('room_id', roomId)
    .eq('player_id', playerId);

  if (error) {
    console.error('Error setting team:', error);
    return false;
  }
  return true;
}

export async function setReady(roomId: string, playerId: string, isReady: boolean): Promise<boolean> {
  const { error } = await supabase
    .from('room_players')
    .update({ is_ready: isReady })
    .eq('room_id', roomId)
    .eq('player_id', playerId);

  if (error) {
    console.error('Error setting ready:', error);
    return false;
  }
  return true;
}

export async function getRoomPlayers(roomId: string): Promise<RoomPlayer[]> {
  const { data, error } = await supabase
    .from('room_players')
    .select('*, profiles(username, avatar_url)')
    .eq('room_id', roomId)
    .order('joined_at', { ascending: true });

  if (error) {
    console.error('Error fetching room players:', error);
    return [];
  }
  return data || [];
}

export async function getRoom(roomId: string): Promise<Room | null> {
  const { data, error } = await supabase
    .from('rooms')
    .select('*')
    .eq('id', roomId)
    .single();

  if (error) {
    console.error('Error fetching room:', error);
    return null;
  }
  return data;
}

export function subscribeToRoom(roomId: string, callback: (room: Room) => void) {
  return supabase
    .channel(`room:${roomId}`)
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'rooms', filter: `id=eq.${roomId}` },
      (payload) => callback(payload.new as Room)
    )
    .subscribe();
}

export function subscribeToRoomPlayers(roomId: string, callback: () => void) {
  return supabase
    .channel(`room_players:${roomId}`)
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'room_players', filter: `room_id=eq.${roomId}` },
      () => callback()
    )
    .subscribe();
}
