import { WebSocket, WebSocketServer } from 'ws';
import { IncomingMessage } from 'http';
import { parse } from 'url';
import { store, PartyMember } from '../store';
import { tallyMovieNightVotes } from '@/features/night/tally';

interface ExtendedWebSocket extends WebSocket {
  isAlive: boolean;
  userId?: string;
  roomType?: 'party' | 'night';
  roomCode?: string;
}

export function setupWebSockets(wss: WebSocketServer) {
  wss.on('connection', (ws: ExtendedWebSocket, req: IncomingMessage) => {
    ws.isAlive = true;
    ws.on('pong', () => {
      ws.isAlive = true;
    });

    const parsedUrl = parse(req.url || '', true);
    const pathname = parsedUrl.pathname || '';
    const query = parsedUrl.query;

    // Route: /ws/party/:code
    const partyMatch = pathname.match(/^\/ws\/party\/([A-Za-z0-9_-]+)/);
    // Route: /ws/night/:code
    const nightMatch = pathname.match(/^\/ws\/night\/([A-Za-z0-9_-]+)/);

    if (partyMatch) {
      const code = partyMatch[1]!.toUpperCase();
      const userId = (query.userId as string) || `guest-${Date.now()}`;
      const name = (query.name as string) || 'Kadr Tomoshabin';
      const avatar = (query.avatar as string) || 'preset-1';

      ws.roomType = 'party';
      ws.roomCode = code;
      ws.userId = userId;

      handlePartyJoin(ws, code, userId, name, avatar, wss);
    } else if (nightMatch) {
      const code = nightMatch[1]!.toUpperCase();
      const userId = (query.userId as string) || `guest-${Date.now()}`;

      ws.roomType = 'night';
      ws.roomCode = code;
      ws.userId = userId;

      handleNightJoin(ws, code, userId, wss);
    }

    ws.on('message', (data: string) => {
      try {
        const message = JSON.parse(data.toString());
        if (ws.roomType === 'party' && ws.roomCode) {
          handlePartyMessage(ws, ws.roomCode, message, wss);
        } else if (ws.roomType === 'night' && ws.roomCode) {
          handleNightMessage(ws, ws.roomCode, message, wss);
        }
      } catch {
        // Invalid JSON ignored
      }
    });

    ws.on('close', () => {
      if (ws.roomType === 'party' && ws.roomCode && ws.userId) {
        handlePartyLeave(ws.roomCode, ws.userId, wss);
      }
    });
  });

  // Heartbeat interval
  const interval = setInterval(() => {
    wss.clients.forEach((client: any) => {
      if (client.isAlive === false) return client.terminate();
      client.isAlive = false;
      client.ping();
    });
  }, 30000);
  if (typeof (interval as any)?.unref === 'function') {
    (interval as any).unref();
  }

  wss.on('close', () => {
    clearInterval(interval);
  });
}

function broadcastToRoom(wss: WebSocketServer, roomType: 'party' | 'night', roomCode: string, payload: any) {
  const json = JSON.stringify(payload);
  wss.clients.forEach((client: any) => {
    if (client.readyState === WebSocket.OPEN && client.roomType === roomType && client.roomCode === roomCode) {
      client.send(json);
    }
  });
}

function handlePartyJoin(
  ws: ExtendedWebSocket,
  code: string,
  userId: string,
  name: string,
  avatar: string,
  wss: WebSocketServer
) {
  let room = store.parties.get(code);
  const now = Date.now();

  if (!room) {
    // Create new party room if not found
    room = {
      code,
      movieId: 'kadr-1',
      hostId: userId,
      controlMode: 'host_only',
      isPlaying: false,
      positionSec: 0,
      serverTimestamp: now,
      members: [],
      messages: [],
      reactions: [],
    };
    store.parties.set(code, room);
  }

  // Add or update member
  const existingMemberIndex = room.members.findIndex(m => m.id === userId);
  const isHost = room.members.length === 0 || room.hostId === userId;

  const member: PartyMember = {
    id: userId,
    userId,
    name,
    avatar,
    isHost,
    joinedAt: now,
  };

  if (existingMemberIndex === -1) {
    room.members.push(member);
  } else {
    room.members[existingMemberIndex] = member;
  }

  if (isHost) {
    room.hostId = userId;
  }

  // Send initial room state to joining client
  ws.send(JSON.stringify({ type: 'init', room }));

  // Broadcast updated members list to all clients in room
  broadcastToRoom(wss, 'party', code, {
    type: 'members_update',
    members: room.members,
    hostId: room.hostId,
  });
}

