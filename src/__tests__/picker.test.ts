import { pickMovies, PickerAnswers } from '../features/picker/pick';
import { Movie } from '../types';

const mockCatalog: Movie[] = [
  {
    id: 'm1',
    title: 'Qisqa Komediya',
    originalTitle: 'Short Comedy',
    type: 'movie',
    year: 2024,
    runtime: 55,
    genres: ['comedy'],
    ageRating: '0+',
    rating: 8.5,
    description: 'Qisqa kulgili film',
    posterBg: '',
    backdropBg: '',
    accentColor: '#FFC21A',
    languages: ['uz'],
    subtitles: ['uz'],
    introRange: { start: 0, end: 10 },
    trailerUrl: '',
    streamUrl: '',
    audioTracks: [],
    access: 'free',
    cast: [],
    director: 'Rejissyor',
  },
  {
    id: 'm2',
    title: 'Uzoq Drama',
    originalTitle: 'Long Drama',
    type: 'movie',
    year: 2020,
    runtime: 120,
    genres: ['drama', 'romance'],
    ageRating: '16+',
    rating: 9.0,
    description: 'Jiddiy drama',
    posterBg: '',
    backdropBg: '',
    accentColor: '#FF5A5F',
    languages: ['uz'],
    subtitles: ['uz'],
    introRange: { start: 0, end: 10 },
    trailerUrl: '',
    streamUrl: '',
    audioTracks: [],
    access: 'premium',
    cast: [],
    director: 'Rejissyor',
  },
  {
    id: 'm3',
    title: 'Bolalar Multfilmi',
    originalTitle: 'Kids Animation',
    type: 'movie',
    year: 2022,
    runtime: 60,
    genres: ['animation', 'comedy'],
    ageRating: '0+',
    rating: 9.2,
    description: 'Ajoyib multfilm',
    posterBg: '',
    backdropBg: '',
    accentColor: '#3DDC84',
    languages: ['uz'],
    subtitles: ['uz'],
    introRange: { start: 0, end: 10 },
    trailerUrl: '',
    streamUrl: '',
    audioTracks: [],
    access: 'free',
    cast: [],
    director: 'Rejissyor',
  },
  {
    id: 'm4',
    title: 'Doʻstlar Jangari',
    originalTitle: 'Action Friends',
    type: 'movie',
    year: 2023,
    runtime: 100,
    genres: ['action', 'comedy'],
    ageRating: '16+',
    rating: 8.8,
    description: 'Shiddatli jangari',
    posterBg: '',
    backdropBg: '',
    accentColor: '#FF8A00',
    languages: ['uz'],
    subtitles: ['uz'],
    introRange: { start: 0, end: 10 },
    trailerUrl: '',
    streamUrl: '',
    audioTracks: [],
    access: 'free',
    cast: [],
    director: 'Rejissyor',
  },
];

describe('pickMovies pure scoring function', () => {
  it('throws when catalog is empty', () => {
    expect(() =>
      pickMovies({ time: 'under_1h', mood: 'comedy', company: 'solo' }, [])
    ).toThrow();
  });

  it('selects best matching comedy under 1 hour for solo viewer', () => {
    const answers: PickerAnswers = {
      time: 'under_1h',
      mood: 'comedy',
      company: 'solo',
    };

    const result = pickMovies(answers, mockCatalog);
    expect(result.best).toBeDefined();
    expect(result.best.runtime).toBeLessThanOrEqual(65);
    expect(result.best.genres).toContain('comedy');
    expect(result.isFallback).toBe(false);
  });

  it('favors romance/drama for couple company with ~2h duration', () => {
    const answers: PickerAnswers = {
      time: 'about_2h',
      mood: 'drama',
      company: 'couple',
    };

    const result = pickMovies(answers, mockCatalog);
    expect(result.best.id).toBe('m2');
  });

  it('favors action/comedy for friends company', () => {
    const answers: PickerAnswers = {
      time: 'about_2h',
      mood: 'action',
      company: 'friends',
    };

    const result = pickMovies(answers, mockCatalog);
    expect(result.best.id).toBe('m4');
  });

  it('filters out adult content when kids profile is active', () => {
    const answers: PickerAnswers = {
      time: 'about_2h',
      mood: 'drama',
      company: 'family',
    };

    const kidsProfile = { isKids: true, maxAge: 12 };
    const result = pickMovies(answers, mockCatalog, [], kidsProfile);
    expect(result.best.ageRating).not.toBe('16+');
    expect(result.best.ageRating).not.toBe('18+');
  });

  it('excludes already completed movies (>= 92%)', () => {
    const answers: PickerAnswers = {
      time: 'under_1h',
      mood: 'comedy',
      company: 'solo',
    };

    const history = [{ movieId: 'm1', progressPercent: 0.95 }];
    const result = pickMovies(answers, mockCatalog, history);
    expect(result.best.id).not.toBe('m1');
  });

  it('provides a friendly fallback when strict hard filters exclude all candidates', () => {
    const answers: PickerAnswers = {
      time: 'under_1h',
      mood: 'horror',
      company: 'solo',
    };

    // Even if no horror under 1h exists, returns friendly relaxed fallback
    const result = pickMovies(answers, mockCatalog);
    expect(result.best).toBeDefined();
  });
});
