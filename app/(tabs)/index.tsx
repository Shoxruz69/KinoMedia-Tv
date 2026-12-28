import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { safeHapticSelection } from '../../src/utils/haptics';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { KinoMediaLogo } from '../../src/components/KinoMediaLogo';
import { GlassSurface } from '../../src/ui/GlassSurface';
import { LiquidWallpaper } from '../../src/ui/LiquidWallpaper';
import { DiagonalHeroBanner } from '../../src/ui/DiagonalHeroBanner';
import { MovieCard } from '../../src/components/MovieCard';
import { Row } from '../../src/components/Row';
import { RowSkeleton } from '../../src/components/Skeleton';
import { ErrorState } from '../../src/components/ErrorState';
import { apiClient } from '../../src/api/client';
import { HomeResponseSchema } from '../../src/api/schemas';
import { useAppStore } from '../../src/store';
import { getCatalogMovie } from '../../src/data/kadrCatalog';
import { colors, radii, spacing } from '../../src/theme/tokens';
import { localArt } from '../../assets/art';
import { canNavigate } from '../../src/utils/safeNavigation';
import { formatRemainingTime } from '../../src/utils/userStats';

// Static trending movies list matching Reference Image 2 specifications
const TRENDING_MOVIES = [
  {
    id: 'kadr-gladiator2',
    title: 'Gladiator II',
    year: 2024,
    genres: ['Tarixiy', 'Jangari'],
    rating: 8.9,
    runtime: 148,
    posterBg: '',
    access: 'premium' as const,
    isFree: false,
  },
  {
    id: 'kadr-bladerunner2049',
    title: 'Blade Runner 2049',
    year: 2017,
    genres: ['Kiberpank', 'Neo-noir'],
    rating: 8.8,
    runtime: 164,
    posterBg: '',
    access: 'free' as const,
    isFree: true,
  },
  {
    id: 'kadr-dune2',
    title: 'Dune: 2-Qism',
    year: 2024,
    genres: ['Fantastika', 'Drama'],
    rating: 8.8,
    runtime: 166,
    posterBg: '',
    access: 'premium' as const,
    isFree: false,
  },
  {
    id: 'kadr-oppenheimer',
    title: 'Oppenheimer',
    year: 2023,
    genres: ['Biografiya', 'Drama'],
    rating: 8.9,
    runtime: 180,
    posterBg: '',
    access: 'premium' as const,
    isFree: false,
  },
  {
    id: 'kadr-inception',
    title: 'Inception',
    year: 2010,
    genres: ['Fantastika', 'Triller'],
    rating: 8.8,
    runtime: 148,
    posterBg: '',
    access: 'free' as const,
    isFree: true,
  },
];