function handlePartyLeave(code: string, userId: string, wss: WebSocketServer) {
  const room = store.parties.get(code);
  if (!room) return;

  room.members = room.members.filter(m => m.id !== userId);

  // Promote next member if host left
  if (room.hostId === userId && room.members.length > 0) {
    room.hostId = room.members[0]!.id;
    room.members[0]!.isHost = true;
  }

  broadcastToRoom(wss, 'party', code, {
    type: 'members_update',
    members: room.members,
    hostId: room.hostId,
  });
}

function handlePartyMessage(
  ws: ExtendedWebSocket,
  code: string,
  msg: any,
  wss: WebSocketServer
) {
  const room = store.parties.get(code);
  if (!room) return;
  const now = Date.now();

  // NTP ping/pong
  if (msg.type === 'ping') {
    ws.send(JSON.stringify({
      type: 'pong',
      clientTs: msg.clientTs,
      serverTs: now,
    }));
    return;
  }

  // Chat message
  if (msg.type === 'chat') {
    const chatMsg = {
      id: `msg-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      senderId: ws.userId || 'anon',
      senderName: msg.senderName || 'Tomoshabin',
      text: String(msg.text || '').slice(0, 300),
      timestamp: now,
    };
    room.messages.push(chatMsg);
    broadcastToRoom(wss, 'party', code, { type: 'chat', message: chatMsg });
    return;
  }

  // Floating reaction
  if (msg.type === 'reaction') {
    const reaction = {
      id: `rx-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      senderId: ws.userId || 'anon',
      emoji: String(msg.emoji || '❤️'),
      timestamp: now,
    };
    room.reactions.push(reaction);
    broadcastToRoom(wss, 'party', code, { type: 'reaction', reaction });
    return;
  }

  // Playback sync (check permission: host only vs all)
  if (msg.type === 'playback_sync') {
    const isHost = room.hostId === ws.userId;
    if (room.controlMode === 'host_only' && !isHost) {
      return; // ignore non-host control in host-only mode
    }

    room.isPlaying = !!msg.isPlaying;
    room.positionSec = typeof msg.positionSec === 'number' ? msg.positionSec : room.positionSec;
    room.serverTimestamp = now;

    broadcastToRoom(wss, 'party', code, {
      type: 'playback_state',
      isPlaying: room.isPlaying,
      positionSec: room.positionSec,
      serverTimestamp: room.serverTimestamp,
      triggeredBy: ws.userId,
    });
    return;
  }

  // Control mode change
  if (msg.type === 'set_control_mode') {
    if (room.hostId === ws.userId && (msg.controlMode === 'host_only' || msg.controlMode === 'all')) {
      room.controlMode = msg.controlMode;
      broadcastToRoom(wss, 'party', code, {
        type: 'control_mode_update',
        controlMode: room.controlMode,
      });
    }
  }
}

function handleNightJoin(ws: ExtendedWebSocket, code: string, _userId: string, _wss: WebSocketServer) {
  let night = store.nights.get(code);
  if (!night) {
    const autoProposals = store.movies.slice(0, 3).map(m => ({
      movieId: m.id,
      proposedByUserId: 'system',
      movie: m,
    }));

    night = {
      code,
      hostId: _userId,
      proposals: autoProposals,
      votes: {},
      deadlineTs: Date.now() + 60000, // 60s countdown
      status: 'voting',
    };
    store.nights.set(code, night);
  }

  const tally = tallyMovieNightVotes(night.proposals, night.votes, code);

  ws.send(JSON.stringify({
    type: 'night_init',
    night,
    tally,
  }));
}

function handleNightMessage(ws: ExtendedWebSocket, code: string, msg: any, wss: WebSocketServer) {
  const night = store.nights.get(code);
  if (!night) return;

  if (msg.type === 'vote' && msg.movieId) {
    night.votes[ws.userId || 'anon'] = msg.movieId;
    const tally = tallyMovieNightVotes(night.proposals, night.votes, code);

    broadcastToRoom(wss, 'night', code, {
      type: 'vote_update',
      votes: night.votes,
      tally,
    });
  }

  if (msg.type === 'propose' && msg.movieId) {
    if (night.proposals.length < 5) {
      const alreadyProposed = night.proposals.some(p => p.movieId === msg.movieId);
      if (!alreadyProposed) {
        const movie = store.movies.find(m => m.id === msg.movieId);
        if (movie) {
          night.proposals.push({
            movieId: movie.id,
            proposedByUserId: ws.userId || 'anon',
            movie,
          });

          const tally = tallyMovieNightVotes(night.proposals, night.votes, code);
          broadcastToRoom(wss, 'night', code, {
            type: 'proposals_update',
            proposals: night.proposals,
            tally,
          });
        }
      }
    }
  }
}
