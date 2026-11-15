import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  ActivityIndicator,
  Modal,
  ScrollView,
  Dimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { KadrBrand } from '../../src/components/KadrLogo';
import { GlassSurface } from '../../src/ui/GlassSurface';
import { LiquidWallpaper } from '../../src/ui/LiquidWallpaper';
import { localArt } from '../../assets/art';
import { apiClient } from '../../src/api/client';
import { SearchResponseSchema } from '../../src/api/schemas';
import { MovieCard } from '../../src/components/MovieCard';
import { Movie, Genre } from '../../src/types';
import { useAppStore } from '../../src/store';
import { colors, radii, spacing } from '../../src/theme/tokens';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const TILE_WIDTH = (SCREEN_WIDTH - 44) / 2;

interface GenreTileData {
  id: string;
  title: string;
  count: string;
  genreKey?: Genre;
  iconName: keyof typeof Ionicons.glyphMap;
  iconColor: string;
  artKey: keyof typeof localArt;
}

const GENRE_TILES: GenreTileData[] = [
  {
    id: 'action',
    title: 'Jangari',
    count: '140+ film',
    genreKey: 'action',
    iconName: 'flash',
    iconColor: colors.cyan,
    artKey: 'genre-action',
  },
  {
    id: 'scifi',
    title: 'Ilmiy-fantastik',
    count: '95+ film',
    genreKey: 'action',
    iconName: 'rocket-outline',
    iconColor: colors.secondary,
    artKey: 'genre-scifi',
  },
  {
    id: 'drama',
    title: 'Drama',
    count: '75+ film',
    genreKey: 'drama',
    iconName: 'film-outline',
    iconColor: colors.amber,
    artKey: 'genre-history',
  },
  {
    id: 'comedy',
    title: 'Komediya',
    count: '110+ film',
    genreKey: 'animation',
    iconName: 'happy-outline',
    iconColor: colors.cyan,
    artKey: 'genre-animation',
  },
  {
    id: 'thriller',
    title: 'Triller',
    count: '82+ film',
    genreKey: 'horror',
    iconName: 'finger-print',
    iconColor: colors.amber,
    artKey: 'genre-thriller',
  },
  {
    id: 'history',
    title: 'Tarixiy',
    count: '75+ film',
    genreKey: 'drama',
    iconName: 'shield-outline',
    iconColor: colors.outline,
    artKey: 'poster-gladiator2',
  },
];

const TRENDING_SEARCH_MOVIES = [
  {
    id: 'kadr-oppenheimer',
    title: 'Oppenheimer',
    year: 2023,
    rating: 8.9,
    posterBg: '',
    genres: ['Tarixiy', 'Drama'],
    access: 'premium' as const,
    isFree: false,
  },
  {
    id: 'kadr-dune2',
    title: 'Dune: 2-Qism',
    year: 2024,
    rating: 8.8,
    posterBg: '',
    genres: ['Fantastika'],
    access: 'premium' as const,
    isFree: false,
  },
  {
    id: 'kadr-inception',
    title: 'Inception',
    year: 2010,
    rating: 8.8,
    posterBg: '',
    genres: ['Fantastika', 'Triller'],
    access: 'free' as const,
    isFree: true,
  },
  {
    id: 'kadr-interstellar',
    title: 'Interstellar',
    year: 2014,
    rating: 8.8,
    posterBg: '',
    genres: ['Ilmiy-fantastik'],
    access: 'premium' as const,
    isFree: false,
  },
  {
    id: 'kadr-gladiator2',
    title: 'Gladiator II',
    year: 2024,
    rating: 8.9,
    posterBg: '',
    genres: ['Tarixiy', 'Jangari'],
    access: 'premium' as const,
    isFree: false,
  },
];

interface TopMovie {
  id: string;
  rank: string;
  title: string;
  meta: string;
  rating: number;
  tags: { text: string; type: 'cyan' | 'amber' | 'neutral' }[];
  artKey: keyof typeof localArt;
}

