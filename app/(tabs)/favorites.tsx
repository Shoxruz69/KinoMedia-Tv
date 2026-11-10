import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Dimensions,
} from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../../src/api/client';
import { HomeResponseSchema } from '../../src/api/schemas';
import { useAppStore } from '../../src/store';
import { colors, radii, spacing } from '../../src/theme/tokens';
import { Movie } from '../../src/types';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_WIDTH = (SCREEN_WIDTH - 44) / 2;

export default function FavoritesScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const watchlist = useAppStore(s => s.watchlist);
  const toggleWatchlist = useAppStore(s => s.toggleWatchlist);

  const { data } = useQuery({
    queryKey: ['home'],
    queryFn: async () => apiClient('/home', HomeResponseSchema),
  });

  const allMovies: Movie[] = React.useMemo(() => {
    if (!data) return [];
    const pool = [
      ...data.trending,
      ...data.newReleases,
      ...data.topRated,
      ...data.kids,
      ...Object.values(data.moods).flat(),
    ];
    const unique = new Map<string, Movie>();
    pool.forEach(m => unique.set(m.id, m));
    return Array.from(unique.values());
  }, [data]);

  const savedMovies = React.useMemo(() => {
    return allMovies.filter(m => watchlist.includes(m.id));
  }, [allMovies, watchlist]);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.headerIconWrap}>
            <Ionicons name="bookmarks" size={18} color={colors.cyan} />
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
          { paddingBottom: insets.bottom + 90 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {savedMovies.length === 0 ? (
          <View style={styles.emptyWrap}>
            <View style={styles.emptyIconCircle}>
              <Ionicons name="bookmark-outline" size={36} color={colors.cyan} />
            </View>
            <Text style={styles.emptyTitle}>Hozircha filmlar yo'q</Text>
            <Text style={styles.emptySub}>
              O'zingizga yoqqan kinolarni saqlash uchun karta burchagidagi xatcho'p belgisini bosing.
            </Text>
            <Pressable
              style={styles.browseButton}
              onPress={() => router.push('/(tabs)/search')}
            >
              <Text style={styles.browseButtonText}>Filmlarni ko'rish</Text>
              <Ionicons name="arrow-forward" size={14} color="#003640" />
            </Pressable>
          </View>
        ) : (
          <View style={styles.grid}>
            {savedMovies.map(movie => (
              <Pressable
                key={movie.id}
                style={styles.card}
                onPress={() =>
                  router.push({
                    pathname: '/movie/[id]',
                    params: { id: movie.id },
                  })
                }
              >
                <View style={styles.posterWrap}>
                  <Image
                    source={{ uri: movie.posterBg }}
                    style={styles.poster}
                    contentFit="cover"
                    transition={200}
                  />
                  <Pressable
                    style={styles.removeBookmarkBtn}
                    onPress={() => toggleWatchlist(movie.id)}
                  >
                    <Ionicons name="bookmark" size={14} color={colors.amber} />
                  </Pressable>
                  <View style={styles.ratingBadge}>
                    <Ionicons name="star" size={10} color={colors.amber} />
                    <Text style={styles.ratingText}>{movie.rating.toFixed(1)}</Text>
                  </View>
                </View>
                <Text style={styles.movieTitle} numberOfLines={1}>
                  {movie.title}
                </Text>
                <Text style={styles.movieMeta} numberOfLines={1}>
                  {movie.year} • {movie.genres.join(', ')}
                </Text>
              </Pressable>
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
    backgroundColor: '#0a0e1a',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: 'rgba(10, 14, 26, 0.85)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.12)',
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
    color: '#bcc9cd',
  },
  scrollContent: {
    padding: spacing.md,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  card: {
    width: CARD_WIDTH,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    padding: 8,
  },
  posterWrap: {
    width: '100%',
    height: CARD_WIDTH * 1.45,
    borderRadius: 12,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#1b1f2c',
  },
  poster: {
    width: '100%',
    height: '100%',
  },
  removeBookmarkBtn: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(15, 19, 31, 0.75)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ratingBadge: {
    position: 'absolute',
    bottom: 6,
    left: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: 'rgba(15, 19, 31, 0.75)',
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
  },
  ratingText: {
    color: '#ffffff',
    fontSize: 10,
    fontWeight: '700',
  },
  movieTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#ffffff',
    marginTop: 8,
  },
  movieMeta: {
    fontSize: 11,
    color: '#bcc9cd',
    marginTop: 2,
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
    backgroundColor: 'rgba(76, 215, 246, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(76, 215, 246, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#dfe2f3',
    marginBottom: 8,
  },
  emptySub: {
    fontSize: 13,
    color: '#bcc9cd',
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 24,
  },
  browseButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.cyan,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: radii.full,
  },
  browseButtonText: {
    color: '#003640',
    fontSize: 13,
    fontWeight: '700',
  },
});

