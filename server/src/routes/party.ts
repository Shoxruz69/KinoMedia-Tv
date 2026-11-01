import { Router, Response } from 'express';
import { requireAuth, AuthenticatedRequest } from '../middleware/auth';
import { store, PartyRoom } from '../store';

export const partyRouter = Router();

const UNAMBIGUOUS_CHARS = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';

export function generateRoomCode(): string {
  let code = '';
  for (let i = 0; i < 6; i++) {
    const idx = Math.floor(Math.random() * UNAMBIGUOUS_CHARS.length);
    code += UNAMBIGUOUS_CHARS[idx];
  }
  return code;
}

// POST /party
partyRouter.post('/party', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const userId = req.userId!;
  const { movieId, controlMode } = req.body;

  let code = generateRoomCode();
  while (store.parties.has(code)) {
    code = generateRoomCode();
  }

  const movie = store.movies.find(m => m.id === movieId) || store.movies[0]!;

  const room: PartyRoom = {
    code,
    movieId: movie.id,
    hostId: userId,
    controlMode: controlMode === 'all' ? 'all' : 'host_only',
    isPlaying: false,
    positionSec: 0,
    serverTimestamp: Date.now(),
    members: [],
    messages: [],
    reactions: [],
  };

  store.parties.set(code, room);

  return res.status(201).json({ room });
});

// GET /party/:code
partyRouter.get('/party/:code', (req: AuthenticatedRequest, res: Response) => {
  const code = (req.params.code as string || '').toUpperCase();
  const room = store.parties.get(code);

  if (!room) {
    return res.status(404).json({
      error: { code: 'PARTY_NOT_FOUND', message: 'Birga ko‘rish xonasi topilmadi' },
    });
  }

  const movie = store.movies.find(m => m.id === room.movieId);

  return res.json({ room, movie });
});
