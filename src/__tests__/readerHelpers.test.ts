import {
  BOOK_THEMES,
  clampFontSize,
  computeReadingPercent,
  getLineHeightMultiplier,
  paginateBookParagraphs,
  resolveTapZoneDelta,
} from '../utils/readerHelpers';

describe('Book, Manga & Comic Reader Helpers', () => {
  test('clamps font size cleanly within readable bounds', () => {
    expect(clampFontSize(10)).toBe(14);
    expect(clampFontSize(18)).toBe(18);
    expect(clampFontSize(40)).toBe(26);
    expect(clampFontSize(Number.NaN)).toBe(18);
  });

  test('returns line height multipliers for compact, normal, and relaxed spacing', () => {
    expect(getLineHeightMultiplier('compact')).toBeLessThan(getLineHeightMultiplier('normal'));
    expect(getLineHeightMultiplier('normal')).toBeLessThan(getLineHeightMultiplier('relaxed'));
  });

  test('paginates book paragraphs into balanced non-empty pages', () => {
    const paragraphs = [
      'A'.repeat(220),
      'B'.repeat(220),
      'C'.repeat(220),
      'D'.repeat(220),
    ];
    const pages = paginateBookParagraphs(paragraphs, 450);
    expect(pages.length).toBe(2);
    expect(pages[0]).toHaveLength(2);
    expect(pages[1]).toHaveLength(2);
    expect(paginateBookParagraphs([])).toEqual([[]]);
  });

  test('resolves tap zone direction properly for Manga RTL vs Comic LTR', () => {
    // Manga RTL: tap left -> forward (+1), tap right -> backward (-1)
    expect(resolveTapZoneDelta('left', 'rtl')).toBe(1);
    expect(resolveTapZoneDelta('right', 'rtl')).toBe(-1);

    // Comic LTR: tap right -> forward (+1), tap left -> backward (-1)
    expect(resolveTapZoneDelta('right', 'ltr')).toBe(1);
    expect(resolveTapZoneDelta('left', 'ltr')).toBe(-1);
  });

  test('computes overall reading percentage accurately across chapters and pages', () => {
    expect(computeReadingPercent(0, 4, 0, 2)).toBe(13);
    expect(computeReadingPercent(1, 2, 1, 2)).toBe(100);
    expect(computeReadingPercent(0, 0, 0, 1)).toBe(0);
  });

  test('exposes all 4 eye-comfort editorial book themes', () => {
    expect(Object.keys(BOOK_THEMES)).toEqual(['paper', 'cream', 'sepia', 'night']);
    expect(BOOK_THEMES.paper.bg).toBe('#F6EFE4');
    expect(BOOK_THEMES.night.bg).toBe('#121015');
  });
});
