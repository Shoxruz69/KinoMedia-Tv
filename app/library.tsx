import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  TextInput,
  useWindowDimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';

import {
  filterLibraryItems,
  getLibraryCoverSource,
  getLibraryItem,
  LibraryItem,
  LibraryItemType,
} from '../src/data/libraryCatalog';
import { useAppStore } from '../src/store';
import { canNavigate, safeBack } from '../src/utils/safeNavigation';
import { AppGradientBackground } from '../src/ui/AppGradientBackground';
import { colors } from '../src/theme/tokens';

type FilterTab = 'all' | LibraryItemType;

const FILTER_TABS: { key: FilterTab; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { key: 'all', label: 'Barchasi', icon: 'grid-outline' },
  { key: 'book', label: 'Kitoblar', icon: 'book-outline' },
  { key: 'manga', label: 'Mangalar', icon: 'flash-outline' },
  { key: 'comic', label: 'Komikslar', icon: 'color-palette-outline' },
];

function getTypeLabel(type: LibraryItemType): string {
  if (type === 'book') return 'KITOB';
  if (type === 'manga') return 'MANGA';
  return 'KOMIKS';
}

function getTypeBadgeStyle(type: LibraryItemType) {
  if (type === 'book') {
    return { bg: '#6B1F2E', text: '#F6EFE4' };
  }
  if (type === 'manga') {
    return { bg: '#240B11', text: '#F5B041' };
  }
  return { bg: '#85CED1', text: '#240B11' };
}

