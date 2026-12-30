import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  Modal,
  ScrollView,
  BackHandler,
  Platform,
  useWindowDimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';

import { KinoMediaLogo } from '../../src/components/KinoMediaLogo';
import { AppGradientBackground } from '../../src/ui/AppGradientBackground';
import { MovieCard } from '../../src/components/MovieCard';
import { fetchAllCatalogMovies, fetchSearchMovies } from '../../src/api/catalog';
import { useAppStore } from '../../src/store';
import {
  getTop10WeeklyMovies,
  filterCatalogMovies,
  CatalogMovie,
} from '../../src/data/kadrCatalog';
import { canNavigate } from '../../src/utils/safeNavigation';

const TYPE_OPTIONS = ['Barchasi', 'Film', 'Serial', 'Multfilm'];
const GENRE_OPTIONS = [
  'Barchasi',
  'Jangari',
  'Drama',
  'Fantastika',
  'Komediya',
  'Triller',
  'Tarixiy',
];
const TIER_OPTIONS = ['Barchasi', 'Bepul', 'Obuna'];
const YEAR_OPTIONS = ['Barchasi', '2024–2026', '2020–2023', 'Klassika'];

/**
 * Qidiruv / Kashf qilish Screen (Monochrome Slate-to-Light Gradient Canvas)
 * Features:
 * - Search bar with sleek "Filtr" button (replaces AI button)
 * - Editorial Burgundy Filter Sheet (Turi, Janr, Tarif, Yil)
 * - Haftaning Top 10 taligi (Top 10 Weekly ranking cards #1 to #10)
 * - Dynamic 3-column search & filter grid
 */
