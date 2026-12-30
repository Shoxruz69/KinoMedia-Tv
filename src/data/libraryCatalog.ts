import { LIBRARY_BOOKS } from './libraryBooks';
import { LIBRARY_MANGA } from './libraryManga';
import { LIBRARY_COMICS } from './libraryComics';
import { LibraryCategory, LibraryItem } from '../types/library';

export { LIBRARY_BOOKS } from './libraryBooks';
export { LIBRARY_MANGA } from './libraryManga';
export { LIBRARY_COMICS } from './libraryComics';

export const ALL_LIBRARY_ITEMS: LibraryItem[] = [
  ...LIBRARY_BOOKS,
  ...LIBRARY_MANGA,
  ...LIBRARY_COMICS,
];

const ITEM_BY_ID = new Map<string, LibraryItem>(
  ALL_LIBRARY_ITEMS.map(item => [item.id, item])
);

export interface LibraryPortalMeta {
  category: LibraryCategory;
  title: string;
  subtitle: string;
  countBadge: string;
  icon: 'book' | 'layers' | 'albums';
  accentTint: string;
  searchPlaceholder: string;
  unitSingular: string;
  unitPlural: string;
}

const BOOKS_PORTAL: LibraryPortalMeta = {
  category: 'books',
  title: 'Kitoblar',
  subtitle: 'Roman • Klassika • Audio',
  countBadge: `${LIBRARY_BOOKS.length}+`,
  icon: 'book',
  accentTint: '#85CED1',
  searchPlaceholder: 'Kitob, muallif yoki janr qidiring...',
  unitSingular: 'bob',
  unitPlural: 'bob',
};

export const LIBRARY_PORTALS: LibraryPortalMeta[] = [
  BOOKS_PORTAL,
  {
    category: 'manga',
    title: 'Manga',
    subtitle: 'Shonen • Seinen • Webtoon',
    countBadge: `${LIBRARY_MANGA.length}+`,
    icon: 'layers',
    accentTint: '#85CED1',
    searchPlaceholder: 'Manga, muallif yoki janr qidiring...',
    unitSingular: 'bob',
    unitPlural: 'bob',
  },
  {
    category: 'comics',
    title: 'Komikslar',
    subtitle: 'Superqahramon • Grafik roman',
    countBadge: `${LIBRARY_COMICS.length}+`,
    icon: 'albums',
    accentTint: '#85CED1',
    searchPlaceholder: 'Komiks, muallif yoki qahramon qidiring...',
    unitSingular: 'son',
    unitPlural: 'son',
  },
];

export function normalizeLibraryCategory(raw?: string): LibraryCategory {
  const val = (raw || '').toLowerCase().trim();
  if (val === 'manga') return 'manga';
  if (val === 'comics' || val === 'komikslar') return 'comics';
  return 'books';
}

export function getPortalMeta(category: LibraryCategory): LibraryPortalMeta {
  return (
    LIBRARY_PORTALS.find(p => p.category === category) ?? BOOKS_PORTAL
  );
}

export function getLibraryItemsByCategory(category: LibraryCategory): LibraryItem[] {
  if (category === 'books') return LIBRARY_BOOKS;
  if (category === 'manga') return LIBRARY_MANGA;
  return LIBRARY_COMICS;
}

export function getLibraryItemById(id?: string): LibraryItem | undefined {
  if (!id) return undefined;
  return ITEM_BY_ID.get(id);
}

export function getGenresForCategory(category: LibraryCategory): string[] {
  const items = getLibraryItemsByCategory(category);
  const counts = new Map<string, number>();
  for (const item of items) {
    for (const genre of item.genres) {
      counts.set(genre, (counts.get(genre) || 0) + 1);
    }
  }
  const sorted = Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([genre]) => genre);
  return ['Barchasi', ...sorted];
}

export function filterLibraryItems(
  category: LibraryCategory,
  query: string,
  genre: string
): LibraryItem[] {
  const items = getLibraryItemsByCategory(category);
  const normalizedQuery = query.trim().toLowerCase();
  const normalizedGenre = genre.trim();

  return items.filter(item => {
    if (normalizedGenre && normalizedGenre !== 'Barchasi') {
      if (!item.genres.includes(normalizedGenre)) {
        return false;
      }
    }
    if (!normalizedQuery) return true;

    const haystack = [
      item.title,
      item.originalTitle || '',
      item.author,
      item.artist || '',
      item.genres.join(' '),
      item.description,
    ]
      .join(' ')
      .toLowerCase();

    return haystack.includes(normalizedQuery);
  });
}
