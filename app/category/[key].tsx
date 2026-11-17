import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Dimensions,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

import { MovieCard } from '../../src/components/MovieCard';
import { getMoviesByCategory, getCategoryTitle } from '../../src/data/kadrCatalog';
import { canNavigate, safeBack } from '../../src/utils/safeNavigation';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const GRID_PADDING = 16;
const GRID_GAP = 10;
const GRID_COLS = 3;
const CARD_WIDTH = Math.floor(
  (SCREEN_WIDTH - GRID_PADDING * 2 - GRID_GAP * (GRID_COLS - 1)) / GRID_COLS
);
const CARD_HEIGHT = Math.round(CARD_WIDTH * 1.52);

/**
 * Category / Section Full List Screen (Matching Yangi TV in video_2.mp4)
 * Dedicated 3-column movie grid for "Barchasi >" section links.
 * Solid Obsidian Dark (#080C12) theme (Zero Liquid Glass).
 */
export default function CategoryMoviesScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{
    key: string;
    title?: string;
    movieId?: string;
  }>();

  const sectionKey = params.key || 'trending';
  const displayTitle = useMemo(
    () => getCategoryTitle(sectionKey, params.title),
    [sectionKey, params.title]
  );

  const movies = useMemo(() => {
    return getMoviesByCategory(sectionKey, params.movieId);
  }, [sectionKey, params.movieId]);

  const handleMoviePress = (movieId: string) => {
    if (!canNavigate(`movie:${movieId}`)) return;
    try {
      void Haptics.selectionAsync();
    } catch {
      // fallback
    }
    router.push({
      pathname: '/movie/[id]',
      params: { id: movieId },
    });
  };

  const handleSafeBack = () => {
    safeBack(router);
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* 1. TOP HEADER BAR (Circular Back Button + Bold Title + Movie Count Subtitle) */}
      <View style={styles.topBar}>
        <Pressable
          onPress={handleSafeBack}
          style={styles.circleBackBtn}
          accessibilityRole="button"
          accessibilityLabel="Orqaga"
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Ionicons name="arrow-back" size={20} color="#FFFFFF" />
        </Pressable>

        <View style={styles.titleContainer}>
          <Text style={styles.topBarTitle} numberOfLines={1}>
            {displayTitle}
          </Text>
          <Text style={styles.countSubtitle}>
            {movies.length} ta film
          </Text>
        </View>

        <View style={styles.topBarSpacer} />
      </View>

      {/* 2. THREE-COLUMN MOVIES GRID */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 96 },
        ]}
      >
        {movies.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="film-outline" size={48} color="#8492A6" />
            <Text style={styles.emptyTitle}>Filmlar topilmadi</Text>
            <Text style={styles.emptySubtitle}>
              Ushbu bo‘limda hozircha filmlar mavjud emas. Tez orada yangi premyerlar qo‘shiladi.
            </Text>
          </View>
        ) : (
          <View style={styles.moviesGrid}>
            {movies.map(movie => (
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
                  access: movie.access,
                }}
                width={CARD_WIDTH}
                height={CARD_HEIGHT}
                onPress={() => handleMoviePress(movie.id)}
              />
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#080C12',
  },
  topBar: {
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.08)',
    backgroundColor: '#080C12',
    zIndex: 20,
  },
  circleBackBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#131922',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  topBarTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: -0.2,
    textAlign: 'center',
  },
  countSubtitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1AD2F3',
    marginTop: 2,
    textAlign: 'center',
  },
  topBarSpacer: {
    width: 38,
  },
  scrollContent: {
    paddingTop: 14,
    paddingHorizontal: GRID_PADDING,
  },
  moviesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: GRID_GAP,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 80,
    paddingHorizontal: 32,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    marginTop: 16,
    marginBottom: 6,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#8492A6',
    textAlign: 'center',
    lineHeight: 20,
  },
});
