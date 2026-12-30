import { BookChapter, ComicPanelPage, LibraryItem } from '../types/library';

const FETCH_TIMEOUT_MS = 5500;
const gutendexCache = new Map<number, BookChapter[]>();
const mangadexCache = new Map<string, ComicPanelPage[]>();

async function fetchWithTimeout(url: string, timeoutMs = FETCH_TIMEOUT_MS): Promise<Response> {
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
  try {
    return await fetch(url, {
      signal: controller?.signal,
      headers: {
        Accept: 'application/json, text/plain;q=0.9',
      },
    });
  } finally {
    if (timer) clearTimeout(timer);
  }
}

/**
 * Splits raw Gutenberg plain text into clean, comfortable reading chapters.
 * Strips header/footer boilerplate and chunks cleanly into readable paragraphs.
 */
export function splitPublicDomainTextIntoChapters(
  rawText: string,
  bookId: string,
  maxChapters = 6
): BookChapter[] {
  const normalized = rawText.replace(/\r\n/g, '\n');
  const startMarker = /\*\*\*\s*START OF (?:THE|THIS) PROJECT GUTENBERG EBOOK[\s\S]*?\*\*\*/i;
  const endMarker = /\*\*\*\s*END OF (?:THE|THIS) PROJECT GUTENBERG EBOOK[\s\S]*/i;

  let body = normalized;
  const startMatch = body.match(startMarker);
  if (startMatch && typeof startMatch.index === 'number') {
    body = body.slice(startMatch.index + startMatch[0].length);
  }
  body = body.replace(endMarker, '').trim();

  const rawParagraphs = body
    .split(/\n{2,}/)
    .map(p => p.replace(/\s+/g, ' ').trim())
    .filter(p => p.length >= 40 && !/^\[Illustration/i.test(p));

  if (rawParagraphs.length < 4) return [];

  const paragraphsPerChapter = 8;
  const chapters: BookChapter[] = [];
  for (let i = 0; i < maxChapters; i++) {
    const slice = rawParagraphs.slice(
      i * paragraphsPerChapter,
      (i + 1) * paragraphsPerChapter
    );
    if (slice.length === 0) break;
    chapters.push({
      id: `${bookId}-gutenberg-ch-${i + 1}`,
      number: i + 1,
      title: `${i + 1}-Bob (Gutendex Original)`,
      paragraphs: slice,
      estimatedMinutes: Math.max(4, Math.round(slice.join(' ').split(' ').length / 180)),
    });
  }

  return chapters;
}

/**
 * Fetches live public-domain full text via Gutendex API (https://gutendex.com/books/{id}).
 * Always falls back cleanly to null so local offline Uzbek/classic chapters stay uninterrupted.
 */
export async function fetchGutendexBookChapters(
  item: LibraryItem
): Promise<BookChapter[] | null> {
  if (!item.gutenbergId) return null;
  const cached = gutendexCache.get(item.gutenbergId);
  if (cached) return cached;

  try {
    const metaRes = await fetchWithTimeout(
      `https://gutendex.com/books/${item.gutenbergId}`
    );
    if (!metaRes.ok) return null;
    const meta = (await metaRes.json()) as { formats?: Record<string, string> };
    const formats = meta.formats || {};
    const textUrl =
      formats['text/plain; charset=utf-8'] ||
      formats['text/plain; charset=us-ascii'] ||
      formats['text/plain'];

    if (!textUrl) return null;

    const textRes = await fetchWithTimeout(textUrl, 6500);
    if (!textRes.ok) return null;
    const raw = await textRes.text();
    const chapters = splitPublicDomainTextIntoChapters(raw, item.id);
    if (chapters.length === 0) return null;

    gutendexCache.set(item.gutenbergId, chapters);
    return chapters;
  } catch {
    return null;
  }
}

/**
 * Optionally fetches live MangaDex chapter pages via MangaDex public API (https://api.mangadex.org).
 * Gracefully returns null if rate-limited, region-blocked, or offline — reader falls back to local curated panels.
 */
export async function fetchMangaDexLivePages(
  item: LibraryItem
): Promise<ComicPanelPage[] | null> {
  if (item.category !== 'manga' || !item.mangadexQuery) return null;
  const cacheKey = item.id;
  const cached = mangadexCache.get(cacheKey);
  if (cached) return cached;

  try {
    const searchUrl = `https://api.mangadex.org/manga?title=${encodeURIComponent(
      item.mangadexQuery
    )}&limit=1&contentRating[]=safe&contentRating[]=suggestive`;
    const searchRes = await fetchWithTimeout(searchUrl);
    if (!searchRes.ok) return null;
    const searchJson = (await searchRes.json()) as { data?: Array<{ id: string }> };
    const mangaId = searchJson.data?.[0]?.id;
    if (!mangaId) return null;

    const feedUrl = `https://api.mangadex.org/manga/${mangaId}/feed?translatedLanguage[]=en&order[chapter]=asc&limit=1`;
    const feedRes = await fetchWithTimeout(feedUrl);
    if (!feedRes.ok) return null;
    const feedJson = (await feedRes.json()) as {
      data?: Array<{ id: string; attributes?: { pages?: number } }>;
    };
    const chapterId = feedJson.data?.[0]?.id;
    if (!chapterId) return null;

    const atHomeRes = await fetchWithTimeout(
      `https://api.mangadex.org/at-home/server/${chapterId}`
    );
    if (!atHomeRes.ok) return null;
    const atHomeJson = (await atHomeRes.json()) as {
      baseUrl?: string;
      chapter?: { hash?: string; dataSaver?: string[]; data?: string[] };
    };
    const baseUrl = atHomeJson.baseUrl;
    const hash = atHomeJson.chapter?.hash;
    const files = atHomeJson.chapter?.dataSaver?.length
      ? atHomeJson.chapter.dataSaver
      : atHomeJson.chapter?.data;
    const qualityPath = atHomeJson.chapter?.dataSaver?.length ? 'data-saver' : 'data';

    if (!baseUrl || !hash || !files || files.length === 0) return null;

    const pages: ComicPanelPage[] = files.slice(0, 18).map((file, idx) => ({
      id: `${item.id}-md-${idx + 1}`,
      pageNumber: idx + 1,
      imageUrl: `${baseUrl}/${qualityPath}/${hash}/${file}`,
      sceneLabel: `MANGADEX • SAHIFA ${idx + 1}`,
      aspectRatio: 0.7,
    }));

    mangadexCache.set(cacheKey, pages);
    return pages;
  } catch {
    return null;
  }
}
