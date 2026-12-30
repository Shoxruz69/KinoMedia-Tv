import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  FlatList,
  Pressable,
  Modal,
  Platform,
  BackHandler,
  NativeSyntheticEvent,
  NativeScrollEvent,
  ActivityIndicator,
  useWindowDimensions,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import {
  BookChapter,
  BookFontFamilyMode,
  BookLineHeightMode,
  BookReaderTheme,
  LibraryItem,
} from '../types/library';
import { fetchGutendexBookChapters } from '../api/librarySources';
import { useAppStore } from '../store';

export interface BookThemePalette {
  id: BookReaderTheme;
  label: string;
  background: string;
  text: string;
  secondaryText: string;
  chromeBg: string;
  chromeBorder: string;
  statusBar: 'dark' | 'light';
}

export const BOOK_READER_THEMES: Record<BookReaderTheme, BookThemePalette> = {
  paper: {
    id: 'paper',
    label: "Oq / Qog'oz",
    background: '#F4ECD8',
    text: '#231F20',
    secondaryText: '#5C5449',
    chromeBg: '#EAE0C8',
    chromeBorder: 'rgba(35, 31, 32, 0.14)',
    statusBar: 'dark',
  },
  sepia: {
    id: 'sepia',
    label: 'Sepia',
    background: '#E6DCCB',
    text: '#3B2B20',
    secondaryText: '#6E5645',
    chromeBg: '#D8CCB8',
    chromeBorder: 'rgba(59, 43, 32, 0.16)',
    statusBar: 'dark',
  },
  night: {
    id: 'night',
    label: 'Tungi',
    background: '#1A1F26',
    text: '#E2E6EC',
    secondaryText: '#9AA5B4',
    chromeBg: '#232A34',
    chromeBorder: 'rgba(226, 230, 236, 0.12)',
    statusBar: 'light',
  },
  amoled: {
    id: 'amoled',
    label: 'AMOLED Qora',
    background: '#0B0D10',
    text: '#C8CFD8',
    secondaryText: '#828B99',
    chromeBg: '#14181F',
    chromeBorder: 'rgba(200, 207, 216, 0.12)',
    statusBar: 'light',
  },
};

export const LINE_HEIGHT_MULTIPLIERS: Record<BookLineHeightMode, number> = {
  compact: 1.45,
  comfortable: 1.72,
  wide: 2.0,
};

interface ChapterPageSlideProps {
  chapter: BookChapter;
  chapterIdx: number;
  totalChapters: number;
  viewportWidth: number;
  bookTitle: string;
  bookAuthor: string;
  theme: BookThemePalette;
  fontSize: number;
  lineHeight: number;
  fontFamilyStyle: string | undefined;
  topPadding: number;
  bottomPadding: number;
  initialScrollOffset: number;
  showSourceToggle: boolean;
  useGutenbergText: boolean;
  loadingGutenberg: boolean;
  onToggleGutenberg: () => void;
  onToggleHud: () => void;
  onVerticalScroll: (chapterIdx: number, offsetY: number, ratio: number) => void;
}

/**
 * Memoized opaque full-width chapter slide with its own nested vertical ScrollView.
 * Vertical reading and native horizontal paging swipe coexist seamlessly at 60 FPS.
 */