export default function LibraryScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width: screenWidth } = useWindowDimensions();

  const readingProgress = useAppStore(s => s.readingProgress);

  const [activeTab, setActiveTab] = useState<FilterTab>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredItems = useMemo(
    () => filterLibraryItems(activeTab, searchQuery),
    [activeTab, searchQuery]
  );

  const continueReadingItems = useMemo(() => {
    return Object.values(readingProgress)
      .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))
      .map(entry => {
        const item = getLibraryItem(entry.itemId);
        if (!item) return null;
        return { item, entry };
      })
      .filter(Boolean) as { item: LibraryItem; entry: (typeof readingProgress)[string] }[];
  }, [readingProgress]);

  const featuredItem = filteredItems[0] || null;
  const gridItems = searchQuery.trim() ? filteredItems : filteredItems;

  const isWide = screenWidth >= 720;
  const cardWidth = useMemo(() => {
    const horizontalPad = 32;
    const gap = 12;
    const cols = isWide ? 4 : 2;
    return Math.floor((Math.min(screenWidth, 960) - horizontalPad - gap * (cols - 1)) / cols);
  }, [screenWidth, isWide]);

  const handleOpenItem = (item: LibraryItem) => {
    if (!canNavigate(`read:${item.id}`, 450)) return;
    if (item.type === 'book') {
      router.push({ pathname: '/read/book/[id]', params: { id: item.id } } as any);
    } else {
      router.push({ pathname: '/read/comic/[id]', params: { id: item.id } } as any);
    }
  };

  return (
    <AppGradientBackground style={[styles.container, { paddingTop: insets.top }]}>
      {/* Top Editorial Header */}
      <View style={styles.header}>
        <Pressable
          onPress={() => safeBack(router)}
          style={styles.backBtn}
          accessibilityRole="button"
          accessibilityLabel="Orqaga"
        >
          <Ionicons name="arrow-back" size={22} color="#F6EFE4" />
        </Pressable>

        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Mutolaa va Komikslar</Text>
          <Text style={styles.headerSub}>Kitoblar • Manga • Rangli Komikslar</Text>
        </View>

        <View style={styles.countPill}>
          <Text style={styles.countPillText}>{filteredItems.length}</Text>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 36 },
        ]}
      >
        {/* Search Input */}
        <View style={styles.searchBox}>
          <Ionicons name="search-outline" size={18} color="#85CED1" />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Kitob, manga, muallif yoki janr qidiring..."
            placeholderTextColor="rgba(246, 239, 228, 0.56)"
            style={styles.searchInput}
          />
          {searchQuery.length > 0 && (
            <Pressable
              onPress={() => setSearchQuery('')}
              style={styles.clearBtn}
              accessibilityRole="button"
              accessibilityLabel="Tozalash"
            >
              <Ionicons name="close-circle" size={18} color="#85CED1" />
            </Pressable>
          )}
        </View>

        {/* Format Filter Tabs */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabsRow}
        >
          {FILTER_TABS.map(tab => {
            const active = activeTab === tab.key;
            return (
              <Pressable
                key={tab.key}
                onPress={() => {
                  setActiveTab(tab.key);
                }}
                style={[styles.filterPill, active && styles.filterPillActive]}
                accessibilityRole="button"
              >
                <Ionicons
                  name={tab.icon}
                  size={15}
                  color={active ? '#240B11' : '#F6EFE4'}
                />
                <Text style={[styles.filterPillText, active && styles.filterPillTextActive]}>
                  {tab.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Continue Reading Rail (Only appears after user actually starts reading!) */}
        {continueReadingItems.length > 0 && !searchQuery.trim() && (
          <View style={styles.sectionBlock}>
            <View style={styles.sectionHeader}>
              <Ionicons name="bookmark" size={16} color={colors.aqua} />
              <Text style={styles.sectionTitle}>O'qishda davom etish</Text>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.continueRail}
            >
              {continueReadingItems.map(({ item, entry }) => {
                const badge = getTypeBadgeStyle(item.type);
                return (
                  <Pressable
                    key={item.id}
                    onPress={() => handleOpenItem(item)}
                    style={({ pressed }) => [styles.continueCard, pressed && styles.pressed]}
                    accessibilityRole="button"
                  >
                    <Image
                      source={getLibraryCoverSource(item.coverArtKey)}
                      style={styles.continueThumb}
                      contentFit="cover"
                    />
                    <View style={styles.continueInfo}>
                      <View style={[styles.miniTypePill, { backgroundColor: badge.bg }]}>
                        <Text style={[styles.miniTypeText, { color: badge.text }]}>
                          {getTypeLabel(item.type)}
                        </Text>
                      </View>
                      <Text style={styles.continueTitle} numberOfLines={1}>
                        {item.title}
                      </Text>
                      <Text style={styles.continueMeta} numberOfLines={1}>
                        {`${entry.chapterIndex + 1}-bob • ${entry.percent}%`}
                      </Text>
                      <View style={styles.progressTrack}>
                        <View
                          style={[
                            styles.progressFill,
                            { width: `${Math.min(100, Math.max(4, entry.percent))}%` },
                          ]}
                        />
                      </View>
                    </View>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        )}

        {/* Featured Editorial Banner */}
        {featuredItem && !searchQuery.trim() && (
          <Pressable
            onPress={() => handleOpenItem(featuredItem)}
            style={({ pressed }) => [styles.featuredCard, pressed && styles.pressed]}
            accessibilityRole="button"
          >
            <Image
              source={getLibraryCoverSource(featuredItem.coverArtKey)}
              style={StyleSheet.absoluteFill}
              contentFit="cover"
            />
            <LinearGradient
              colors={['rgba(36, 11, 17, 0.25)', 'rgba(84, 22, 34, 0.88)', 'rgba(36, 11, 17, 0.97)']}
              locations={[0, 0.55, 1]}
              style={StyleSheet.absoluteFill}
            />

            <View style={styles.featuredTopRow}>
              <View style={styles.featuredTag}>
                <Ionicons name="sparkles" size={12} color="#240B11" />
                <Text style={styles.featuredTagText}>
                  {`TAVSIYA • ${getTypeLabel(featuredItem.type)}`}
                </Text>
              </View>
              <View style={styles.featuredRating}>
                <Ionicons name="star" size={12} color="#F5B041" />
                <Text style={styles.featuredRatingText}>{featuredItem.rating.toFixed(1)}</Text>
              </View>
            </View>

            <View style={styles.featuredBottom}>
              <Text style={styles.featuredAuthor}>{featuredItem.author}</Text>
              <Text style={styles.featuredTitle} numberOfLines={2}>
                {featuredItem.title}
              </Text>
              <Text style={styles.featuredDesc} numberOfLines={2}>
                {featuredItem.description}
              </Text>

              <View style={styles.featuredFooterRow}>
                <View style={styles.featuredCta}>
                  <Ionicons
                    name={featuredItem.type === 'book' ? 'book' : 'layers'}
                    size={15}
                    color="#240B11"
                  />
                  <Text style={styles.featuredCtaText}>
                    {readingProgress[featuredItem.id]
                      ? "O'qishni davom ettirish"
                      : "Hoziroq o'qish"}
                  </Text>
                </View>

                <Text style={styles.featuredMetaChip}>
                  {featuredItem.type === 'book'
                    ? `${featuredItem.chapters.length} bob • ${featuredItem.totalPages} bet`
                    : `${featuredItem.chapters.length} bob • ${featuredItem.defaultDirection.toUpperCase()}`}
                </Text>
              </View>
            </View>
          </Pressable>
        )}

        {/* Catalog Grid */}
        <View style={styles.sectionBlock}>
          <View style={styles.sectionHeader}>
            <Ionicons name="library-outline" size={16} color={colors.aqua} />
            <Text style={styles.sectionTitle}>
              {activeTab === 'all'
                ? 'Barcha asarlar'
                : activeTab === 'book'
                ? 'Kitoblar javoni'
                : activeTab === 'manga'
                ? 'Manga kolleksiyasi'
                : 'Rangli komikslar'}
            </Text>
          </View>

          {gridItems.length === 0 ? (
            <View style={styles.emptyBox}>
              <Ionicons name="search-outline" size={38} color="rgba(216, 212, 204, 0.55)" />
              <Text style={styles.emptyTitle}>Hech narsa topilmadi</Text>
              <Text style={styles.emptySub}>
                Boshqa nom yoki muallif bo'yicha qidirib ko'ring.
              </Text>
            </View>
          ) : (
            <View style={styles.gridWrap}>
              {gridItems.map(item => {
                const badge = getTypeBadgeStyle(item.type);
                const prog = readingProgress[item.id];
                return (
                  <Pressable
                    key={item.id}
                    onPress={() => handleOpenItem(item)}
                    style={({ pressed }) => [
                      styles.catalogCard,
                      { width: cardWidth },
                      pressed && styles.pressed,
                    ]}
                    accessibilityRole="button"
                    accessibilityLabel={`${item.title}, ${getTypeLabel(item.type)}`}
                  >
                    <View style={styles.coverWrap}>
                      <Image
                        source={getLibraryCoverSource(item.coverArtKey)}
                        style={styles.coverImage}
                        contentFit="cover"
                      />
                      <LinearGradient
                        colors={['transparent', 'rgba(36, 11, 17, 0.85)']}
                        style={styles.coverScrim}
                      />

                      <View style={[styles.typeBadge, { backgroundColor: badge.bg }]}>
                        <Text style={[styles.typeBadgeText, { color: badge.text }]}>
                          {getTypeLabel(item.type)}
                        </Text>
                      </View>

                      <View style={styles.ratingBadge}>
                        <Ionicons name="star" size={10} color="#F5B041" />
                        <Text style={styles.ratingBadgeText}>{item.rating.toFixed(1)}</Text>
                      </View>

                      {prog && (
                        <View style={styles.coverProgressBar}>
                          <View
                            style={[
                              styles.coverProgressFill,
                              { width: `${Math.min(100, Math.max(5, prog.percent))}%` },
                            ]}
                          />
                        </View>
                      )}
                    </View>

                    <View style={styles.cardBody}>
                      <Text style={styles.cardTitle} numberOfLines={1}>
                        {item.title}
                      </Text>
                      <Text style={styles.cardAuthor} numberOfLines={1}>
                        {item.author}
                      </Text>
                      <View style={styles.cardMetaRow}>
                        <Text style={styles.cardMetaText}>
                          {`${item.chapters.length} bob`}
                        </Text>
                        <Text style={styles.cardModeTag}>
                          {item.type === 'book'
                            ? 'Matn'
                            : item.type === 'manga'
                            ? 'RTL / Strip'
                            : 'LTR / Rangli'}
                        </Text>
                      </View>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          )}
        </View>
      </ScrollView>
    </AppGradientBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  pressed: {
    opacity: 0.9,
    transform: [{ scale: 0.985 }],
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(26, 31, 38, 0.14)',
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#6B1F2E',
    borderWidth: 1,
    borderColor: 'rgba(133, 206, 209, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  headerTitle: {
    color: colors.onHeaderTop,
    fontSize: 17,
    fontWeight: '800',
  },
  headerSub: {
    color: colors.onHeaderTopSecondary,
    fontSize: 11,
    fontWeight: '600',
    opacity: 0.85,
  },
  countPill: {
    minWidth: 34,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#6B1F2E',
    borderWidth: 1,
    borderColor: 'rgba(133, 206, 209, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  countPillText: {
    color: '#F6EFE4',
    fontSize: 12,
    fontWeight: '800',
  },

  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 14,
    gap: 16,
    maxWidth: 960,
    width: '100%',
    alignSelf: 'center',
  },

  // Search
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 46,
    paddingHorizontal: 14,
    borderRadius: 14,
    backgroundColor: '#6B1F2E',
    borderWidth: 1,
    borderColor: 'rgba(133, 206, 209, 0.32)',
  },
  searchInput: {
    flex: 1,
    color: '#F6EFE4',
    fontSize: 14,
    fontWeight: '500',
  },
  clearBtn: {
    padding: 2,
  },

  // Tabs
  tabsRow: {
    gap: 8,
  },
  filterPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 999,
    backgroundColor: '#6B1F2E',
    borderWidth: 1,
    borderColor: 'rgba(216, 212, 204, 0.22)',
  },
  filterPillActive: {
    backgroundColor: '#85CED1',
    borderColor: '#85CED1',
  },
  filterPillText: {
    color: '#F6EFE4',
    fontSize: 13,
    fontWeight: '700',
  },
  filterPillTextActive: {
    color: '#240B11',
  },

  // Sections
  sectionBlock: {
    gap: 10,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  sectionTitle: {
    color: colors.onSlateCanvas,
    fontSize: 15.5,
    fontWeight: '800',
  },

  // Continue Reading Rail
  continueRail: {
    gap: 10,
  },
  continueCard: {
    width: 245,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    padding: 10,
    borderRadius: 16,
    backgroundColor: '#6B1F2E',
    borderWidth: 1,
    borderColor: 'rgba(133, 206, 209, 0.25)',
  },
  continueThumb: {
    width: 52,
    height: 70,
    borderRadius: 10,
    backgroundColor: '#541622',
  },
  continueInfo: {
    flex: 1,
    gap: 4,
  },
  miniTypePill: {
    alignSelf: 'flex-start',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 5,
  },
  miniTypeText: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  continueTitle: {
    color: '#F6EFE4',
    fontSize: 13.5,
    fontWeight: '800',
  },
  continueMeta: {
    color: '#E6DCCB',
    fontSize: 11.5,
  },
  progressTrack: {
    height: 4,
    borderRadius: 999,
    backgroundColor: 'rgba(246, 239, 228, 0.20)',
    overflow: 'hidden',
    marginTop: 2,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#85CED1',
  },

  // Featured Banner
  featuredCard: {
    height: 226,
    borderRadius: 22,
    overflow: 'hidden',
    backgroundColor: '#541622',
    justifyContent: 'space-between',
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(107, 31, 46, 0.30)',
  },
  featuredTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  featuredTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: '#F5B041',
  },
  featuredTagText: {
    color: '#240B11',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  featuredRating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: 'rgba(36, 11, 17, 0.78)',
  },
  featuredRatingText: {
    color: '#F6EFE4',
    fontSize: 11.5,
    fontWeight: '800',
  },
  featuredBottom: {
    gap: 4,
  },
  featuredAuthor: {
    color: '#85CED1',
    fontSize: 11.5,
    fontWeight: '700',
  },
  featuredTitle: {
    color: '#F6EFE4',
    fontSize: 21,
    fontWeight: '900',
    letterSpacing: -0.3,
  },
  featuredDesc: {
    color: '#E6DCCB',
    fontSize: 12.5,
    lineHeight: 17,
  },
  featuredFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
    gap: 10,
  },
  featuredCta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 12,
    backgroundColor: '#85CED1',
  },
  featuredCtaText: {
    color: '#240B11',
    fontSize: 12.5,
    fontWeight: '800',
  },
  featuredMetaChip: {
    color: '#E6DCCB',
    fontSize: 11.5,
    fontWeight: '700',
  },

  // Grid Cards
  gridWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  catalogCard: {
    borderRadius: 18,
    backgroundColor: '#6B1F2E',
    borderWidth: 1,
    borderColor: 'rgba(133, 206, 209, 0.24)',
    overflow: 'hidden',
  },
  coverWrap: {
    width: '100%',
    height: 196,
    position: 'relative',
    backgroundColor: '#541622',
  },
  coverImage: {
    width: '100%',
    height: '100%',
  },
  coverScrim: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 60,
  },
  typeBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 7,
  },
  typeBadgeText: {
    fontSize: 9.5,
    fontWeight: '900',
    letterSpacing: 0.4,
  },
  ratingBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 7,
    backgroundColor: 'rgba(36, 11, 17, 0.82)',
  },
  ratingBadgeText: {
    color: '#F6EFE4',
    fontSize: 10.5,
    fontWeight: '800',
  },
  coverProgressBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 4,
    backgroundColor: 'rgba(246, 239, 228, 0.25)',
  },
  coverProgressFill: {
    height: '100%',
    backgroundColor: '#85CED1',
  },
  cardBody: {
    padding: 11,
    gap: 3,
  },
  cardTitle: {
    color: '#F6EFE4',
    fontSize: 14,
    fontWeight: '800',
  },
  cardAuthor: {
    color: '#D8D4CC',
    fontSize: 11.5,
    fontWeight: '600',
    opacity: 0.9,
  },
  cardMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 5,
  },
  cardMetaText: {
    color: '#D8D4CC',
    fontSize: 11,
    fontWeight: '700',
  },
  cardModeTag: {
    color: '#85CED1',
    fontSize: 10.5,
    fontWeight: '700',
    backgroundColor: '#541622',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },

  // Empty State
  emptyBox: {
    alignItems: 'center',
    paddingVertical: 40,
    gap: 8,
  },
  emptyTitle: {
    color: colors.onSlateCanvas,
    fontSize: 16,
    fontWeight: '800',
  },
  emptySub: {
    color: colors.onSlateCanvasSecondary,
    fontSize: 13,
    opacity: 0.85,
  },
});
