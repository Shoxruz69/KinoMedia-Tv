import { Router, Response } from 'express';
import { requireAuth, AuthenticatedRequest } from '../middleware/auth';
import { store, Profile } from '../store';

export const profilesRouter = Router();

// GET /profiles
profilesRouter.get('/profiles', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const userId = req.userId!;
  const profiles = store.profiles.get(userId) || [];
  return res.json({ profiles });
});

// POST /profiles
profilesRouter.post('/profiles', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const userId = req.userId!;
  const current = store.profiles.get(userId) || [];

  if (current.length >= 5) {
    return res.status(400).json({
      error: { code: 'MAX_PROFILES_REACHED', message: 'Maksimal 5 ta profil ochish mumkin' },
    });
  }

  const { name, avatar, isKids, maxAge, pinHash } = req.body;
  if (!name || typeof name !== 'string' || !name.trim()) {
    return res.status(400).json({
      error: { code: 'INVALID_NAME', message: 'Profil nomi kiritilishi shart' },
    });
  }

  const newProfile: Profile = {
    id: `prof-${Date.now()}`,
    userId,
    name: name.trim(),
    avatar: avatar || 'preset-1',
    isKids: !!isKids,
    maxAge: typeof maxAge === 'number' ? maxAge : (isKids ? 12 : 18),
    pinHash: pinHash || undefined,
  };

  current.push(newProfile);
  store.profiles.set(userId, current);

  return res.status(201).json({ profile: newProfile });
});

// PATCH /profiles/:id
profilesRouter.patch('/profiles/:id', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const userId = req.userId!;
  const { id } = req.params;
  const current = store.profiles.get(userId) || [];
  const targetIndex = current.findIndex(p => p.id === id);

  if (targetIndex === -1) {
    return res.status(404).json({
      error: { code: 'PROFILE_NOT_FOUND', message: 'Profil topilmadi' },
    });
  }

  const { name, avatar, isKids, maxAge, pinHash } = req.body;
  const existing = current[targetIndex]!;

  const updated: Profile = {
    ...existing,
    name: typeof name === 'string' && name.trim() ? name.trim() : existing.name,
    avatar: typeof avatar === 'string' ? avatar : existing.avatar,
    isKids: typeof isKids === 'boolean' ? isKids : existing.isKids,
    maxAge: typeof maxAge === 'number' ? maxAge : existing.maxAge,
    pinHash: pinHash !== undefined ? pinHash : existing.pinHash,
  };

  current[targetIndex] = updated;
  store.profiles.set(userId, current);

  return res.json({ profile: updated });
});

// DELETE /profiles/:id
profilesRouter.delete('/profiles/:id', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const userId = req.userId!;
  const { id } = req.params;
  const current = store.profiles.get(userId) || [];

  if (current.length <= 1) {
    return res.status(400).json({
      error: { code: 'CANNOT_DELETE_LAST_PROFILE', message: 'Oxirgi profilni o‘chirib bo‘lmaydi' },
    });
  }

  const filtered = current.filter(p => p.id !== id);
  if (filtered.length === current.length) {
    return res.status(404).json({
      error: { code: 'PROFILE_NOT_FOUND', message: 'Profil topilmadi' },
    });
  }

  store.profiles.set(userId, filtered);
  return res.json({ success: true });
});

