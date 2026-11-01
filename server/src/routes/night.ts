import { Router, Response } from 'express';
import { requireAuth, AuthenticatedRequest } from '../middleware/auth';
import { store, MovieNightRoom } from '../store';
import { generateRoomCode } from './party';
import { tallyMovieNightVotes } from '@/features/night/tally';

export const nightRouter = Router();

// POST /nights
nightRouter.post('/nights', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const userId = req.userId!;

  let code = generateRoomCode();
  while (store.nights.has(code)) {
    code = generateRoomCode();
  }

  // Pre-seed with 3 auto-recommended movies
  const autoProposals = store.movies.slice(0, 3).map(m => ({
    movieId: m.id,
    proposedByUserId: 'system',
    movie: m,
  }));

  const night: MovieNightRoom = {
    code,
    hostId: userId,
    proposals: autoProposals,
    votes: {},
    deadlineTs: Date.now() + 60000, // 60s countdown
    status: 'voting',
  };

  store.nights.set(code, night);

  const tally = tallyMovieNightVotes(night.proposals, night.votes, code);

  return res.status(201).json({ night, tally });
});

// GET /nights/:code
nightRouter.get('/nights/:code', (req: AuthenticatedRequest, res: Response) => {
  const code = (req.params.code as string || '').toUpperCase();
  const night = store.nights.get(code);

  if (!night) {
    return res.status(404).json({
      error: { code: 'NIGHT_NOT_FOUND', message: 'Kino kechasi xonasi topilmadi' },
    });
  }

  const isExpired = Date.now() >= night.deadlineTs;
  if (isExpired && night.status === 'voting') {
    night.status = 'finished';
  }

  const tally = tallyMovieNightVotes(night.proposals, night.votes, code);
  if (night.status === 'finished' && !night.winnerMovieId) {
    night.winnerMovieId = tally.winnerMovieId;
  }

  return res.json({ night, tally });
});

// POST /nights/:code/propose
nightRouter.post('/nights/:code/propose', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const userId = req.userId!;
  const code = (req.params.code as string || '').toUpperCase();
  const { movieId } = req.body;

  const night = store.nights.get(code);
  if (!night) {
    return res.status(404).json({
      error: { code: 'NIGHT_NOT_FOUND', message: 'Kino kechasi topilmadi' },
    });
  }

  if (night.status === 'finished' || Date.now() >= night.deadlineTs) {
    return res.status(400).json({
      error: { code: 'VOTING_CLOSED', message: 'Ovoz berish muddati tugagan' },
    });
  }

  if (night.proposals.length >= 5) {
    return res.status(400).json({
      error: { code: 'MAX_PROPOSALS', message: 'Maksimal 5 ta kino taklif qilinishi mumkin' },
    });
  }

  const movie = store.movies.find(m => m.id === movieId);
  if (!movie) {
    return res.status(404).json({
      error: { code: 'MOVIE_NOT_FOUND', message: 'Kino topilmadi' },
    });
  }

  if (night.proposals.some(p => p.movieId === movieId)) {
    return res.status(400).json({
      error: { code: 'ALREADY_PROPOSED', message: 'Ushbu kino allaqachon taklif qilingan' },
    });
  }

  night.proposals.push({
    movieId: movie.id,
    proposedByUserId: userId,
    movie,
  });

  const tally = tallyMovieNightVotes(night.proposals, night.votes, code);
  return res.json({ night, tally });
});

// POST /nights/:code/vote
nightRouter.post('/nights/:code/vote', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const userId = req.userId!;
  const code = (req.params.code as string || '').toUpperCase();
  const { movieId } = req.body;

  const night = store.nights.get(code);
  if (!night) {
    return res.status(404).json({
      error: { code: 'NIGHT_NOT_FOUND', message: 'Kino kechasi topilmadi' },
    });
  }

  if (night.status === 'finished' || Date.now() >= night.deadlineTs) {
    return res.status(400).json({
      error: { code: 'VOTING_CLOSED', message: 'Ovoz berish muddati tugagan' },
    });
  }

  if (!night.proposals.some(p => p.movieId === movieId)) {
    return res.status(400).json({
      error: { code: 'INVALID_MOVIE', message: 'Ushbu kino nomzodlar ro‘yxatida yo‘q' },
    });
  }

  night.votes[userId] = movieId;
  const tally = tallyMovieNightVotes(night.proposals, night.votes, code);

  return res.json({ night, tally });
});
