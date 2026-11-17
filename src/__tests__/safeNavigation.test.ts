import {
  canNavigate,
  resetNavLock,
  safeNavigate,
  safeBack,
} from '../utils/safeNavigation';
import {
  getMoviesByCategory,
  getCategoryTitle,
  KADR_CATALOG,
} from '../data/kadrCatalog';

describe('safeNavigation utility', () => {
  beforeEach(() => {
    resetNavLock();
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('allows initial navigation call', () => {
    expect(canNavigate('movie:kadr-gladiator2')).toBe(true);
  });

  it('blocks duplicate navigation within cooldown window', () => {
    expect(canNavigate('movie:kadr-gladiator2', 500)).toBe(true);
    // Immediate repeat call with same signature must be blocked
    expect(canNavigate('movie:kadr-gladiator2', 500)).toBe(false);
    expect(canNavigate('movie:kadr-gladiator2', 500)).toBe(false);
  });

  it('allows navigation to a different target even within cooldown', () => {
    expect(canNavigate('movie:kadr-gladiator2', 500)).toBe(true);
    expect(canNavigate('movie:kadr-dune2', 500)).toBe(true);
  });

  it('allows navigation with same signature once cooldown expires', () => {
    expect(canNavigate('movie:kadr-gladiator2', 500)).toBe(true);
    expect(canNavigate('movie:kadr-gladiator2', 500)).toBe(false);

    // Fast-forward 501ms
    jest.advanceTimersByTime(501);

    expect(canNavigate('movie:kadr-gladiator2', 500)).toBe(true);
  });

  it('resetNavLock resets state immediately', () => {
    expect(canNavigate('movie:kadr-gladiator2', 500)).toBe(true);
    expect(canNavigate('movie:kadr-gladiator2', 500)).toBe(false);

    resetNavLock();

    expect(canNavigate('movie:kadr-gladiator2', 500)).toBe(true);
  });

  it('safeNavigate calls router.push only once during cooldown', () => {
    const router = {
      push: jest.fn(),
      replace: jest.fn(),
      back: jest.fn(),
      canGoBack: () => true,
    };

    const first = safeNavigate(router, { pathname: '/movie/[id]', params: { id: 'kadr-dune2' } });
    const second = safeNavigate(router, { pathname: '/movie/[id]', params: { id: 'kadr-dune2' } });

    expect(first).toBe(true);
    expect(second).toBe(false);
    expect(router.push).toHaveBeenCalledTimes(1);
  });

  it('safeBack pops once and avoids duplicate pops on double tap', () => {
    const router = {
      push: jest.fn(),
      replace: jest.fn(),
      back: jest.fn(),
      canGoBack: jest.fn(() => true),
    };

    const b1 = safeBack(router, '/(tabs)', 350);
    const b2 = safeBack(router, '/(tabs)', 350);

    expect(b1).toBe(true);
    expect(b2).toBe(false);
    expect(router.back).toHaveBeenCalledTimes(1);
  });

  it('safeBack replaces with fallback when canGoBack is false', () => {
    const router = {
      push: jest.fn(),
      replace: jest.fn(),
      back: jest.fn(),
      canGoBack: jest.fn(() => false),
    };

    safeBack(router, '/(tabs)', 350);
    expect(router.replace).toHaveBeenCalledWith('/(tabs)');
    expect(router.back).not.toHaveBeenCalled();
  });
});

describe('Category movies helper (getMoviesByCategory & getCategoryTitle)', () => {
  it('returns proper Uzbek titles for all standard category keys', () => {
    expect(getCategoryTitle('trending')).toBe('Hozir trendda');
    expect(getCategoryTitle('hozir-trendda')).toBe('Hozir trendda');
    expect(getCategoryTitle('new-releases')).toBe('Yangi premyeralar');
    expect(getCategoryTitle('yangi-premyeralar')).toBe('Yangi premyeralar');
    expect(getCategoryTitle('top-rated')).toBe('Yuqori reytingli durdonalar');
    expect(getCategoryTitle('yuqori-reytingli')).toBe('Yuqori reytingli durdonalar');
    expect(getCategoryTitle('kids')).toBe('Bolalar uchun');
    expect(getCategoryTitle('bolalar-uchun')).toBe('Bolalar uchun');
    expect(getCategoryTitle('continue-watching')).toBe('Davom ettirish');
    expect(getCategoryTitle('davom-ettirish')).toBe('Davom ettirish');
    expect(getCategoryTitle('similar')).toBe("O'xshash kinolar");
    expect(getCategoryTitle('oxshash-kinolar')).toBe("O'xshash kinolar");
  });

  it('respects custom fallback title when provided', () => {
    expect(getCategoryTitle('custom-section', 'Maxsus to‘plam')).toBe('Maxsus to‘plam');
  });

  it('returns trending movies sorted by rating/popularity', () => {
    const trending = getMoviesByCategory('trending');
    expect(trending.length).toBeGreaterThanOrEqual(KADR_CATALOG.length);
    // Highest rated should be first
    expect(trending[0]?.rating).toBeGreaterThanOrEqual(trending[trending.length - 1]?.rating ?? 0);
  });

  it('returns new releases sorted by year', () => {
    const newReleases = getMoviesByCategory('new-releases');
    expect(newReleases.length).toBeGreaterThan(0);
    expect(newReleases[0]?.year).toBeGreaterThanOrEqual(2023);
  });

  it('returns kids/animation movies', () => {
    const kids = getMoviesByCategory('kids');
    expect(kids.length).toBeGreaterThan(0);
    const hasAnimation = kids.some(m =>
      m.genres.some(g => g.toLowerCase().includes('anim') || g.toLowerCase().includes('oilaviy'))
    );
    expect(hasAnimation).toBe(true);
  });

  it('returns continue-watching movies', () => {
    const cw = getMoviesByCategory('continue-watching');
    expect(cw.length).toBeGreaterThanOrEqual(4);
    expect(cw.some(m => m.id === 'kadr-dune2')).toBe(true);
  });

  it('returns similar movies excluding current movie', () => {
    const similar = getMoviesByCategory('similar', 'kadr-gladiator2');
    expect(similar.length).toBeGreaterThan(0);
    expect(similar.some(m => m.id === 'kadr-gladiator2')).toBe(false);
  });

  describe('3-Column Category Grid Sizing Math', () => {
    it('calculates equal width cards for standard mobile screen widths', () => {
      const screenWidth = 390;
      const horizontalPad = 12;
      const gap = 8;
      const cardWidth = Math.floor((screenWidth - horizontalPad * 2 - gap * 2) / 3);
      const cardHeight = Math.round(cardWidth * 1.52);

      const totalRowWidth = cardWidth * 3 + gap * 2;
      expect(totalRowWidth).toBeLessThanOrEqual(screenWidth - horizontalPad * 2);
      expect(cardWidth).toBe(116);
      expect(cardHeight).toBe(176);
    });

    it('guarantees 3 cards fit in compact mobile width (360px)', () => {
      const screenWidth = 360;
      const horizontalPad = 12;
      const gap = 8;
      const cardWidth = Math.floor((screenWidth - horizontalPad * 2 - gap * 2) / 3);

      const totalRowWidth = cardWidth * 3 + gap * 2;
      expect(totalRowWidth).toBeLessThanOrEqual(screenWidth - horizontalPad * 2);
      expect(cardWidth).toBe(106);
    });
  });
});
