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
  Animated,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { FlashList } from '@shopify/flash-list';
import * as Haptics from 'expo-haptics';
import Svg, { Defs, LinearGradient, Stop, Rect } from 'react-native-svg';
import { KadrLogo } from '../../src/components/KadrLogo';
import { MovieCard } from '../../src/components/MovieCard';
import { Chip } from '../../src/components/Chip';
import { Button } from '../../src/components/Button';
import { EmptyState } from '../../src/components/EmptyState';
import { apiClient } from '../../src/api/client';
import { SearchResponseSchema, MoviesResponseSchema } from '../../src/api/schemas';
import { Movie, Genre } from '../../src/types';
import { useAppStore } from '../../src/store';
import { colors, radii, spacing, typography } from '../../src/theme/tokens';

interface BentoCategory {
  id: string;
  title: string;
  subtitle: string;
  genreKey?: Genre;
  searchQuery?: string;
  icon: keyof typeof Ionicons.glyphMap;
  iconColor: string;
  imageUrl: string;
}

const BENTO_CATEGORIES: BentoCategory[] = [
  {
    id: 'jangari',
    title: 'Jangari',
    subtitle: '& Sarguzasht',
    genreKey: 'action',
    icon: 'flash',
    iconColor: colors.gold,
    imageUrl:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuDrDrWUkKBx8tueh4RBhpD0ODbMFgdvLzvJfJpprKKK9M2vne4OE7aJYKcmqo70kFBGkD6Z_enNvTK7RmGnbqSYVlaYfx45DesYe2Y3u6gcOs8eowkfCtePCn34kQatzqHkE2GDTUnFmL8oEKNR0TABncrmKyAMRpkIK17qOZsm_R8XqCSCUOA3lW0xr-W48nLFqVR7pl0tBYJO3_SC8ERc5JE2Gg6c8GYlNjIM7b-V',
  },
  {
    id: 'ilmiy-fantastik',
    title: 'Ilmiy-fantastik',
    subtitle: 'Kelajak & Kosmos',
    searchQuery: 'Interstellar',
    icon: 'rocket',
    iconColor: colors.cream,
    imageUrl:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuA6fYWXBhb5LEmW0SsIrF94nYcgVpwFi0ISdYYD0jZ1HHh6wjpNmGgUG0VJ3tpJ1EhF3aiSkmz44vFYIfYoolHf-oGgxrGDkpNd_6iNpSNlK1Z8uKdAtVX6A1Jao-thyFoVK7RBjpFuoWse0RxQbuMl4jxgfYSXLQzyUzkbvBnOXZHfWwHCLzIswq2BLMAP00NV3Gsbjh8ii0znP2DUwcYdi4PZAcdWHvnhUKdBSuyo',
  },
  {
    id: 'triller',
    title: 'Triller',
    subtitle: '& Detektiv',
    genreKey: 'horror',
    icon: 'finger-print',
    iconColor: colors.gold,
    imageUrl:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuBdamaQ5Y3fqcOCMCSlr8yU5k0qMic6wl0HBcdHd9_8pgwxamDEaB-MbKECZ_VlBxhAY25fwUhOWkvw8iiKAwmapdtSnXMLNOtVUIcSzfs9JI_MhZe1UuFemf7gOjXsdM5aKo9lQiTGMFA0_wUo1ZDZ91_Nt1LTcpiDqION2DaRI-6inhPWTF-G0S7yHyhkV3a8aX62kEfm5cgN7szwm3hJSYNtgYB0FgnNjC6Kat8v',
  },
  {
    id: 'animatsiya',
    title: 'Animatsiya',
    subtitle: '& Oila uchun',
    genreKey: 'animation',
    icon: 'happy',
    iconColor: colors.gold,
    imageUrl:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuAqLUiWqgyBO78h-OTceoQfm9IWqgXBmaWhue4LTsfEHx9D18K2Sh6nF3tMxCtwzeoZoM7IxxWzGp-TIKDXSqEX9UlbcLM5t4bQMXjsCLhARmQmto0sz6azp_5IKmVtIUmMXv-bnkLWrb5VGrslTOnKcG-faJf6akRJddyxSQbSj6Xu2OMdJvD4ynDBwvvi4r8zkJU1meWzNZQZBpD6omArvWjSgA7A9v1df2Epp1-0',
  },
  {
    id: 'hujjatli',
    title: 'Hujjatli',
    subtitle: 'Hayot & Tarix',
    genreKey: 'drama',
    icon: 'film',
    iconColor: colors.cream,
    imageUrl:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuCXv9x-2a4rw0xIasB9RIoJpZWnQX7Tmib51IRKROvttLCbC4Dh2FrrSHWRBPe0WhpWJTT7s3PuDwldNb5YC2kjm1muWLNa72EwEyHTO22u8ESthyc4t9EAM8VzpvPuiozfGlbHSs4-sFhgDCAxmdlDY3GI6YIGoDyiw6NJ0p7LsmmWe-2gfe9GcDJRwM1GPHMp31EQW1YSodsudljiqDU_B8AEmjHD84E89lx5S9h8',
  },
  {
    id: 'romantika',
    title: 'Romantika',
    subtitle: 'Drama & Tuyg\'ular',
    genreKey: 'romance',
    icon: 'heart',
    iconColor: colors.gold,
    imageUrl:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuC4fIv9lIXT73r70klJ-6_xgM7uslwohcYr-m9-lr_9dgb4Zzfky6LmyaAoOXlWcjbSVZ7R2oYQcb2LrPLWbx3hK976LonQFRVOWj95s9v_vP_UVWfNwEZKJ1pO1U_3dC_GZ-0NjayGgq8AJ34X4qdBl4k0J_4HrEN3CGvy8c8ZT4uLIzh8pk4Qn7_gHpTDmPrigOIY86WV8orNwFxas740wdKpHZrr8L7kgsxKV1a9',
  },
];

