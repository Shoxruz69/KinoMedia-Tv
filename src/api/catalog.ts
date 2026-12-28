import { z } from 'zod';
import { apiClient } from './client';
import {
  HomeResponseSchema,
  MovieSchema,
  MoviesResponseSchema,
  SearchResponseSchema,
  Movie,
} from './schemas';
import {
  KADR_CATALOG,
  CatalogMovie,
  getCatalogMovie,
  getMoviesByCategory,
  getMoviesByActor,
  filterCatalogMovies,
  getActorAvatar,
} from '../data/kadrCatalog';

export const MovieDetailResponseSchema = z.object({
  movie: MovieSchema,
});

export const RecommendationsResponseSchema = z.object({
  recommendations: z.array(MovieSchema),
});

export type HomeResponseData = z.infer<typeof HomeResponseSchema>;

const FALLBACK_STREAM_URL = 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8';
const FALLBACK_DOWNLOAD_URL =
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4';

const GENRE_MAP_UZ_TO_API: Record<string, Movie['genres'][number]> = {
  jangari: 'action',
  action: 'action',
  fantastika: 'action',
  'ilmiy-fantastika': 'action',
  sarguzasht: 'action',
  kiberpank: 'action',
  drama: 'drama',
  tarixiy: 'drama',
  biografiya: 'drama',
  kosmos: 'drama',
  triller: 'drama',
  kriminal: 'drama',
  komediya: 'comedy',
  comedy: 'comedy',
  'qo‘rqinchli': 'horror',
  "qo'rqinchli": 'horror',
  horror: 'horror',
  romantika: 'romance',
  romance: 'romance',
  animatsiya: 'animation',
  animation: 'animation',
  oilaviy: 'animation',
  fantaziya: 'animation',
};

const GENRE_MAP_API_TO_UZ: Record<string, string> = {
  action: 'Jangari',
  drama: 'Drama',
  comedy: 'Komediya',
  horror: "Qo'rqinchli",
  romance: 'Romantika',
  animation: 'Animatsiya',
};

/**
 * Convert a curated CatalogMovie into a strict API Movie shape so offline
 * fallback and WatchScreen / MovieDetailScreen always share one contract.
 */
export function catalogMovieToApiMovie(cm: CatalogMovie): Movie {
  const mappedGenres = Array.from(
    new Set(
      cm.genres
        .map(g => GENRE_MAP_UZ_TO_API[g.toLowerCase().trim()])
        .filter((g): g is Movie['genres'][number] => Boolean(g))
    )
  );
  const genres: Movie['genres'] = mappedGenres.length > 0 ? mappedGenres : ['drama'];
  const isKids = genres.includes('animation');

  return {
    id: cm.id,
    title: cm.title,
    originalTitle: cm.originalTitle || cm.title,
    type: cm.type || 'movie',
    year: cm.year,
    runtime: cm.runtime ?? 120,
    genres,
    ageRating: isKids ? '6+' : '16+',
    rating: cm.rating,
    description: cm.description,
    posterBg: cm.posterBg,
    backdropBg: cm.backdropBg,
    heroCutoutUrl: cm.heroCutoutUrl,
    accentColor: cm.accentColor || '#1AD2F3',
    languages: ['uz', 'ru', 'en'],
    subtitles: ['uz', 'ru', 'en'],
    introRange: { start: 10, end: 45 },
    trailerUrl: FALLBACK_STREAM_URL,
    streamUrl: FALLBACK_STREAM_URL,
    downloadUrl: FALLBACK_DOWNLOAD_URL,
    audioTracks: [
      { lang: 'uz', label: "O'zbekcha dublyaj", url: FALLBACK_STREAM_URL },
      { lang: 'ru', label: 'Русский дубляж', url: FALLBACK_STREAM_URL },
      { lang: 'en', label: 'English Original', url: FALLBACK_STREAM_URL },
    ],
    access: cm.access === 'premium' ? 'premium' : 'free',
    cast: cm.cast.map(c => c.name),
    director: cm.director,
  };
}

/**
 * Convert an API Movie into a CatalogMovie, enriching it with curated metadata
 * when the ID exists in KADR_CATALOG so no screen suffers from conflicting IDs.
 */