const ChapterPageSlide = React.memo(function ChapterPageSlide({
  chapter,
  chapterIdx,
  totalChapters,
  viewportWidth,
  bookTitle,
  bookAuthor,
  theme,
  fontSize,
  lineHeight,
  fontFamilyStyle,
  topPadding,
  bottomPadding,
  initialScrollOffset,
  showSourceToggle,
  useGutenbergText,
  loadingGutenberg,
  onToggleGutenberg,
  onToggleHud,
  onVerticalScroll,
}: ChapterPageSlideProps) {
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView> | null>(null);
  const restoredRef = useRef(false);

  useEffect(() => {
    if (restoredRef.current || initialScrollOffset <= 20) return;
    restoredRef.current = true;
    const timer = setTimeout(() => {
      scrollRef.current?.scrollTo({ y: initialScrollOffset, animated: false });
    }, 80);
    return () => clearTimeout(timer);
  }, [initialScrollOffset]);

  const handleScroll = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      const { contentOffset, contentSize, layoutMeasurement } = e.nativeEvent;
      const maxScroll = Math.max(1, contentSize.height - layoutMeasurement.height);
      const ratio = Math.max(0, Math.min(1, contentOffset.y / maxScroll));
      onVerticalScroll(chapterIdx, Math.max(0, contentOffset.y), ratio);
    },
    [chapterIdx, onVerticalScroll]
  );

  return (
    <View
      style={[
        styles.chapterSlide,
        { width: viewportWidth, backgroundColor: theme.background },
      ]}
    >
      <ScrollView
        ref={scrollRef}
        nestedScrollEnabled
        showsVerticalScrollIndicator={false}
        scrollEventThrottle={32}
        onScroll={handleScroll}
        style={{ flex: 1, backgroundColor: theme.background }}
        contentContainerStyle={[
          styles.readingScroll,
          {
            paddingTop: topPadding,
            paddingBottom: bottomPadding,
          },
        ]}
      >
        <Pressable
          onPress={onToggleHud}
          style={styles.slideTapArea}
          accessibilityRole="button"
          accessibilityLabel="Boshqaruv panelini yashirish yoki ko‘rsatish"
        >
          <Text style={[styles.bookOverline, { color: theme.secondaryText }]}>
            {bookTitle} • {bookAuthor}
          </Text>

          <Text
            style={[
              styles.chapterHeading,
              {
                color: theme.text,
                fontFamily: fontFamilyStyle,
                fontSize: Math.min(30, fontSize + 6),
                lineHeight: Math.min(40, fontSize + 14),
              },
            ]}
          >
            {chapter.title || `${chapterIdx + 1}-Bob`}
          </Text>

          {showSourceToggle ? (
            <Pressable
              onPress={onToggleGutenberg}
              style={[
                styles.sourcePill,
                {
                  backgroundColor: theme.chromeBg,
                  borderColor: theme.chromeBorder,
                },
              ]}
              accessibilityRole="button"
            >
              {loadingGutenberg ? (
                <ActivityIndicator size="small" color="#85CED1" />
              ) : (
                <Ionicons
                  name={useGutenbergText ? 'globe' : 'cloud-download-outline'}
                  size={14}
                  color={theme.statusBar === 'light' ? '#85CED1' : '#6B1F2E'}
                />
              )}
              <Text style={[styles.sourcePillText, { color: theme.secondaryText }]}>
                {useGutenbergText
                  ? "Gutendex original matni faol (O'zbekchaga qaytish)"
                  : "Gutendex to'liq original matnini yuklash"}
              </Text>
            </Pressable>
          ) : null}

          <View style={styles.paragraphsWrap}>
            {chapter.paragraphs.map((paragraph, pIdx) => (
              <Text
                key={`${chapter.id}-p-${pIdx}`}
                style={[
                  styles.paragraph,
                  {
                    color: theme.text,
                    fontSize,
                    lineHeight,
                    fontFamily: fontFamilyStyle,
                  },
                ]}
              >
                {paragraph}
              </Text>
            ))}
          </View>

          <View style={[styles.chapterEndHint, { borderTopColor: theme.chromeBorder }]}>
            <Text style={[styles.chapterEndHintText, { color: theme.secondaryText }]}>
              {chapterIdx < totalChapters - 1
                ? 'Keyingi bob uchun chapga suring'
                : 'Asar yakunlandi'}
            </Text>
          </View>
        </Pressable>
      </ScrollView>
    </View>
  );
});

export interface BookReaderViewProps {
  item: LibraryItem;
  initialChapterIndex: number;
  onBack: () => void;
}

