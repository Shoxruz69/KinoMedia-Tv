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
  useWindowDimensions,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import {
  ComicReadDirection,
  getComicOrMangaItem,
  LIBRARY_CATALOG,
} from '../../../src/data/libraryCatalog';
import { ComicPanelView } from '../../../src/components/reader/ComicPanelView';
import { useAppStore } from '../../../src/store';
import { safeBack } from '../../../src/utils/safeNavigation';
import { safeHapticSelection } from '../../../src/utils/haptics';
import {
  ComicBgTheme,
  computeReadingPercent,
  resolveTapZoneDelta,
} from '../../../src/utils/readerHelpers';

type ComicSheet = null | 'chapters' | 'settings';

const COMIC_BG_COLORS: Record<ComicBgTheme, string> = {
  dark: '#09080C',
  burgundy: '#2B0D14',
  cream: '#E6DCCB',
};

const DIRECTION_LABELS: Record<ComicReadDirection, string> = {
  webtoon: 'WEBTOON',
  rtl: 'MANGA RTL',
  ltr: 'KOMIKS LTR',
};

export default function ComicReaderScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { height: windowHeight } = useWindowDimensions();

  const fallbackItem = useMemo(
    () => LIBRARY_CATALOG.find(item => item.type === 'manga' || item.type === 'comic'),
    []
  );
  const item = useMemo(
    () =>
      getComicOrMangaItem(id) ||
      (fallbackItem && (fallbackItem.type === 'manga' || fallbackItem.type === 'comic')
        ? fallbackItem
        : undefined),
    [id, fallbackItem]
  );

  const readerPreferences = useAppStore(s => s.readerPreferences);
  const updateReaderPreferences = useAppStore(s => s.updateReaderPreferences);
  const readingProgress = useAppStore(s => s.readingProgress);
  const saveReadingProgress = useAppStore(s => s.saveReadingProgress);

  const savedEntry = item ? readingProgress[item.id] : undefined;
  const [chapterIndex, setChapterIndex] = useState<number>(savedEntry?.chapterIndex ?? 0);
  const [pageIndex, setPageIndex] = useState<number>(savedEntry?.pageIndex ?? 0);
  const [direction, setDirection] = useState<ComicReadDirection>(
    item?.defaultDirection || readerPreferences.comicDirection || 'webtoon'
  );
  const [hudVisible, setHudVisible] = useState<boolean>(true);
  const [zoomed, setZoomed] = useState<boolean>(false);
  const [activeSheet, setActiveSheet] = useState<ComicSheet>(null);

  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);

  // Sync direction if item changes
  useEffect(() => {
    if (item?.defaultDirection) {
      setDirection(item.defaultDirection);
    }
  }, [item?.id, item?.defaultDirection]);

  // Android back handler closes modal first (native only)
  useEffect(() => {
    if (Platform.OS === 'web' || !activeSheet) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      setActiveSheet(null);
      return true;
    });
    return () => sub.remove();
  }, [activeSheet]);

  const safeChapterIndex = item
    ? Math.min(Math.max(0, chapterIndex), Math.max(0, item.chapters.length - 1))
    : 0;
  const currentChapter = item?.chapters[safeChapterIndex];
  const pages = currentChapter?.pages || [];
  const safePageIndex = Math.min(Math.max(0, pageIndex), Math.max(0, pages.length - 1));
  const currentPage = pages[safePageIndex];

  const overallPercent = useMemo(() => {
    if (!item || pages.length === 0) return 0;
    return computeReadingPercent(
      safeChapterIndex,
      item.chapters.length,
      direction === 'webtoon' ? pages.length - 1 : safePageIndex,
      pages.length
    );
  }, [item, safeChapterIndex, direction, safePageIndex, pages.length]);

  useEffect(() => {
    if (!item || pages.length === 0) return;
    saveReadingProgress({
      itemId: item.id,
      chapterIndex: safeChapterIndex,
      pageIndex: safePageIndex,
      percent: overallPercent,
    });
  }, [item, safeChapterIndex, safePageIndex, pages.length, overallPercent, saveReadingProgress]);

  if (!item || !currentChapter) {
    return (
      <View style={[styles.emptyScreen, { paddingTop: insets.top }]}>
        <Text style={styles.emptyScreenText}>Manga yoki komiks topilmadi</Text>
        <Pressable onPress={() => safeBack(router)} style={styles.backFallbackBtn}>
          <Text style={styles.backFallbackText}>Orqaga</Text>
        </Pressable>
      </View>
    );
  }

  const isManga = item.type === 'manga';
  const bgTheme = readerPreferences.comicBg || 'dark';
  const canvasBg = COMIC_BG_COLORS[bgTheme];
  const panelHeight = Math.max(460, Math.min(640, Math.round(windowHeight * 0.72)));

  const goToChapter = (nextIdx: number, startPage = 0) => {
    if (nextIdx < 0 || nextIdx >= item.chapters.length) return;
    safeHapticSelection();
    setChapterIndex(nextIdx);
    setPageIndex(startPage);
    setZoomed(false);
    scrollRef.current?.scrollTo({ y: 0, animated: true });
  };

  const stepPage = (delta: -1 | 1) => {
    const nextPage = safePageIndex + delta;
    if (nextPage >= 0 && nextPage < pages.length) {
      safeHapticSelection();
      setPageIndex(nextPage);
      setZoomed(false);
      return;
    }
    if (delta > 0 && safeChapterIndex < item.chapters.length - 1) {
      goToChapter(safeChapterIndex + 1, 0);
    } else if (delta < 0 && safeChapterIndex > 0) {
      const prevChapter = item.chapters[safeChapterIndex - 1];
      goToChapter(safeChapterIndex - 1, Math.max(0, (prevChapter?.pages.length || 1) - 1));
    }
  };

  const handleZoneTap = (zone: 'left' | 'right') => {
    const delta = resolveTapZoneDelta(zone, direction);
    stepPage(delta);
  };

  const handleSelectDirection = (nextDir: ComicReadDirection) => {
    safeHapticSelection();
    setDirection(nextDir);
    updateReaderPreferences({ comicDirection: nextDir });
  };

  return (
    <View style={[styles.container, { backgroundColor: canvasBg }]}>
      {/* TOP FLOATING READER BAR */}
      {hudVisible && (
        <View
          style={[
            styles.topBar,
            { paddingTop: Math.max(insets.top, 10) },
          ]}
        >
          <Pressable
            onPress={() => safeBack(router)}
            style={styles.topIconBtn}
            accessibilityRole="button"
            accessibilityLabel="Orqaga"
          >
            <Ionicons name="arrow-back" size={22} color="#F6EFE4" />
          </Pressable>

          <View style={styles.topTitleCol}>
            <View style={styles.topTitleRow}>
              <Text style={styles.topTitle} numberOfLines={1}>
                {item.title}
              </Text>
              <View style={styles.modeTag}>
                <Text style={styles.modeTagText}>{DIRECTION_LABELS[direction]}</Text>
              </View>
            </View>
            <Text style={styles.topSub} numberOfLines={1}>
              {currentChapter.title}
            </Text>
          </View>

          <View style={styles.topActions}>
            <Pressable
              onPress={() => {
                safeHapticSelection();
                setZoomed(z => !z);
              }}
              style={[styles.topIconBtn, zoomed && styles.topIconBtnActive]}
              accessibilityRole="button"
              accessibilityLabel="Yaqinlashtirish"
            >
              <Ionicons
                name={zoomed ? 'contract-outline' : 'expand-outline'}
                size={20}
                color={zoomed ? '#240B11' : '#F6EFE4'}
              />
            </Pressable>

            <Pressable
              onPress={() => {
                safeHapticSelection();
                setActiveSheet('chapters');
              }}
              style={styles.topIconBtn}
              accessibilityRole="button"
              accessibilityLabel="Boblar"
            >
              <Ionicons name="layers-outline" size={21} color="#F6EFE4" />
            </Pressable>

            <Pressable
              onPress={() => {
                safeHapticSelection();
                setActiveSheet('settings');
              }}
              style={styles.topIconBtn}
              accessibilityRole="button"
              accessibilityLabel="O'qish sozlamalari"
            >
              <Ionicons name="settings-outline" size={20} color="#F6EFE4" />
            </Pressable>
          </View>
        </View>
      )}

      {/* READER BODY: WEBTOON VERTICAL STRIP vs MANGA RTL / COMIC LTR PAGED */}
      {direction === 'webtoon' ? (
        <ScrollView
          ref={scrollRef}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.webtoonScrollContent,
            {
              paddingTop: hudVisible ? 6 : insets.top + 8,
              paddingBottom: insets.bottom + 110,
            },
          ]}
        >
          <View style={[styles.webtoonColumn, zoomed && styles.zoomedWrap]}>
            {pages.map(page => (
              <Pressable
                key={page.id}
                onPress={() => setHudVisible(v => !v)}
                style={styles.webtoonPageTouch}
              >
                <ComicPanelView
                  page={page}
                  isManga={isManga}
                  height={zoomed ? Math.round(panelHeight * 1.25) : panelHeight}
                  seamless
                />
              </Pressable>
            ))}
          </View>

          {/* End of Chapter Card */}
          <View style={styles.chapterEndCard}>
            {safeChapterIndex < item.chapters.length - 1 ? (
              <>
                <Text style={styles.chapterEndLabel}>KEYINGI BOB TAYYOR</Text>
                <Text style={styles.chapterEndTitle}>
                  {item.chapters[safeChapterIndex + 1]?.title}
                </Text>
                <Pressable
                  onPress={() => goToChapter(safeChapterIndex + 1, 0)}
                  style={styles.nextChapterBtn}
                  accessibilityRole="button"
                >
                  <Text style={styles.nextChapterBtnText}>Keyingi bobni ochish</Text>
                  <Ionicons name="arrow-forward" size={16} color="#240B11" />
                </Pressable>
              </>
            ) : (
              <>
                <Ionicons name="checkmark-circle" size={32} color="#85CED1" />
                <Text style={styles.chapterEndTitle}>
                  Barcha mavjud boblar ko'rib chiqildi!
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
        /* PAGED MODE (MANGA RTL or COMIC LTR) */
        <View style={styles.pagedStage}>
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={[
              styles.pagedScrollContent,
              { paddingBottom: insets.bottom + 98 },
            ]}
          >
            {/* Direction Guidance Hint */}
            {hudVisible && (
              <View style={styles.directionHintPill}>
                <Ionicons
                  name={direction === 'rtl' ? 'arrow-back' : 'arrow-forward'}
                  size={13}
                  color="#85CED1"
                />
                <Text style={styles.directionHintText}>
                  {direction === 'rtl'
                    ? "Manga (O'ngdan chapga): chap tomonga bosing → keyingi sahifa"
                    : "Komiks (Chapdan o'ngga): o'ng tomonga bosing → keyingi sahifa"}
                </Text>
              </View>
            )}

            {currentPage && (
              <View style={[styles.pagedPanelWrapper, zoomed && styles.zoomedWrap]}>
                <ComicPanelView
                  page={currentPage}
                  isManga={isManga}
                  height={zoomed ? Math.round(panelHeight * 1.28) : panelHeight}
                />

                {/* Invisible Tap Zones: Left / Center HUD / Right */}
                <View style={styles.tapZonesOverlay}>
                  <Pressable
                    onPress={() => handleZoneTap('left')}
                    style={styles.sideTapZone}
                    accessibilityLabel={
                      direction === 'rtl' ? 'Keyingi sahifa' : 'Oldingi sahifa'
                    }
                  />
                  <Pressable
                    onPress={() => setHudVisible(v => !v)}
                    style={styles.centerTapZone}
                    accessibilityLabel="Menyuni ko'rsatish yoki yashirish"
                  />
                  <Pressable
                    onPress={() => handleZoneTap('right')}
                    style={styles.sideTapZone}
                    accessibilityLabel={
                      direction === 'rtl' ? 'Oldingi sahifa' : 'Keyingi sahifa'
                    }
                  />
                </View>
              </View>
            )}
          </ScrollView>
        </View>
      )}

      {/* BOTTOM FLOATING SCRUB & NAVIGATION BAR */}
      {hudVisible && (
        <View
          style={[
            styles.bottomBar,
            { paddingBottom: Math.max(insets.bottom, 12) },
          ]}
        >
          {direction !== 'webtoon' && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.pageDotsRow}
            >
              {pages.map((p, idx) => {
                const active = idx === safePageIndex;
                return (
                  <Pressable
                    key={p.id}
                    onPress={() => {
                      safeHapticSelection();
                      setPageIndex(idx);
                    }}
                    style={[styles.pageNumChip, active && styles.pageNumChipActive]}
                    accessibilityRole="button"
                  >
                    <Text
                      style={[
                        styles.pageNumChipText,
                        active && styles.pageNumChipTextActive,
                      ]}
                    >
                      {idx + 1}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          )}

          <View style={styles.bottomControlsRow}>
            <Pressable
              onPress={() =>
                direction === 'webtoon'
                  ? goToChapter(safeChapterIndex - 1, 0)
                  : stepPage(-1)
              }
              disabled={
                direction === 'webtoon'
                  ? safeChapterIndex === 0
                  : safeChapterIndex === 0 && safePageIndex === 0
              }
              style={[
                styles.navPillBtn,
                (direction === 'webtoon'
                  ? safeChapterIndex === 0
                  : safeChapterIndex === 0 && safePageIndex === 0) &&
                  styles.disabledBtn,
              ]}
              accessibilityRole="button"
            >
              <Ionicons name="chevron-back" size={16} color="#F6EFE4" />
              <Text style={styles.navPillText}>
                {direction === 'webtoon' ? 'Oldingi bob' : 'Oldingi'}
              </Text>
            </Pressable>

            <Text style={styles.bottomPageCounter}>
              {direction === 'webtoon'
                ? `${pages.length} sahifa • Bob ${safeChapterIndex + 1}/${item.chapters.length}`
                : `Sahifa ${safePageIndex + 1} / ${pages.length}`}
            </Text>

            <Pressable
              onPress={() =>
                direction === 'webtoon'
                  ? goToChapter(safeChapterIndex + 1, 0)
                  : stepPage(1)
              }
              disabled={
                direction === 'webtoon'
                  ? safeChapterIndex === item.chapters.length - 1
                  : safeChapterIndex === item.chapters.length - 1 &&
                    safePageIndex === pages.length - 1
              }
              style={[
                styles.navPillBtn,
                styles.navPillBtnAccent,
                (direction === 'webtoon'
                  ? safeChapterIndex === item.chapters.length - 1
                  : safeChapterIndex === item.chapters.length - 1 &&
                    safePageIndex === pages.length - 1) && styles.disabledBtn,
              ]}
              accessibilityRole="button"
            >
              <Text style={styles.navPillTextAccent}>
                {direction === 'webtoon' ? 'Keyingi bob' : 'Keyingi'}
              </Text>
              <Ionicons name="chevron-forward" size={16} color="#240B11" />
            </Pressable>
          </View>
        </View>
      )}

      {/* CHAPTERS MODAL SHEET */}
      <Modal
        visible={activeSheet === 'chapters'}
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
              <Text style={styles.sheetTitle}>Boblar ro'yxati</Text>
              <Pressable
                onPress={() => setActiveSheet(null)}
                style={styles.sheetCloseBtn}
                accessibilityRole="button"
              >
                <Ionicons name="close" size={20} color="#F6EFE4" />
              </Pressable>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              style={styles.sheetList}
              contentContainerStyle={styles.sheetListContent}
            >
              {item.chapters.map((ch, idx) => {
                const active = idx === safeChapterIndex;
                return (
                  <Pressable
                    key={ch.id}
                    onPress={() => {
                      goToChapter(idx, 0);
                      setActiveSheet(null);
                    }}
                    style={[styles.chapterRow, active && styles.chapterRowActive]}
                    accessibilityRole="button"
                  >
                    <View style={styles.flexOne}>
                      <Text
                        style={[
                          styles.chapterRowTitle,
                          active && styles.chapterRowTitleActive,
                        ]}
                      >
                        {ch.title}
                      </Text>
                      <Text style={styles.chapterRowSub}>{`${ch.pages.length} ta sahifa`}</Text>
                    </View>
                    {active && <Ionicons name="checkmark-circle" size={18} color="#85CED1" />}
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* READER SETTINGS MODAL SHEET */}
      <Modal
        visible={activeSheet === 'settings'}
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
              <Text style={styles.sheetTitle}>Manga / Komiks rejimi</Text>
              <Pressable
                onPress={() => setActiveSheet(null)}
                style={styles.sheetCloseBtn}
                accessibilityRole="button"
              >
                <Ionicons name="close" size={20} color="#F6EFE4" />
              </Pressable>
            </View>

            <Text style={styles.sheetLabel}>O'QISH YO'NALISHI</Text>
            {(
              [
                {
                  val: 'webtoon',
                  label: 'Webtoon (Vertikal tasma)',
                  desc: 'Panellar uzluksiz pastga qarab silliq skroll qilinadi',
                },
                {
                  val: 'rtl',
                  label: "Manga (O'ngdan chapga — RTL)",
                  desc: "An'anaviy yaponcha manga varaqlash yo'nalishi",
                },
                {
                  val: 'ltr',
                  label: "Komiks (Chapdan o'ngga — LTR)",
                  desc: "Klassik g'arb komiksi varaqlash yo'nalishi",
                },
              ] as const
            ).map(opt => {
              const active = direction === opt.val;
              return (
                <Pressable
                  key={opt.val}
                  onPress={() => handleSelectDirection(opt.val)}
                  style={[styles.chapterRow, active && styles.chapterRowActive]}
                  accessibilityRole="button"
                >
                  <View style={styles.flexOne}>
                    <Text
                      style={[
                        styles.chapterRowTitle,
                        active && styles.chapterRowTitleActive,
                      ]}
                    >
                      {opt.label}
                    </Text>
                    <Text style={styles.chapterRowSub}>{opt.desc}</Text>
                  </View>
                  {active && <Ionicons name="checkmark-circle" size={18} color="#85CED1" />}
                </Pressable>
              );
            })}

            <Text style={styles.sheetLabel}>ORQA FON RANGI</Text>
            <View style={styles.bgSwatchesRow}>
              {(
                [
                  { id: 'dark', label: 'Chuqur qora', color: '#09080C' },
                  { id: 'burgundy', label: 'Bordo', color: '#2B0D14' },
                  { id: 'cream', label: 'Krem', color: '#E6DCCB' },
                ] as const
              ).map(bg => {
                const active = bgTheme === bg.id;
                return (
                  <Pressable
                    key={bg.id}
                    onPress={() => {
                      safeHapticSelection();
                      updateReaderPreferences({ comicBg: bg.id });
                    }}
                    style={[styles.bgChoice, active && styles.bgChoiceActive]}
                    accessibilityRole="button"
                  >
                    <View style={[styles.bgDot, { backgroundColor: bg.color }]} />
                    <Text style={styles.bgChoiceText}>{bg.label}</Text>
                  </Pressable>
                );
              })}
            </View>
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
    backgroundColor: '#09080C',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  emptyScreenText: {
    color: '#F6EFE4',
    fontSize: 16,
    fontWeight: '700',
  },
  backFallbackBtn: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: '#85CED1',
  },
  backFallbackText: {
    color: '#240B11',
    fontWeight: '800',
  },

  // Top Floating Bar
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingBottom: 10,
    backgroundColor: 'rgba(18, 12, 16, 0.92)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(133, 206, 209, 0.22)',
    gap: 8,
    zIndex: 25,
  },
  topIconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(246, 239, 228, 0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  topIconBtnActive: {
    backgroundColor: '#85CED1',
  },
  topTitleCol: {
    flex: 1,
  },
  topTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  topTitle: {
    color: '#F6EFE4',
    fontSize: 14.5,
    fontWeight: '800',
    flexShrink: 1,
  },
  modeTag: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 5,
    backgroundColor: 'rgba(133, 206, 209, 0.20)',
  },
  modeTagText: {
    color: '#85CED1',
    fontSize: 9,
    fontWeight: '900',
  },
  topSub: {
    color: '#E6DCCB',
    fontSize: 11.5,
    opacity: 0.85,
  },
  topActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },

  // Webtoon Strip Mode
  webtoonScrollContent: {
    alignItems: 'center',
  },
  webtoonColumn: {
    width: '100%',
    maxWidth: 640,
  },
  webtoonPageTouch: {
    width: '100%',
  },
  zoomedWrap: {
    maxWidth: 820,
  },

  // Paged Mode
  pagedStage: {
    flex: 1,
  },
  pagedScrollContent: {
    paddingHorizontal: 14,
    paddingTop: 12,
    alignItems: 'center',
    gap: 10,
  },
  directionHintPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: 'rgba(107, 31, 46, 0.85)',
    borderWidth: 1,
    borderColor: 'rgba(133, 206, 209, 0.30)',
  },
  directionHintText: {
    color: '#F6EFE4',
    fontSize: 11,
    fontWeight: '700',
  },
  pagedPanelWrapper: {
    width: '100%',
    maxWidth: 620,
    position: 'relative',
  },
  tapZonesOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
  },
  sideTapZone: {
    flex: 1,
    height: '100%',
  },
  centerTapZone: {
    flex: 1.2,
    height: '100%',
  },

  // Chapter End Banner
  chapterEndCard: {
    width: '92%',
    maxWidth: 580,
    marginTop: 22,
    padding: 20,
    borderRadius: 20,
    backgroundColor: '#6B1F2E',
    borderWidth: 1,
    borderColor: 'rgba(133, 206, 209, 0.30)',
    alignItems: 'center',
    gap: 8,
  },
  chapterEndLabel: {
    color: '#85CED1',
    fontSize: 10.5,
    fontWeight: '900',
    letterSpacing: 1,
  },
  chapterEndTitle: {
    color: '#F6EFE4',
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

  // Bottom Controls Bar
  bottomBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 14,
    paddingTop: 10,
    backgroundColor: 'rgba(18, 12, 16, 0.94)',
    borderTopWidth: 1,
    borderTopColor: 'rgba(133, 206, 209, 0.22)',
    gap: 10,
  },
  pageDotsRow: {
    gap: 6,
    paddingHorizontal: 2,
  },
  pageNumChip: {
    minWidth: 32,
    height: 28,
    borderRadius: 8,
    backgroundColor: 'rgba(246, 239, 228, 0.10)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  pageNumChipActive: {
    backgroundColor: '#85CED1',
  },
  pageNumChipText: {
    color: '#E6DCCB',
    fontSize: 12,
    fontWeight: '700',
  },
  pageNumChipTextActive: {
    color: '#240B11',
    fontWeight: '900',
  },
  bottomControlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  navPillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: 'rgba(246, 239, 228, 0.12)',
  },
  navPillBtnAccent: {
    backgroundColor: '#85CED1',
  },
  disabledBtn: {
    opacity: 0.35,
  },
  navPillText: {
    color: '#F6EFE4',
    fontSize: 12.5,
    fontWeight: '700',
  },
  navPillTextAccent: {
    color: '#240B11',
    fontSize: 12.5,
    fontWeight: '800',
  },
  bottomPageCounter: {
    color: '#E6DCCB',
    fontSize: 12.5,
    fontWeight: '700',
  },

  // Modal Sheets
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.68)',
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
    maxHeight: '80%',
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
  sheetList: {
    maxHeight: 320,
  },
  sheetListContent: {
    gap: 8,
    paddingBottom: 6,
  },
  chapterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 13,
    borderRadius: 14,
    backgroundColor: '#541622',
    borderWidth: 1,
    borderColor: 'rgba(246, 239, 228, 0.10)',
  },
  chapterRowActive: {
    borderColor: '#85CED1',
    backgroundColor: 'rgba(133, 206, 209, 0.16)',
  },
  chapterRowTitle: {
    color: '#F6EFE4',
    fontSize: 14,
    fontWeight: '700',
  },
  chapterRowTitleActive: {
    color: '#85CED1',
  },
  chapterRowSub: {
    color: '#E6DCCB',
    fontSize: 12,
    marginTop: 2,
  },
  bgSwatchesRow: {
    flexDirection: 'row',
    gap: 8,
  },
  bgChoice: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: '#541622',
    borderWidth: 1,
    borderColor: 'rgba(246, 239, 228, 0.12)',
  },
  bgChoiceActive: {
    borderColor: '#85CED1',
  },
  bgDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(246, 239, 228, 0.45)',
  },
  bgChoiceText: {
    color: '#F6EFE4',
    fontSize: 12,
    fontWeight: '700',
  },
});
