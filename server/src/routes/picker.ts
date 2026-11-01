import { Router, Response } from 'express';
import { optionalAuth, AuthenticatedRequest } from '../middleware/auth';
import { store } from '../store';
import { pickMovies, PickerAnswers } from '@/features/picker/pick';

export const pickerRouter = Router();

// POST /pick
pickerRouter.post('/pick', optionalAuth, (req: AuthenticatedRequest, res: Response) => {
  const { time, mood, company, profileId } = req.body;

  if (!time || !mood || !company) {
    return res.status(400).json({
      error: { code: 'MISSING_ANSWERS', message: 'Barcha savollarga javob berish lozim' },
    });
  }

  const answers: PickerAnswers = { time, mood, company };

  let profile;
  if (req.userId && profileId) {
    const profiles = store.profiles.get(req.userId) || [];
    profile = profiles.find(p => p.id === profileId);
  }

  const historyItems: Array<{ movieId: string; progressPercent: number }> = [];
  if (req.userId) {
    const userProg = store.progress.get(req.userId);
    if (userProg) {
      for (const prog of userProg.values()) {
        const pct = prog.durationSec > 0 ? prog.positionSec / prog.durationSec : 0;
        historyItems.push({ movieId: prog.movieId, progressPercent: pct });
      }
    }
  }

  const isPremium = !!req.user?.isPremium;

  try {
    const result = pickMovies(
      answers,
      store.movies as any,
      historyItems,
      profile ? { isKids: profile.isKids, maxAge: profile.maxAge } : undefined,
      isPremium
    );

    return res.json(result);
  } catch (err: any) {
    return res.status(500).json({
      error: { code: 'PICKER_ERROR', message: err?.message || 'Tanlashda xatolik yuz berdi' },
    });
  }
});
