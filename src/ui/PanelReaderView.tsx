import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
  Modal,
  ScrollView,
  Platform,
  BackHandler,
  ActivityIndicator,
  useWindowDimensions,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
  runOnJS,
} from 'react-native-reanimated';
import {
  ComicPanelPage,
  LibraryItem,
  PanelDirection,
  PanelReadingMode,
} from '../types/library';
import { fetchMangaDexLivePages } from '../api/librarySources';
import { useAppStore } from '../store';

interface ZoomablePanelProps {
  page: ComicPanelPage;
  panelWidth: number;
  panelHeight: number;
  isManga: boolean;
  onToggleHud: () => void;
}

/**
 * 60 FPS UI-thread Pinch-to-Zoom + Double-Tap Zoom + Single-Tap HUD Toggle Panel
 */
const ZoomablePanel = React.memo(function ZoomablePanel({
  page,
  panelWidth,
  panelHeight,
  isManga,
  onToggleHud,
}: ZoomablePanelProps) {
  const scale = useSharedValue(1);
  const savedScale = useSharedValue(1);

  const pinchGesture = Gesture.Pinch()
    .onUpdate(e => {
      const next = savedScale.value * e.scale;
      scale.value = Math.max(1, Math.min(3.2, next));
    })
    .onEnd(() => {
      if (scale.value < 1.06) {
        scale.value = withTiming(1, { duration: 180, easing: Easing.out(Easing.cubic) });
        savedScale.value = 1;
      } else {
        savedScale.value = scale.value;
      }
    });

  const doubleTapGesture = Gesture.Tap()
    .numberOfTaps(2)
    .onEnd(() => {
      if (scale.value > 1.15) {
        scale.value = withTiming(1, { duration: 200, easing: Easing.out(Easing.cubic) });
        savedScale.value = 1;
      } else {
        scale.value = withTiming(2.05, { duration: 220, easing: Easing.out(Easing.cubic) });
        savedScale.value = 2.05;
      }
    });

  const singleTapGesture = Gesture.Tap()
    .numberOfTaps(1)
    .onEnd((_e, success) => {
      if (success) {
        runOnJS(onToggleHud)();
      }
    });

  const tapComposition = Gesture.Exclusive(doubleTapGesture, singleTapGesture);
  const composed = Gesture.Simultaneous(pinchGesture, tapComposition);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const hasStoryboardOverlay = Boolean(
    page.narration || (page.dialogue && page.dialogue.length > 0) || page.sfx
  );

  return (
    <GestureDetector gesture={composed}>
      <Animated.View
        style={[
          styles.panelFrame,
          { width: panelWidth, height: panelHeight },
          animatedStyle,
        ]}
      >
        <Image
          source={{ uri: page.imageUrl }}
          style={StyleSheet.absoluteFill}
          contentFit={hasStoryboardOverlay ? 'cover' : 'contain'}
          cachePolicy="memory-disk"
          transition={160}
        />

        {hasStoryboardOverlay && (
          <>
            <LinearGradient
              colors={[
                'rgba(13, 16, 20, 0.72)',
                'rgba(13, 16, 20, 0.12)',
                'rgba(13, 16, 20, 0.88)',
              ]}
              locations={[0, 0.44, 1]}
              pointerEvents="none"
              style={StyleSheet.absoluteFill}
            />

            {/* Top Scene Header & SFX */}
            <View style={styles.panelTopRow}>
              <View style={styles.sceneTag}>
                <Text style={styles.sceneTagText}>{page.sceneLabel}</Text>
              </View>
              {page.sfx ? (
                <View
                  style={[
                    styles.sfxStamp,
                    isManga ? styles.sfxManga : styles.sfxComic,
                  ]}
                >
                  <Text style={styles.sfxText}>{page.sfx}</Text>
                </View>
              ) : null}
            </View>

            {/* Bottom Narrative & Dialogue Bubbles */}
            <View style={styles.panelBottomStack}>
              {page.narration ? (
                <View style={styles.narrationBox}>
                  <Text style={styles.narrationText}>{page.narration}</Text>
                </View>
              ) : null}

              {(page.dialogue || []).map((bubble, idx) => (
                <View
                  key={`${page.id}-d-${idx}`}
                  style={[
                    styles.dialogueBubble,
                    bubble.align === 'right'
                      ? styles.dialogueRight
                      : styles.dialogueLeft,
                  ]}
                >
                  <Text style={styles.dialogueSpeaker}>{bubble.speaker}</Text>
                  <Text style={styles.dialogueLine}>{bubble.line}</Text>
                </View>
              ))}
            </View>
          </>
        )}

        <View style={styles.pageCornerPill}>
          <Text style={styles.pageCornerText}>{page.pageNumber}</Text>
        </View>
      </Animated.View>
    </GestureDetector>
  );
});