function resolveContinueArtwork(movieId: string, posterBg?: string) {
  if (posterBg && posterBg.startsWith('http')) {
    return { uri: posterBg };
  }
  if (movieId === 'kadr-gladiator2') return localArt['poster-gladiator2'];
  if (movieId === 'kadr-bladerunner2049') return localArt['poster-bladerunner2049'];
  if (movieId === 'kadr-dune2') return localArt['poster-dune2'];
  if (movieId === 'kadr-interstellar') return localArt['wallpaper-interstellar'];
  if (movieId === 'kadr-oppenheimer') return localArt['wallpaper-oppenheimer'];
  return localArt['genre-scifi'];
}

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const activeProfile = useAppStore(s => s.activeProfile);
  const watchProgress = useAppStore(s => s.watchProgress);

  const { data, isLoading, isError, refetch, isRefetching } = useQuery({
    queryKey: ['home', activeProfile?.maxAge],
    queryFn: async () => {
      const q = activeProfile?.isKids ? `?maxAge=${activeProfile.maxAge}` : '';
      return apiClient(`/home${q}`, HomeResponseSchema);
    },
  });

  const continueWatchingItems = React.useMemo(() => {
    return Object.entries(watchProgress)
      .filter(([, entry]) => entry && entry.positionSeconds > 0 && !entry.isCompleted)
      .sort((a, b) => (b[1].updatedAt || 0) - (a[1].updatedAt || 0))
      .map(([movieId, entry]) => {
        const catalogMovie = getCatalogMovie(movieId);
        const effectiveDuration =
          entry.durationSeconds > 0
            ? entry.durationSeconds
            : (catalogMovie?.runtime || 0) * 60;
        const progress =
          effectiveDuration > 0
            ? Math.min(1, Math.max(0.02, entry.positionSeconds / effectiveDuration))
            : 0.05;
        return {
          id: movieId,
          title: catalogMovie?.title || movieId,
          progress,
          remaining: formatRemainingTime(
            entry.positionSeconds,
            effectiveDuration,
            entry.isCompleted
          ),
          image: resolveContinueArtwork(movieId, catalogMovie?.posterBg),
        };
      });
  }, [watchProgress]);

  const handleMoviePress = (movieId: string) => {
    if (!canNavigate(`movie:${movieId}`)) return;
    safeHapticSelection();
    router.push({
      pathname: '/movie/[id]',
      params: { id: movieId },
    });
  };

  const handleOpenCategory = (sectionKey: string, sectionTitle: string) => {
    if (!canNavigate(`category:${sectionKey}`)) return;
    safeHapticSelection();
    router.push({
      pathname: '/category/[key]',
      params: { key: sectionKey, title: sectionTitle },
    });
  };

  return (
    <LiquidWallpaper>
      <View style={[styles.container, { paddingTop: insets.top }]}>
        {/* Centered Top Brand Header (No Side Navigation Arrows) */}
        <View style={styles.header}>
          <KinoMediaLogo size={34} />
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: insets.bottom + 108 },
          ]}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={() => {
                void refetch();
              }}
              tintColor={colors.cyan}
              colors={[colors.cyan]}
            />
          }
        >
          {/* 1. Diagonal IMAX Kadr Hero Banner (14px Margins, 26px Radius, 3s Auto-Advance, Soft White Beam) */}
          <DiagonalHeroBanner onSlidePress={handleMoviePress} />

          {/* 2. Section: Davom ettirish (Shown only after user starts watching) */}
          {continueWatchingItems.length > 0 && (
            <View style={styles.sectionWrap}>
              <View style={styles.sectionHeader}>
                <View style={styles.sectionTitleRow}>
                  <Ionicons name="time-outline" size={18} color="#ffffff" />
                  <Text style={styles.sectionTitle}>Davom ettirish</Text>
                </View>
                <Pressable
                  onPress={() => handleOpenCategory('continue-watching', 'Davom ettirish')}
                  style={styles.seeAllLink}
                  accessibilityRole="button"
                  accessibilityLabel="Davom ettirish barchasi"
                >
                  <Text style={styles.seeAllText}>Barchasi</Text>
                  <Ionicons name="chevron-forward" size={14} color="#19D3F3" />
                </Pressable>
              </View>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.continueWatchingRail}
              >
                {continueWatchingItems.map(item => (
                  <Pressable
                    key={item.id}
                    onPress={() => handleMoviePress(item.id)}
                    style={styles.cwLandscapeCard}
                    accessibilityRole="button"
                    accessibilityLabel={`${item.title} davom ettirish`}
                  >
                    <GlassSurface
                      variant="card"
                      radius={radii.card}
                      blur={false}
                      style={styles.cwGlassWrapper}
                      contentStyle={styles.cwGlassInner}
                    >
                      <Image
                        source={item.image}
                        style={StyleSheet.absoluteFill}
                        contentFit="cover"
                      />
                      <LinearGradient
                        colors={[
                          'transparent',
                          'rgba(6, 10, 18, 0.35)',
                          'rgba(6, 10, 18, 0.92)',
                        ]}
                        locations={[0, 0.45, 1]}
                        style={StyleSheet.absoluteFill}
                      />

                      {/* Centered Play Orb */}
                      <View style={styles.playOrbCenter}>
                        <Ionicons
                          name="play"
                          size={14}
                          color="#1AD2F3"
                          style={{ marginLeft: 2 }}
                        />
                      </View>

                      {/* Bottom Metadata & Progress */}
                      <View style={styles.cwBottomContainer}>
                        <Text style={styles.cwLandscapeTitle} numberOfLines={1}>
                          {item.title}
                        </Text>

                        {/* Glowing Cyan Progress Bar */}
                        <View style={styles.cwProgressBarTrack}>
                          <View
                            style={[
                              styles.cwProgressBarFill,
                              { width: `${Math.round(item.progress * 100)}%` },
                            ]}
                          />
                        </View>

                        <View style={styles.cwTimeRow}>
                          <Text style={styles.cwTimeText}>{item.remaining}</Text>
                        </View>
                      </View>
                    </GlassSurface>
                  </Pressable>
                ))}
              </ScrollView>
            </View>
          )}

          {/* 3. Section: Hozir trendda (Trending Unified Glass Rail) */}
          <View style={styles.sectionWrap}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleRow}>
                <Ionicons name="flame" size={18} color="#ffffff" />
                <Text style={styles.sectionTitle}>Hozir trendda</Text>
              </View>
              <Pressable
                onPress={() => handleOpenCategory('trending', 'Hozir trendda')}
                style={styles.seeAllLink}
                accessibilityRole="button"
                accessibilityLabel="Hozir trendda barchasi"
              >
                <Text style={styles.seeAllText}>Barchasi</Text>
                <Ionicons name="chevron-forward" size={14} color="#19D3F3" />
              </Pressable>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.trendingRail}
            >
              {TRENDING_MOVIES.map((film, index) => (
                <MovieCard
                  key={film.id}
                  movie={film}
                  onPress={() => handleMoviePress(film.id)}
                  style={{ marginRight: 10 }}
                  rank={`TOP ${index + 1}`}
                  formatTag={index === 0 ? '4K UHD' : index === 1 ? 'Dolby 5.1' : 'IMAX 70mm'}
                />
              ))}
            </ScrollView>
          </View>

          {/* 4. Catalog Rows: Yangi premyeralar & Yuqori reytingli durdonalar */}
          {isLoading ? (
            <View style={styles.loaderWrap}>
              <RowSkeleton />
              <RowSkeleton />
            </View>
          ) : isError ? (
            <ErrorState onRetry={refetch} />
          ) : (
            <>
              {data?.newReleases && data.newReleases.length > 0 && (
                <Row
                  title="Yangi premyeralar"
                  movies={data.newReleases}
                  onMoviePress={movie => handleMoviePress(movie.id)}
                  onSeeAllPress={() => handleOpenCategory('new-releases', 'Yangi premyeralar')}
                  seeAllText="Barchasi >"
                />
              )}

              {data?.topRated && data.topRated.length > 0 && (
                <Row
                  title="Yuqori reytingli durdonalar"
                  movies={data.topRated}
                  onMoviePress={movie => handleMoviePress(movie.id)}
                  onSeeAllPress={() =>
                    handleOpenCategory('top-rated', 'Yuqori reytingli durdonalar')
                  }
                  seeAllText="Barchasi >"
                />
              )}

              {data?.kids && data.kids.length > 0 && (
                <Row
                  title="Bolalar uchun"
                  movies={data.kids}
                  onMoviePress={movie => handleMoviePress(movie.id)}
                  onSeeAllPress={() => handleOpenCategory('kids', 'Bolalar uchun')}
                  seeAllText="Barchasi >"
                />
              )}
            </>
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
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 14,
    paddingBottom: 10,
    paddingHorizontal: 16,
    backgroundColor: '#080C12',
    zIndex: 50,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  sectionWrap: {
    marginVertical: spacing.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    marginBottom: 10,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#ffffff',
    letterSpacing: -0.2,
  },
  sectionMetaBadge: {
    fontSize: 11,
    fontWeight: '600',
    color: '#8492A6',
    backgroundColor: '#161D27',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 9999,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  seeAllLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  seeAllText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1AD2F3',
  },
  continueWatchingRail: {
    paddingLeft: spacing.md,
    paddingRight: 6,
    paddingVertical: 4,
    gap: 12,
  },
  cwLandscapeCard: {
    width: 220,
    height: 130,
    borderRadius: radii.card,
    overflow: 'hidden',
    backgroundColor: '#131922',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  cwGlassWrapper: {
    width: 220,
    height: 130,
    borderRadius: radii.card,
    overflow: 'hidden',
    backgroundColor: '#131922',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  cwGlassInner: {
    flex: 1,
    position: 'relative',
    overflow: 'hidden',
    justifyContent: 'space-between',
    padding: 10,
  },
  playOrbCenter: {
    position: 'absolute',
    top: '38%',
    left: '50%',
    transform: [{ translateX: -16 }, { translateY: -16 }],
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(26, 210, 243, 0.20)',
    borderWidth: 1,
    borderColor: '#1AD2F3',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 6,
    elevation: 4,
  },
  cwBottomContainer: {
    marginTop: 'auto',
    width: '100%',
  },
  cwLandscapeTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#ffffff',
    letterSpacing: 0.1,
    marginBottom: 5,
  },
  cwProgressBarTrack: {
    width: '100%',
    height: 3,
    borderRadius: 1.5,
    backgroundColor: '#232D3B',
    overflow: 'hidden',
    marginBottom: 4,
  },
  cwProgressBarFill: {
    height: '100%',
    backgroundColor: '#1AD2F3',
    borderRadius: 1.5,
    shadowColor: '#1AD2F3',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 5,
  },
  cwTimeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cwTimeText: {
    fontSize: 10.5,
    color: '#8492A6',
    fontWeight: '500',
  },
  trendingRail: {
    paddingLeft: spacing.md,
    paddingRight: 4,
    paddingVertical: 4,
  },
  loaderWrap: {
    paddingTop: spacing.md,
  },
});
