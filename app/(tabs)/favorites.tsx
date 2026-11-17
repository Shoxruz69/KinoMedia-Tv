import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Dimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { GlassSurface } from '../../src/ui/GlassSurface';
import { LiquidWallpaper } from '../../src/ui/LiquidWallpaper';
import { MovieCard } from '../../src/components/MovieCard';
import { apiClient } from '../../src/api/client';
import { HomeResponseSchema } from '../../src/api/schemas';
import { useAppStore } from '../../src/store';
import { colors, radii, spacing } from '../../src/theme/tokens';
import { Movie } from '../../src/types';
import { canNavigate } from '../../src/utils/safeNavigation';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const GRID_PADDING = 16;
const GRID_GAP = 10;
const GRID_COLS = 3;
const CARD_WIDTH = Math.floor(
  (SCREEN_WIDTH - GRID_PADDING * 2 - GRID_GAP * (GRID_COLS - 1)) / GRID_COLS
);
const CARD_HEIGHT = Math.round(CARD_WIDTH * 1.52);

const STATIC_FAVORITES_POOL: (Movie & { isFree?: boolean; tier?: string })[] = [
  {
    id: 'kadr-gladiator2',
    title: 'Gladiator II',
    year: 2024,
    genres: ['action', 'drama'] as any,
    rating: 8.9,
    runtime: 148,
    posterBg: '',
    backdropBg: '',
    accentColor: '#1AD2F3',
    access: 'premium',
    isFree: false,
    tier: 'OBUNA',
    originalTitle: 'Gladiator II',
    type: 'movie',
    ageRating: '16+',
    description: '',
    languages: ['uz'],
    subtitles: ['uz'],
    introRange: { start: 0, end: 0 },
    trailerUrl: '',
    streamUrl: '',
    audioTracks: [],
    cast: [],
    director: 'Ridley Scott',
  },
  {
    id: 'kadr-bladerunner2049',
    title: 'Blade Runner 2049',
    year: 2017,
    genres: ['action', 'drama'] as any,
    rating: 8.8,
    runtime: 164,
    posterBg: '',
    backdropBg: '',
    accentColor: '#1AD2F3',
    access: 'free',
    isFree: true,
    tier: 'BEPUL',
    originalTitle: 'Blade Runner 2049',
    type: 'movie',
    ageRating: '16+',
    description: '',
    languages: ['uz'],
    subtitles: ['uz'],
    introRange: { start: 0, end: 0 },
    trailerUrl: '',
    streamUrl: '',
    audioTracks: [],
    cast: [],
    director: 'Denis Villeneuve',
  },
  {
    id: 'kadr-dune2',
    title: 'Dune: 2-Qism',
    year: 2024,
    genres: ['action', 'drama'] as any,
    rating: 8.8,
    runtime: 166,
    posterBg: '',
    backdropBg: '',
    accentColor: '#1AD2F3',
    access: 'premium',
    isFree: false,
    tier: 'OBUNA',
    originalTitle: 'Dune: Part Two',
    type: 'movie',
    ageRating: '12+',
    description: '',
    languages: ['uz'],
    subtitles: ['uz'],
    introRange: { start: 0, end: 0 },
    trailerUrl: '',
    streamUrl: '',
    audioTracks: [],
    cast: [],
    director: 'Denis Villeneuve',
  },
  {
    id: 'kadr-oppenheimer',
    title: 'Oppenheimer',
    year: 2023,
    genres: ['drama'] as any,
    rating: 8.9,
    runtime: 180,
    posterBg: '',
    backdropBg: '',
    accentColor: '#1AD2F3',
    access: 'premium',
    isFree: false,
    tier: 'OBUNA',
    originalTitle: 'Oppenheimer',
    type: 'movie',
    ageRating: '16+',
    description: '',
    languages: ['uz'],
    subtitles: ['uz'],
    introRange: { start: 0, end: 0 },
    trailerUrl: '',
    streamUrl: '',
    audioTracks: [],
    cast: [],
    director: 'Christopher Nolan',
  },
  {
    id: 'kadr-inception',
    title: 'Inception',
    year: 2010,
    genres: ['action'] as any,
    rating: 8.8,
    runtime: 148,
    posterBg: '',
    backdropBg: '',
    accentColor: '#1AD2F3',
    access: 'free',
    isFree: true,
    tier: 'BEPUL',
    originalTitle: 'Inception',
    type: 'movie',
    ageRating: '12+',
    description: '',
    languages: ['uz'],
    subtitles: ['uz'],
    introRange: { start: 0, end: 0 },
    trailerUrl: '',
    streamUrl: '',
    audioTracks: [],
    cast: [],
    director: 'Christopher Nolan',
  },
  {
    id: 'kadr-interstellar',
    title: 'Interstellar',
    year: 2014,
    genres: ['drama'] as any,
    rating: 8.7,
    runtime: 169,
    posterBg: '',
    backdropBg: '',
    accentColor: '#1AD2F3',
    access: 'premium',
    isFree: false,
    tier: 'OBUNA',
    originalTitle: 'Interstellar',
    type: 'movie',
    ageRating: '12+',
    description: '',
    languages: ['uz'],
    subtitles: ['uz'],
    introRange: { start: 0, end: 0 },
    trailerUrl: '',
    streamUrl: '',
    audioTracks: [],
    cast: [],
    director: 'Christopher Nolan',
  },
];

