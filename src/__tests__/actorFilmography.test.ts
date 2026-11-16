import {
  getMoviesByActor,
  getActorInfo,
  getDirectorAvatar,
  getCatalogMovie,
  getBilingualSubtitle,
  getTop10WeeklyMovies,
  getMoviesByGenre,
  filterCatalogMovies,
  KADR_CATALOG,
} from '../data/kadrCatalog';

describe('Actor Filmography & KADR Catalog', () => {
  it('returns movies available on KADR platform for Timothée Chalamet', () => {
    const movies = getMoviesByActor('Timothée Chalamet');
    expect(movies.length).toBeGreaterThan(0);
    expect(movies.some(m => m.title.includes('Dune'))).toBe(true);
    expect(movies.some(m => m.title === 'Interstellar')).toBe(true);
  });

  it('returns movies for Zendaya', () => {
    const movies = getMoviesByActor('Zendaya');
    expect(movies.length).toBeGreaterThan(0);
    expect(movies.some(m => m.title.includes('Dune'))).toBe(true);
  });

  it('returns empty array for an actor not in the KADR catalog', () => {
    const movies = getMoviesByActor('NonExistent Actor Name 123');
    expect(movies).toEqual([]);
  });

  it('returns actor info with fallback for unknown actor', () => {
    const info = getActorInfo('Unknown Person');
    expect(info.name).toBe('Unknown Person');
    expect(info.role).toBe('Aktyor');
    expect(info.avatar).toBeTruthy();
  });

  it('retrieves known actor info with high-res portrait', () => {
    const info = getActorInfo('Timothée Chalamet');
    expect(info.name).toBe('Timothée Chalamet');
    expect(info.role).toBe('Pol Atreydes');
    expect(info.avatar).toContain('http');
  });

  it('retrieves catalog movie by exact ID and case-insensitive ID', () => {
    const dune = getCatalogMovie('kadr-dune2');
    expect(dune).toBeDefined();
    expect(dune?.title).toBe('Dune: 2-Qism');

    const sleepy = getCatalogMovie('kadr-sleepyhollow');
    expect(sleepy).toBeDefined();
    expect(sleepy?.title).toBe('Uyqudagi vodiy');
    expect(sleepy?.type).toBe('series');
  });

  it('verifies that all movies in catalog have required metadata and bilingual titles', () => {
    expect(KADR_CATALOG.length).toBeGreaterThanOrEqual(10);
    for (const movie of KADR_CATALOG) {
      expect(movie.id).toBeTruthy();
      expect(movie.title).toBeTruthy();
      expect(movie.bilingualSubtitle).toBeTruthy();
      expect(movie.rating).toBeGreaterThan(0);
      expect(movie.posterBg).toBeTruthy();
      expect(movie.backdropBg).toBeTruthy();
      expect(movie.genres.length).toBeGreaterThan(0);
      expect(movie.cast.length).toBeGreaterThan(0);
    }
  });

  it('formats bilingual subtitle correctly', () => {
    const sub = getBilingualSubtitle({
      title: 'Interstellar',
      russianTitle: 'Интерстеллар',
      originalTitle: 'Interstellar',
    });
    expect(sub).toBe('Интерстеллар • Interstellar');
  });

  it('returns top 10 weekly movies in order', () => {
    const top10 = getTop10WeeklyMovies();
    expect(top10.length).toBe(10);
    expect(top10[0]?.title).toBe('Gladiator II');
    expect(top10[1]?.title).toBe('Dune: 2-Qism');
  });

  it('filters catalog movies by genre and search query', () => {
    const dramaMovies = getMoviesByGenre('Drama');
    expect(dramaMovies.length).toBeGreaterThan(0);
    expect(dramaMovies.every(m => m.genres.some(g => g.toLowerCase().includes('drama')))).toBe(true);

    const searched = filterCatalogMovies({ query: 'Oppenheimer' });
    expect(searched.length).toBe(1);
    expect(searched[0]?.title).toBe('Oppenheimer');
  });

  it('returns movies directed by Denis Villeneuve / Deni Vilnyov on KADR platform', () => {
    const movies = getMoviesByActor('Denis Villeneuve');
    expect(movies.length).toBeGreaterThan(0);
    expect(movies.some(m => m.title.includes('Dune'))).toBe(true);

    const moviesByAlias = getMoviesByActor('Deni Vilnyov');
    expect(moviesByAlias.length).toBeGreaterThan(0);
    expect(moviesByAlias.some(m => m.title.includes('Dune'))).toBe(true);
  });

  it('returns valid avatar for director', () => {
    const avatar = getDirectorAvatar('Denis Villeneuve');
    expect(avatar).toBeTruthy();
    expect(avatar).toContain('http');
  });

  it('ensures Dune 2 lead actor is Timothée Chalamet and excluded from supporting cast', () => {
    const dune = getCatalogMovie('kadr-dune2');
    expect(dune).toBeDefined();
    const lead = dune!.cast[0];
    expect(lead?.name).toBe('Timothée Chalamet');

    const supporting = dune!.cast.slice(1);
    expect(supporting.length).toBeGreaterThan(3);
    expect(supporting.some(s => s.name === 'Timothée Chalamet')).toBe(false);
    expect(supporting.some(s => s.name === 'Zendaya')).toBe(true);
  });
});
