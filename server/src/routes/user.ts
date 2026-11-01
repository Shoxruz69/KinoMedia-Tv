import { Router, Response } from 'express';
import { requireAuth, AuthenticatedRequest } from '../middleware/auth';
import { store } from '../store';

export const userRouter = Router();

// GET /me/list
userRouter.get('/me/list', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const userId = req.userId!;
  const ids = store.watchlists.get(userId) || new Set<string>();
  const movies = store.movies.filter(m => ids.has(m.id));
  return res.json({ list: movies });
});

// POST /me/list/:movieId
userRouter.post('/me/list/:movieId', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const userId = req.userId!;
  const movieId = req.params.movieId as string;
  let set = store.watchlists.get(userId);
  if (!set) {
    set = new Set<string>();
    store.watchlists.set(userId, set);
  }
  set.add(movieId);
  return res.json({ success: true, inList: true });
});

// DELETE /me/list/:movieId
userRouter.delete('/me/list/:movieId', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const userId = req.userId!;
  const movieId = req.params.movieId as string;
  const set = store.watchlists.get(userId);
  if (set) {
    set.delete(movieId);
  }
  return res.json({ success: true, inList: false });
});

// GET /me/favorites
userRouter.get('/me/favorites', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const userId = req.userId!;
  const ids = store.favorites.get(userId) || new Set<string>();
  const movies = store.movies.filter(m => ids.has(m.id));
  return res.json({ favorites: movies });
});

// POST /me/favorites/:movieId
userRouter.post('/me/favorites/:movieId', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const userId = req.userId!;
  const movieId = req.params.movieId as string;
  let set = store.favorites.get(userId);
  if (!set) {
    set = new Set<string>();
    store.favorites.set(userId, set);
  }
  const isFav = set.has(movieId);
  if (isFav) {
    set.delete(movieId);
  } else {
    set.add(movieId);
  }
  return res.json({ success: true, isFavorite: !isFav });
});

// PUT /me/progress/:movieId
userRouter.put('/me/progress/:movieId', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const userId = req.userId!;
  const movieId = req.params.movieId as string;
  const { positionSec, durationSec } = req.body;

  if (typeof positionSec !== 'number') {
    return res.status(400).json({
      error: { code: 'INVALID_POSITION', message: 'positionSec raqam bo‘lishi kerak' },
    });
  }

  let userProg = store.progress.get(userId);
  if (!userProg) {
    userProg = new Map();
    store.progress.set(userId, userProg);
  }

  userProg.set(movieId, {
    movieId,
    positionSec,
    durationSec: typeof durationSec === 'number' ? durationSec : 0,
    updatedAt: Date.now(),
  });

  // Record history
  let hist = store.history.get(userId);
  if (!hist) {
    hist = [];
    store.history.set(userId, hist);
  }
  hist = hist.filter(h => h.movieId !== movieId);
  hist.unshift({ movieId, timestamp: Date.now() });
  store.history.set(userId, hist);

  return res.json({ success: true, positionSec, durationSec });
});

// GET /me/progress/:movieId
userRouter.get('/me/progress/:movieId', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const userId = req.userId!;
  const movieId = req.params.movieId as string;
  const userProg = store.progress.get(userId);
  const prog = userProg?.get(movieId);
  return res.json({ progress: prog || null });
});

// GET /me/history
userRouter.get('/me/history', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const userId = req.userId!;
  const hist = store.history.get(userId) || [];
  const movies = hist
    .map(h => store.movies.find(m => m.id === h.movieId))
    .filter(Boolean);
  return res.json({ history: movies });
});