const TOP_MOVIES: TopMovie[] = [
  {
    id: 'kadr-gladiator2',
    rank: '#1',
    title: 'Gladiator II',
    meta: '2024 \u2022 Tarixiy, Jangari',
    rating: 8.9,
    tags: [
      { text: '4K HDR', type: 'cyan' },
      { text: "O'zbekcha Dublyaj", type: 'amber' },
    ],
    artKey: 'poster-gladiator2',
  },
  {
    id: 'kadr-dune2',
    rank: '#2',
    title: 'Dune: 2-Qism',
    meta: '2024 \u2022 Fantastika, Sarguzasht',
    rating: 8.8,
    tags: [
      { text: 'IMAX 70mm', type: 'cyan' },
      { text: "O'zbekcha Dublyaj", type: 'amber' },
    ],
    artKey: 'poster-dune2',
  },
  {
    id: 'kadr-bladerunner2049',
    rank: '#3',
    title: 'Blade Runner 2049',
    meta: '2017 \u2022 Kiberpank, Drama',
    rating: 8.8,
    tags: [
      { text: 'Dolby Atmos', type: 'cyan' },
      { text: '4K UHD', type: 'neutral' },
    ],
    artKey: 'poster-bladerunner2049',
  },
];

export default function SearchScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const watchlist = useAppStore(s => s.watchlist);
  const toggleWatchlist = useAppStore(s => s.toggleWatchlist);

  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState<Genre | null>(null);
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [selectedDuration, setSelectedDuration] = useState<'all' | 'short' | 'mid' | 'long'>('all');
  const [selectedCompanion, setSelectedCompanion] = useState<'alone' | 'couple' | 'friends' | 'family'>('alone');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<'all' | 'movie' | 'series' | 'cartoon'>('all');

  const searchInputRef = useRef<any>(null);

  // 300ms debounce
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedQuery(query.trim());
    }, 300);
    return () => clearTimeout(handler);
  }, [query]);

  // Query search API when debouncedQuery is present
  const { data: searchResults, isFetching } = useQuery({
    queryKey: ['search', debouncedQuery, selectedGenre],
    queryFn: async () => {
      if (!debouncedQuery && !selectedGenre) return null;
      let url = `/search?q=${encodeURIComponent(debouncedQuery)}`;
      if (selectedGenre) url += `&genre=${selectedGenre}`;
      return apiClient(url, SearchResponseSchema);
    },
    enabled: debouncedQuery.length > 0 || selectedGenre !== null,
  });

  const handleMoviePress = (movieId: string) => {
    try {
      Haptics.selectionAsync();
    } catch {
      // fallback
    }
    router.push({
      pathname: '/movie/[id]',
      params: { id: movieId },
    });
  };

  const handleGenrePress = (genreKey?: Genre) => {
    try {
      Haptics.selectionAsync();
    } catch {
      // fallback
    }
    setSelectedGenre(prev => (prev === genreKey ? null : genreKey || null));
  };

  const filteredMovies: Movie[] = useMemo(() => {
    if (searchResults?.results) {
      return searchResults.results;
    }
    return [];
  }, [searchResults]);

  return (
    <LiquidWallpaper>
      <View style={[styles.container, { paddingTop: insets.top }]}>
        {/* Header: Pure Liquid Glass Bar without right profile avatar */}
        <View style={styles.header}>
          <KadrBrand size={38} />
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: insets.bottom + 100 },
          ]}
          keyboardShouldPersistTaps="handled"
        >
          {/* Screen Title: Kashf qilish */}
          <Text style={styles.kashfTitle}>Kashf qilish</Text>

          {/* Search Row with Dedicated ✨ AI Button */}
          <View style={styles.searchRowWithAi}>
            <GlassSurface
              variant="pill"
              blur={true}
              style={[
                styles.searchGlassPill,
                isSearchFocused && styles.searchGlassPillFocused,
              ]}
              contentStyle={styles.searchInnerRow}
            >
              <View style={styles.searchIconOrb}>
                <Ionicons name="search" size={19} color={colors.cyan} />
              </View>

              <TextInput
                ref={searchInputRef}
                value={query}
                onChangeText={setQuery}
                onFocus={() => setIsSearchFocused(true)}
                onBlur={() => setIsSearchFocused(false)}
                placeholder="Film, serial, aktyor yoki rejissyor..."
                placeholderTextColor="#8492A6"
                style={styles.searchInput}
                returnKeyType="search"
                autoCapitalize="none"
              />

              {query.length > 0 && (
                <Pressable
                  onPress={() => {
                    setQuery('');
                    setSelectedGenre(null);
                  }}
                  style={styles.clearBtn}
                >
                  <Ionicons name="close-circle" size={18} color="rgba(255, 255, 255, 0.60)" />
                </Pressable>
              )}
            </GlassSurface>

            {/* Dedicated ✨ AI Cyan-Bordered Glass Button */}
            <Pressable
              onPress={() => router.push('/pick' as any)}
              style={styles.aiButton}
              accessibilityRole="button"
              accessibilityLabel="AI kino tanlash"
            >
              <LinearGradient
                colors={['rgba(25, 211, 243, 0.22)', 'rgba(25, 211, 243, 0.08)']}
                style={styles.aiButtonGradient}
              >
                <Text style={styles.aiButtonText}>✨ AI</Text>
              </LinearGradient>
            </Pressable>
          </View>

          {/* Category Filter Pills (Barchasi, Film, Serial, Multfilm) */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoryPillsRow}
          >
            {[
              { key: 'all', label: 'Barchasi' },
              { key: 'movie', label: 'Film' },
              { key: 'series', label: 'Serial' },
              { key: 'cartoon', label: 'Multfilm' },
            ].map(tab => {
              const isSelected = categoryFilter === tab.key;
              return (
                <Pressable
                  key={tab.key}
                  onPress={() => {
                    try {
                      Haptics.selectionAsync();
                    } catch {}
                    setCategoryFilter(tab.key as any);
                  }}
                  style={[
                    styles.categoryPill,
                    isSelected ? styles.categoryPillActive : styles.categoryPillInactive,
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel={tab.label}
                >
                  <Text
                    style={[
                      styles.categoryPillText,
                      isSelected
                        ? styles.categoryPillTextActive
                        : styles.categoryPillTextInactive,
                    ]}
                  >
                    {tab.label}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          {/* Active Search / Loading State */}
          {isFetching && (
            <View style={styles.loadingRow}>
              <ActivityIndicator color={colors.cyan} size="small" />
              <Text style={styles.loadingText}>Qidirilmoqda...</Text>
            </View>
          )}

          {/* If Search is active, render search results list */}
          {(debouncedQuery.length > 0 || selectedGenre !== null) ? (
            <View style={styles.resultsSection}>
              <View style={styles.sectionHeaderRow}>
                <View style={styles.sectionTitleLeft}>
                  <LinearGradient
                    colors={[colors.primary, colors.primaryContainer]}
                    style={styles.sectionIndicatorBar}
                  />
                  <Text style={styles.sectionTitleText}>
                    Natijalar ({filteredMovies.length})
                  </Text>
                </View>
                <Pressable
                  onPress={() => {
                    setQuery('');
                    setSelectedGenre(null);
                  }}
                >
                  <Text style={styles.resetFilterText}>Tozalash</Text>
                </Pressable>
              </View>

              {filteredMovies.length === 0 && !isFetching ? (
                <View style={styles.emptyContainer}>
                  <Ionicons name="search-outline" size={44} color={colors.outline} />
                  <Text style={styles.emptyTitle}>Hech narsa topilmadi</Text>
                  <Text style={styles.emptySub}>
                    Boshqa so'z bilan qidirib ko'ring yoki filtrlarni bekor qiling
                  </Text>
                </View>
              ) : (
                <View style={styles.resultsList}>
                  {filteredMovies.map(movie => {
                    const isSaved = watchlist.includes(movie.id);
                    return (
                      <Pressable
                        key={movie.id}
                        onPress={() => handleMoviePress(movie.id)}
                      >
                        <GlassSurface
                          variant="card"
                          radius={radii.card}
                          blur={false}
                          style={styles.movieCard}
                          contentStyle={styles.movieCardInner}
                        >
                          <View style={styles.cardPosterWrap}>
                            <Image
                              source={{ uri: movie.posterBg }}
                              style={styles.cardPoster}
                              contentFit="cover"
                              transition={200}
                            />
                            <View style={styles.ratingBadge}>
                              <Ionicons name="star" size={10} color={colors.amber} />
                              <Text style={styles.ratingText}>
                                {movie.rating.toFixed(1)}
                              </Text>
                            </View>
                          </View>

                          <View style={styles.cardDetailsCol}>
                            <View style={styles.cardHeaderRow}>
                              <Text style={styles.cardTitle} numberOfLines={1}>
                                {movie.title}
                              </Text>
                              <Pressable
                                onPress={() => toggleWatchlist(movie.id)}
                                style={styles.cardBookmarkBtn}
                              >
                                <Ionicons
                                  name={isSaved ? 'bookmark' : 'bookmark-outline'}
                                  size={16}
                                  color={isSaved ? colors.amber : colors.onSurfaceVariant}
                                />
                              </Pressable>
                            </View>

                            <Text style={styles.cardMeta} numberOfLines={1}>
                              {`${movie.year} \u2022 ${movie.genres.join(', ')}`}
                            </Text>

                            <View style={styles.cardTagsRow}>
                              <View style={styles.tagPillCyan}>
                                <Text style={styles.tagTextCyan}>4K HDR</Text>
                              </View>
                              <View style={styles.tagPillAmber}>
                                <Text style={styles.tagTextAmber}>O'zbekcha</Text>
                              </View>
                            </View>
                          </View>
                        </GlassSurface>
                      </Pressable>
                    );
                  })}
                </View>
              )}
            </View>
          ) : (
            <>
              {/* Section 1: Janrlar (3-Column Square Visual Cards Grid) */}
              <View style={styles.sectionContainer}>
                <View style={styles.sectionHeaderRow}>
                  <Text style={styles.sectionTitleText}>Janrlar</Text>
                  <Pressable
                    onPress={() => setFilterModalVisible(true)}
                    style={styles.allLinkRow}
                  >
                    <Text style={styles.allLinkText}>Barchasi</Text>
                    <Ionicons name="chevron-forward" size={14} color="#19D3F3" />
                  </Pressable>
                </View>

                {/* 3-Column 3x2 Grid */}
                <View style={styles.genreGrid3Col}>
                  {GENRE_TILES.map(tile => (
                    <Pressable
                      key={tile.id}
                      onPress={() => handleGenrePress(tile.genreKey)}
                      style={styles.genreTileTouch3Col}
                    >
                      <GlassSurface
                        variant="card"
                        radius={16}
                        blur={false}
                        style={styles.genreTile3Col}
                        contentStyle={styles.genreTileInner3Col}
                      >
                        <Image
                          source={localArt[tile.artKey]}
                          style={StyleSheet.absoluteFill}
                          contentFit="cover"
                        />
                        <LinearGradient
                          colors={[
                            'transparent',
                            'rgba(6, 10, 18, 0.35)',
                            'rgba(6, 10, 18, 0.90)',
                          ]}
                          locations={[0, 0.45, 1]}
                          style={StyleSheet.absoluteFill}
                        />

                        {/* Title at bottom-left */}
                        <Text style={styles.genreTile3ColTitle} numberOfLines={1}>
                          {tile.title}
                        </Text>
                      </GlassSurface>
                    </Pressable>
                  ))}
                </View>
              </View>

              {/* Section 2: Trendda (Horizontal Movie Posters Rail) */}
              <View style={styles.sectionContainer}>
                <View style={styles.sectionHeaderRow}>
                  <Text style={styles.sectionTitleText}>Trendda</Text>
                  <Pressable
                    onPress={() => setFilterModalVisible(true)}
                    style={styles.allLinkRow}
                  >
                    <Text style={styles.allLinkText}>Barchasi</Text>
                    <Ionicons name="chevron-forward" size={14} color="#19D3F3" />
                  </Pressable>
                </View>

                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.trenddaRail}
                >
                  {TRENDING_SEARCH_MOVIES.map((film, index) => (
                    <MovieCard
                      key={film.id}
                      movie={film}
                      onPress={() => handleMoviePress(film.id)}
                      rank={`#${index + 1}`}
                      formatTag="4K HDR"
                    />
                  ))}
                </ScrollView>
              </View>

              {/* Section: Eng ko'p ko'rilganlar (TOP 10) */}
              <View style={styles.sectionContainer}>
                <View style={styles.sectionHeaderRow}>
                  <View style={styles.sectionTitleLeft}>
                    <LinearGradient
                      colors={[colors.tertiary, colors.primary]}
                      style={styles.sectionIndicatorBar}
                    />
                    <Text style={styles.sectionTitleText} numberOfLines={1}>
                      Eng ko'p ko'rilganlar
                    </Text>
                  </View>
                  <Text style={styles.top10Label}>TOP 10</Text>
                </View>

                {/* Vertical List of Movie Cards */}
                <View style={styles.topMoviesList}>
                  {TOP_MOVIES.map(item => {
                    const isSaved = watchlist.includes(item.id);
                    return (
                      <Pressable
                        key={item.id}
                        onPress={() => handleMoviePress(item.id)}
                      >
                        <GlassSurface
                          variant="card"
                          radius={radii.card}
                          blur={false}
                          style={styles.topMovieCard}
                          contentStyle={styles.topMovieInner}
                        >
                          {/* Left Poster Thumbnail with Rank */}
                          <View style={styles.topPosterWrap}>
                            <Image
                              source={localArt[item.artKey]}
                              style={styles.topPosterImg}
                              contentFit="cover"
                            />
                            <View style={styles.rankPill}>
                              <Text style={styles.rankText}>{item.rank}</Text>
                            </View>
                          </View>

                          {/* Right Movie Details */}
                          <View style={styles.topDetailsCol}>
                            <View style={styles.topTitleRow}>
                              <Text style={styles.topMovieTitle} numberOfLines={1}>
                                {item.title}
                              </Text>
                              <Pressable
                                onPress={() => {
                                  try {
                                    Haptics.selectionAsync();
                                  } catch {
                                    // fallback
                                  }
                                  toggleWatchlist(item.id);
                                }}
                                style={styles.bookmarkRoundBtn}
                                accessibilityLabel="Sevimlilarga qo'shish"
                              >
                                <Ionicons
                                  name={isSaved ? 'bookmark' : 'bookmark-outline'}
                                  size={16}
                                  color={isSaved ? colors.tertiary : colors.onSurfaceVariant}
                                />
                              </Pressable>
                            </View>

                            <Text style={styles.topMovieMeta} numberOfLines={1}>
                              {item.meta}
                            </Text>

                            {/* Tags row: Rating + Format + Dub */}
                            <View style={styles.topTagsRow}>
                              <View style={styles.ratingChip}>
                                <Ionicons
                                  name="star"
                                  size={11}
                                  color={colors.tertiary}
                                />
                                <Text style={styles.ratingChipText}>
                                  {item.rating.toFixed(1)}
                                </Text>
                              </View>

                              {item.tags.map((tag, tIdx) => (
                                <View
                                  key={tIdx}
                                  style={[
                                    styles.genericTagChip,
                                    tag.type === 'cyan' && styles.tagChipCyan,
                                    tag.type === 'amber' && styles.tagChipAmber,
                                    tag.type === 'neutral' && styles.tagChipNeutral,
                                  ]}
                                >
                                  <Text
                                    style={[
                                      styles.genericTagText,
                                      tag.type === 'cyan' && styles.tagChipTextCyan,
                                      tag.type === 'amber' && styles.tagChipTextAmber,
                                      tag.type === 'neutral' && styles.tagChipTextNeutral,
                                    ]}
                                    numberOfLines={1}
                                  >
                                    {tag.text}
                                  </Text>
                                </View>
                              ))}
                            </View>
                          </View>
                        </GlassSurface>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            </>
          )}
        </ScrollView>

        {/* Filter Modal Sheet */}
        <Modal
          visible={filterModalVisible}
          transparent={true}
          animationType="slide"
          onRequestClose={() => setFilterModalVisible(false)}
        >
          <View style={styles.modalBackdrop}>
            <Pressable
              style={StyleSheet.absoluteFill}
              onPress={() => setFilterModalVisible(false)}
            />
            <GlassSurface
              variant="sheet"
              radius={radii.sheet}
              style={styles.modalSheet}
              contentStyle={styles.modalSheetContent}
            >
              <View style={styles.sheetHandle} />

              <View style={styles.modalHeaderRow}>
                <Text style={styles.modalTitle}>Filtrlar</Text>
                <Pressable onPress={() => setFilterModalVisible(false)}>
                  <Ionicons name="close" size={22} color={colors.onSurface} />
                </Pressable>
              </View>

              {/* Duration Options */}
              <Text style={styles.filterSectionTitle}>Film davomiyligi</Text>
              <View style={styles.filterOptionsGrid}>
                {[
                  { key: 'all', label: 'Barchasi' },
                  { key: 'short', label: 'Qisqa (≤90 daq)' },
                  { key: 'mid', label: "O'rtacha (90-140 daq)" },
                  { key: 'long', label: 'Uzoq (140+ daq)' },
                ].map(opt => (
                  <Pressable
                    key={opt.key}
                    onPress={() => setSelectedDuration(opt.key as any)}
                    style={[
                      styles.filterPill,
                      selectedDuration === opt.key && styles.filterPillActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.filterPillText,
                        selectedDuration === opt.key && styles.filterPillTextActive,
                      ]}
                    >
                      {opt.label}
                    </Text>
                  </Pressable>
                ))}
              </View>

              {/* Companion Options */}
              <Text style={styles.filterSectionTitle}>Kim bilan tomosha?</Text>
              <View style={styles.filterOptionsGrid}>
                {[
                  { key: 'alone', label: 'Yolg‘iz' },
                  { key: 'couple', label: 'Juftlik' },
                  { key: 'friends', label: 'Do‘stlar' },
                  { key: 'family', label: 'Oila' },
                ].map(opt => (
                  <Pressable
                    key={opt.key}
                    onPress={() => setSelectedCompanion(opt.key as any)}
                    style={[
                      styles.filterPill,
                      selectedCompanion === opt.key && styles.filterPillActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.filterPillText,
                        selectedCompanion === opt.key && styles.filterPillTextActive,
                      ]}
                    >
                      {opt.label}
                    </Text>
                  </Pressable>
                ))}
              </View>

              <Pressable
                onPress={() => setFilterModalVisible(false)}
                style={styles.applyFilterBtn}
              >
                <Text style={styles.applyFilterBtnText}>Qo'llash</Text>
              </Pressable>
            </GlassSurface>
          </View>
        </Modal>
      </View>
    </LiquidWallpaper>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    backgroundColor: '#080C12',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.08)',
    zIndex: 50,
  },
  scrollContent: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
  },
  kashfTitle: {
    fontSize: 26,
    fontWeight: '900',
    color: '#ffffff',
    letterSpacing: -0.3,
    marginBottom: 12,
  },
  searchRowWithAi: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    gap: 8,
    marginBottom: 12,
  },
  aiButton: {
    height: 48,
    borderRadius: radii.full,
    borderWidth: 1,
    borderColor: 'rgba(26, 210, 243, 0.45)',
    backgroundColor: '#0D2630',
    overflow: 'hidden',
    flexShrink: 0,
    shadowColor: '#1AD2F3',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 4,
  },
  aiButtonGradient: {
    flex: 1,
    paddingHorizontal: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0D2630',
  },
  aiButtonText: {
    color: '#1AD2F3',
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  categoryPillsRow: {
    gap: 8,
    paddingBottom: 14,
  },
  categoryPill: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: radii.full,
  },
  categoryPillActive: {
    backgroundColor: '#1AD2F3',
    shadowColor: '#1AD2F3',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 4,
  },
  categoryPillInactive: {
    backgroundColor: '#141B24',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  categoryPillText: {
    fontSize: 12.5,
  },
  categoryPillTextActive: {
    color: '#04131A',
    fontWeight: '700',
  },
  categoryPillTextInactive: {
    color: '#CBD5E1',
    fontWeight: '500',
  },
  genreGrid3Col: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'space-between',
  },
  genreTileTouch3Col: {
    width: (SCREEN_WIDTH - 32 - 16) / 3,
    height: 106,
    borderRadius: 16,
    overflow: 'hidden',
  },
  genreTile3Col: {
    width: '100%',
    height: '100%',
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#131922',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  genreTileInner3Col: {
    flex: 1,
    position: 'relative',
    overflow: 'hidden',
    justifyContent: 'flex-end',
    padding: 8,
  },
  genreTile3ColTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#ffffff',
    letterSpacing: 0.1,
  },
  trenddaRail: {
    gap: 12,
    paddingVertical: 4,
  },
  searchSection: {
    width: '100%',
    position: 'relative',
    marginBottom: spacing.md,
  },
  searchGlassPill: {
    flex: 1,
    minHeight: 48,
    maxHeight: 52,
    position: 'relative',
    borderRadius: radii.full,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.09)',
    backgroundColor: '#141B24',
    overflow: 'hidden',
  },
  searchGlassPillFocused: {
    borderColor: '#1AD2F3',
    shadowColor: '#1AD2F3',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
  },
  searchInnerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 5,
    paddingHorizontal: 6,
    gap: 6,
  },
  searchIconOrb: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: colors.onSurface,
    paddingVertical: 4,
  },
  clearBtn: {
    padding: 4,
  },
  micButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(38, 42, 55, 0.60)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tuneButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    overflow: 'hidden',
  },
  tuneGradient: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionContainer: {
    marginTop: spacing.sm,
    marginBottom: spacing.lg,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sectionTitleLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionIndicatorBar: {
    width: 5,
    height: 16,
    borderRadius: 3,
  },
  sectionTitleText: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.onSurface,
    letterSpacing: -0.2,
  },
  allLinkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  allLinkText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#19D3F3',
  },
  top10Label: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.6,
    color: colors.outline,
    textTransform: 'uppercase',
  },
  genreGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  genreTileTouch: {
    width: TILE_WIDTH,
  },
  genreTile: {
    height: 112,
    borderRadius: radii.card,
  },
  genreTileInner: {
    flex: 1,
    justifyContent: 'space-between',
    padding: 12,
  },
  genreTileBg: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    opacity: 0.60,
  },
  genreTileTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    zIndex: 10,
  },
  genreIconCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(76, 215, 246, 0.20)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  genreCounterPill: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 9999,
    backgroundColor: 'rgba(49, 52, 66, 0.80)',
  },
  genreCounterText: {
    fontSize: 9,
    fontWeight: '700',
    color: colors.primaryFixed,
    letterSpacing: 0.4,
  },
  genreTileTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#ffffff',
    lineHeight: 18,
    zIndex: 10,
  },
  topMoviesList: {
    gap: 12,
  },
  topMovieCard: {
    borderRadius: radii.card,
  },
  topMovieInner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    gap: 12,
  },
  topPosterWrap: {
    width: 80,
    height: 112,
    borderRadius: 18,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: colors.surfaceContainer,
  },
  topPosterImg: {
    width: '100%',
    height: '100%',
  },
  rankPill: {
    position: 'absolute',
    top: 5,
    left: 5,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 9999,
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
  },
  rankText: {
    fontSize: 9,
    fontWeight: '900',
    color: colors.primary,
  },
  topDetailsCol: {
    flex: 1,
    justifyContent: 'space-between',
    paddingVertical: 2,
    gap: 4,
  },
  topTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  topMovieTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#ffffff',
    flex: 1,
    marginRight: 6,
  },
  bookmarkRoundBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  topMovieMeta: {
    fontSize: 12,
    color: colors.onSurfaceVariant,
  },
  topTagsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 4,
  },
  ratingChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 6,
    paddingVertical: 2.5,
    borderRadius: 6,
    backgroundColor: colors.surfaceContainerHigh,
  },
  ratingChipText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.tertiary,
  },
  genericTagChip: {
    paddingHorizontal: 6,
    paddingVertical: 2.5,
    borderRadius: 6,
  },
  tagChipCyan: {
    backgroundColor: 'rgba(76, 215, 246, 0.12)',
  },
  tagChipAmber: {
    backgroundColor: 'rgba(255, 185, 95, 0.12)',
  },
  tagChipNeutral: {
    backgroundColor: 'rgba(49, 52, 66, 0.5)',
  },
  genericTagText: {
    fontSize: 10,
    fontWeight: '600',
  },
  tagChipTextCyan: {
    color: colors.primary,
  },
  tagChipTextAmber: {
    color: colors.tertiary,
  },
  tagChipTextNeutral: {
    color: colors.onSurfaceVariant,
  },
  resultsSection: {
    marginTop: spacing.sm,
  },
  resultsList: {
    gap: 12,
  },
  movieCard: {
    borderRadius: radii.card,
  },
  movieCardInner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    gap: 12,
  },
  cardPosterWrap: {
    width: 80,
    height: 112,
    borderRadius: 16,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: colors.surfaceContainer,
  },
  cardPoster: {
    width: '100%',
    height: '100%',
  },
  ratingBadge: {
    position: 'absolute',
    bottom: 5,
    left: 5,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    backgroundColor: 'rgba(0,0,0,0.7)',
    borderRadius: 6,
    paddingHorizontal: 4,
    paddingVertical: 1.5,
  },
  ratingText: {
    color: '#ffffff',
    fontSize: 9,
    fontWeight: '700',
  },
  cardDetailsCol: {
    flex: 1,
    justifyContent: 'space-between',
    paddingVertical: 2,
    gap: 4,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#ffffff',
    flex: 1,
  },
  cardBookmarkBtn: {
    padding: 4,
  },
  cardMeta: {
    fontSize: 12,
    color: colors.onSurfaceVariant,
  },
  cardTagsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  tagPillCyan: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    backgroundColor: 'rgba(76, 215, 246, 0.15)',
  },
  tagTextCyan: {
    fontSize: 10,
    color: colors.primary,
    fontWeight: '600',
  },
  tagPillAmber: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    backgroundColor: 'rgba(255, 185, 95, 0.15)',
  },
  tagTextAmber: {
    fontSize: 10,
    color: colors.tertiary,
    fontWeight: '600',
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginVertical: 12,
  },
  loadingText: {
    fontSize: 13,
    color: colors.primary,
  },
  resetFilterText: {
    fontSize: 12,
    color: colors.primary,
    fontWeight: '600',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    gap: 8,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.onSurface,
  },
  emptySub: {
    fontSize: 12,
    color: colors.onSurfaceVariant,
    textAlign: 'center',
    maxWidth: 240,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    borderTopLeftRadius: radii.sheet,
    borderTopRightRadius: radii.sheet,
  },
  modalSheetContent: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  sheetHandle: {
    width: 44,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    alignSelf: 'center',
    marginBottom: spacing.md,
  },
  modalHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.onSurface,
  },
  filterSectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.onSurfaceVariant,
    marginBottom: spacing.xs,
    marginTop: spacing.sm,
  },
  filterOptionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: spacing.md,
  },
  filterPill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radii.full,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
  },
  filterPillActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  filterPillText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.onSurfaceVariant,
  },
  filterPillTextActive: {
    color: colors.onPrimary,
    fontWeight: '700',
  },
  applyFilterBtn: {
    backgroundColor: colors.primary,
    borderRadius: radii.full,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: spacing.md,
  },
  applyFilterBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.onPrimary,
  },
});
