export type ComicReadDirection = 'webtoon' | 'rtl' | 'ltr';
export type BookThemeId = 'paper' | 'cream' | 'sepia' | 'night';
export type BookLineSpacing = 'compact' | 'normal' | 'relaxed';
export type BookFontFamily = 'serif' | 'sans';
export type BookReadMode = 'scroll' | 'paged';
export type ComicBgTheme = 'dark' | 'burgundy' | 'cream';

export interface BookThemePalette {
  id: BookThemeId;
  label: string;
  bg: string;
  surface: string;
  text: string;
  muted: string;
  accent: string;
  border: string;
  swatch: string;
}

export const BOOK_THEMES: Record<BookThemeId, BookThemePalette> = {
  paper: {
    id: 'paper',
    label: "Qog'oz",
    bg: '#F6EFE4',
    surface: '#EDE3D2',
    text: '#240B11',
    muted: '#6B1F2E',
    accent: '#6B1F2E',
    border: 'rgba(107, 31, 46, 0.16)',
    swatch: '#F6EFE4',
  },
  cream: {
    id: 'cream',
    label: 'Editorial',
    bg: '#E6DCCB',
    surface: '#DDD0BC',
    text: '#240B11',
    muted: '#541622',
    accent: '#6B1F2E',
    border: 'rgba(107, 31, 46, 0.22)',
    swatch: '#E6DCCB',
  },
  sepia: {
    id: 'sepia',
    label: 'Sepia',
    bg: '#F2E5C6',
    surface: '#E6D4AC',
    text: '#362415',
    muted: '#6E4F32',
    accent: '#8B4513',
    border: 'rgba(110, 79, 50, 0.22)',
    swatch: '#F2E5C6',
  },
  night: {
    id: 'night',
    label: 'Tungi',
    bg: '#121015',
    surface: '#1D1922',
    text: '#F2ECE4',
    muted: '#B5A8B8',
    accent: '#85CED1',
    border: 'rgba(133, 206, 209, 0.22)',
    swatch: '#121015',
  },
};

export function clampFontSize(size: number): number {
  if (!Number.isFinite(size)) return 18;
  return Math.min(26, Math.max(14, Math.round(size)));
}

export function getLineHeightMultiplier(spacing: BookLineSpacing): number {
  if (spacing === 'compact') return 1.45;
  if (spacing === 'relaxed') return 1.88;
  return 1.65;
}

/**
 * Splits chapter paragraphs into comfortable pages for Paged Book Reading Mode.
 */
export function paginateBookParagraphs(
  paragraphs: string[],
  maxCharsPerPage = 520
): string[][] {
  if (paragraphs.length === 0) return [[]];
  const limit = Math.max(200, maxCharsPerPage);
  const pages: string[][] = [];
  let current: string[] = [];
  let currentLen = 0;

  for (const para of paragraphs) {
    const trimmed = para.trim();
    if (!trimmed) continue;
    if (current.length > 0 && currentLen + trimmed.length > limit) {
      pages.push(current);
      current = [trimmed];
      currentLen = trimmed.length;
    } else {
      current.push(trimmed);
      currentLen += trimmed.length;
    }
  }

  if (current.length > 0) {
    pages.push(current);
  }
  return pages.length > 0 ? pages : [[]];
}

/**
 * Computes next/prev page index taking Manga RTL vs Comic LTR tap zones into account.
 */
export function resolveTapZoneDelta(
  zone: 'left' | 'right',
  direction: ComicReadDirection
): -1 | 1 {
  if (direction === 'rtl') {
    // Manga RTL: tapping left moves FORWARD to next page, tapping right goes BACK
    return zone === 'left' ? 1 : -1;
  }
  // Comic LTR (or fallback): tapping right moves FORWARD, tapping left goes BACK
  return zone === 'right' ? 1 : -1;
}

export function computeReadingPercent(
  chapterIndex: number,
  totalChapters: number,
  pageIndex: number,
  totalPagesInChapter: number
): number {
  if (totalChapters <= 0) return 0;
  const safeChapters = Math.max(1, totalChapters);
  const safePages = Math.max(1, totalPagesInChapter);
  const safeChapterIdx = Math.min(safeChapters - 1, Math.max(0, chapterIndex));
  const safePageIdx = Math.min(safePages - 1, Math.max(0, pageIndex));

  const chapterProgress = (safePageIdx + 1) / safePages;
  const overall = (safeChapterIdx + chapterProgress) / safeChapters;
  return Math.min(100, Math.max(1, Math.round(overall * 100)));
}
