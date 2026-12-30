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
import { MovieCard } from '../../src/components/MovieCard';
import { AppGradientBackground } from '../../src/ui/AppGradientBackground';
import { fetchAllCatalogMovies } from '../../src/api/catalog';
import { KADR_CATALOG } from '../../src/data/kadrCatalog';
import { useAppStore } from '../../src/store';
import { colors, radii, spacing } from '../../src/theme/tokens';
import { canNavigate } from '../../src/utils/safeNavigation';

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

  const { data: allMovies = KADR_CATALOG } = useQuery({
    queryKey: ['catalog-all'],
    queryFn: () => fetchAllCatalogMovies(),
    initialData: KADR_CATALOG,
  });

  const savedMovies = React.useMemo(() => {
    const activeIds = new Set([...watchlist, ...favorites]);
    return allMovies.filter(m => activeIds.has(m.id));
  }, [allMovies, watchlist, favorites]);

  return (
    <AppGradientBackground style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <View style={styles.headerIconWrap}>
              <Ionicons name="heart" size={18} color="#85CED1" />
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
              <View style={styles.emptyIconCircle}>
                <Ionicons
                  name="heart-outline"
                  size={36}
                  color="#85CED1"
                />
              </View>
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
                <Ionicons name="arrow-forward" size={14} color="#240B11" />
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
    </AppGradientBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  header: {
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    backgroundColor: 'transparent',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(26, 31, 38, 0.16)',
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
    backgroundColor: '#6B1F2E',
    borderWidth: 1,
    borderColor: 'rgba(133, 206, 209, 0.42)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.onHeaderTop,
  },
  headerSubtitle: {
    fontSize: 11,
    color: colors.onHeaderTopSecondary,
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
    backgroundColor: '#6B1F2E',
    borderWidth: 1,
    borderColor: 'rgba(133, 206, 209, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.onCanvas,
    marginBottom: 8,
  },
  emptySub: {
    fontSize: 13,
    color: colors.onCanvasSecondary,
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 24,
  },
  browseButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#85CED1',
    paddingHorizontal: 20,
    paddingVertical: 11,
    borderRadius: radii.full,
  },
  browseButtonText: {
    color: '#240B11',
    fontSize: 13,
    fontWeight: '800',
  },
});
