export type LibraryCategory = 'books' | 'manga' | 'comics';

export type BookReaderTheme = 'paper' | 'sepia' | 'night' | 'amoled';
export type BookLineHeightMode = 'compact' | 'comfortable' | 'wide';
export type BookFontFamilyMode = 'serif' | 'sans';
export type PanelReadingMode = 'vertical' | 'paged';
export type PanelDirection = 'rtl' | 'ltr';

export interface BookChapter {
  id: string;
  number: number;
  title: string;
  paragraphs: string[];
  estimatedMinutes: number;
}

export interface ComicPanelPage {
  id: string;
  pageNumber: number;
  imageUrl: string;
  sceneLabel: string;
  narration?: string;
  dialogue?: {
    speaker: string;
    line: string;
    align?: 'left' | 'right';
  }[];
  sfx?: string;
  aspectRatio?: number;
}

export interface VisualChapter {
  id: string;
  number: number;
  title: string;
  pagesCount: number;
  pages: ComicPanelPage[];
}

export interface LibraryItem {
  id: string;
  category: LibraryCategory;
  title: string;
  originalTitle?: string;
  author: string;
  artist?: string;
  year: number;
  rating: number;
  genres: string[];
  description: string;
  coverUrl: string;
  coverPalette: readonly [string, string];
  language: string;
  totalChapters: number;
  totalPages: number;
  readingDirection: PanelDirection;
  statusLabel: string;
  gutenbergId?: number;
  mangadexQuery?: string;
  archiveQuery?: string;
  hasAudio?: boolean;
  /** Book chapters (populated for category === 'books') */
  bookChapters?: BookChapter[];
  /** Visual chapters (populated for category === 'manga' | 'comics') */
  visualChapters?: VisualChapter[];
}

export interface ReadingProgressEntry {
  itemId: string;
  category: LibraryCategory;
  chapterIndex: number;
  chapterTitle: string;
  pageIndex: number;
  scrollOffset: number;
  percent: number;
  updatedAt: number;
}

export interface ReaderPreferences {
  bookTheme: BookReaderTheme;
  fontSize: number;
  lineHeightMode: BookLineHeightMode;
  fontFamily: BookFontFamilyMode;
  panelMode: PanelReadingMode;
  mangaDirection: PanelDirection;
  comicsDirection: PanelDirection;
  dimLevel: number;
}
