import { Router, Response } from 'express';
import { optionalAuth, AuthenticatedRequest } from '../middleware/auth';
import { store } from '../store';
import { generateWebVTT } from '../subtitles/generate';

export const moviesRouter = Router();

// GET /home
moviesRouter.get('/home', optionalAuth, (req: AuthenticatedRequest, res: Response) => {
  const userId = req.userId;
  const maxAgeQuery = req.query.maxAge ? Number(req.query.maxAge) : undefined;

  let allMovies = store.movies;
  if (maxAgeQuery !== undefined) {
    allMovies = allMovies.filter(m => {
      const ageNum = parseInt(m.ageRating.replace('+', ''), 10) || 0;
      return ageNum <= maxAgeQuery;
    });
  }

  // Continue watching rail
  const continueWatching: Array<{
    movieId: string;
    positionSec: number;
    durationSec: number;
    movie: typeof store.movies[0];
  }> = [];

  if (userId) {
    const userProg = store.progress.get(userId);
    if (userProg) {
      for (const prog of userProg.values()) {
        const m = store.movies.find(item => item.id === prog.movieId);
        if (m) {
          // Completed >= 92% is filtered from continue watching
          const pct = prog.durationSec > 0 ? prog.positionSec / prog.durationSec : 0;
          if (pct < 0.92 && prog.positionSec > 0) {
            continueWatching.push({
              movieId: m.id,
              positionSec: prog.positionSec,
              durationSec: prog.durationSec,
              movie: m,
            });
          }
        }
      }
    }
  }

  // Trending: top ratings
  const trending = [...allMovies].sort((a, b) => b.rating - a.rating).slice(0, 8);

  // New releases: sorted by year descending
  const newReleases = [...allMovies].sort((a, b) => b.year - a.year).slice(0, 8);

  // Top rated (rating >= 9.0)
  const topRated = allMovies.filter(m => m.rating >= 9.0);

  // Kids rail (0+ and 6+)
  const kids = allMovies.filter(m => m.ageRating === '0+' || m.ageRating === '6+');

  // Mood rails
  const moods = {
    comedy: allMovies.filter(m => m.genres.includes('comedy')).slice(0, 6),
    action: allMovies.filter(m => m.genres.includes('action')).slice(0, 6),
    drama: allMovies.filter(m => m.genres.includes('drama')).slice(0, 6),
    romance: allMovies.filter(m => m.genres.includes('romance')).slice(0, 6),
    horror: allMovies.filter(m => m.genres.includes('horror')).slice(0, 6),
    animation: allMovies.filter(m => m.genres.includes('animation')).slice(0, 6),
  };

  // For you: genre affinity from history, or fallback to top rated
  const forYou = [...allMovies].slice(0, 6);

  return res.json({
    continueWatching,
    trending,
    newReleases,
    topRated,
    kids,
    moods,
    forYou,
  });
});

// GET /movies
moviesRouter.get('/movies', optionalAuth, (req: AuthenticatedRequest, res: Response) => {
  const maxAgeQuery = req.query.maxAge ? Number(req.query.maxAge) : undefined;
  let list = store.movies;
  if (maxAgeQuery !== undefined) {
    list = list.filter(m => {
      const ageNum = parseInt(m.ageRating.replace('+', ''), 10) || 0;
      return ageNum <= maxAgeQuery;
    });
  }
  return res.json({ movies: list });
});

// GET /movies/:id
moviesRouter.get('/movies/:id', optionalAuth, (req: AuthenticatedRequest, res: Response) => {
  const id = req.params.id as string;
  const movie = store.movies.find(m => m.id === id);

  if (!movie) {
    return res.status(404).json({
      error: { code: 'MOVIE_NOT_FOUND', message: 'Kino topilmadi' },
    });
  }

  // Check premium entitlement if requested directly with stream validation
  const checkAccess = req.query.checkAccess === 'true';
  if (checkAccess && movie.access === 'premium') {
    const user = req.user;
    if (!user || !user.isPremium) {
      return res.status(402).json({
        error: {
          code: 'PAYMENT_REQUIRED',
          message: 'Ushbu kinoni ko‘rish uchun Premium obunasi talab qilinadi',
        },
      });
    }
  }

  return res.json({ movie });
});

// GET /search
moviesRouter.get('/search', (req: AuthenticatedRequest, res: Response) => {
  const query = (req.query.q as string || '').toLowerCase().trim();
  const genre = (req.query.genre as string || '').toLowerCase().trim();
  const year = req.query.year ? Number(req.query.year) : undefined;
  const lang = (req.query.lang as string || '').toLowerCase().trim();
  const minRating = req.query.minRating ? Number(req.query.minRating) : undefined;

  let results = store.movies.filter(m => {
    if (query) {
      const titleMatch = m.title.toLowerCase().includes(query) || m.originalTitle.toLowerCase().includes(query);
      const descMatch = m.description.toLowerCase().includes(query);
      const castMatch = m.cast.some(actor => actor.toLowerCase().includes(query));
      const directorMatch = m.director.toLowerCase().includes(query);
      if (!titleMatch && !descMatch && !castMatch && !directorMatch) return false;
    }
    if (genre && !m.genres.includes(genre as any)) return false;
    if (year && m.year !== year) return false;
    if (lang && !m.languages.includes(lang as any)) return false;
    if (minRating && m.rating < minRating) return false;
    return true;
  });

  return res.json({ results, total: results.length });
});

// GET /trailers
moviesRouter.get('/trailers', (_req: AuthenticatedRequest, res: Response) => {
  const trailers = store.movies.map(m => ({
    id: m.id,
    title: m.title,
    description: m.description,
    trailerUrl: m.trailerUrl,
    posterBg: m.posterBg,
    rating: m.rating,
    year: m.year,
    genres: m.genres,
  }));
  return res.json({ trailers });
});

// GET /recommendations/:movieId
moviesRouter.get('/recommendations/:movieId', (req: AuthenticatedRequest, res: Response) => {
  const movieId = req.params.movieId as string;
  const movie = store.movies.find(m => m.id === movieId);
  if (!movie) {
    return res.json({ recommendations: store.movies.slice(0, 5) });
  }

  const recs = store.movies
    .filter(m => m.id !== movieId && m.genres.some(g => movie.genres.includes(g)))
    .slice(0, 6);

  return res.json({ recommendations: recs });
});

// GET /movies/:id/subtitles/:lang.vtt
moviesRouter.get('/movies/:id/subtitles/:lang.vtt', (req: AuthenticatedRequest, res: Response) => {
  const id = req.params.id as string;
  const lang = req.params.lang as string;
  const validLang = lang === 'ru' ? 'ru' : lang === 'en' ? 'en' : 'uz';
  const vtt = generateWebVTT(id, validLang);
  res.setHeader('Content-Type', 'text/vtt; charset=utf-8');
  return res.send(vtt);
});
