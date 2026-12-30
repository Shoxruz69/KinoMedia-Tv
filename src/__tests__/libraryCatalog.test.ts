jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn().mockResolvedValue(null),
  setItemAsync: jest.fn().mockResolvedValue(undefined),
  deleteItemAsync: jest.fn().mockResolvedValue(undefined),
}));

jest.mock('expo-constants', () => ({
  default: {
    expoConfig: null,
  },
}));

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn().mockResolvedValue(null),
  setItem: jest.fn().mockResolvedValue(undefined),
  removeItem: jest.fn().mockResolvedValue(undefined),
}));

import {
  ALL_LIBRARY_ITEMS,
  LIBRARY_BOOKS,
  LIBRARY_MANGA,
  LIBRARY_COMICS,
  LIBRARY_PORTALS,
  filterLibraryItems,
  getGenresForCategory,
  getLibraryItemById,
  normalizeLibraryCategory,
} from '../data/libraryCatalog';
import { splitPublicDomainTextIntoChapters } from '../api/librarySources';
import { useAppStore } from '../store';

describe('Library Catalog (Variant #3 — 150+ Real Works)', () => {
  it('provides at least 50 real entries in each category (150+ total)', () => {
    expect(LIBRARY_BOOKS.length).toBeGreaterThanOrEqual(50);
    expect(LIBRARY_MANGA.length).toBeGreaterThanOrEqual(50);
    expect(LIBRARY_COMICS.length).toBeGreaterThanOrEqual(50);
    expect(ALL_LIBRARY_ITEMS.length).toBeGreaterThanOrEqual(150);
    expect(LIBRARY_PORTALS).toHaveLength(3);
  });

  it('has unique IDs, no placeholder titles/text, and readable chapters/pages for every item', () => {
    const ids = new Set<string>();
    const placeholderPattern = /^(book|manga|comic)\s*\d+$|lorem ipsum/i;

    for (const item of ALL_LIBRARY_ITEMS) {
      expect(ids.has(item.id)).toBe(false);
      ids.add(item.id);

      expect(item.title.trim().length).toBeGreaterThan(1);
      expect(placeholderPattern.test(item.title)).toBe(false);
      expect(placeholderPattern.test(item.description)).toBe(false);
      expect(item.author.trim().length).toBeGreaterThan(1);
      expect(item.genres.length).toBeGreaterThan(0);
      expect(item.coverUrl).toMatch(/^https?:\/\//);

      if (item.category === 'books') {
        expect(item.bookChapters && item.bookChapters.length).toBeGreaterThanOrEqual(4);
        for (const ch of item.bookChapters || []) {
          expect(ch.paragraphs.length).toBeGreaterThanOrEqual(3);
          for (const p of ch.paragraphs) {
            expect(placeholderPattern.test(p)).toBe(false);
          }
        }
      } else {
        expect(item.visualChapters && item.visualChapters.length).toBeGreaterThanOrEqual(2);
        for (const ch of item.visualChapters || []) {
          expect(ch.pages.length).toBeGreaterThanOrEqual(4);
          for (const page of ch.pages) {
            expect(page.imageUrl).toMatch(/^https?:\/\//);
          }
        }
      }
    }
  });

  it('includes iconic Uzbek and world classics, manga, and comics with expected reading directions', () => {
    const otkan = getLibraryItemById('book-otkan-kunlar');
    const dune = getLibraryItemById('book-dune');
    const sherlock = getLibraryItemById('book-sherlock-holmes');
    const onePiece = getLibraryItemById('manga-one-piece');
    const watchmen = getLibraryItemById('comic-watchmen');

    expect(otkan?.author).toBe('Abdulla Qodiriy');
    expect(dune?.author).toBe('Frank Herbert');
    expect(sherlock?.gutenbergId).toBe(1661);
    expect(onePiece?.readingDirection).toBe('rtl');
    expect(watchmen?.readingDirection).toBe('ltr');
  });

  it('filters items by query and genre accurately', () => {
    expect(normalizeLibraryCategory('manga')).toBe('manga');
    expect(normalizeLibraryCategory('comics')).toBe('comics');
    expect(normalizeLibraryCategory('unknown')).toBe('books');

    const bookGenres = getGenresForCategory('books');
    expect(bookGenres[0]).toBe('Barchasi');
    expect(bookGenres).toContain('Klassika');

    const qodiriy = filterLibraryItems('books', 'Qodiriy', 'Barchasi');
    expect(qodiriy.map(b => b.id)).toContain('book-otkan-kunlar');
    expect(qodiriy.map(b => b.id)).toContain('book-mehrobdan-chayon');

    const batmanComics = filterLibraryItems('comics', 'Batman', 'Superqahramon');
    expect(batmanComics.length).toBeGreaterThanOrEqual(4);
  });

  it('splits public-domain Gutendex plain text into clean reading chapters', () => {
    const sampleRaw = [
      'Project Gutenberg Header',
      '*** START OF THE PROJECT GUTENBERG EBOOK TEST ***',
      '',
      'First literary paragraph with enough characters to be kept cleanly in the chapter output.',
      '',
      'Second literary paragraph describing the foggy streets of London and a mysterious letter.',
      '',
      'Third literary paragraph continuing the investigation across Baker Street at midnight.',
      '',
      'Fourth literary paragraph concluding the opening mystery with sharp deductive insight.',
      '',
      '*** END OF THE PROJECT GUTENBERG EBOOK TEST ***',
    ].join('\n');

    const chapters = splitPublicDomainTextIntoChapters(sampleRaw, 'book-sherlock-holmes');
    expect(chapters.length).toBe(1);
    expect(chapters[0]?.paragraphs).toHaveLength(4);
  });

  it('persists reading progress, bookmarks, and reader preferences in store', () => {
    const store = useAppStore.getState();
    store.clearReadingProgress();

    store.saveReadingProgress({
      itemId: 'book-otkan-kunlar',
      category: 'books',
      chapterIndex: 1,
      chapterTitle: '2-Bob: Ilk sinov va burilish nuqtasi',
      pageIndex: 0,
      scrollOffset: 340,
      percent: 42,
    });

    const saved = useAppStore.getState().readingProgress['book-otkan-kunlar'];
    expect(saved).toBeDefined();
    expect(saved?.percent).toBe(42);
    expect(saved?.scrollOffset).toBe(340);

    store.toggleLibraryBookmark('manga-berserk');
    expect(useAppStore.getState().libraryBookmarks).toContain('manga-berserk');
    store.toggleLibraryBookmark('manga-berserk');
    expect(useAppStore.getState().libraryBookmarks).not.toContain('manga-berserk');

    store.updateReaderPreferences({
      bookTheme: 'sepia',
      fontSize: 22,
      lineHeightMode: 'wide',
      fontFamily: 'sans',
      panelMode: 'paged',
      dimLevel: 0.2,
    });
    const prefs = useAppStore.getState().readerPreferences;
    expect(prefs.bookTheme).toBe('sepia');
    expect(prefs.fontSize).toBe(22);
    expect(prefs.lineHeightMode).toBe('wide');
    expect(prefs.panelMode).toBe('paged');
    expect(prefs.dimLevel).toBe(0.2);

    store.clearReadingProgress('book-otkan-kunlar');
    expect(useAppStore.getState().readingProgress['book-otkan-kunlar']).toBeUndefined();
  });
});