export const BookReaderView = React.memo(function BookReaderView({
  item,
  initialChapterIndex,
  onBack,
}: BookReaderViewProps) {
  const insets = useSafeAreaInsets();
  const { width: viewportWidth } = useWindowDimensions();
  const flatListRef = useRef<React.ComponentRef<typeof FlatList<BookChapter>> | null>(
    null
  );
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const prefs = useAppStore(s => s.readerPreferences);
  const updateReaderPreferences = useAppStore(s => s.updateReaderPreferences);
  const saveReadingProgress = useAppStore(s => s.saveReadingProgress);
  const isBookmarked = useAppStore(s => s.libraryBookmarks.includes(item.id));
  const toggleLibraryBookmark = useAppStore(s => s.toggleLibraryBookmark);

  const localChapters = useMemo(() => item.bookChapters || [], [item.bookChapters]);
  const [gutenbergChapters, setGutenbergChapters] = useState<BookChapter[] | null>(
    null
  );
  const [useGutenbergText, setUseGutenbergText] = useState(false);
  const [loadingGutenberg, setLoadingGutenberg] = useState(false);

  const chapters =
    useGutenbergText && gutenbergChapters?.length
      ? gutenbergChapters
      : localChapters;

  const safeInitial = Math.max(
    0,
    Math.min(Math.max(0, chapters.length - 1), initialChapterIndex)
  );
  const initialSavedOffsetRef = useRef<number>(
    (() => {
      const saved = useAppStore.getState().readingProgress[item.id];
      return saved && saved.chapterIndex === safeInitial ? saved.scrollOffset : 0;
    })()
  );
  const [chapterIndex, setChapterIndex] = useState(safeInitial);
  const chapterIndexRef = useRef(safeInitial);
  const scrollRatiosRef = useRef<Record<number, number>>({});
  const hasMountedRef = useRef(false);
  const [hudVisible, setHudVisible] = useState(true);
  const [activeSheet, setActiveSheet] = useState<'none' | 'typography' | 'chapters'>(
    'none'
  );
  const [scrollRatios, setScrollRatios] = useState<Record<number, number>>({});

  useEffect(() => {
    chapterIndexRef.current = chapterIndex;
  }, [chapterIndex]);

  const currentChapter = chapters[chapterIndex] || chapters[0];
  const theme = BOOK_READER_THEMES[prefs.bookTheme] || BOOK_READER_THEMES.night;

  // Android hardware back closes open reader sheets first
  useEffect(() => {
    if (Platform.OS === 'web') return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (activeSheet !== 'none') {
        setActiveSheet('none');
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, [activeSheet]);

  useEffect(() => {
    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, []);

  const computeOverallPercent = useCallback(
    (chIdx: number, inChapterRatio: number) => {
      const total = Math.max(1, chapters.length);
      const raw = ((chIdx + Math.max(0, Math.min(1, inChapterRatio))) / total) * 100;
      return Math.max(1, Math.min(100, Math.round(raw)));
    },
    [chapters.length]
  );

  const persistProgress = useCallback(
    (chIdx: number, offsetY: number, inChapterRatio: number) => {
      const targetCh = chapters[chIdx];
      if (!targetCh) return;
      saveReadingProgress({
        itemId: item.id,
        category: 'books',
        chapterIndex: chIdx,
        chapterTitle: targetCh.title,
        pageIndex: 0,
        scrollOffset: Math.max(0, Math.round(offsetY)),
        percent: computeOverallPercent(chIdx, inChapterRatio),
      });
    },
    [chapters, computeOverallPercent, item.id, saveReadingProgress]
  );

  // Persist chapter switch immediately without clobbering saved vertical offset on initial open
  useEffect(() => {
    const ratio = scrollRatiosRef.current[chapterIndex] ?? 0.05;
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      persistProgress(chapterIndex, initialSavedOffsetRef.current, ratio);
      return;
    }
    persistProgress(chapterIndex, 0, ratio);
  }, [chapterIndex, useGutenbergText, persistProgress]);

  const handleVerticalScroll = useCallback(
    (chIdx: number, offsetY: number, ratio: number) => {
      scrollRatiosRef.current[chIdx] = ratio;
      setScrollRatios(prev => {
        if (Math.abs((prev[chIdx] ?? 0) - ratio) < 0.02) return prev;
        return { ...prev, [chIdx]: ratio };
      });
      if (chIdx !== chapterIndexRef.current) return;

      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      saveTimerRef.current = setTimeout(() => {
        persistProgress(chIdx, offsetY, ratio);
      }, 300);
    },
    [persistProgress]
  );

  const handleSelectChapterFromSheet = useCallback(
    (targetIdx: number) => {
      const clamped = Math.max(0, Math.min(chapters.length - 1, targetIdx));
      setChapterIndex(clamped);
      chapterIndexRef.current = clamped;
      setActiveSheet('none');
      flatListRef.current?.scrollToIndex({ index: clamped, animated: true });
      persistProgress(clamped, 0, scrollRatiosRef.current[clamped] ?? 0.05);
    },
    [chapters.length, persistProgress]
  );

  const handleMomentumScrollEnd = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      if (viewportWidth <= 0) return;
      const rawIdx = Math.round(e.nativeEvent.contentOffset.x / viewportWidth);
      const clamped = Math.max(0, Math.min(chapters.length - 1, rawIdx));
      if (clamped !== chapterIndexRef.current) {
        chapterIndexRef.current = clamped;
        setChapterIndex(clamped);
      }
    },
    [chapters.length, viewportWidth]
  );

  const onViewableItemsChanged = useRef(
    ({ viewableItems }: { viewableItems: Array<{ index?: number | null }> }) => {
      const first = viewableItems[0];
      if (!first || typeof first.index !== 'number') return;
      if (first.index !== chapterIndexRef.current) {
        chapterIndexRef.current = first.index;
        setChapterIndex(first.index);
      }
    }
  ).current;

  const viewabilityConfig = useRef({
    viewAreaCoveragePercentThreshold: 50,
  }).current;

  const getItemLayout = useCallback(
    (_data: ArrayLike<BookChapter> | null | undefined, index: number) => ({
      length: viewportWidth,
      offset: viewportWidth * index,
      index,
    }),
    [viewportWidth]
  );

  const handleToggleGutenberg = useCallback(async () => {
    if (useGutenbergText) {
      setUseGutenbergText(false);
      setChapterIndex(0);
      chapterIndexRef.current = 0;
      flatListRef.current?.scrollToOffset({ offset: 0, animated: false });
      return;
    }
    if (gutenbergChapters && gutenbergChapters.length > 0) {
      setUseGutenbergText(true);
      setChapterIndex(0);
      chapterIndexRef.current = 0;
      flatListRef.current?.scrollToOffset({ offset: 0, animated: false });
      return;
    }
    setLoadingGutenberg(true);
    const live = await fetchGutendexBookChapters(item);
    setLoadingGutenberg(false);
    if (live && live.length > 0) {
      setGutenbergChapters(live);
      setUseGutenbergText(true);
      setChapterIndex(0);
      chapterIndexRef.current = 0;
      flatListRef.current?.scrollToOffset({ offset: 0, animated: false });
    }
  }, [gutenbergChapters, item, useGutenbergText]);

  const handleToggleGutenbergPress = useCallback(() => {
    void handleToggleGutenberg();
  }, [handleToggleGutenberg]);

  const handleToggleHud = useCallback(() => {
    setHudVisible(v => !v);
  }, []);

  const fontSize = Math.max(14, Math.min(26, prefs.fontSize));
  const lineHeight = Math.round(
    fontSize * (LINE_HEIGHT_MULTIPLIERS[prefs.lineHeightMode] || 1.72)
  );
  const fontFamilyStyle =
    prefs.fontFamily === 'serif'
      ? Platform.select({
          ios: 'Georgia',
          android: 'serif',
          default: 'Georgia, serif',
        })
      : Platform.select({
          ios: 'System',
          android: 'sans-serif',
          default: 'system-ui, sans-serif',
        });

  const topPadding = insets.top + 74;
  const bottomPadding = insets.bottom + 98;
  const currentRatio = scrollRatios[chapterIndex] ?? 0.05;
  const overallPercent = computeOverallPercent(chapterIndex, currentRatio);

  const renderChapterItem = useCallback(
    ({ item: ch, index }: { item: BookChapter; index: number }) => {
      const savedOffset = index === safeInitial ? initialSavedOffsetRef.current : 0;

      return (
        <ChapterPageSlide
          chapter={ch}
          chapterIdx={index}
          totalChapters={chapters.length}
          viewportWidth={viewportWidth}
          bookTitle={item.title}
          bookAuthor={item.author}
          theme={theme}
          fontSize={fontSize}
          lineHeight={lineHeight}
          fontFamilyStyle={fontFamilyStyle}
          topPadding={topPadding}
          bottomPadding={bottomPadding}
          initialScrollOffset={savedOffset}
          showSourceToggle={Boolean(item.gutenbergId)}
          useGutenbergText={useGutenbergText}
          loadingGutenberg={loadingGutenberg}
          onToggleGutenberg={handleToggleGutenbergPress}
          onToggleHud={handleToggleHud}
          onVerticalScroll={handleVerticalScroll}
        />
      );
    },
    [
      bottomPadding,
      chapters.length,
      fontFamilyStyle,
      fontSize,
      handleToggleGutenbergPress,
      handleToggleHud,
      handleVerticalScroll,
      item.author,
      item.gutenbergId,
      item.title,
      lineHeight,
      loadingGutenberg,
      safeInitial,
      theme,
      topPadding,
      useGutenbergText,
      viewportWidth,
    ]
  );

  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      <StatusBar style={theme.statusBar} />

      {/* Native 60 FPS Horizontal Paged Chapter Reader */}
      <FlatList
        ref={flatListRef}
        key={`book-pager-${useGutenbergText ? 'gutenberg' : 'local'}-${viewportWidth}`}
        data={chapters}
        keyExtractor={ch => ch.id}
        renderItem={renderChapterItem}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        bounces={false}
        nestedScrollEnabled
        decelerationRate="fast"
        initialScrollIndex={chapterIndexRef.current}
        getItemLayout={getItemLayout}
        windowSize={3}
        initialNumToRender={1}
        maxToRenderPerBatch={2}
        onMomentumScrollEnd={handleMomentumScrollEnd}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
        onScrollToIndexFailed={({ index }) => {
          flatListRef.current?.scrollToOffset({
            offset: Math.max(0, index * viewportWidth),
            animated: false,
          });
        }}
        style={[styles.pagerList, { backgroundColor: theme.background }]}
      />

      {/* Top Distraction-Free HUD */}
      {hudVisible && (
        <View
          style={[
            styles.topHud,
            {
              paddingTop: insets.top + 8,
              backgroundColor: theme.chromeBg,
              borderBottomColor: theme.chromeBorder,
            },
          ]}
        >
          <Pressable
            onPress={onBack}
            style={styles.hudIconBtn}
            accessibilityRole="button"
            accessibilityLabel="Orqaga"
          >
            <Ionicons name="arrow-back" size={21} color={theme.text} />
          </Pressable>

          <View style={styles.hudTitleWrap}>
            <Text style={[styles.hudTitle, { color: theme.text }]} numberOfLines={1}>
              {item.title}
            </Text>
            <Text
              style={[styles.hudSub, { color: theme.secondaryText }]}
              numberOfLines={1}
            >
              {currentChapter?.title} • {overallPercent}%
            </Text>
          </View>

          <View style={styles.hudRightActions}>
            <Pressable
              onPress={() => toggleLibraryBookmark(item.id)}
              style={styles.hudIconBtn}
              accessibilityRole="button"
              accessibilityLabel="Xatcho‘p"
            >
              <Ionicons
                name={isBookmarked ? 'bookmark' : 'bookmark-outline'}
                size={20}
                color={isBookmarked ? '#85CED1' : theme.text}
              />
            </Pressable>

            <Pressable
              onPress={() => setActiveSheet('chapters')}
              style={styles.hudIconBtn}
              accessibilityRole="button"
              accessibilityLabel="Mundarija"
            >
              <Ionicons name="list" size={21} color={theme.text} />
            </Pressable>

            <Pressable
              onPress={() => setActiveSheet('typography')}
              style={styles.aaBtn}
              accessibilityRole="button"
              accessibilityLabel="Matn va mavzu sozlamalari"
            >
              <Text style={styles.aaBtnText}>Aa</Text>
            </Pressable>
          </View>
        </View>
      )}

      {/* Compact Bottom HUD: Progress Indicator + Mundarija only (no Prev/Next buttons) */}
      {hudVisible && (
        <View
          style={[
            styles.bottomHud,
            {
              paddingBottom: Math.max(insets.bottom, 12),
              backgroundColor: theme.chromeBg,
              borderTopColor: theme.chromeBorder,
            },
          ]}
        >
          <View style={styles.bottomCompactRow}>
            <View style={styles.bottomProgressCol}>
              <Text style={[styles.bottomMetaText, { color: theme.text }]}>
                Bob {chapterIndex + 1} / {chapters.length} • {overallPercent}%
              </Text>
              <View style={[styles.bottomTrack, { backgroundColor: theme.chromeBorder }]}>
                <View style={[styles.bottomFill, { width: `${overallPercent}%` }]} />
              </View>
            </View>

            <Pressable
              onPress={() => setActiveSheet('chapters')}
              style={styles.bottomCenterPill}
              accessibilityRole="button"
              accessibilityLabel="Mundarija"
            >
              <Ionicons name="menu" size={14} color="#85CED1" />
              <Text style={styles.bottomCenterPillText}>Mundarija</Text>
            </Pressable>
          </View>
        </View>
      )}

      {/* Typography & Reading Themes Bottom Sheet */}
      <Modal
        visible={activeSheet === 'typography'}
        transparent
        animationType="slide"
        onRequestClose={() => setActiveSheet('none')}
      >
        <View style={styles.sheetBackdrop}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => setActiveSheet('none')}
          />
          <View
            style={[
              styles.sheetCard,
              { paddingBottom: Math.max(insets.bottom, 16) + 8 },
            ]}
          >
            <View style={styles.sheetHandle} />
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>Mutolaa sozlamalari</Text>
              <Pressable
                onPress={() => setActiveSheet('none')}
                style={styles.sheetCloseBtn}
              >
                <Ionicons name="close" size={18} color="#F6EFE4" />
              </Pressable>
            </View>

            {/* 4 Eye-Friendly Themes */}
            <Text style={styles.sheetSectionLabel}>Mavzu (ko‘zga qulay)</Text>
            <View style={styles.themesGrid}>
              {(Object.values(BOOK_READER_THEMES) as BookThemePalette[]).map(preset => {
                const selected = prefs.bookTheme === preset.id;
                return (
                  <Pressable
                    key={preset.id}
                    onPress={() => updateReaderPreferences({ bookTheme: preset.id })}
                    style={[
                      styles.themeSwatch,
                      { backgroundColor: preset.background },
                      selected && styles.themeSwatchSelected,
                    ]}
                  >
                    <Text style={[styles.themeSwatchAa, { color: preset.text }]}>
                      Aa
                    </Text>
                    <Text
                      style={[styles.themeSwatchLabel, { color: preset.text }]}
                      numberOfLines={1}
                    >
                      {preset.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {/* Font Size A- / A+ */}
            <Text style={styles.sheetSectionLabel}>
              Shrift o‘lchami ({fontSize}px)
            </Text>
            <View style={styles.fontSizeRow}>
              <Pressable
                disabled={fontSize <= 14}
                onPress={() =>
                  updateReaderPreferences({ fontSize: Math.max(14, fontSize - 2) })
                }
                style={[styles.fontStepBtn, fontSize <= 14 && styles.disabledBtn]}
              >
                <Text style={styles.fontStepText}>A-</Text>
              </Pressable>

              <View style={styles.fontScaleDots}>
                {[14, 16, 18, 20, 22, 24, 26].map(size => (
                  <Pressable
                    key={size}
                    onPress={() => updateReaderPreferences({ fontSize: size })}
                    style={[styles.sizeDot, fontSize === size && styles.sizeDotActive]}
                  />
                ))}
              </View>

              <Pressable
                disabled={fontSize >= 26}
                onPress={() =>
                  updateReaderPreferences({ fontSize: Math.min(26, fontSize + 2) })
                }
                style={[styles.fontStepBtn, fontSize >= 26 && styles.disabledBtn]}
              >
                <Text style={styles.fontStepText}>A+</Text>
              </Pressable>
            </View>

            {/* Line Height Toggle */}
            <Text style={styles.sheetSectionLabel}>Qatorlar oralig‘i</Text>
            <View style={styles.segmentedRow}>
              {(
                [
                  { id: 'compact', label: 'Ixcham' },
                  { id: 'comfortable', label: 'Qulay' },
                  { id: 'wide', label: 'Keng' },
                ] as Array<{ id: BookLineHeightMode; label: string }>
              ).map(opt => {
                const selected = prefs.lineHeightMode === opt.id;
                return (
                  <Pressable
                    key={opt.id}
                    onPress={() =>
                      updateReaderPreferences({ lineHeightMode: opt.id })
                    }
                    style={[styles.segmentBtn, selected && styles.segmentBtnActive]}
                  >
                    <Text
                      style={[
                        styles.segmentBtnText,
                        selected && styles.segmentBtnTextActive,
                      ]}
                    >
                      {opt.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {/* Font Family Toggle */}
            <Text style={styles.sheetSectionLabel}>Shrift uslubi</Text>
            <View style={styles.segmentedRow}>
              {(
                [
                  { id: 'serif', label: 'Serif (Kitobiy)' },
                  { id: 'sans', label: 'Sans (Zamonaviy)' },
                ] as Array<{ id: BookFontFamilyMode; label: string }>
              ).map(opt => {
                const selected = prefs.fontFamily === opt.id;
                return (
                  <Pressable
                    key={opt.id}
                    onPress={() => updateReaderPreferences({ fontFamily: opt.id })}
                    style={[styles.segmentBtn, selected && styles.segmentBtnActive]}
                  >
                    <Text
                      style={[
                        styles.segmentBtnText,
                        selected && styles.segmentBtnTextActive,
                      ]}
                    >
                      {opt.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </View>
      </Modal>

      {/* Mundarija (Chapters) Bottom Sheet */}
      <Modal
        visible={activeSheet === 'chapters'}
        transparent
        animationType="slide"
        onRequestClose={() => setActiveSheet('none')}
      >
        <View style={styles.sheetBackdrop}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => setActiveSheet('none')}
          />
          <View
            style={[
              styles.sheetCard,
              styles.chaptersSheet,
              { paddingBottom: Math.max(insets.bottom, 16) + 8 },
            ]}
          >
            <View style={styles.sheetHandle} />
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>Mundarija ({chapters.length} bob)</Text>
              <Pressable
                onPress={() => setActiveSheet('none')}
                style={styles.sheetCloseBtn}
              >
                <Ionicons name="close" size={18} color="#F6EFE4" />
              </Pressable>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.chapterSheetList}>
                {chapters.map((ch, idx) => {
                  const selected = idx === chapterIndex;
                  return (
                    <Pressable
                      key={ch.id}
                      onPress={() => handleSelectChapterFromSheet(idx)}
                      style={[
                        styles.chapterSheetRow,
                        selected && styles.chapterSheetRowActive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.chapterSheetTitle,
                          selected && { color: '#85CED1' },
                        ]}
                        numberOfLines={1}
                      >
                        {ch.title}
                      </Text>
                      {selected ? (
                        <Ionicons
                          name="checkmark-circle"
                          size={19}
                          color="#85CED1"
                        />
                      ) : (
                        <Text style={styles.chapterSheetTime}>
                          ~{ch.estimatedMinutes} daq
                        </Text>
                      )}
                    </Pressable>
                  );
                })}
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
});

export default BookReaderView;

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  pagerList: {
    flex: 1,
  },
  chapterSlide: {
    flex: 1,
    height: '100%',
  },
  readingScroll: {
    flexGrow: 1,
    paddingHorizontal: 22,
    maxWidth: 720,
    width: '100%',
    alignSelf: 'center',
  },
  slideTapArea: {
    flexGrow: 1,
  },
  bookOverline: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 8,
    letterSpacing: 0.3,
  },
  chapterHeading: {
    fontWeight: '800',
    marginBottom: 18,
  },
  sourcePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    marginBottom: 18,
  },
  sourcePillText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  paragraphsWrap: {
    gap: 18,
  },
  paragraph: {
    textAlign: 'left',
  },
  chapterEndHint: {
    marginTop: 28,
    paddingTop: 14,
    borderTopWidth: 1,
    alignItems: 'center',
  },
  chapterEndHintText: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.2,
  },
  topHud: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingBottom: 10,
    borderBottomWidth: 1,
    zIndex: 30,
  },
  hudIconBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hudTitleWrap: {
    flex: 1,
    paddingHorizontal: 8,
  },
  hudTitle: {
    fontSize: 14.5,
    fontWeight: '800',
  },
  hudSub: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 1,
  },
  hudRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  aaBtn: {
    height: 34,
    paddingHorizontal: 11,
    borderRadius: 10,
    backgroundColor: '#6B1F2E',
    borderWidth: 1,
    borderColor: 'rgba(133, 206, 209, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  aaBtnText: {
    color: '#85CED1',
    fontSize: 13.5,
    fontWeight: '900',
  },
  bottomHud: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 16,
    paddingTop: 10,
    borderTopWidth: 1,
    zIndex: 30,
  },
  bottomCompactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 14,
  },
  bottomProgressCol: {
    flex: 1,
    gap: 6,
  },
  bottomMetaText: {
    fontSize: 12,
    fontWeight: '700',
  },
  bottomTrack: {
    width: '100%',
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
  },
  bottomFill: {
    height: '100%',
    backgroundColor: '#85CED1',
  },
  bottomCenterPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: '#6B1F2E',
    borderWidth: 1,
    borderColor: 'rgba(133, 206, 209, 0.4)',
  },
  bottomCenterPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#F6EFE4',
  },
  sheetBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(10, 14, 20, 0.68)',
    justifyContent: 'flex-end',
  },
  sheetCard: {
    backgroundColor: '#6B1F2E',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(133, 206, 209, 0.35)',
    paddingHorizontal: 18,
    paddingTop: 10,
    gap: 12,
  },
  chaptersSheet: {
    maxHeight: '72%',
  },
  sheetHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(246, 239, 228, 0.32)',
    alignSelf: 'center',
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sheetTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#F6EFE4',
  },
  sheetCloseBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#541622',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetSectionLabel: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#D8D4CC',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginTop: 2,
  },
  themesGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  themeSwatch: {
    flex: 1,
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 6,
    alignItems: 'center',
    gap: 3,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  themeSwatchSelected: {
    borderColor: '#85CED1',
  },
  themeSwatchAa: {
    fontSize: 16,
    fontWeight: '800',
  },
  themeSwatchLabel: {
    fontSize: 9.5,
    fontWeight: '700',
  },
  fontSizeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  fontStepBtn: {
    width: 54,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#541622',
    borderWidth: 1,
    borderColor: 'rgba(133, 206, 209, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabledBtn: {
    opacity: 0.4,
  },
  fontStepText: {
    color: '#F6EFE4',
    fontSize: 15,
    fontWeight: '800',
  },
  fontScaleDots: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
  },
  sizeDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: 'rgba(246, 239, 228, 0.28)',
  },
  sizeDotActive: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#85CED1',
  },
  segmentedRow: {
    flexDirection: 'row',
    gap: 8,
  },
  segmentBtn: {
    flex: 1,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#541622',
    borderWidth: 1,
    borderColor: 'rgba(216, 212, 204, 0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentBtnActive: {
    backgroundColor: '#85CED1',
    borderColor: '#85CED1',
  },
  segmentBtnText: {
    color: '#F6EFE4',
    fontSize: 12.5,
    fontWeight: '700',
  },
  segmentBtnTextActive: {
    color: '#240B11',
    fontWeight: '800',
  },
  chapterSheetList: {
    gap: 8,
    paddingVertical: 4,
  },
  chapterSheetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 13,
    borderRadius: 14,
    backgroundColor: '#541622',
    borderWidth: 1,
    borderColor: 'rgba(216, 212, 204, 0.14)',
  },
  chapterSheetRowActive: {
    borderColor: '#85CED1',
  },
  chapterSheetTitle: {
    flex: 1,
    color: '#F6EFE4',
    fontSize: 13.5,
    fontWeight: '700',
  },
  chapterSheetTime: {
    color: '#D8D4CC',
    fontSize: 11.5,
  },
});