const POPULAR_SEARCHES = [
  { id: '1', badge: '#1', label: 'Marvel olami', query: 'Marvel' },
  { id: '2', badge: '#2', label: 'Kristofer Nolan', query: 'Kristofer Nolan' },
  { id: '3', badge: '#3', label: 'Tarixiy seriallar', query: 'Tarixiy' },
  { id: '4', badge: '#4', label: 'Koreys dramalari', query: 'Koreys' },
  { id: '5', badge: 'star', label: 'Oskar 2024', query: '2024' },
];

const GENRE_OPTIONS: Array<{ key: Genre; label: string }> = [
  { key: 'action', label: 'Jangari' },
  { key: 'comedy', label: 'Kulgi' },
  { key: 'horror', label: 'Triller' },
  { key: 'animation', label: 'Animatsiya' },
  { key: 'drama', label: 'Drama' },
  { key: 'romance', label: 'Romantika' },
];

const GENRE_LABELS: Record<string, string> = {
  action: 'Jangari',
  comedy: 'Kulgi',
  horror: 'Triller',
  animation: 'Animatsiya',
  drama: 'Drama',
  romance: 'Romantika',
};

function formatRuntime(mins: number): string {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${h}s ${m < 10 ? '0' : ''}${m}daq`;
}

export default function SearchScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();

  const watchlist = useAppStore(s => s.watchlist);
  const toggleWatchlist = useAppStore(s => s.toggleWatchlist);
  const activeProfile = useAppStore(s => s.activeProfile);

  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState<string>('');
  const [selectedYear, setSelectedYear] = useState<number | undefined>(undefined);
  const [minRating, setMinRating] = useState<number | undefined>(undefined);
  const [selectedLang, setSelectedLang] = useState<string>('');
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [micActive, setMicActive] = useState(false);

  const pulseAnim = useRef(new Animated.Value(1)).current;

  // Pulse animation for mic listening toast
  useEffect(() => {
    if (micActive) {
      const loop = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.25,
            duration: 600,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 600,
            useNativeDriver: true,
          }),
        ])
      );
      loop.start();
      const timer = setTimeout(() => {
        setMicActive(false);
      }, 4500);
      return () => {
        loop.stop();
        clearTimeout(timer);
      };
    } else {
      pulseAnim.setValue(1);
    }
  }, [micActive, pulseAnim]);

  // Debounce search input (300ms)
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedQuery(query.trim());
    }, 300);
    return () => clearTimeout(handler);
  }, [query]);

  // Query search endpoint
  const { data: searchData, isLoading: isSearchLoading } = useQuery({
    queryKey: ['search', debouncedQuery, selectedGenre, selectedYear, minRating, selectedLang],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (debouncedQuery) params.append('q', debouncedQuery);
      if (selectedGenre) params.append('genre', selectedGenre);
      if (selectedYear) params.append('year', selectedYear.toString());
      if (minRating) params.append('minRating', minRating.toString());
      if (selectedLang) params.append('lang', selectedLang);
      return apiClient(`/search?${params.toString()}`, SearchResponseSchema);
    },
  });

  // Query all movies to display top ranked cinema cards
  const { data: allMoviesData } = useQuery({
    queryKey: ['movies', 'all'],
    queryFn: async () => {
      return apiClient('/movies', MoviesResponseSchema);
    },
  });

  // Ranked Top 10 movies
  const rankedMovies = useMemo(() => {
    const list = allMoviesData?.movies ? [...allMoviesData.movies] : [];
    // Sort primarily by rating descending
    return list.sort((a, b) => b.rating - a.rating).slice(0, 10);
  }, [allMoviesData]);

  const isFilterActive = Boolean(
    debouncedQuery || selectedGenre || selectedYear || minRating || selectedLang
  );

  const activeFiltersCount =
    (selectedGenre ? 1 : 0) +
    (selectedYear ? 1 : 0) +
    (minRating ? 1 : 0) +
    (selectedLang ? 1 : 0);

  const handleMoviePress = (movie: Movie) => {
    try {
      Haptics.selectionAsync();
    } catch {
      // fallback
    }
    router.push({
      pathname: '/movie/[id]',
      params: { id: movie.id },
    });
  };

  const handleWatchlistPress = (movieId: string) => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {
      // fallback
    }
    toggleWatchlist(movieId);
  };

  const handleResetFilters = () => {
    try {
      Haptics.selectionAsync();
    } catch {
      // fallback
    }
    setQuery('');
    setDebouncedQuery('');
    setSelectedGenre('');
    setSelectedYear(undefined);
    setMinRating(undefined);
    setSelectedLang('');
  };

  const handlePopularTagPress = (pQuery: string) => {
    try {
      Haptics.selectionAsync();
    } catch {
      // fallback
    }
    setQuery(pQuery);
  };

  const handleBentoCategoryPress = (category: BentoCategory) => {
    try {
      Haptics.selectionAsync();
    } catch {
      // fallback
    }
    if (category.genreKey) {
      setSelectedGenre(category.genreKey);
    } else if (category.searchQuery) {
      setQuery(category.searchQuery);
    }
  };

  const handleMicToggle = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch {
      // fallback
    }
    setMicActive(prev => !prev);
  };

  return (
    <View style={styles.container}>
      {/* Top Header Bar */}
      <View style={[styles.header, { paddingTop: insets.top + spacing.xs }]}>
        <View style={styles.headerLeft}>
          <KadrLogo size={32} rx={8} />
          <Text style={styles.headerWordmark}>KADR</Text>
        </View>

        <View style={styles.headerRight}>
          <Text style={styles.headerBadge}>QIDIRUV</Text>
          <Pressable
            onPress={() => router.push('/(auth)/profiles')}
            accessible={true}
            accessibilityRole="button"
            accessibilityLabel={t('profile.switchProfile', 'Profilni almashtirish')}
            style={styles.avatarButton}
          >
            {activeProfile?.avatar && activeProfile.avatar.startsWith('http') ? (
              <Image
                source={{ uri: activeProfile.avatar }}
                style={styles.avatarImage}
                contentFit="cover"
              />
            ) : (
              <Ionicons
                name={activeProfile?.isKids ? 'happy' : 'person'}
                size={18}
                color={colors.gold}
              />
            )}
          </Pressable>
        </View>
      </View>

      {/* Sticky Search & Discovery Controls */}
      <View style={styles.searchBarWrapper}>
        {/* Search Input Box with Mic & Filter Triggers */}
        <View style={styles.searchInputContainer}>
          <Ionicons
            name="search"
            size={20}
            color={colors.gold}
            style={styles.searchIcon}
          />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder={t('search.placeholder', 'Kino, serial yoki aktyor qidiring...')}
            placeholderTextColor="rgba(191, 159, 146, 0.7)"
            style={styles.searchInput}
            returnKeyType="search"
            autoCapitalize="none"
          />

          {query ? (
            <Pressable onPress={() => setQuery('')} style={styles.clearBtn}>
              <Ionicons name="close-circle" size={18} color={colors.textMuted} />
            </Pressable>
          ) : null}

          <View style={styles.searchActionGroup}>
            {/* Voice Mic Button */}
            <Pressable
              onPress={handleMicToggle}
              accessible={true}
              accessibilityRole="button"
              accessibilityLabel="Ovozli qidiruv"
              style={[styles.micBtn, micActive && styles.micBtnActive]}
            >
              <Ionicons
                name="mic"
                size={18}
                color={micActive ? '#111111' : colors.cream}
              />
            </Pressable>

            {/* Filter Trigger Button */}
            <Pressable
              onPress={() => setShowFilterModal(true)}
              accessible={true}
              accessibilityRole="button"
              accessibilityLabel={t('search.filters', 'Filtrlar')}
              style={styles.filterBtn}
            >
              <Ionicons name="options" size={18} color="#111111" />
              {activeFiltersCount > 0 && (
                <View style={styles.filterBadge}>
                  <Text style={styles.filterBadgeText}>{activeFiltersCount}</Text>
                </View>
              )}
            </Pressable>
          </View>
        </View>

        {/* Horizontal Filter Chips Row */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterChipsRow}
        >
          {/* 1. Barchasi */}
          <Pressable
            onPress={handleResetFilters}
            style={[
              styles.filterChip,
              !isFilterActive && styles.filterChipActive,
            ]}
          >
            <Text
              style={[
                styles.filterChipText,
                !isFilterActive && styles.filterChipTextActive,
              ]}
            >
              Barchasi
            </Text>
          </Pressable>

          {/* 2. Janrlar */}
          <Pressable
            onPress={() => setShowFilterModal(true)}
            style={[
              styles.filterChip,
              Boolean(selectedGenre) && styles.filterChipActive,
            ]}
          >
            <Text
              style={[
                styles.filterChipText,
                Boolean(selectedGenre) && styles.filterChipTextActive,
              ]}
            >
              {selectedGenre ? GENRE_LABELS[selectedGenre] || 'Janrlar' : 'Janrlar'}
            </Text>
            <Ionicons
              name="chevron-down"
              size={13}
              color={selectedGenre ? '#111111' : colors.cream}
              style={{ marginLeft: 3 }}
            />
          </Pressable>

          {/* 3. 2024, 2023 */}
          <Pressable
            onPress={() => {
              if (selectedYear === 2024) setSelectedYear(2023);
              else if (selectedYear === 2023) setSelectedYear(undefined);
              else setSelectedYear(2024);
            }}
            style={[
              styles.filterChip,
              Boolean(selectedYear) && styles.filterChipActive,
            ]}
          >
            <Text
              style={[
                styles.filterChipText,
                Boolean(selectedYear) && styles.filterChipTextActive,
              ]}
            >
              {selectedYear ? `${selectedYear}` : '2024, 2023'}
            </Text>
          </Pressable>

          {/* 4. Mamlakat */}
          <Pressable
            onPress={() => setShowFilterModal(true)}
            style={styles.filterChip}
          >
            <Text style={styles.filterChipText}>Mamlakat</Text>
            <Ionicons
              name="chevron-down"
              size={13}
              color={colors.cream}
              style={{ marginLeft: 3 }}
            />
          </Pressable>

          {/* 5. IMDb 8.0+ */}
          <Pressable
            onPress={() => setMinRating(prev => (prev === 8.0 ? undefined : 8.0))}
            style={[
              styles.filterChip,
              minRating === 8.0 && styles.filterChipActive,
            ]}
          >
            <Ionicons
              name="star"
              size={13}
              color={minRating === 8.0 ? '#111111' : colors.gold}
              style={{ marginRight: 3 }}
            />
            <Text
              style={[
                styles.filterChipText,
                minRating === 8.0
                  ? styles.filterChipTextActive
                  : { color: colors.gold, fontWeight: '700' },
              ]}
            >
              IMDb 8.0+
            </Text>
          </Pressable>

          {/* 6. O‘zbekcha dublyaj */}
          <Pressable
            onPress={() => setSelectedLang(prev => (prev === 'uz' ? '' : 'uz'))}
            style={[
              styles.filterChip,
              selectedLang === 'uz' && styles.filterChipActive,
            ]}
          >
            <Ionicons
              name="language"
              size={14}
              color={selectedLang === 'uz' ? '#111111' : colors.cream}
              style={{ marginRight: 4 }}
            />
            <Text
              style={[
                styles.filterChipText,
                selectedLang === 'uz' && styles.filterChipTextActive,
              ]}
            >
              O‘zbekcha dublyaj
            </Text>
          </Pressable>
        </ScrollView>
      </View>

      {/* MAIN CONTENT AREA */}
      {!isFilterActive ? (
        /* DISCOVERY VIEW */
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.discoveryScroll}
        >
          {/* SECTION 1: OMMABOP QIDIRUVLAR */}
          <View style={styles.sectionContainer}>
            <View style={styles.sectionHeaderRow}>
              <View style={styles.sectionTitleLeft}>
                <Ionicons name="flame" size={18} color={colors.gold} />
                <Text style={styles.sectionTitle}>OMMABOP QIDIRUVLAR</Text>
              </View>
              <Text style={styles.sectionSubHeader}>BUGUN</Text>
            </View>

            <View style={styles.tagsWrap}>
              {POPULAR_SEARCHES.map(item => (
                <Pressable
                  key={item.id}
                  onPress={() => handlePopularTagPress(item.query)}
                  style={styles.searchTagBtn}
                >
                  {item.badge === 'star' ? (
                    <View style={styles.tagStarBadge}>
                      <Ionicons name="star" size={10} color="#111111" />
                    </View>
                  ) : (
                    <View style={styles.tagIndexBadge}>
                      <Text style={styles.tagIndexText}>{item.badge}</Text>
                    </View>
                  )}
                  <Text style={styles.tagLabelText}>{item.label}</Text>
                </Pressable>
              ))}
            </View>
          </View>

          {/* SECTION 2: KASHF QILISH (Visual Bento Grid) */}
          <View style={styles.sectionContainer}>
            <View style={styles.sectionHeaderRow}>
              <View style={styles.sectionTitleLeft}>
                <Ionicons name="grid-outline" size={17} color={colors.gold} />
                <Text style={styles.sectionTitle}>KASHF QILISH</Text>
              </View>
              <Pressable onPress={() => setShowFilterModal(true)}>
                <Text style={styles.linkText}>Barchasi</Text>
              </Pressable>
            </View>

            <View style={styles.bentoGrid}>
              {BENTO_CATEGORIES.map(cat => (
                <Pressable
                  key={cat.id}
                  onPress={() => handleBentoCategoryPress(cat)}
                  style={styles.bentoCard}
                >
                  <Image
                    source={{ uri: cat.imageUrl }}
                    style={StyleSheet.absoluteFill}
                    contentFit="cover"
                    transition={200}
                  />

                  {/* Gradient Vignette Overlay via SVG */}
                  <Svg style={StyleSheet.absoluteFill} width="100%" height="100%">
                    <Defs>
                      <LinearGradient id={`bentoGrad_${cat.id}`} x1="0" y1="0" x2="0" y2="1">
                        <Stop offset="0%" stopColor="#150509" stopOpacity="0.2" />
                        <Stop offset="50%" stopColor="#150509" stopOpacity="0.5" />
                        <Stop offset="100%" stopColor="#150509" stopOpacity="0.95" />
                      </LinearGradient>
                    </Defs>
                    <Rect width="100%" height="100%" fill={`url(#bentoGrad_${cat.id})`} />
                  </Svg>

                  {/* Card Content */}
                  <View style={styles.bentoCardContent}>
                    <View style={styles.bentoCardBadge}>
                      <Ionicons name={cat.icon} size={15} color={cat.iconColor} />
                    </View>

                    <View>
                      <Text style={styles.bentoCardTitle}>{cat.title}</Text>
                      <Text style={styles.bentoCardSubtitle}>{cat.subtitle}</Text>
                    </View>
                  </View>
                </Pressable>
              ))}
            </View>
          </View>

          {/* SECTION 3: ENG KO'P KO'RILGANLAR (Top Ranked Cinema Cards) */}
          <View style={styles.sectionContainer}>
            <View style={styles.sectionHeaderRow}>
              <View style={styles.sectionTitleLeft}>
                <Ionicons name="star" size={18} color={colors.gold} />
                <Text style={styles.sectionTitle}>ENG KO‘P KO‘RILGANLAR</Text>
              </View>
              <Text style={styles.sectionSubHeader}>TOP 10</Text>
            </View>

            <View style={styles.rankedList}>
              {rankedMovies.map((movie, idx) => {
                const rank = idx + 1;
                const isSaved = watchlist.includes(movie.id);
                const isPremier = movie.year >= 2024;
                const is4K = movie.rating >= 8.6;
                const directorGenre = `${movie.director} • ${movie.genres
                  .map(g => GENRE_LABELS[g] || g)
                  .join(', ')}`;

                // Rank number color graduation
                const rankColor =
                  rank === 1
                    ? colors.gold
                    : rank === 2
                    ? 'rgba(242, 216, 168, 0.75)'
                    : rank === 3
                    ? 'rgba(242, 216, 168, 0.5)'
                    : 'rgba(191, 159, 146, 0.5)';

                return (
                  <Pressable
                    key={movie.id}
                    onPress={() => handleMoviePress(movie)}
                    style={styles.rankedCard}
                  >
                    {/* Rank Number */}
                    <View style={styles.rankCol}>
                      <Text style={[styles.rankNumber, { color: rankColor }]}>
                        {rank}
                      </Text>
                    </View>

                    {/* Movie Poster */}
                    <View style={styles.posterWrapper}>
                      <Image
                        source={{ uri: movie.posterBg }}
                        style={styles.posterImage}
                        contentFit="cover"
                        transition={200}
                      />
                      <View style={styles.resolutionBadge}>
                        <Text style={styles.resolutionText}>
                          {is4K ? '4K' : 'HDR'}
                        </Text>
                      </View>
                    </View>

                    {/* Details Info */}
                    <View style={styles.rankedInfo}>
                      <View style={styles.tagRow}>
                        {isPremier ? (
                          <View style={styles.premierBadge}>
                            <Text style={styles.premierBadgeText}>PREMYERA</Text>
                          </View>
                        ) : (
                          <View style={styles.kinoBadge}>
                            <Text style={styles.kinoBadgeText}>KINO</Text>
                          </View>
                        )}
                        <Text style={styles.movieYearText}>{movie.year}</Text>
                      </View>

                      <Text style={styles.movieTitleText} numberOfLines={1}>
                        {movie.title}
                      </Text>

                      <Text style={styles.movieDirectorText} numberOfLines={1}>
                        {directorGenre}
                      </Text>

                      <View style={styles.metaRow}>
                        <View style={styles.ratingBadge}>
                          <Ionicons
                            name="star"
                            size={12}
                            color={colors.gold}
                            style={{ marginRight: 3 }}
                          />
                          <Text style={styles.ratingText}>
                            {movie.rating.toFixed(1)}
                          </Text>
                        </View>

                        <View style={styles.durationBadge}>
                          <Ionicons
                            name="time-outline"
                            size={13}
                            color={colors.textMuted}
                            style={{ marginRight: 3 }}
                          />
                          <Text style={styles.durationText}>
                            {formatRuntime(movie.runtime)}
                          </Text>
                        </View>
                      </View>
                    </View>

                    {/* Bookmark Watchlist Button */}
                    <Pressable
                      onPress={() => handleWatchlistPress(movie.id)}
                      accessible={true}
                      accessibilityRole="button"
                      accessibilityLabel="Saqlash"
                      style={styles.bookmarkBtn}
                    >
                      <Ionicons
                        name={isSaved ? 'bookmark' : 'bookmark-outline'}
                        size={21}
                        color={isSaved ? colors.gold : colors.textMuted}
                      />
                    </Pressable>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </ScrollView>
      ) : (
        /* SEARCH RESULTS VIEW */
        <View style={styles.resultsContainer}>
          <View style={styles.resultsHeader}>
            <Text style={styles.resultsCountText}>
              {searchData?.total !== undefined
                ? `${searchData.total} ta natija topildi`
                : 'Qidirilmoqda...'}
            </Text>
            <Pressable onPress={handleResetFilters}>
              <Text style={styles.clearFiltersLink}>Tozalash</Text>
            </Pressable>
          </View>

          {isSearchLoading ? (
            <View style={styles.loaderContainer}>
              <ActivityIndicator size="large" color={colors.gold} />
            </View>
          ) : searchData?.results && searchData.results.length === 0 ? (
            <EmptyState
              title={t('search.emptyTitle', 'Hech narsa topilmadi')}
              subtitle={t(
                'search.emptySubtitle',
                'Boshqa so‘z bilan qidirib ko‘ring yoki filtrlarni tozalang'
              )}
              actionTitle={t('search.clearHistory', 'Filtrlarni tozalash')}
              onAction={handleResetFilters}
            />
          ) : (
            <FlashList
              data={searchData?.results || []}
              keyExtractor={item => item.id}
              numColumns={2}
              contentContainerStyle={styles.listContent}
              renderItem={({ item }) => (
                <View style={styles.gridItem}>
                  <MovieCard
                    movie={item}
                    onPress={handleMoviePress}
                    width={160}
                    height={240}
                  />
                </View>
              )}
            />
          )}
        </View>
      )}

      {/* Floating Voice Mic Listening Toast */}
      {micActive && (
        <View style={styles.micToast}>
          <View style={styles.micToastContent}>
            <Animated.View
              style={[
                styles.micPingCircle,
                { transform: [{ scale: pulseAnim }] },
              ]}
            >
              <Ionicons name="mic" size={18} color="#111111" />
            </Animated.View>
            <View style={{ flex: 1 }}>
              <Text style={styles.micToastTitle}>Tinglanmoqda...</Text>
              <Text style={styles.micToastSubtitle}>
                Film yoki aktyor nomini ayting
              </Text>
              <View style={styles.micSuggestionRow}>
                {['Kristofer Nolan', 'Gladiator II', 'Interstellar'].map(s => (
                  <Pressable
                    key={s}
                    onPress={() => {
                      setQuery(s);
                      setMicActive(false);
                    }}
                    style={styles.micSuggestionPill}
                  >
                    <Text style={styles.micSuggestionText}>{s}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
          </View>
          <Pressable onPress={() => setMicActive(false)} style={styles.micToastClose}>
            <Ionicons name="close" size={20} color={colors.textMuted} />
          </Pressable>
        </View>
      )}

      {/* Comprehensive Filter Modal Bottom Sheet */}
      <Modal visible={showFilterModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{t('search.filters', 'Filtrlar')}</Text>
              <Pressable onPress={() => setShowFilterModal(false)}>
                <Ionicons name="close-circle" size={24} color={colors.textMuted} />
              </Pressable>
            </View>

            {/* Genre Section */}
            <Text style={styles.filterSectionTitle}>{t('search.genre', 'Janr')}</Text>
            <View style={styles.chipsRow}>
              {GENRE_OPTIONS.map(g => (
                <Chip
                  key={g.key}
                  label={g.label}
                  selected={selectedGenre === g.key}
                  onPress={() =>
                    setSelectedGenre(prev => (prev === g.key ? '' : g.key))
                  }
                  style={styles.modalChip}
                />
              ))}
            </View>

            {/* Release Year Section */}
            <Text style={styles.filterSectionTitle}>Chiqarilgan yili</Text>
            <View style={styles.chipsRow}>
              {[2024, 2023, 2022, 2014, 2008].map(y => (
                <Chip
                  key={y}
                  label={`${y}`}
                  selected={selectedYear === y}
                  onPress={() =>
                    setSelectedYear(prev => (prev === y ? undefined : y))
                  }
                  style={styles.modalChip}
                />
              ))}
            </View>

            {/* Min Rating Section */}
            <Text style={styles.filterSectionTitle}>
              {t('search.minRating', 'Minimal reyting')}
            </Text>
            <View style={styles.chipsRow}>
              {[8.0, 8.5, 9.0].map(r => (
                <Chip
                  key={r}
                  label={`IMDb ${r}+`}
                  selected={minRating === r}
                  onPress={() =>
                    setMinRating(prev => (prev === r ? undefined : r))
                  }
                  style={styles.modalChip}
                />
              ))}
            </View>

            {/* Modal Bottom Actions */}
            <View style={styles.modalActions}>
              <Button
                title="Tozalash"
                variant="secondary"
                onPress={() => {
                  setSelectedGenre('');
                  setSelectedYear(undefined);
                  setMinRating(undefined);
                  setSelectedLang('');
                }}
                style={styles.modalActionBtn}
              />
              <Button
                title={t('common.done', 'Tayyor')}
                variant="primary"
                onPress={() => setShowFilterModal(false)}
                style={styles.modalActionBtn}
              />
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
    backgroundColor: colors.bg,
  },
  // Top Header Bar
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.sm,
    backgroundColor: colors.bg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  headerWordmark: {
    color: colors.text,
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerBadge: {
    color: colors.gold,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
  avatarButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarImage: {
    width: 36,
    height: 36,
    borderRadius: 18,
  },
  // Search & Filters Sticky Bar
  searchBarWrapper: {
    backgroundColor: colors.bg,
    paddingTop: spacing.xs,
    paddingBottom: 4,
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#200E13',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.control,
    marginHorizontal: spacing.md,
    paddingHorizontal: 12,
    height: 50,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    color: colors.text,
    fontSize: typography.sizes.body,
    paddingVertical: 0,
  },
  clearBtn: {
    padding: 4,
    marginRight: 4,
  },
  searchActionGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  micBtn: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  micBtnActive: {
    backgroundColor: colors.gold,
    borderColor: colors.gold,
  },
  filterBtn: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: colors.gold,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  filterBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: colors.bordo,
    borderRadius: radii.full,
    width: 16,
    height: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.gold,
  },
  filterBadgeText: {
    color: colors.gold,
    fontSize: 9,
    fontWeight: '700',
  },
  // Filter Chips Row
  filterChipsRow: {
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
    gap: 8,
    alignItems: 'center',
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: radii.full,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
  },
  filterChipActive: {
    backgroundColor: colors.gold,
    borderColor: colors.gold,
  },
  filterChipText: {
    color: colors.text,
    fontSize: 12,
    fontWeight: '600',
  },
  filterChipTextActive: {
    color: '#111111',
    fontWeight: '700',
  },
  // Discovery View
  discoveryScroll: {
    paddingBottom: spacing.xxl,
  },
  sectionContainer: {
    marginTop: spacing.md,
    paddingHorizontal: spacing.md,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  sectionTitleLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  sectionSubHeader: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  linkText: {
    color: colors.gold,
    fontSize: 13,
    fontWeight: '600',
  },
  // Popular Searches Tags
  tagsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 4,
  },
  searchTagBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
  },
  tagIndexBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    backgroundColor: colors.bordo,
  },
  tagIndexText: {
    color: colors.gold,
    fontSize: 11,
    fontWeight: '700',
  },
  tagStarBadge: {
    paddingHorizontal: 5,
    paddingVertical: 3,
    borderRadius: 4,
    backgroundColor: colors.gold,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tagLabelText: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '500',
  },
  // Bento Grid
  bentoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 8,
    marginTop: 4,
  },
  bentoCard: {
    width: '48.5%',
    height: 112,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
  },
  bentoCardContent: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    padding: 10,
    justifyContent: 'space-between',
  },
  bentoCardBadge: {
    alignSelf: 'flex-end',
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(21, 5, 9, 0.85)',
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bentoCardTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '700',
    lineHeight: 20,
  },
  bentoCardSubtitle: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '400',
    lineHeight: 14,
  },
  // Ranked Top 10 List
  rankedList: {
    marginTop: 4,
    gap: 8,
  },
  rankedCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderRadius: 12,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
  },
  rankCol: {
    width: 26,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 6,
  },
  rankNumber: {
    fontSize: 26,
    fontWeight: '900',
    fontStyle: 'italic',
  },
  posterWrapper: {
    width: 62,
    height: 88,
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: '#200E13',
    borderWidth: 1,
    borderColor: colors.border,
    position: 'relative',
  },
  posterImage: {
    width: '100%',
    height: '100%',
  },
  resolutionBadge: {
    position: 'absolute',
    bottom: 4,
    right: 4,
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 3,
    backgroundColor: 'rgba(21, 5, 9, 0.92)',
    borderWidth: 1,
    borderColor: colors.border,
  },
  resolutionText: {
    color: colors.cream,
    fontSize: 9,
    fontWeight: '700',
  },
  rankedInfo: {
    flex: 1,
    paddingLeft: 10,
    justifyContent: 'center',
  },
  tagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 3,
  },
  kinoBadge: {
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 4,
    backgroundColor: colors.bordo,
  },
  kinoBadgeText: {
    color: colors.cream,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  premierBadge: {
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 4,
    backgroundColor: colors.gold,
  },
  premierBadgeText: {
    color: '#111111',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  movieYearText: {
    color: colors.textMuted,
    fontSize: 11,
  },
  movieTitleText: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 2,
  },
  movieDirectorText: {
    color: colors.textMuted,
    fontSize: 12,
    marginBottom: 4,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    color: colors.text,
    fontSize: 12,
    fontWeight: '700',
  },
  durationBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  durationText: {
    color: colors.textMuted,
    fontSize: 12,
  },
  bookmarkBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Search Results FlashList
  resultsContainer: {
    flex: 1,
    paddingTop: spacing.xs,
  },
  resultsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.xs,
  },
  resultsCountText: {
    color: colors.textMuted,
    fontSize: 13,
  },
  clearFiltersLink: {
    color: colors.gold,
    fontSize: 13,
    fontWeight: '600',
  },
  loaderContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listContent: {
    paddingHorizontal: spacing.sm,
    paddingBottom: spacing.xxl,
  },
  gridItem: {
    padding: spacing.xs,
    alignItems: 'center',
  },
  // Floating Mic Listening Toast
  micToast: {
    position: 'absolute',
    bottom: 20,
    left: 16,
    right: 16,
    backgroundColor: 'rgba(42, 15, 25, 0.98)',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'flex-start',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.6,
    shadowRadius: 16,
    elevation: 12,
    zIndex: 999,
  },
  micToastContent: {
    flex: 1,
    flexDirection: 'row',
    gap: 12,
  },
  micPingCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.gold,
    alignItems: 'center',
    justifyContent: 'center',
  },
  micToastTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '700',
  },
  micToastSubtitle: {
    color: colors.textMuted,
    fontSize: 12,
    marginTop: 1,
  },
  micSuggestionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 8,
  },
  micSuggestionPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    backgroundColor: colors.surfaceHigh,
    borderWidth: 1,
    borderColor: colors.border,
  },
  micSuggestionText: {
    color: colors.cream,
    fontSize: 11,
  },
  micToastClose: {
    padding: 4,
  },
  // Filter Modal Bottom Sheet
  modalOverlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#200E13',
    borderTopLeftRadius: radii.sheet,
    borderTopRightRadius: radii.sheet,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  modalTitle: {
    color: colors.text,
    fontSize: typography.sizes.h2,
    fontWeight: typography.fontWeights.bold,
  },
  filterSectionTitle: {
    color: colors.gold,
    fontSize: typography.sizes.body,
    fontWeight: typography.fontWeights.semibold,
    marginTop: spacing.sm,
    marginBottom: spacing.xs,
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginBottom: spacing.xs,
  },
  modalChip: {
    marginRight: spacing.xxs,
    marginBottom: spacing.xxs,
  },
  modalActions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  modalActionBtn: {
    flex: 1,
  },
});
