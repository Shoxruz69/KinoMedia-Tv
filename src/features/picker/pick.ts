import { Movie } from '../../types';

export interface PickerAnswers {
  time: 'under_1h' | 'about_2h' | 'no_limit';
  mood: 'comedy' | 'horror' | 'romance' | 'action' | 'drama' | 'animation';
  company: 'solo' | 'couple' | 'family' | 'friends';
}

export interface PickerProfile {
  isKids: boolean;
  maxAge: number;
}

export interface PickerHistoryItem {
  movieId: string;
  progressPercent: number; // 0 to 1.0
}

export interface PickResult {
  best: Movie;
  alternatives: Movie[];
  isFallback: boolean;
}

export function pickMovies(
  answers: PickerAnswers,
  catalog: Movie[],
  history: PickerHistoryItem[] = [],
  profile?: PickerProfile,
  isPremium: boolean = false
): PickResult {
  if (!catalog || catalog.length === 0) {
    throw new Error('Catalog cannot be empty');
  }

  // 1. Exclude completed movies (>= 92%)
  const completedIds = new Set(
    history.filter(h => h.progressPercent >= 0.92).map(h => h.movieId)
  );

  // Helper: check age compatibility
  const isAgeAllowed = (movie: Movie, maxAge: number) => {
    const age = parseInt(movie.ageRating.replace('+', ''), 10) || 0;
    return age <= maxAge;
  };

  // Helper: check runtime fit
  const isRuntimeFit = (movie: Movie, time: PickerAnswers['time']) => {
    if (time === 'under_1h') return movie.runtime <= 65;
    if (time === 'about_2h') return movie.runtime >= 80 && movie.runtime <= 150;
    return true; // no_limit
  };

  // Hard filter step
  let candidates = catalog.filter(movie => {
    // Exclude completed
    if (completedIds.has(movie.id)) return false;

    // Kids / age check
    if (profile?.isKids && !isAgeAllowed(movie, profile.maxAge)) {
      return false;
    }

    // Access check: only filter if strictly non-entitled and we want to enforce it
    if (movie.access === 'premium' && !isPremium) {
      // In free mode, keep previewable or fallback
    }

    // Runtime fit
    return isRuntimeFit(movie, answers.time);
  });

  let isFallback = false;

  // Fallback if hard filtering removed everything
  if (candidates.length === 0) {
    isFallback = true;
    candidates = catalog.filter(movie => {
      if (profile?.isKids) {
        return isAgeAllowed(movie, profile.maxAge);
      }
      return true;
    });
  }

  // If still empty (e.g. edge case of extreme filter), relax everything
  if (candidates.length === 0) {
    candidates = [...catalog];
  }

  // Calculate score for each candidate (0 to 1)
  const currentYear = new Date().getFullYear();

  const scored = candidates.map(movie => {
    // 1. Mood / Genre match (0.45)
    const genreMatch = movie.genres.includes(answers.mood) ? 1.0 : 0.0;
    const moodScore = genreMatch * 0.45;

    // 2. Runtime closeness (0.15)
    let targetRuntime = 100;
    if (answers.time === 'under_1h') targetRuntime = 60;
    if (answers.time === 'about_2h') targetRuntime = 110;
    const diff = Math.abs(movie.runtime - targetRuntime);
    const runtimeScore = Math.max(0, 1 - diff / 120) * 0.15;

    // 3. Rating (0.20) - normalize 1..10 to 0..1
    const ratingScore = (Math.min(Math.max(movie.rating, 0), 10) / 10) * 0.20;

    // 4. Recency (0.10)
    const ageInYears = Math.max(0, currentYear - movie.year);
    const recencyScore = Math.max(0, 1 - ageInYears / 40) * 0.10;

    // 5. Company fit (0.10)
    let companyScore = 0.5 * 0.10;
    if (answers.company === 'family') {
      const age = parseInt(movie.ageRating.replace('+', ''), 10) || 0;
      const isFamilyFriendly = age <= 12 || movie.genres.includes('animation');
      companyScore = (isFamilyFriendly ? 1.0 : 0.2) * 0.10;
    } else if (answers.company === 'couple') {
      const isRomantic = movie.genres.includes('romance') || movie.genres.includes('drama');
      companyScore = (isRomantic ? 1.0 : 0.4) * 0.10;
    } else if (answers.company === 'friends') {
      const isFun = movie.genres.includes('comedy') || movie.genres.includes('action');
      companyScore = (isFun ? 1.0 : 0.4) * 0.10;
    } else {
      // solo
      companyScore = 0.8 * 0.10;
    }

    const totalScore = moodScore + runtimeScore + ratingScore + recencyScore + companyScore;

    return {
      movie,
      score: totalScore,
    };
  });

  // Deterministic sort: descending by score, tie-break by id
  scored.sort((a, b) => {
    if (Math.abs(b.score - a.score) > 0.0001) {
      return b.score - a.score;
    }
    return a.movie.id.localeCompare(b.movie.id);
  });

  const best = scored[0]!.movie;
  const alternatives = scored.slice(1, 3).map(s => s.movie);

  return {
    best,
    alternatives,
    isFallback,
  };
}