export function apiMovieToCatalogMovie(m: Movie): CatalogMovie {
  const curated = getCatalogMovie(m.id);
  const isFree = m.access === 'free';
  const uzGenres = m.genres.map(g => GENRE_MAP_API_TO_UZ[g] || g);

  if (curated) {
    return {
      ...curated,
      title: m.title || curated.title,
      originalTitle: m.originalTitle || curated.originalTitle,
      year: m.year || curated.year,
      rating: m.rating || curated.rating,
      runtime: m.runtime || curated.runtime,
      access: m.access,
      isFree,
      tier: isFree ? 'BEPUL' : 'OBUNA',
      posterBg: m.posterBg || curated.posterBg,
      backdropBg: m.backdropBg || curated.backdropBg,
      heroCutoutUrl: m.heroCutoutUrl ?? curated.heroCutoutUrl,
      description: m.description || curated.description,
      director: m.director || curated.director,
    };
  }

  return {
    id: m.id,
    title: m.title,
    originalTitle: m.originalTitle || m.title,
    bilingualSubtitle:
      m.originalTitle && m.originalTitle !== m.title
        ? `${m.title} • ${m.originalTitle}`
        : m.title,
    year: m.year,
    rating: m.rating,
    runtime: m.runtime,
    tier: isFree ? 'BEPUL' : 'OBUNA',
    isFree,
    access: m.access,
    genres: uzGenres,
    description: m.description,
    posterBg: m.posterBg,
    backdropBg: m.backdropBg,
    heroCutoutUrl: m.heroCutoutUrl,
    accentColor: m.accentColor || '#1AD2F3',
    cast: m.cast.map((name, idx) => ({
      id: `${m.id}-c-${idx}`,
      name,
      role: idx === 0 ? 'Bosh rol' : 'Aktyor',
      imageUrl: getActorAvatar(name),
    })),
    director: m.director,
    type: m.type,
  };
}

/**
 * Deduplicate movies by ID, keeping primary (API) order and appending missing fallback entries.
 */
export function mergeMoviesById<T extends { id: string }>(primary: T[], fallback: T[]): T[] {
  const map = new Map<string, T>();
  for (const item of primary) {
    if (!map.has(item.id)) map.set(item.id, item);
  }
  for (const item of fallback) {
    if (!map.has(item.id)) map.set(item.id, item);
  }
  return Array.from(map.values());
}

function buildFallbackHomeFeed(): HomeResponseData {
  const apiMovies = KADR_CATALOG.map(catalogMovieToApiMovie);
  const trending = [...apiMovies].sort((a, b) => b.rating - a.rating).slice(0, 8);
  const newReleases = [...apiMovies].sort((a, b) => b.year - a.year).slice(0, 8);
  const topRated = apiMovies.filter(m => m.rating >= 8.8);
  const kids = apiMovies.filter(m => m.ageRating === '0+' || m.ageRating === '6+');

  return {
    continueWatching: [],
    trending,
    newReleases,
    topRated,
    kids,
    moods: {
      comedy: apiMovies.filter(m => m.genres.includes('comedy')),
      action: apiMovies.filter(m => m.genres.includes('action')),
      drama: apiMovies.filter(m => m.genres.includes('drama')),
      romance: apiMovies.filter(m => m.genres.includes('romance')),
      horror: apiMovies.filter(m => m.genres.includes('horror')),
      animation: apiMovies.filter(m => m.genres.includes('animation')),
    },
    forYou: apiMovies.slice(0, 6),
  };
}

/**
 * Fetch Home feed via unified apiClient with clean catalog fallback when offline.
 */
export async function fetchHomeFeed(maxAge?: number): Promise<HomeResponseData> {
  const q = maxAge !== undefined ? `?maxAge=${maxAge}` : '';
  try {
    return await apiClient(`/home${q}`, HomeResponseSchema, { retries: 1, timeoutMs: 6000 });
  } catch {
    return buildFallbackHomeFeed();
  }
}

/**
 * Fetch entire movies catalog via unified apiClient, merged with KADR_CATALOG fallback.
 */
export async function fetchAllCatalogMovies(maxAge?: number): Promise<CatalogMovie[]> {
  const q = maxAge !== undefined ? `?maxAge=${maxAge}` : '';
  try {
    const res = await apiClient(`/movies${q}`, MoviesResponseSchema, {
      retries: 1,
      timeoutMs: 6000,
    });
    const apiAsCatalog = res.movies.map(apiMovieToCatalogMovie);
    return mergeMoviesById(apiAsCatalog, maxAge !== undefined ? [] : KADR_CATALOG);
  } catch {
    return KADR_CATALOG;
  }
}

/**
 * Fetch single movie by ID via unified apiClient (properly unwrapping `{ movie }`)
 * with clean deterministic fallback to KADR_CATALOG.
 */
export async function fetchMovieById(id: string): Promise<Movie> {
  try {
    const res = await apiClient(`/movies/${encodeURIComponent(id)}`, MovieDetailResponseSchema, {
      retries: 1,
      timeoutMs: 6000,
    });
    return res.movie;
  } catch (err) {
    const fallback = getCatalogMovie(id);
    if (fallback) {
      return catalogMovieToApiMovie(fallback);
    }
    throw err;
  }
}

/**
 * Fetch recommendations for a movie via unified apiClient with clean fallback.
 */
export async function fetchRecommendations(movieId: string): Promise<Movie[]> {
  try {
    const res = await apiClient(
      `/recommendations/${encodeURIComponent(movieId)}`,
      RecommendationsResponseSchema,
      { retries: 1, timeoutMs: 6000 }
    );
    return res.recommendations;
  } catch {
    return getMoviesByCategory('similar', movieId).map(catalogMovieToApiMovie);
  }
}

/**
 * Fetch movies for a "Barchasi >" Category screen via unified apiClient + fallback.
 */