export default function SearchScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width: screenWidth } = useWindowDimensions();
  const cardWidth3Col = Math.floor((screenWidth - 12 * 2 - 8 * 2) / 3);
  const cardHeight3Col = Math.round(cardWidth3Col * 1.52);

  const favorites = useAppStore(s => s.favorites);
  const toggleFavorite = useAppStore(s => s.toggleFavorite);

  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  // Active Filter state
  const [filterType, setFilterType] = useState('Barchasi');
  const [filterGenre, setFilterGenre] = useState('Barchasi');
  const [filterTier, setFilterTier] = useState('Barchasi');
  const [filterYear, setFilterYear] = useState('Barchasi');

  // Filter Modal & temporary state inside sheet
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [tempType, setTempType] = useState('Barchasi');
  const [tempGenre, setTempGenre] = useState('Barchasi');
  const [tempTier, setTempTier] = useState('Barchasi');
  const [tempYear, setTempYear] = useState('Barchasi');

  const searchInputRef = useRef<any>(null);

  // Debounce search query
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedQuery(query.trim());
    }, 250);
    return () => clearTimeout(handler);
  }, [query]);

  // Android Hardware BackHandler: close Filter sheet cleanly before navigating back
  useEffect(() => {
    if (Platform.OS === 'web' || !filterModalVisible) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      setFilterModalVisible(false);
      return true;
    });
    return () => sub.remove();
  }, [filterModalVisible]);

  const hasActiveFilters =
    filterType !== 'Barchasi' ||
    filterGenre !== 'Barchasi' ||
    filterTier !== 'Barchasi' ||
    filterYear !== 'Barchasi';

  const activeFilterCount =
    (filterType !== 'Barchasi' ? 1 : 0) +
    (filterGenre !== 'Barchasi' ? 1 : 0) +
    (filterTier !== 'Barchasi' ? 1 : 0) +
    (filterYear !== 'Barchasi' ? 1 : 0);

  // Top 10 Weekly Movies list (unified API catalog + curated fallback)
  const { data: catalogPool } = useQuery({
    queryKey: ['catalog-all'],
    queryFn: () => fetchAllCatalogMovies(),
  });

  const top10Movies = useMemo(() => {
    if (catalogPool && catalogPool.length > 0) {
      return [...catalogPool]
        .sort((a, b) => (b.rating || 0) - (a.rating || 0))
        .slice(0, 10);
    }
    return getTop10WeeklyMovies();
  }, [catalogPool]);

  // Instant local search fallback while live API query resolves
  const localSearchResults = useMemo(() => {
    if (!debouncedQuery && !hasActiveFilters) {
      return [];
    }
    return filterCatalogMovies({
      query: debouncedQuery,
      type: filterType,
      genre: filterGenre,
      tier: filterTier,
      yearRange: filterYear,
    });
  }, [debouncedQuery, hasActiveFilters, filterType, filterGenre, filterTier, filterYear]);

  const { data: apiSearchResults } = useQuery({
    queryKey: ['search', debouncedQuery, filterType, filterGenre, filterTier, filterYear],
    queryFn: () =>
      fetchSearchMovies({
        query: debouncedQuery,
        type: filterType,
        genre: filterGenre,
        tier: filterTier,
        yearRange: filterYear,
      }),
    enabled: debouncedQuery.length > 0 || hasActiveFilters,
  });

  const searchResults =
    apiSearchResults !== undefined ? apiSearchResults : localSearchResults;

  const handleOpenFilterModal = () => {
    setTempType(filterType);
    setTempGenre(filterGenre);
    setTempTier(filterTier);
    setTempYear(filterYear);
    setFilterModalVisible(true);
  };

  const handleApplyFilters = () => {
    setFilterType(tempType);
    setFilterGenre(tempGenre);
    setFilterTier(tempTier);
    setFilterYear(tempYear);
    setFilterModalVisible(false);
  };

  const handleResetFilters = () => {
    setTempType('Barchasi');
    setTempGenre('Barchasi');
    setTempTier('Barchasi');
    setTempYear('Barchasi');
    setFilterType('Barchasi');
    setFilterGenre('Barchasi');
    setFilterTier('Barchasi');
    setFilterYear('Barchasi');
    setFilterModalVisible(false);
  };

  const handleMoviePress = (movie: CatalogMovie | { id: string }) => {
    if (!canNavigate(`movie:${movie.id}`)) return;
    router.push({
      pathname: '/movie/[id]',
      params: { id: movie.id },
    });
  };

  const handleToggleFav = (e: any, movieId: string) => {
    e?.stopPropagation?.();
    toggleFavorite(movieId);
  };

  const isSearchingOrFiltered = debouncedQuery.length > 0 || hasActiveFilters;

  return (
    <AppGradientBackground style={[styles.container, { paddingTop: insets.top }]}>
      {/* 1. Header with KinoMedia Brand Logo */}
      <View style={styles.header}>
        <KinoMediaLogo size={34} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 108 },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        {/* Screen Title */}
        <Text style={styles.screenHeading}>Kashf qilish</Text>

        {/* 2. Search Bar + "Filtr" Button Row */}
        <View style={styles.searchRow}>
          <View
            style={[
              styles.searchBarContainer,
              isSearchFocused && styles.searchBarContainerFocused,
            ]}
          >
            <Ionicons name="search" size={18} color="#85CED1" style={styles.searchIcon} />
            <TextInput
              ref={searchInputRef}
              value={query}
              onChangeText={setQuery}
              onFocus={() => setIsSearchFocused(true)}
              onBlur={() => setIsSearchFocused(false)}
              placeholder="Film, serial, aktyor yoki rejissyor..."
              placeholderTextColor="rgba(230, 220, 203, 0.70)"
              style={styles.searchInput}
              returnKeyType="search"
              autoCapitalize="none"
            />
            {query.length > 0 && (
              <Pressable
                onPress={() => setQuery('')}
                style={styles.clearBtn}
                accessibilityRole="button"
                accessibilityLabel="Tozalash"
              >
                <Ionicons name="close-circle" size={18} color="#E6DCCB" />
              </Pressable>
            )}
          </View>

          {/* Sleek "Filtr" Button */}
          <Pressable
            onPress={handleOpenFilterModal}
            style={[
              styles.filterButton,
              hasActiveFilters && styles.filterButtonActive,
            ]}
            accessibilityRole="button"
            accessibilityLabel="Filtrlar"
          >
            <Ionicons
              name="options-outline"
              size={18}
              color="#85CED1"
            />
            <Text style={styles.filterButtonText}>Filtr</Text>
            {activeFilterCount > 0 && (
              <View style={styles.filterBadge}>
                <Text style={styles.filterBadgeText}>{activeFilterCount}</Text>
              </View>
            )}
          </Pressable>
        </View>

        {/* Active Filters Pill Bar (if any filter is selected) */}
        {hasActiveFilters && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.activeFiltersRow}
          >
            {filterType !== 'Barchasi' && (
              <Pressable
                onPress={() => setFilterType('Barchasi')}
                style={styles.activeFilterPill}
              >
                <Text style={styles.activeFilterPillText}>{filterType}</Text>
                <Ionicons name="close" size={14} color="#85CED1" />
              </Pressable>
            )}
            {filterGenre !== 'Barchasi' && (
              <Pressable
                onPress={() => setFilterGenre('Barchasi')}
                style={styles.activeFilterPill}
              >
                <Text style={styles.activeFilterPillText}>{filterGenre}</Text>
                <Ionicons name="close" size={14} color="#85CED1" />
              </Pressable>
            )}
            {filterTier !== 'Barchasi' && (
              <Pressable
                onPress={() => setFilterTier('Barchasi')}
                style={styles.activeFilterPill}
              >
                <Text style={styles.activeFilterPillText}>{filterTier}</Text>
                <Ionicons name="close" size={14} color="#85CED1" />
              </Pressable>
            )}
            {filterYear !== 'Barchasi' && (
              <Pressable
                onPress={() => setFilterYear('Barchasi')}
                style={styles.activeFilterPill}
              >
                <Text style={styles.activeFilterPillText}>{filterYear}</Text>
                <Ionicons name="close" size={14} color="#85CED1" />
              </Pressable>
            )}
            <Pressable
              onPress={handleResetFilters}
              style={styles.resetAllPill}
            >
              <Text style={styles.resetAllPillText}>Barchasini tozalash</Text>
            </Pressable>
          </ScrollView>
        )}

        {/* 3. Conditional Content: Search Results vs Top 10 Weekly */}
        {isSearchingOrFiltered ? (
          /* Search & Filter Results (3-Column Grid) */
          <View style={styles.resultsSection}>
            <View style={styles.resultsHeaderRow}>
              <Text style={styles.resultsCountText}>
                Natijalar: {searchResults.length} ta film
              </Text>
            </View>

            {searchResults.length === 0 ? (
              <View style={styles.emptyState}>
                <Ionicons name="search-outline" size={48} color="#4A1923" />
                <Text style={styles.emptyTitle}>Hech narsa topilmadi</Text>
                <Text style={styles.emptySubtitle}>
                  Boshqa so'z bilan qidirib ko'ring yoki filtrlarni tozalang.
                </Text>
                <Pressable
                  onPress={handleResetFilters}
                  style={styles.emptyResetBtn}
                >
                  <Text style={styles.emptyResetBtnText}>Filtrlarni tozalash</Text>
                </Pressable>
              </View>
            ) : (
              <View style={styles.resultsGrid}>
                {searchResults.map(movie => (
                  <MovieCard
                    key={movie.id}
                    movie={{
                      id: movie.id,
                      title: movie.title,
                      rating: movie.rating,
                      posterBg: movie.posterBg,
                      year: movie.year,
                      tier: movie.tier,
                      isFree: movie.isFree,
                    }}
                    width={cardWidth3Col}
                    height={cardHeight3Col}
                    style={{ marginRight: 0 }}
                    onPress={() => handleMoviePress(movie)}
                  />
                ))}
              </View>
            )}
          </View>
        ) : (
          /* 4. "Haftaning Top 10 taligi" Ranking List ONLY */
          <View style={styles.top10Section}>
            <View style={styles.top10HeaderRow}>
              <View style={styles.top10TitleLeft}>
                <View style={styles.cyanIndicatorBar} />
                <Text style={styles.top10Heading}>Haftaning Top 10 taligi</Text>
              </View>
              <View style={styles.top10Badge}>
                <Text style={styles.top10BadgeText}>TOP 10</Text>
              </View>
            </View>

            <View style={styles.top10List}>
              {top10Movies.map((movie, index) => {
                const rankNumber = index + 1;
                const isRankOne = rankNumber === 1;
                const isTopThree = rankNumber <= 3;
                const isFav = favorites.includes(movie.id);

                return (
                  <View key={movie.id} style={styles.rankingCard}>
                    <Pressable
                      onPress={() => handleMoviePress(movie)}
                      style={styles.rankingCardMain}
                      accessibilityRole="button"
                      accessibilityLabel={`#${rankNumber} ${movie.title}`}
                    >
                      {/* Rank Number */}
                      <View style={styles.rankCol}>
                        <Text
                          style={[
                            styles.rankText,
                            isRankOne && styles.rankTextGold,
                            !isRankOne && isTopThree && styles.rankTextCyan,
                          ]}
                        >
                          #{rankNumber}
                        </Text>
                      </View>

                      {/* Poster Thumbnail */}
                      <View style={styles.rankingPosterWrap}>
                        <Image
                          source={{ uri: movie.posterBg }}
                          style={styles.rankingPosterImage}
                          contentFit="cover"
                          transition={200}
                        />
                      </View>

                      {/* Movie Information */}
                      <View style={styles.rankingInfoCol}>
                        <Text style={styles.rankingTitle} numberOfLines={1}>
                          {movie.title}
                        </Text>
                        <Text style={styles.rankingSubtitle} numberOfLines={1}>
                          {movie.bilingualSubtitle}
                        </Text>

                        <View style={styles.rankingMetaRow}>
                          {/* Rating Pill */}
                          <View style={styles.ratingPill}>
                            <Ionicons name="star" size={11} color="#FFB95F" />
                            <Text style={styles.ratingText}>
                              {' '}{movie.rating.toFixed(1)}
                            </Text>
                          </View>

                          {/* Tier Badge */}
                          <View
                            style={[
                              styles.tierBadge,
                              movie.tier === 'OBUNA' ? styles.tierBadgeObuna : styles.tierBadgeBepul,
                            ]}
                          >
                            <Text
                              style={[
                                styles.tierText,
                                movie.tier === 'OBUNA' ? styles.tierTextObuna : styles.tierTextBepul,
                              ]}
                            >
                              {movie.tier}
                            </Text>
                          </View>

                          <Text style={styles.rankingYearGenre}>
                            {movie.year} • {movie.genres[0]}
                          </Text>
                        </View>
                      </View>
                    </Pressable>

                    {/* Favorite Heart Button (Sibling to avoid nested <button> on Web) */}
                    <Pressable
                      onPress={e => handleToggleFav(e, movie.id)}
                      style={styles.rankingFavBtn}
                      accessibilityRole="button"
                      accessibilityLabel="Sevimlilarga qo'shish"
                    >
                      <Ionicons
                        name={isFav ? 'heart' : 'heart-outline'}
                        size={20}
                        color={isFav ? '#FF4D6D' : 'rgba(246, 239, 228, 0.55)'}
                      />
                    </Pressable>
                  </View>
                );
              })}
            </View>
          </View>
        )}
      </ScrollView>

      {/* 5. Obsidian Dark Filter Sheet Modal */}
      <Modal
        visible={filterModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setFilterModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => setFilterModalVisible(false)}
          />
          <View style={[styles.filterSheet, { paddingBottom: insets.bottom + 20 }]}>
            {/* Sheet Handle */}
            <View style={styles.sheetHandle} />

            {/* Sheet Header */}
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>Filtrlar</Text>
              <Pressable
                onPress={() => setFilterModalVisible(false)}
                style={styles.sheetCloseBtn}
              >
                <Ionicons name="close" size={20} color="#FFFFFF" />
              </Pressable>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} style={styles.sheetBody}>
              {/* Turi */}
              <Text style={styles.filterGroupLabel}>Turi</Text>
              <View style={styles.filterChipsWrap}>
                {TYPE_OPTIONS.map(opt => (
                  <Pressable
                    key={opt}
                    onPress={() => setTempType(opt)}
                    style={[
                      styles.filterChip,
                      tempType === opt && styles.filterChipSelected,
                    ]}
                  >
                    <Text
                      style={[
                        styles.filterChipText,
                        tempType === opt && styles.filterChipTextSelected,
                      ]}
                    >
                      {opt}
                    </Text>
                  </Pressable>
                ))}
              </View>

              {/* Janr */}
              <Text style={styles.filterGroupLabel}>Janr</Text>
              <View style={styles.filterChipsWrap}>
                {GENRE_OPTIONS.map(opt => (
                  <Pressable
                    key={opt}
                    onPress={() => setTempGenre(opt)}
                    style={[
                      styles.filterChip,
                      tempGenre === opt && styles.filterChipSelected,
                    ]}
                  >
                    <Text
                      style={[
                        styles.filterChipText,
                        tempGenre === opt && styles.filterChipTextSelected,
                      ]}
                    >
                      {opt}
                    </Text>
                  </Pressable>
                ))}
              </View>

              {/* Tarif */}
              <Text style={styles.filterGroupLabel}>Tarif</Text>
              <View style={styles.filterChipsWrap}>
                {TIER_OPTIONS.map(opt => (
                  <Pressable
                    key={opt}
                    onPress={() => setTempTier(opt)}
                    style={[
                      styles.filterChip,
                      tempTier === opt && styles.filterChipSelected,
                    ]}
                  >
                    <Text
                      style={[
                        styles.filterChipText,
                        tempTier === opt && styles.filterChipTextSelected,
                      ]}
                    >
                      {opt}
                    </Text>
                  </Pressable>
                ))}
              </View>

              {/* Yil */}
              <Text style={styles.filterGroupLabel}>Yil</Text>
              <View style={styles.filterChipsWrap}>
                {YEAR_OPTIONS.map(opt => (
                  <Pressable
                    key={opt}
                    onPress={() => setTempYear(opt)}
                    style={[
                      styles.filterChip,
                      tempYear === opt && styles.filterChipSelected,
                    ]}
                  >
                    <Text
                      style={[
                        styles.filterChipText,
                        tempYear === opt && styles.filterChipTextSelected,
                      ]}
                    >
                      {opt}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </ScrollView>

            {/* Sheet Footer Buttons */}
            <View style={styles.sheetFooterRow}>
              <Pressable
                onPress={handleResetFilters}
                style={styles.sheetResetBtn}
              >
                <Text style={styles.sheetResetBtnText}>Tozalash</Text>
              </Pressable>

              <Pressable
                onPress={handleApplyFilters}
                style={styles.sheetApplyBtn}
              >
                <Text style={styles.sheetApplyBtnText}>Qo'llash</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </AppGradientBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  header: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 6,
    backgroundColor: 'transparent',
  },
  scrollContent: {
    paddingBottom: 30,
  },
  screenHeading: {
    fontSize: 28,
    fontWeight: '900',
    color: '#1A1F26',
    paddingHorizontal: 16,
    marginTop: 8,
    marginBottom: 12,
  },

  // Search & Filter Bar Row
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    gap: 10,
  },
  searchBarContainer: {
    flex: 1,
    height: 48,
    backgroundColor: '#6B1F2E',
    borderWidth: 1,
    borderColor: 'rgba(107, 31, 46, 0.28)',
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
  },
  searchBarContainerFocused: {
    borderColor: '#85CED1',
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    color: '#F6EFE4',
    fontSize: 14,
    height: '100%',
  },
  clearBtn: {
    padding: 4,
  },
  filterButton: {
    height: 48,
    backgroundColor: '#6B1F2E',
    borderWidth: 1,
    borderColor: 'rgba(133, 206, 209, 0.42)',
    borderRadius: 16,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  filterButtonActive: {
    borderColor: '#85CED1',
    backgroundColor: '#541622',
  },
  filterButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#85CED1',
  },
  filterBadge: {
    backgroundColor: '#85CED1',
    borderRadius: 10,
    width: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 2,
  },
  filterBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#240B11',
  },

  // Active filters row
  activeFiltersRow: {
    paddingHorizontal: 16,
    gap: 8,
    marginTop: 12,
  },
  activeFilterPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#6B1F2E',
    borderWidth: 1,
    borderColor: 'rgba(133, 206, 209, 0.45)',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  activeFilterPillText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#85CED1',
  },
  resetAllPill: {
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 5,
    backgroundColor: '#541622',
    borderWidth: 1,
    borderColor: 'rgba(107, 31, 46, 0.28)',
  },
  resetAllPillText: {
    fontSize: 12,
    color: '#E6DCCB',
  },

  // Top 10 Weekly Section
  top10Section: {
    marginTop: 22,
    paddingHorizontal: 16,
  },
  top10HeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  top10TitleLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  cyanIndicatorBar: {
    width: 3.5,
    height: 18,
    borderRadius: 2,
    backgroundColor: '#85CED1',
  },
  top10Heading: {
    fontSize: 18,
    fontWeight: '800',
    color: '#F1EFEA',
  },
  top10Badge: {
    backgroundColor: '#6B1F2E',
    borderWidth: 1,
    borderColor: '#85CED1',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  top10BadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#85CED1',
  },
  top10List: {
    gap: 10,
  },
  rankingCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#6B1F2E',
    borderWidth: 1,
    borderColor: 'rgba(107, 31, 46, 0.28)',
    borderRadius: 16,
    padding: 10,
    gap: 12,
  },
  rankingCardMain: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  rankCol: {
    width: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rankText: {
    fontSize: 18,
    fontWeight: '900',
    color: '#E6DCCB',
  },
  rankTextGold: {
    color: '#FFB95F',
    fontSize: 20,
  },
  rankTextCyan: {
    color: '#85CED1',
    fontSize: 19,
  },
  rankingPosterWrap: {
    width: 62,
    height: 88,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#541622',
  },
  rankingPosterImage: {
    width: '100%',
    height: '100%',
  },
  rankingInfoCol: {
    flex: 1,
    justifyContent: 'center',
  },
  rankingTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#F6EFE4',
  },
  rankingSubtitle: {
    fontSize: 12,
    color: '#E6DCCB',
    marginTop: 2,
  },
  rankingMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 8,
    flexWrap: 'wrap',
  },
  ratingPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 185, 95, 0.16)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  ratingText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#FFB95F',
  },
  tierBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
  },
  tierBadgeBepul: {
    backgroundColor: 'rgba(133, 206, 209, 0.16)',
    borderColor: '#85CED1',
  },
  tierBadgeObuna: {
    backgroundColor: 'rgba(245, 176, 65, 0.16)',
    borderColor: '#F5B041',
  },
  tierText: {
    fontSize: 10,
    fontWeight: '800',
  },
  tierTextBepul: {
    color: '#85CED1',
  },
  tierTextObuna: {
    color: '#F5B041',
  },
  rankingYearGenre: {
    fontSize: 11,
    color: '#E6DCCB',
  },
  rankingFavBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Results Section (Search & Filter)
  resultsSection: {
    marginTop: 18,
    paddingHorizontal: 16,
  },
  resultsHeaderRow: {
    marginBottom: 12,
  },
  resultsCountText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#D8D4CC',
  },
  resultsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 70,
    gap: 10,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#F1EFEA',
  },
  emptySubtitle: {
    fontSize: 13,
    color: '#D8D4CC',
    textAlign: 'center',
    maxWidth: 260,
  },
  emptyResetBtn: {
    marginTop: 12,
    backgroundColor: '#6B1F2E',
    borderWidth: 1,
    borderColor: '#85CED1',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 14,
  },
  emptyResetBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#85CED1',
  },

  // Editorial Burgundy Filter Sheet Modal
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(36, 11, 17, 0.72)',
    justifyContent: 'flex-end',
  },
  filterSheet: {
    backgroundColor: '#6B1F2E',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(133, 206, 209, 0.35)',
    paddingHorizontal: 18,
    paddingTop: 12,
    maxHeight: '82%',
  },
  sheetHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(230, 220, 203, 0.32)',
    alignSelf: 'center',
    marginBottom: 12,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(230, 220, 203, 0.16)',
  },
  sheetTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#F6EFE4',
  },
  sheetCloseBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#541622',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetBody: {
    paddingVertical: 12,
  },
  filterGroupLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#E6DCCB',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: 12,
    marginBottom: 8,
  },
  filterChipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  filterChip: {
    backgroundColor: '#541622',
    borderWidth: 1,
    borderColor: 'rgba(230, 220, 203, 0.18)',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  filterChipSelected: {
    backgroundColor: 'rgba(133, 206, 209, 0.18)',
    borderColor: '#85CED1',
  },
  filterChipText: {
    fontSize: 13,
    color: '#E6DCCB',
    fontWeight: '500',
  },
  filterChipTextSelected: {
    color: '#85CED1',
    fontWeight: '700',
  },
  sheetFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(230, 220, 203, 0.16)',
  },
  sheetResetBtn: {
    flex: 1,
    height: 48,
    borderRadius: 14,
    backgroundColor: '#541622',
    borderWidth: 1,
    borderColor: 'rgba(230, 220, 203, 0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetResetBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#E6DCCB',
  },
  sheetApplyBtn: {
    flex: 1,
    height: 48,
    borderRadius: 14,
    backgroundColor: '#85CED1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetApplyBtnText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#240B11',
  },
});
