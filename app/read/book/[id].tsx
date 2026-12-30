import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Modal,
  BackHandler,
  Platform,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { getBookItem, LIBRARY_CATALOG } from '../../../src/data/libraryCatalog';
import { useAppStore } from '../../../src/store';
import { safeBack } from '../../../src/utils/safeNavigation';
import { safeHapticNotification, safeHapticSelection, NotificationFeedbackType } from '../../../src/utils/haptics';
import {
  BOOK_THEMES,
  BookFontFamily,
  BookLineSpacing,
  BookReadMode,
  BookThemeId,
  clampFontSize,
  computeReadingPercent,
  getLineHeightMultiplier,
  paginateBookParagraphs,
} from '../../../src/utils/readerHelpers';

type BookSheet = null | 'appearance' | 'toc';

export default function BookReaderScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id?: string }>();

  const fallbackBook = useMemo(
    () => LIBRARY_CATALOG.find(item => item.type === 'book'),
    []
  );
  const book = useMemo(
    () => getBookItem(id) || (fallbackBook?.type === 'book' ? fallbackBook : undefined),
    [id, fallbackBook]
  );

  const readerPreferences = useAppStore(s => s.readerPreferences);
  const updateReaderPreferences = useAppStore(s => s.updateReaderPreferences);
  const readingProgress = useAppStore(s => s.readingProgress);
  const saveReadingProgress = useAppStore(s => s.saveReadingProgress);
  const bookBookmarks = useAppStore(s => s.bookBookmarks);
  const toggleBookBookmark = useAppStore(s => s.toggleBookBookmark);

  const savedEntry = book ? readingProgress[book.id] : undefined;
  const [chapterIndex, setChapterIndex] = useState<number>(savedEntry?.chapterIndex ?? 0);
  const [pageIndex, setPageIndex] = useState<number>(savedEntry?.pageIndex ?? 0);
  const [hudVisible, setHudVisible] = useState<boolean>(true);
  const [activeSheet, setActiveSheet] = useState<BookSheet>(null);
  const [tocTab, setTocTab] = useState<'chapters' | 'bookmarks'>('chapters');

  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);

  // Hardware back handler closes open sheets first (native only)
  useEffect(() => {
    if (Platform.OS === 'web' || !activeSheet) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      setActiveSheet(null);
      return true;
    });
    return () => sub.remove();
  }, [activeSheet]);

  const theme = BOOK_THEMES[readerPreferences.bookTheme || 'paper'];
  const fontSize = clampFontSize(readerPreferences.fontSize || 18);
  const lineSpacing: BookLineSpacing = readerPreferences.lineSpacing || 'normal';
  const fontFamily: BookFontFamily = readerPreferences.fontFamily || 'serif';
  const bookMode: BookReadMode = readerPreferences.bookMode || 'scroll';

  const safeChapterIndex = book
    ? Math.min(Math.max(0, chapterIndex), Math.max(0, book.chapters.length - 1))
    : 0;
  const currentChapter = book?.chapters[safeChapterIndex];

  const pages = useMemo(() => {
    if (!currentChapter) return [[]];
    const charsPerPage = fontSize >= 21 ? 420 : fontSize <= 15 ? 640 : 520;
    return paginateBookParagraphs(currentChapter.paragraphs, charsPerPage);
  }, [currentChapter, fontSize]);

  const safePageIndex = Math.min(Math.max(0, pageIndex), Math.max(0, pages.length - 1));
  const currentPageParagraphs = pages[safePageIndex] || [];

  const overallPercent = useMemo(() => {
    if (!book) return 0;
    return computeReadingPercent(
      safeChapterIndex,
      book.chapters.length,
      bookMode === 'paged' ? safePageIndex : pages.length - 1,
      pages.length
    );
  }, [book, safeChapterIndex, bookMode, safePageIndex, pages.length]);

  // Persist reading progress automatically
  useEffect(() => {
    if (!book) return;
    saveReadingProgress({
      itemId: book.id,
      chapterIndex: safeChapterIndex,
      pageIndex: bookMode === 'paged' ? safePageIndex : 0,
      percent: overallPercent,
    });
  }, [book, safeChapterIndex, safePageIndex, bookMode, overallPercent, saveReadingProgress]);

  const bookmarks = useMemo(
    () => (book ? bookBookmarks[book.id] || [] : []),
    [book, bookBookmarks]
  );

  const isCurrentBookmarked = useMemo(
    () =>
      bookmarks.some(
        b =>
          b.chapterIndex === safeChapterIndex &&
          b.pageIndex === (bookMode === 'paged' ? safePageIndex : 0)
      ),
    [bookmarks, safeChapterIndex, safePageIndex, bookMode]
  );

  if (!book || !currentChapter) {
    return (
      <View style={[styles.emptyScreen, { paddingTop: insets.top }]}>
        <Text style={styles.emptyScreenText}>Kitob topilmadi</Text>
        <Pressable onPress={() => safeBack(router)} style={styles.backFallbackBtn}>
          <Text style={styles.backFallbackText}>Orqaga</Text>
        </Pressable>
      </View>
    );
  }

  const textFontFamily =
    fontFamily === 'serif'
      ? Platform.select({ ios: 'Georgia', android: 'serif', default: 'Georgia, serif' })
      : Platform.select({ ios: 'System', android: 'sans-serif', default: 'system-ui, sans-serif' });

  const lineHeight = Math.round(fontSize * getLineHeightMultiplier(lineSpacing));

  const goToChapter = (nextIdx: number, targetPage = 0) => {
    if (nextIdx < 0 || nextIdx >= book.chapters.length) return;
    safeHapticSelection();
    setChapterIndex(nextIdx);
    setPageIndex(targetPage);
    scrollRef.current?.scrollTo({ y: 0, animated: true });
  };

  const handleNextPage = () => {
    if (safePageIndex < pages.length - 1) {
      safeHapticSelection();
      setPageIndex(safePageIndex + 1);
    } else if (safeChapterIndex < book.chapters.length - 1) {
      goToChapter(safeChapterIndex + 1, 0);
    }
  };

  const handlePrevPage = () => {
    if (safePageIndex > 0) {
      safeHapticSelection();
      setPageIndex(safePageIndex - 1);
    } else if (safeChapterIndex > 0) {
      goToChapter(safeChapterIndex - 1, 0);
    }
  };

  const handleToggleBookmark = () => {
    safeHapticNotification(NotificationFeedbackType.Success);
    const activePageIdx = bookMode === 'paged' ? safePageIndex : 0;
    const excerptSource =
      (bookMode === 'paged' ? currentPageParagraphs[0] : currentChapter.paragraphs[0]) ||
      currentChapter.title;
    toggleBookBookmark(book.id, {
      chapterIndex: safeChapterIndex,
      chapterTitle: currentChapter.title,
      pageIndex: activePageIdx,
      excerpt: excerptSource.slice(0, 96),
    });
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      {/* TOP FLOATING READER BAR */}
      {hudVisible && (
        <View
          style={[
            styles.topBar,
            {
              paddingTop: Math.max(insets.top, 10),
              backgroundColor: theme.surface,
              borderBottomColor: theme.border,
            },
          ]}
        >
          <Pressable
            onPress={() => safeBack(router)}
            style={styles.topIconBtn}
            accessibilityRole="button"
            accessibilityLabel="Orqaga"
          >
            <Ionicons name="arrow-back" size={22} color={theme.text} />
          </Pressable>

          <View style={styles.topTitleCol}>
            <Text style={[styles.topBookTitle, { color: theme.text }]} numberOfLines={1}>
              {book.title}
            </Text>
            <Text style={[styles.topChapterTitle, { color: theme.muted }]} numberOfLines={1}>
              {currentChapter.title}
            </Text>
          </View>

          <View style={styles.topActions}>
            <Pressable
              onPress={handleToggleBookmark}
              style={styles.topIconBtn}
              accessibilityRole="button"
              accessibilityLabel="Xatcho'p"
            >
              <Ionicons
                name={isCurrentBookmarked ? 'bookmark' : 'bookmark-outline'}
                size={21}
                color={isCurrentBookmarked ? '#F5B041' : theme.text}
              />
            </Pressable>

            <Pressable
              onPress={() => {
                safeHapticSelection();
                setActiveSheet('toc');
              }}
              style={styles.topIconBtn}
              accessibilityRole="button"
              accessibilityLabel="Mundarija"
            >
              <Ionicons name="list-outline" size={22} color={theme.text} />
            </Pressable>

            <Pressable
              onPress={() => {
                safeHapticSelection();
                setActiveSheet('appearance');
              }}
              style={[styles.aaBtn, { borderColor: theme.border }]}
              accessibilityRole="button"
              accessibilityLabel="Shrift va mavzu sozlamalari"
            >
              <Text style={[styles.aaBtnText, { color: theme.text }]}>Aa</Text>
            </Pressable>
          </View>
        </View>
      )}

      {/* READING CANVAS */}
      {bookMode === 'scroll' ? (
        <ScrollView
          ref={scrollRef}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.scrollReadingContent,
            {
              paddingTop: hudVisible ? 24 : insets.top + 28,
              paddingBottom: insets.bottom + 116,
            },
          ]}
        >
          <Pressable onPress={() => setHudVisible(v => !v)}>
            {/* Editorial Chapter Opener */}
            <View style={styles.chapterOpener}>
              <Text style={[styles.chapterKicker, { color: theme.accent }]}>
                {`${currentChapter.number}-BOB • ~${currentChapter.readMinutes} DAQIQA`}
              </Text>
              <Text
                style={[
                  styles.chapterHeading,
                  { color: theme.text, fontFamily: textFontFamily },
                ]}
              >
                {currentChapter.title}
              </Text>
              <View style={[styles.chapterRule, { backgroundColor: theme.accent }]} />
            </View>

            {/* Paragraphs */}
            <View style={styles.paragraphsWrap}>
              {currentChapter.paragraphs.map((paragraph, idx) => (
                <Text
                  key={`${currentChapter.id}-p-${idx}`}
                  style={[
                    styles.bodyParagraph,
                    {
                      color: theme.text,
                      fontSize,
                      lineHeight,
                      fontFamily: textFontFamily,
                    },
                  ]}
                >
                  {paragraph}
                </Text>
              ))}
            </View>
          </Pressable>

          {/* End-of-Chapter Navigation Card */}
          <View
            style={[
              styles.chapterEndCard,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            {safeChapterIndex < book.chapters.length - 1 ? (
              <>
                <Text style={[styles.chapterEndHint, { color: theme.muted }]}>
                  KEYINGI BOB
                </Text>
                <Text style={[styles.chapterEndTitle, { color: theme.text }]}>
                  {book.chapters[safeChapterIndex + 1]?.title}
                </Text>
                <Pressable
                  onPress={() => goToChapter(safeChapterIndex + 1, 0)}
                  style={styles.nextChapterBtn}
                  accessibilityRole="button"
                >
                  <Text style={styles.nextChapterBtnText}>Keyingi bobga o'tish</Text>
                  <Ionicons name="arrow-forward" size={16} color="#240B11" />
                </Pressable>
              </>
            ) : (
              <>
                <Ionicons name="checkmark-circle" size={32} color="#85CED1" />
                <Text style={[styles.chapterEndTitle, { color: theme.text }]}>
                  Barcha mavjud boblar o'qildi!
                </Text>
                <Pressable
                  onPress={() => safeBack(router)}
                  style={styles.nextChapterBtn}
                  accessibilityRole="button"
                >
                  <Text style={styles.nextChapterBtnText}>Kutubxonaga qaytish</Text>
                </Pressable>
              </>
            )}
          </View>
        </ScrollView>
      ) : (
        /* PAGED READING MODE */
        <View
          style={[
            styles.pagedContainer,
            {
              paddingTop: hudVisible ? 16 : insets.top + 22,
              paddingBottom: insets.bottom + 84,
            },
          ]}
        >
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.pagedInner}
          >
            {safePageIndex === 0 && (
              <View style={styles.chapterOpenerCompact}>
                <Text style={[styles.chapterKicker, { color: theme.accent }]}>
                  {`${currentChapter.number}-BOB`}
                </Text>
                <Text
                  style={[
                    styles.chapterHeadingCompact,
                    { color: theme.text, fontFamily: textFontFamily },
                  ]}
                >
                  {currentChapter.title}
                </Text>
              </View>
            )}

            <Pressable onPress={() => setHudVisible(v => !v)} style={styles.paragraphsWrap}>
              {currentPageParagraphs.map((paragraph, idx) => (
                <Text
                  key={`${currentChapter.id}-pg-${safePageIndex}-${idx}`}
                  style={[
                    styles.bodyParagraph,
                    {
                      color: theme.text,
                      fontSize,
                      lineHeight,
                      fontFamily: textFontFamily,
                    },
                  ]}
                >
                  {paragraph}
                </Text>
              ))}
            </Pressable>
          </ScrollView>

          {/* Crisp Paged Controls */}
          <View style={[styles.pagedNavBar, { borderTopColor: theme.border }]}>
            <Pressable
              onPress={handlePrevPage}
              disabled={safeChapterIndex === 0 && safePageIndex === 0}
              style={[
                styles.pageNavBtn,
                { backgroundColor: theme.surface },
                safeChapterIndex === 0 && safePageIndex === 0 && styles.disabledBtn,
              ]}
              accessibilityRole="button"
            >
              <Ionicons name="chevron-back" size={16} color={theme.text} />
              <Text style={[styles.pageNavText, { color: theme.text }]}>Oldingi</Text>
            </Pressable>

            <Text style={[styles.pageIndicatorText, { color: theme.muted }]}>
              {`Sahifa ${safePageIndex + 1} / ${pages.length}`}
            </Text>

            <Pressable
              onPress={handleNextPage}
              disabled={
                safeChapterIndex === book.chapters.length - 1 &&
                safePageIndex === pages.length - 1
              }
              style={[
                styles.pageNavBtn,
                { backgroundColor: theme.surface },
                safeChapterIndex === book.chapters.length - 1 &&
                  safePageIndex === pages.length - 1 &&
                  styles.disabledBtn,
              ]}
              accessibilityRole="button"
            >
              <Text style={[styles.pageNavText, { color: theme.text }]}>Keyingi</Text>
              <Ionicons name="chevron-forward" size={16} color={theme.text} />
            </Pressable>
          </View>
        </View>
      )}

      {/* BOTTOM PROGRESS DOCK */}
      {hudVisible && (
        <View
          style={[
            styles.bottomDock,
            {
              paddingBottom: Math.max(insets.bottom, 12),
              backgroundColor: theme.surface,
              borderTopColor: theme.border,
            },
          ]}
        >
          <View style={styles.bottomProgressRow}>
            <Text style={[styles.bottomMetaText, { color: theme.muted }]}>
              {`Bob ${safeChapterIndex + 1} / ${book.chapters.length}`}
            </Text>
            <Text style={[styles.bottomMetaPercent, { color: theme.accent }]}>
              {`${overallPercent}% o'qildi`}
            </Text>
          </View>
          <View style={[styles.bottomTrack, { backgroundColor: theme.border }]}>
            <View
              style={[
                styles.bottomFill,
                { width: `${overallPercent}%`, backgroundColor: theme.accent },
              ]}
            />
          </View>
        </View>
      )}

      {/* APPEARANCE (Aa) SETTINGS SHEET */}
      <Modal
        visible={activeSheet === 'appearance'}
        transparent
        animationType="slide"
        onRequestClose={() => setActiveSheet(null)}
      >
        <View style={styles.modalBackdrop}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setActiveSheet(null)} />
          <View
            style={[
              styles.sheetCard,
              { paddingBottom: Math.max(insets.bottom, 18) + 8 },
            ]}
          >
            <View style={styles.sheetHandle} />
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>Mutolaa sozlamalari</Text>
              <Pressable
                onPress={() => setActiveSheet(null)}
                style={styles.sheetCloseBtn}
                accessibilityRole="button"
              >
                <Ionicons name="close" size={20} color="#F6EFE4" />
              </Pressable>
            </View>

            {/* 1. Themes */}
            <Text style={styles.sheetLabel}>FON MAVZUSI</Text>
            <View style={styles.themeSwatchesRow}>
              {(['paper', 'cream', 'sepia', 'night'] as BookThemeId[]).map(tid => {
                const pal = BOOK_THEMES[tid];
                const active = readerPreferences.bookTheme === tid;
                return (
                  <Pressable
                    key={tid}
                    onPress={() => {
                      safeHapticSelection();
                      updateReaderPreferences({ bookTheme: tid });
                    }}
                    style={[styles.themeChoice, active && styles.themeChoiceActive]}
                    accessibilityRole="button"
                  >
                    <View
                      style={[
                        styles.themeCircle,
                        { backgroundColor: pal.swatch },
                        tid === 'night' && { borderColor: '#85CED1' },
                      ]}
                    >
                      {active && (
                        <Ionicons
                          name="checkmark"
                          size={16}
                          color={tid === 'night' ? '#85CED1' : '#6B1F2E'}
                        />
                      )}
                    </View>
                    <Text style={styles.themeChoiceLabel}>{pal.label}</Text>
                  </Pressable>
                );
              })}
            </View>

            {/* 2. Font Size */}
            <Text style={styles.sheetLabel}>MATN O'LCHAMI</Text>
            <View style={styles.fontSizeRow}>
              <Pressable
                onPress={() => {
                  safeHapticSelection();
                  updateReaderPreferences({ fontSize: clampFontSize(fontSize - 1) });
                }}
                style={styles.fontStepBtn}
                accessibilityRole="button"
              >
                <Text style={styles.fontStepText}>A-</Text>
              </Pressable>
              <Text style={styles.fontSizeValue}>{`${fontSize} px`}</Text>
              <Pressable
                onPress={() => {
                  safeHapticSelection();
                  updateReaderPreferences({ fontSize: clampFontSize(fontSize + 1) });
                }}
                style={styles.fontStepBtn}
                accessibilityRole="button"
              >
                <Text style={styles.fontStepText}>A+</Text>
              </Pressable>
            </View>

            {/* 3. Font Family & Read Mode */}
            <Text style={styles.sheetLabel}>SHRIFT VA REJIM</Text>
            <View style={styles.segmentRow}>
              {(
                [
                  { val: 'serif', label: 'Kitob (Serif)' },
                  { val: 'sans', label: 'Zamonaviy (Sans)' },
                ] as const
              ).map(opt => {
                const active = fontFamily === opt.val;
                return (
                  <Pressable
                    key={opt.val}
                    onPress={() => {
                      safeHapticSelection();
                      updateReaderPreferences({ fontFamily: opt.val });
                    }}
                    style={[styles.segmentBtn, active && styles.segmentBtnActive]}
                    accessibilityRole="button"
                  >
                    <Text style={[styles.segmentText, active && styles.segmentTextActive]}>
                      {opt.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <View style={styles.segmentRow}>
              {(
                [
                  { val: 'scroll', label: 'Vertikal skroll' },
                  { val: 'paged', label: 'Sahifalab' },
                ] as const
              ).map(opt => {
                const active = bookMode === opt.val;
                return (
                  <Pressable
                    key={opt.val}
                    onPress={() => {
                      safeHapticSelection();
                      updateReaderPreferences({ bookMode: opt.val });
                    }}
                    style={[styles.segmentBtn, active && styles.segmentBtnActive]}
                    accessibilityRole="button"
                  >
                    <Text style={[styles.segmentText, active && styles.segmentTextActive]}>
                      {opt.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {/* 4. Line Spacing */}
            <Text style={styles.sheetLabel}>QATOR ORALIG'I</Text>
            <View style={styles.segmentRow}>
              {(
                [
                  { val: 'compact', label: 'Zich' },
                  { val: 'normal', label: "O'rta" },
                  { val: 'relaxed', label: 'Keng' },
                ] as const
              ).map(opt => {
                const active = lineSpacing === opt.val;
                return (
                  <Pressable
                    key={opt.val}
                    onPress={() => {
                      safeHapticSelection();
                      updateReaderPreferences({ lineSpacing: opt.val });
                    }}
                    style={[styles.segmentBtn, active && styles.segmentBtnActive]}
                    accessibilityRole="button"
                  >
                    <Text style={[styles.segmentText, active && styles.segmentTextActive]}>
                      {opt.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </View>
      </Modal>

      {/* TOC & BOOKMARKS SHEET */}
      <Modal
        visible={activeSheet === 'toc'}
        transparent
        animationType="slide"
        onRequestClose={() => setActiveSheet(null)}
      >
        <View style={styles.modalBackdrop}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setActiveSheet(null)} />
          <View
            style={[
              styles.sheetCard,
              { paddingBottom: Math.max(insets.bottom, 18) + 8 },
            ]}
          >
            <View style={styles.sheetHandle} />
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>Mundarija va Xatcho'plar</Text>
              <Pressable
                onPress={() => setActiveSheet(null)}
                style={styles.sheetCloseBtn}
                accessibilityRole="button"
              >
                <Ionicons name="close" size={20} color="#F6EFE4" />
              </Pressable>
            </View>

            <View style={styles.segmentRow}>
              <Pressable
                onPress={() => setTocTab('chapters')}
                style={[styles.segmentBtn, tocTab === 'chapters' && styles.segmentBtnActive]}
                accessibilityRole="button"
              >
                <Text
                  style={[
                    styles.segmentText,
                    tocTab === 'chapters' && styles.segmentTextActive,
                  ]}
                >
                  {`Boblar (${book.chapters.length})`}
                </Text>
              </Pressable>
              <Pressable
                onPress={() => setTocTab('bookmarks')}
                style={[styles.segmentBtn, tocTab === 'bookmarks' && styles.segmentBtnActive]}
                accessibilityRole="button"
              >
                <Text
                  style={[
                    styles.segmentText,
                    tocTab === 'bookmarks' && styles.segmentTextActive,
                  ]}
                >
                  {`Xatcho'plar (${bookmarks.length})`}
                </Text>
              </Pressable>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              style={styles.tocList}
              contentContainerStyle={styles.tocListContent}
            >
              {tocTab === 'chapters' ? (
                book.chapters.map((ch, idx) => {
                  const active = idx === safeChapterIndex;
                  return (
                    <Pressable
                      key={ch.id}
                      onPress={() => {
                        goToChapter(idx, 0);
                        setActiveSheet(null);
                      }}
                      style={[styles.tocRow, active && styles.tocRowActive]}
                      accessibilityRole="button"
                    >
                      <View style={styles.flexOne}>
                        <Text style={[styles.tocRowTitle, active && styles.tocRowTitleActive]}>
                          {ch.title}
                        </Text>
                        <Text style={styles.tocRowSub}>{`~${ch.readMinutes} daqiqa o'qish`}</Text>
                      </View>
                      {active && <Ionicons name="book" size={16} color="#85CED1" />}
                    </Pressable>
                  );
                })
              ) : bookmarks.length === 0 ? (
                <View style={styles.emptyBookmarkBox}>
                  <Ionicons name="bookmark-outline" size={34} color="rgba(246, 239, 228, 0.45)" />
                  <Text style={styles.emptyBookmarkText}>
                    Hozircha xatcho'plar yo'q. Yuqoridagi xatcho'p belgisini bosib saqlang.
                  </Text>
                </View>
              ) : (
                bookmarks.map(bm => (
                  <Pressable
                    key={bm.id}
                    onPress={() => {
                      goToChapter(bm.chapterIndex, bm.pageIndex);
                      setActiveSheet(null);
                    }}
                    style={styles.tocRow}
                    accessibilityRole="button"
                  >
                    <View style={styles.flexOne}>
                      <Text style={styles.tocRowTitle}>{bm.chapterTitle}</Text>
                      <Text style={styles.tocRowSub} numberOfLines={2}>
                        {bm.excerpt}
                      </Text>
                    </View>
                    <Ionicons name="arrow-forward" size={16} color="#85CED1" />
                  </Pressable>
                ))
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  flexOne: {
    flex: 1,
  },
  emptyScreen: {
    flex: 1,
    backgroundColor: '#E6DCCB',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  emptyScreenText: {
    color: '#6B1F2E',
    fontSize: 16,
    fontWeight: '700',
  },
  backFallbackBtn: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: '#6B1F2E',
  },
  backFallbackText: {
    color: '#F6EFE4',
    fontWeight: '700',
  },

  // Top Bar
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingBottom: 10,
    borderBottomWidth: 1,
    gap: 8,
    zIndex: 20,
  },
  topIconBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topTitleCol: {
    flex: 1,
  },
  topBookTitle: {
    fontSize: 14.5,
    fontWeight: '800',
  },
  topChapterTitle: {
    fontSize: 11.5,
    fontWeight: '600',
  },
  topActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  aaBtn: {
    paddingHorizontal: 10,
    height: 34,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  aaBtnText: {
    fontSize: 14,
    fontWeight: '800',
  },

  // Scroll Reading Canvas
  scrollReadingContent: {
    paddingHorizontal: 22,
    maxWidth: 720,
    width: '100%',
    alignSelf: 'center',
  },
  chapterOpener: {
    marginBottom: 24,
    gap: 8,
  },
  chapterOpenerCompact: {
    marginBottom: 16,
    gap: 4,
  },
  chapterKicker: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.2,
  },
  chapterHeading: {
    fontSize: 25,
    fontWeight: '800',
    lineHeight: 33,
  },
  chapterHeadingCompact: {
    fontSize: 20,
    fontWeight: '800',
    lineHeight: 27,
  },
  chapterRule: {
    width: 44,
    height: 3,
    borderRadius: 2,
    marginTop: 4,
    opacity: 0.75,
  },
  paragraphsWrap: {
    gap: 16,
  },
  bodyParagraph: {
    textAlign: 'left',
  },

  // End-of-chapter card
  chapterEndCard: {
    marginTop: 34,
    padding: 20,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    gap: 8,
  },
  chapterEndHint: {
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 1,
  },
  chapterEndTitle: {
    fontSize: 16,
    fontWeight: '800',
    textAlign: 'center',
  },
  nextChapterBtn: {
    marginTop: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 12,
    backgroundColor: '#85CED1',
  },
  nextChapterBtnText: {
    color: '#240B11',
    fontSize: 13.5,
    fontWeight: '800',
  },

  // Paged Reading Mode
  pagedContainer: {
    flex: 1,
    maxWidth: 720,
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: 22,
  },
  pagedInner: {
    paddingBottom: 20,
  },
  pagedNavBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderTopWidth: 1,
  },
  pageNavBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  disabledBtn: {
    opacity: 0.35,
  },
  pageNavText: {
    fontSize: 13,
    fontWeight: '700',
  },
  pageIndicatorText: {
    fontSize: 12.5,
    fontWeight: '700',
  },

  // Bottom Progress Dock
  bottomDock: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 18,
    paddingTop: 10,
    borderTopWidth: 1,
    gap: 7,
  },
  bottomProgressRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  bottomMetaText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  bottomMetaPercent: {
    fontSize: 11.5,
    fontWeight: '800',
  },
  bottomTrack: {
    height: 4,
    borderRadius: 999,
    overflow: 'hidden',
  },
  bottomFill: {
    height: '100%',
    borderRadius: 999,
  },

  // Bottom Sheets (Editorial Burgundy)
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(36, 11, 17, 0.65)',
    justifyContent: 'flex-end',
  },
  sheetCard: {
    backgroundColor: '#6B1F2E',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderWidth: 1,
    borderBottomWidth: 0,
    borderColor: 'rgba(133, 206, 209, 0.28)',
    paddingHorizontal: 18,
    paddingTop: 10,
    gap: 12,
    maxHeight: '82%',
  },
  sheetHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(246, 239, 228, 0.30)',
    alignSelf: 'center',
    marginBottom: 4,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sheetTitle: {
    color: '#F6EFE4',
    fontSize: 17.5,
    fontWeight: '800',
  },
  sheetCloseBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#541622',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetLabel: {
    color: '#85CED1',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
    marginTop: 4,
  },

  // Theme swatches
  themeSwatchesRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  themeChoice: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: 14,
    backgroundColor: '#541622',
    borderWidth: 1,
    borderColor: 'rgba(246, 239, 228, 0.12)',
    gap: 6,
  },
  themeChoiceActive: {
    borderColor: '#85CED1',
  },
  themeCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1.5,
    borderColor: 'rgba(107, 31, 46, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  themeChoiceLabel: {
    color: '#F6EFE4',
    fontSize: 11,
    fontWeight: '700',
  },

  // Font Stepper
  fontSizeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#541622',
    borderRadius: 14,
    padding: 6,
  },
  fontStepBtn: {
    width: 64,
    height: 38,
    borderRadius: 10,
    backgroundColor: '#6B1F2E',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fontStepText: {
    color: '#F6EFE4',
    fontSize: 15,
    fontWeight: '800',
  },
  fontSizeValue: {
    color: '#85CED1',
    fontSize: 15,
    fontWeight: '800',
  },

  // Segmented controls
  segmentRow: {
    flexDirection: 'row',
    gap: 8,
  },
  segmentBtn: {
    flex: 1,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#541622',
    borderWidth: 1,
    borderColor: 'rgba(246, 239, 228, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentBtnActive: {
    backgroundColor: '#85CED1',
    borderColor: '#85CED1',
  },
  segmentText: {
    color: '#F6EFE4',
    fontSize: 12.5,
    fontWeight: '700',
  },
  segmentTextActive: {
    color: '#240B11',
    fontWeight: '800',
  },

  // TOC list
  tocList: {
    maxHeight: 340,
  },
  tocListContent: {
    gap: 8,
    paddingBottom: 6,
  },
  tocRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 13,
    borderRadius: 14,
    backgroundColor: '#541622',
    borderWidth: 1,
    borderColor: 'rgba(246, 239, 228, 0.10)',
  },
  tocRowActive: {
    borderColor: '#85CED1',
    backgroundColor: 'rgba(133, 206, 209, 0.16)',
  },
  tocRowTitle: {
    color: '#F6EFE4',
    fontSize: 14,
    fontWeight: '700',
  },
  tocRowTitleActive: {
    color: '#85CED1',
  },
  tocRowSub: {
    color: '#E6DCCB',
    fontSize: 12,
    marginTop: 2,
  },
  emptyBookmarkBox: {
    alignItems: 'center',
    paddingVertical: 28,
    paddingHorizontal: 14,
    gap: 10,
  },
  emptyBookmarkText: {
    color: '#E6DCCB',
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 19,
  },
});