export async function fetchCategoryMovies(
  categoryKey: string,
  movieId?: string
): Promise<CatalogMovie[]> {
  const norm = (categoryKey || '').toLowerCase().trim();
  const fallback = getMoviesByCategory(categoryKey, movieId);

  try {
    if (norm === 'similar' || norm === 'oxshash-kinolar') {
      if (movieId) {
        const recs = await fetchRecommendations(movieId);
        return mergeMoviesById(recs.map(apiMovieToCatalogMovie), fallback);
      }
      return fallback;
    }

    const home = await apiClient('/home', HomeResponseSchema, { retries: 1, timeoutMs: 6000 });
    let primary: Movie[] = [];

    if (norm === 'trending' || norm === 'hozir-trendda') {
      primary = home.trending;
    } else if (norm === 'new-releases' || norm === 'yangi-premyeralar') {
      primary = home.newReleases;
    } else if (norm === 'top-rated' || norm === 'yuqori-reytingli' || norm === 'durdonalar') {
      primary = home.topRated;
    } else if (norm === 'kids' || norm === 'bolalar-uchun' || norm === 'bolalar') {
      primary = home.kids;
    } else if (norm === 'continue-watching' || norm === 'davom-ettirish') {
      primary = home.continueWatching.map(item => item.movie);
    }

    if (primary.length > 0) {
      return mergeMoviesById(primary.map(apiMovieToCatalogMovie), fallback);
    }

    return fallback;
  } catch {
    return fallback;
  }
}

/**
 * Search & filter movies using unified apiClient (`/search` or `/movies`) merged with local catalog.
 */
export async function fetchSearchMovies(filters: {
  query?: string;
  type?: string;
  genre?: string;
  tier?: string;
  yearRange?: string;
}): Promise<CatalogMovie[]> {
  const localMatches = filterCatalogMovies(filters);

  try {
    let apiMovies: Movie[] = [];
    if (filters.query && filters.query.trim().length > 0) {
      const res = await apiClient(
        `/search?q=${encodeURIComponent(filters.query.trim())}`,
        SearchResponseSchema,
        { retries: 1, timeoutMs: 5000 }
      );
      apiMovies = res.results;
    } else {
      const res = await apiClient('/movies', MoviesResponseSchema, {
        retries: 1,
        timeoutMs: 5000,
      });
      apiMovies = res.movies;
    }

    let apiCatalog = apiMovies.map(apiMovieToCatalogMovie);

    if (filters.type && filters.type !== 'Barchasi') {
      const t = filters.type.toLowerCase();
      if (t === 'film') apiCatalog = apiCatalog.filter(m => m.type !== 'series');
      if (t === 'serial') apiCatalog = apiCatalog.filter(m => m.type === 'series');
      if (t === 'multfilm') {
        apiCatalog = apiCatalog.filter(m =>
          m.genres.some(g => g.toLowerCase().includes('anim'))
        );
      }
    }

    if (filters.genre && filters.genre !== 'Barchasi') {
      const gNorm = filters.genre.toLowerCase();
      apiCatalog = apiCatalog.filter(m =>
        m.genres.some(g => g.toLowerCase().includes(gNorm))
      );
    }

    if (filters.tier && filters.tier !== 'Barchasi') {
      const tierNorm = filters.tier.toUpperCase();
      if (tierNorm === 'BEPUL') apiCatalog = apiCatalog.filter(m => m.isFree || m.tier === 'BEPUL');
      if (tierNorm === 'OBUNA') apiCatalog = apiCatalog.filter(m => !m.isFree && m.tier === 'OBUNA');
    }

    if (filters.yearRange && filters.yearRange !== 'Barchasi') {
      if (filters.yearRange === '2024–2026') {
        apiCatalog = apiCatalog.filter(m => m.year >= 2024);
      } else if (filters.yearRange === '2020–2023') {
        apiCatalog = apiCatalog.filter(m => m.year >= 2020 && m.year <= 2023);
      } else if (filters.yearRange === 'Klassika') {
        apiCatalog = apiCatalog.filter(m => m.year < 2020);
      }
    }

    return mergeMoviesById(localMatches, apiCatalog);
  } catch {
    return localMatches;
  }
}

/**
 * Fetch platform filmography for an actor or director via unified apiClient + catalog fallback.
 */
export async function fetchActorMovies(actorName: string): Promise<CatalogMovie[]> {
  const localMatches = getMoviesByActor(actorName);
  if (!actorName.trim()) return localMatches;

  try {
    const res = await apiClient(
      `/search?q=${encodeURIComponent(actorName.trim())}`,
      SearchResponseSchema,
      { retries: 1, timeoutMs: 5000 }
    );
    const norm = actorName.trim().toLowerCase();
    const apiMatches = res.results
      .filter(
        m =>
          m.director.toLowerCase().includes(norm) ||
          m.cast.some(c => c.toLowerCase().includes(norm))
      )
      .map(apiMovieToCatalogMovie);
    return mergeMoviesById(localMatches, apiMatches);
  } catch {
    return localMatches;
  }
}
