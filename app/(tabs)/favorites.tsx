import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Platform,
  Pressable,
  useWindowDimensions,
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
  const { width: screenWidth } = useWindowDimensions();
  const watchlist = useAppStore(s => s.watchlist);
  const favorites = useAppStore(s => s.favorites);

  const horizontalPad = 12;
  const gap = 8;
  const cardWidth = Math.floor((screenWidth - horizontalPad * 2 - gap * 2) / 3);
  const cardHeight = Math.round(cardWidth * 1.52);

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

        <FlatList
          key="favorites-3-col-grid"
          data={savedMovies}
          keyExtractor={item => item.id}
          numColumns={3}
          initialNumToRender={12}
          maxToRenderPerBatch={9}
          windowSize={5}
          removeClippedSubviews={Platform.OS === 'android'}
          showsVerticalScrollIndicator={false}
          columnWrapperStyle={{ gap, marginBottom: 10 }}
          contentContainerStyle={[
            styles.scrollContent,
            {
              paddingHorizontal: horizontalPad,
              paddingBottom: insets.bottom + 108,
            },
          ]}
          ListEmptyComponent={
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
                  color="#1AD2F3"
                />
              </GlassSurface>
              <Text style={styles.emptyTitle}>Hozircha filmlar yo'q</Text>
              <Text style={styles.emptySub}>
                O'zingizga yoqqan kinolarni saqlash uchun karta burchagidagi
                yurakcha (♥) belgisini bosing.
              </Text>
              <Pressable
                style={styles.browseButton}
                onPress={() => {
                  if (!canNavigate('tab:search', 500)) return;
                  router.push('/(tabs)/search' as any);
                }}
              >
                <Text style={styles.browseButtonText}>Filmlarni ko'rish</Text>
                <Ionicons name="arrow-forward" size={14} color="#04131A" />
              </Pressable>
            </View>
          }
          renderItem={({ item: movie }) => (
            <MovieCard
              movie={movie}
              width={cardWidth}
              height={cardHeight}
              style={{ marginRight: 0 }}
              onPress={() => {
                if (!canNavigate(`movie:${movie.id}`, 500)) return;
                router.push({
                  pathname: '/movie/[id]',
                  params: { id: movie.id },
                });
              }}
            />
          )}
        />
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
    backgroundColor: '#080C12',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.08)',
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
    gap: 8,
    paddingHorizontal: 12,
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
    backgroundColor: '#1AD2F3',
    paddingHorizontal: 20,
    paddingVertical: 11,
    borderRadius: radii.full,
  },
  browseButtonText: {
    color: '#04131A',
    fontSize: 13,
    fontWeight: '800',
  },
});