export interface PanelReaderViewProps {
  item: LibraryItem;
  initialChapterIndex: number;
  onBack: () => void;
}

export const PanelReaderView = React.memo(function PanelReaderView({
  item,
  initialChapterIndex,
  onBack,
}: PanelReaderViewProps) {
  const insets = useSafeAreaInsets();
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();
  const listRef = useRef<FlatList<ComicPanelPage> | null>(null);

  const prefs = useAppStore(s => s.readerPreferences);
  const updateReaderPreferences = useAppStore(s => s.updateReaderPreferences);
  const saveReadingProgress = useAppStore(s => s.saveReadingProgress);
  const isBookmarked = useAppStore(s => s.libraryBookmarks.includes(item.id));
  const toggleLibraryBookmark = useAppStore(s => s.toggleLibraryBookmark);

  const isManga = item.category === 'manga';
  const chapters = useMemo(() => item.visualChapters || [], [item.visualChapters]);

  const safeInitial = Math.max(
    0,
    Math.min(Math.max(0, chapters.length - 1), initialChapterIndex)
  );
  const [chapterIndex, setChapterIndex] = useState(safeInitial);
  const [currentPageIdx, setCurrentPageIdx] = useState(0);
  const [hudVisible, setHudVisible] = useState(true);
  const [activeSheet, setActiveSheet] = useState<'none' | 'settings' | 'chapters'>('none');

  // Optional MangaDex live pages toggle
  const [livePages, setLivePages] = useState<ComicPanelPage[] | null>(null);
  const [useLivePages, setUseLivePages] = useState(false);
  const [loadingLive, setLoadingLive] = useState(false);
  const [liveNotice, setLiveNotice] = useState<string | null>(null);

  const readingMode: PanelReadingMode = prefs.panelMode || 'vertical';
  const direction: PanelDirection = isManga
    ? prefs.mangaDirection || 'rtl'
    : prefs.comicsDirection || 'ltr';

  const currentChapter = chapters[chapterIndex] || chapters[0];
  const logicalPages = useMemo(() => {
    if (useLivePages && livePages && livePages.length > 0) return livePages;
    return currentChapter?.pages || [];
  }, [currentChapter?.pages, livePages, useLivePages]);

  const displayPages = useMemo(() => {
    if (readingMode === 'paged' && direction === 'rtl') {
      return [...logicalPages].reverse();
    }
    return logicalPages;
  }, [direction, logicalPages, readingMode]);

  // Android hardware back closes open sheets first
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

  // Persist reading progress automatically whenever chapter or page changes
  useEffect(() => {
    if (!currentChapter || logicalPages.length === 0) return;
    const totalCh = Math.max(1, chapters.length);
    const pageFraction = (currentPageIdx + 1) / Math.max(1, logicalPages.length);
    const percent = Math.max(
      1,
      Math.min(100, Math.round(((chapterIndex + pageFraction) / totalCh) * 100))
    );
    saveReadingProgress({
      itemId: item.id,
      category: item.category,
      chapterIndex,
      chapterTitle: currentChapter.title,
      pageIndex: currentPageIdx,
      scrollOffset: 0,
      percent,
    });
  }, [
    chapterIndex,
    chapters.length,
    currentChapter,
    currentPageIdx,
    item.category,
    item.id,
    logicalPages.length,
    saveReadingProgress,
  ]);

  const handleToggleHud = useCallback(() => {
    setHudVisible(v => !v);
  }, []);

  const goToChapter = useCallback(
    (nextIdx: number) => {
      const clamped = Math.max(0, Math.min(chapters.length - 1, nextIdx));
      setChapterIndex(clamped);
      setCurrentPageIdx(0);
      setUseLivePages(false);
      setLiveNotice(null);
      setActiveSheet('none');
      listRef.current?.scrollToOffset({ offset: 0, animated: false });
    },
    [chapters.length]
  );

  const handleLoadMangaDex = useCallback(async () => {
    if (!isManga) return;
    if (useLivePages) {
      setUseLivePages(false);
      setCurrentPageIdx(0);
      return;
    }
    if (livePages && livePages.length > 0) {
      setUseLivePages(true);
      setCurrentPageIdx(0);
      return;
    }
    setLoadingLive(true);
    setLiveNotice(null);
    const fetched = await fetchMangaDexLivePages(item);
    setLoadingLive(false);
    if (fetched && fetched.length > 0) {
      setLivePages(fetched);
      setUseLivePages(true);
      setCurrentPageIdx(0);
    } else {
      setLiveNotice('MangaDex javob bermadi — mahalliy panellar faol');
    }
  }, [isManga, item, livePages, useLivePages]);

  const onViewableItemsChanged = useRef(
    ({ viewableItems }: { viewableItems: Array<{ item: unknown }> }) => {
      const first = viewableItems[0];
      if (!first || !first.item) return;
      const viewed = first.item as ComicPanelPage;
      if (typeof viewed.pageNumber === 'number') {
        setCurrentPageIdx(Math.max(0, viewed.pageNumber - 1));
      }
    }
  ).current;

  const viewabilityConfig = useRef({
    itemVisiblePercentThreshold: 55,
  }).current;

  const verticalPanelWidth = Math.min(screenWidth - 16, 680);
  const verticalPanelHeight = Math.round(verticalPanelWidth * 1.38);
  const pagedPanelWidth = screenWidth;
  const pagedPanelHeight = Math.max(420, screenHeight - insets.top - insets.bottom - 120);

  const renderPanelItem = useCallback(
    ({ item: page }: { item: ComicPanelPage }) => {
      if (readingMode === 'paged') {
        return (
          <View
            style={[
              styles.pagedSlide,
              { width: screenWidth, height: screenHeight },
            ]}
          >
            <ZoomablePanel
              page={page}
              panelWidth={Math.min(pagedPanelWidth - 12, 680)}
              panelHeight={pagedPanelHeight}
              isManga={isManga}
              onToggleHud={handleToggleHud}
            />
          </View>
        );
      }

      return (
        <View style={styles.verticalSlide}>
          <ZoomablePanel
            page={page}
            panelWidth={verticalPanelWidth}
            panelHeight={verticalPanelHeight}
            isManga={isManga}
            onToggleHud={handleToggleHud}
          />
        </View>
      );
    },
    [
      handleToggleHud,
      isManga,
      pagedPanelHeight,
      pagedPanelWidth,
      readingMode,
      screenHeight,
      screenWidth,
      verticalPanelHeight,
      verticalPanelWidth,
    ]
  );

  const setDirection = useCallback(
    (nextDir: PanelDirection) => {
      if (isManga) {
        updateReaderPreferences({ mangaDirection: nextDir });
      } else {
        updateReaderPreferences({ comicsDirection: nextDir });
      }
    },
    [isManga, updateReaderPreferences]
  );

  const dimLevel = Math.max(0, Math.min(0.65, prefs.dimLevel || 0));

  return (
    <View style={styles.root}>
      <StatusBar style="light" />

      {/* Panels Feed: Continuous Vertical (Webtoon) OR Page-by-Page Horizontal (RTL / LTR) */}
      <FlatList
        ref={listRef}
        key={`${readingMode}-${direction}-${chapterIndex}-${useLivePages ? 'live' : 'local'}`}
        data={displayPages}
        keyExtractor={p => p.id}
        renderItem={renderPanelItem}
        horizontal={readingMode === 'paged'}
        pagingEnabled={readingMode === 'paged'}
        disableIntervalMomentum={readingMode === 'paged'}
        decelerationRate={readingMode === 'paged' ? 'fast' : 'normal'}
        showsVerticalScrollIndicator={false}
        showsHorizontalScrollIndicator={false}
        initialNumToRender={3}
        maxToRenderPerBatch={3}
        windowSize={5}
        removeClippedSubviews={Platform.OS === 'android'}
        initialScrollIndex={
          readingMode === 'paged' && direction === 'rtl' && displayPages.length > 0
            ? displayPages.length - 1
            : 0
        }
        getItemLayout={
          readingMode === 'paged'
            ? (_, index) => ({
                length: screenWidth,
                offset: screenWidth * index,
                index,
              })
            : undefined
        }
        contentContainerStyle={
          readingMode === 'vertical'
            ? {
                paddingTop: insets.top + 68,
                paddingBottom: insets.bottom + 108,
                alignItems: 'center',
              }
            : undefined
        }
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
      />

      {/* Night Reading Dim / Brightness Overlay */}
      {dimLevel > 0.01 && (
        <View
          pointerEvents="none"
          style={[
            StyleSheet.absoluteFill,
            { backgroundColor: `rgba(0, 0, 0, ${dimLevel.toFixed(2)})` },
          ]}
        />
      )}

      {/* Top HUD */}
      {hudVisible && (
        <View style={[styles.topHud, { paddingTop: insets.top + 8 }]}>
          <Pressable
            onPress={onBack}
            style={styles.hudCircleBtn}
            accessibilityRole="button"
            accessibilityLabel="Orqaga"
          >
            <Ionicons name="arrow-back" size={20} color="#F6EFE4" />
          </Pressable>

          <View style={styles.hudTitleCol}>
            <Text style={styles.hudTitle} numberOfLines={1}>
              {item.title}
            </Text>
            <Text style={styles.hudSub} numberOfLines={1}>
              {currentChapter?.title} •{' '}
              {readingMode === 'vertical'
                ? 'Vertikal'
                : direction === 'rtl'
                  ? 'RTL (O‘ng→Chap)'
                  : 'LTR (Chap→O‘ng)'}
            </Text>
          </View>

          <View style={styles.hudRightRow}>
            <Pressable
              onPress={() => toggleLibraryBookmark(item.id)}
              style={styles.hudCircleBtn}
              accessibilityRole="button"
              accessibilityLabel="Xatcho‘p"
            >
              <Ionicons
                name={isBookmarked ? 'bookmark' : 'bookmark-outline'}
                size={18}
                color={isBookmarked ? '#85CED1' : '#F6EFE4'}
              />
            </Pressable>

            <Pressable
              onPress={() => setActiveSheet('settings')}
              style={styles.hudCircleBtn}
              accessibilityRole="button"
              accessibilityLabel="O‘quvchi sozlamalari"
            >
              <Ionicons name="options-outline" size={19} color="#85CED1" />
            </Pressable>
          </View>
        </View>
      )}

      {/* Bottom HUD */}
      {hudVisible && (
        <View
          style={[
            styles.bottomHud,
            { paddingBottom: Math.max(insets.bottom, 12) },
          ]}
        >
          {liveNotice ? (
            <Text style={styles.liveNoticeText}>{liveNotice}</Text>
          ) : null}

          <View style={styles.pageCounterRow}>
            <Text style={styles.pageCounterText}>
              Sahifa {Math.min(logicalPages.length, currentPageIdx + 1)} /{' '}
              {logicalPages.length}
            </Text>
            <Text style={styles.zoomHintText}>2× bosish yoki chimchilab kattalashtiring</Text>
          </View>

          <View style={styles.bottomActionsRow}>
            <Pressable
              disabled={chapterIndex <= 0}
              onPress={() => goToChapter(chapterIndex - 1)}
              style={[
                styles.chapterNavBtn,
                chapterIndex <= 0 && styles.disabledBtn,
              ]}
            >
              <Ionicons name="chevron-back" size={16} color="#F6EFE4" />
              <Text style={styles.chapterNavText}>Oldingi</Text>
            </Pressable>

            <Pressable
              onPress={() => setActiveSheet('chapters')}
              style={styles.chapterListPill}
            >
              <Ionicons name="list" size={15} color="#85CED1" />
              <Text style={styles.chapterListPillText}>
                {isManga ? 'Boblar' : 'Sonlar'} ({chapters.length})
              </Text>
            </Pressable>

            <Pressable
              disabled={chapterIndex >= chapters.length - 1}
              onPress={() => goToChapter(chapterIndex + 1)}
              style={[
                styles.chapterNavBtn,
                chapterIndex >= chapters.length - 1 && styles.disabledBtn,
              ]}
            >
              <Text style={styles.chapterNavText}>Keyingi</Text>
              <Ionicons name="chevron-forward" size={16} color="#F6EFE4" />
            </Pressable>
          </View>
        </View>
      )}

      {/* Panel Reader Settings Sheet */}
      <Modal
        visible={activeSheet === 'settings'}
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
              <Text style={styles.sheetTitle}>Panel o‘quvchi sozlamalari</Text>
              <Pressable
                onPress={() => setActiveSheet('none')}
                style={styles.sheetCloseBtn}
              >
                <Ionicons name="close" size={18} color="#F6EFE4" />
              </Pressable>
            </View>

            {/* Reading Mode */}
            <Text style={styles.sheetLabel}>O‘qish rejimi</Text>
            <View style={styles.segmentedRow}>
              <Pressable
                onPress={() => updateReaderPreferences({ panelMode: 'vertical' })}
                style={[
                  styles.segmentBtn,
                  readingMode === 'vertical' && styles.segmentBtnActive,
                ]}
              >
                <Text
                  style={[
                    styles.segmentBtnText,
                    readingMode === 'vertical' && styles.segmentBtnTextActive,
                  ]}
                >
                  Vertikal (Webtoon)
                </Text>
              </Pressable>
              <Pressable
                onPress={() => updateReaderPreferences({ panelMode: 'paged' })}
                style={[
                  styles.segmentBtn,
                  readingMode === 'paged' && styles.segmentBtnActive,
                ]}
              >
                <Text
                  style={[
                    styles.segmentBtnText,
                    readingMode === 'paged' && styles.segmentBtnTextActive,
                  ]}
                >
                  Sahifalab
                </Text>
              </Pressable>
            </View>

            {/* Direction Toggle (RTL for Manga / LTR for Comics) */}
            <Text style={styles.sheetLabel}>Sahifa yo‘nalishi</Text>
            <View style={styles.segmentedRow}>
              <Pressable
                onPress={() => setDirection('rtl')}
                style={[
                  styles.segmentBtn,
                  direction === 'rtl' && styles.segmentBtnActive,
                ]}
              >
                <Text
                  style={[
                    styles.segmentBtnText,
                    direction === 'rtl' && styles.segmentBtnTextActive,
                  ]}
                >
                  RTL (O‘ngdan chapga)
                </Text>
              </Pressable>
              <Pressable
                onPress={() => setDirection('ltr')}
                style={[
                  styles.segmentBtn,
                  direction === 'ltr' && styles.segmentBtnActive,
                ]}
              >
                <Text
                  style={[
                    styles.segmentBtnText,
                    direction === 'ltr' && styles.segmentBtnTextActive,
                  ]}
                >
                  LTR (Chapdan o‘ngga)
                </Text>
              </Pressable>
            </View>

            {/* Night Dim / Brightness Overlay */}
            <Text style={styles.sheetLabel}>
              Tungi qoraytirish ({Math.round(dimLevel * 100)}%)
            </Text>
            <View style={styles.segmentedRow}>
              {[
                { val: 0, label: '0%' },
                { val: 0.2, label: '20%' },
                { val: 0.4, label: '40%' },
                { val: 0.6, label: '60%' },
              ].map(opt => {
                const active = Math.abs(dimLevel - opt.val) < 0.05;
                return (
                  <Pressable
                    key={opt.label}
                    onPress={() => updateReaderPreferences({ dimLevel: opt.val })}
                    style={[
                      styles.segmentBtn,
                      active && styles.segmentBtnActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.segmentBtnText,
                        active && styles.segmentBtnTextActive,
                      ]}
                    >
                      {opt.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {/* Optional MangaDex Live Pages Loader */}
            {isManga && (
              <Pressable
                onPress={() => {
                  void handleLoadMangaDex();
                }}
                style={styles.mangadexBtn}
                accessibilityRole="button"
              >
                {loadingLive ? (
                  <ActivityIndicator size="small" color="#240B11" />
                ) : (
                  <Ionicons
                    name={useLivePages ? 'layers' : 'cloud-download-outline'}
                    size={17}
                    color="#240B11"
                  />
                )}
                <Text style={styles.mangadexBtnText}>
                  {useLivePages
                    ? 'Mahalliy o‘zbekcha panellarga qaytish'
                    : 'MangaDex jonli sahifalarini sinab ko‘rish'}
                </Text>
              </Pressable>
            )}
          </View>
        </View>
      </Modal>

      {/* Chapters Sheet */}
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
              { maxHeight: '70%', paddingBottom: Math.max(insets.bottom, 16) + 8 },
            ]}
          >
            <View style={styles.sheetHandle} />
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>
                {isManga ? 'Boblar' : 'Sonlar'} ({chapters.length})
              </Text>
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
                  const active = idx === chapterIndex;
                  return (
                    <Pressable
                      key={ch.id}
                      onPress={() => goToChapter(idx)}
                      style={[
                        styles.chapterSheetRow,
                        active && styles.chapterSheetRowActive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.chapterSheetTitle,
                          active && { color: '#85CED1' },
                        ]}
                        numberOfLines={1}
                      >
                        {ch.title}
                      </Text>
                      <Text style={styles.chapterSheetMeta}>
                        {ch.pagesCount} sahifa
                      </Text>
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

export default PanelReaderView;

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#0D1014',
  },
  verticalSlide: {
    marginBottom: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pagedSlide: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  panelFrame: {
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: '#161B22',
    borderWidth: 1.5,
    borderColor: 'rgba(216, 212, 204, 0.2)',
    justifyContent: 'space-between',
    padding: 14,
    position: 'relative',
  },
  panelTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  sceneTag: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: 'rgba(13, 16, 20, 0.84)',
    borderWidth: 1,
    borderColor: 'rgba(133, 206, 209, 0.45)',
  },
  sceneTagText: {
    color: '#85CED1',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.7,
  },
  sfxStamp: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    transform: [{ rotate: '-4deg' }],
  },
  sfxManga: {
    backgroundColor: '#6B1F2E',
    borderWidth: 1.5,
    borderColor: '#85CED1',
  },
  sfxComic: {
    backgroundColor: '#F5B041',
    borderWidth: 1.5,
    borderColor: '#240B11',
  },
  sfxText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 1,
  },
  panelBottomStack: {
    gap: 10,
    paddingBottom: 14,
  },
  narrationBox: {
    backgroundColor: 'rgba(244, 236, 216, 0.94)',
    borderLeftWidth: 3.5,
    borderLeftColor: '#6B1F2E',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  narrationText: {
    color: '#1F1B1C',
    fontSize: 12.5,
    fontWeight: '600',
    lineHeight: 18,
  },
  dialogueBubble: {
    maxWidth: '86%',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#1A1F26',
    paddingHorizontal: 13,
    paddingVertical: 9,
  },
  dialogueLeft: {
    alignSelf: 'flex-start',
    borderBottomLeftRadius: 4,
  },
  dialogueRight: {
    alignSelf: 'flex-end',
    borderBottomRightRadius: 4,
  },
  dialogueSpeaker: {
    color: '#6B1F2E',
    fontSize: 10.5,
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
    marginBottom: 2,
  },
  dialogueLine: {
    color: '#14171C',
    fontSize: 13,
    fontWeight: '700',
    lineHeight: 18,
  },
  pageCornerPill: {
    position: 'absolute',
    right: 10,
    bottom: 8,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
    backgroundColor: 'rgba(13, 16, 20, 0.82)',
  },
  pageCornerText: {
    color: '#D8D4CC',
    fontSize: 10,
    fontWeight: '800',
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
    backgroundColor: 'rgba(13, 16, 20, 0.92)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(216, 212, 204, 0.12)',
    zIndex: 30,
  },
  hudCircleBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#6B1F2E',
    borderWidth: 1,
    borderColor: 'rgba(133, 206, 209, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  hudTitleCol: {
    flex: 1,
    paddingHorizontal: 10,
  },
  hudTitle: {
    color: '#F6EFE4',
    fontSize: 14.5,
    fontWeight: '800',
  },
  hudSub: {
    color: '#D8D4CC',
    fontSize: 11,
    marginTop: 1,
  },
  hudRightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  bottomHud: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 14,
    paddingTop: 10,
    backgroundColor: 'rgba(13, 16, 20, 0.94)',
    borderTopWidth: 1,
    borderTopColor: 'rgba(216, 212, 204, 0.12)',
    gap: 8,
    zIndex: 30,
  },
  liveNoticeText: {
    color: '#F5B041',
    fontSize: 11,
    fontWeight: '700',
    textAlign: 'center',
  },
  pageCounterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pageCounterText: {
    color: '#85CED1',
    fontSize: 12.5,
    fontWeight: '800',
  },
  zoomHintText: {
    color: '#9AA5B4',
    fontSize: 10.5,
  },
  bottomActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  chapterNavBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: '#1A1F26',
    borderWidth: 1,
    borderColor: 'rgba(216, 212, 204, 0.18)',
  },
  disabledBtn: {
    opacity: 0.35,
  },
  chapterNavText: {
    color: '#F6EFE4',
    fontSize: 12,
    fontWeight: '700',
  },
  chapterListPill: {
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
  chapterListPillText: {
    color: '#F6EFE4',
    fontSize: 12,
    fontWeight: '700',
  },
  sheetBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(10, 14, 20, 0.72)',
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
  sheetLabel: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#D8D4CC',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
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
    paddingHorizontal: 6,
  },
  segmentBtnActive: {
    backgroundColor: '#85CED1',
    borderColor: '#85CED1',
  },
  segmentBtnText: {
    color: '#F6EFE4',
    fontSize: 11.5,
    fontWeight: '700',
    textAlign: 'center',
  },
  segmentBtnTextActive: {
    color: '#240B11',
    fontWeight: '800',
  },
  mangadexBtn: {
    marginTop: 4,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#85CED1',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  mangadexBtnText: {
    color: '#240B11',
    fontSize: 12.5,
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
  chapterSheetMeta: {
    color: '#D8D4CC',
    fontSize: 11.5,
  },
});