export default function FavoritesScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const watchlist = useAppStore(s => s.watchlist);
  const favorites = useAppStore(s => s.favorites);

  const { data } = useQuery({
    queryKey: ['home'],
    queryFn: async () => apiClient('/home', HomeResponseSchema),
  });

  const allMovies: Movie[] = React.useMemo(() => {
    const pool = [
      ...STATIC_FAVORITES_POOL,
      ...(data
        ? [
            ...data.trending,
            ...data.newReleases,
            ...data.topRated,
            ...data.kids,
            ...Object.values(data.moods).flat(),
          ]
        : []),
    ];
    const unique = new Map<string, Movie>();
    pool.forEach(m => unique.set(m.id, m as any));
    return Array.from(unique.values());
  }, [data]);

  const savedMovies = React.useMemo(() => {
    const activeIds = new Set([...watchlist, ...favorites]);
    return allMovies.filter(m => activeIds.has(m.id));
  }, [allMovies, watchlist, favorites]);

  return (
    <LiquidWallpaper>
      <View style={[styles.container, { paddingTop: insets.top }]}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <View style={styles.headerIconWrap}>
              <Ionicons name="heart" size={18} color="#ffffff" />
            </View>
            <View>
              <Text style={styles.headerTitle}>Sevimlilar</Text>
              <Text style={styles.headerSubtitle}>
                {savedMovies.length} ta saqlangan film
              </Text>
            </View>
          </View>
        </View>

        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: insets.bottom + 100 },
          ]}
          showsVerticalScrollIndicator={false}
        >
          {savedMovies.length === 0 ? (
            <View style={styles.emptyWrap}>
              <GlassSurface
                variant="card"
                radius={36}
                blur={false}
                style={styles.emptyIconCircle}
                contentStyle={styles.emptyIconInner}
              >
                <Ionicons
                  name="heart-outline"
                  size={36}
                  color="rgba(255, 255, 255, 0.85)"
                />
              </GlassSurface>
              <Text style={styles.emptyTitle}>Hozircha filmlar yo'q</Text>
              <Text style={styles.emptySub}>
                O'zingizga yoqqan kinolarni saqlash uchun karta burchagidagi
                yurakcha (♥) belgisini bosing.
              </Text>
              <Pressable
                style={styles.browseButton}
                onPress={() => router.push('/(tabs)/search' as any)}
              >
                <Text style={styles.browseButtonText}>Filmlarni ko'rish</Text>
                <Ionicons name="arrow-forward" size={14} color="#ffffff" />
              </Pressable>
            </View>
          ) : (
            <View style={styles.grid}>
              {savedMovies.map(movie => (
                <MovieCard
                  key={movie.id}
                  movie={movie}
                  width={CARD_WIDTH}
                  height={CARD_HEIGHT}
                  style={{ marginRight: 0 }}
                  onPress={() => {
                    if (!canNavigate(`movie:${movie.id}`)) return;
                    router.push({
                      pathname: '/movie/[id]',
                      params: { id: movie.id },
                    });
                  }}
                />
              ))}
            </View>
          )}
        </ScrollView>
      </View>
    </LiquidWallpaper>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    backgroundColor: 'rgba(7, 10, 19, 0.40)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.15)',
    zIndex: 50,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(76, 215, 246, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(76, 215, 246, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#dfe2f3',
  },
  headerSubtitle: {
    fontSize: 11,
    color: colors.onSurfaceVariant,
  },
  scrollContent: {
    paddingVertical: spacing.md,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: GRID_GAP,
    paddingHorizontal: GRID_PADDING,
  },
  emptyWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
    paddingHorizontal: 24,
  },
  emptyIconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    marginBottom: 16,
  },
  emptyIconInner: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#dfe2f3',
    marginBottom: 8,
  },
  emptySub: {
    fontSize: 13,
    color: colors.onSurfaceVariant,
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 24,
  },
  browseButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.38)',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: radii.full,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 4,
  },
  browseButtonText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700',
  },
});
