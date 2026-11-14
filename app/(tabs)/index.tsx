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
import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import { KadrBrand } from '../../src/components/KadrLogo';
import { GlassSurface } from '../../src/ui/GlassSurface';
import { LiquidWallpaper } from '../../src/ui/LiquidWallpaper';
import { HeroCarousel } from '../../src/ui/HeroCarousel';
import { MovieCard } from '../../src/components/MovieCard';
import { Row } from '../../src/components/Row';
import { RowSkeleton } from '../../src/components/Skeleton';
import { ErrorState } from '../../src/components/ErrorState';
import { apiClient } from '../../src/api/client';
import { HomeResponseSchema } from '../../src/api/schemas';
import { useAppStore } from '../../src/store';
import { colors, radii, spacing } from '../../src/theme/tokens';
import { localArt } from '../../assets/art';

// Static trending movies list matching Stitch specifications
const TRENDING_MOVIES = [
  {
    id: 'kadr-gladiator2',
    title: 'Gladiator II',
    year: 2024,
    genres: ['Tarixiy', 'Jangari'],
    rating: 8.9,
    runtime: 148,
    posterBg: '',
    access: 'free' as const,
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
  },
  {
    id: 'kadr-dune2',
    title: 'Dune: 2-Qism',
    year: 2024,
    genres: ['Fantastika', 'Drama'],
    rating: 8.8,
    runtime: 166,
    posterBg: '',
    access: 'free' as const,
  },
];

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const activeProfile = useAppStore(s => s.activeProfile);

  const { data, isLoading, isError, refetch, isRefetching } = useQuery({
    queryKey: ['home', activeProfile?.maxAge],
    queryFn: async () => {
      const q = activeProfile?.isKids ? `?maxAge=${activeProfile.maxAge}` : '';
      return apiClient(`/home${q}`, HomeResponseSchema);
    },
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
            { paddingBottom: insets.bottom + 105 },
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
          {/* 1. Hero Parallax Carousel on Top */}
          <HeroCarousel onSlidePress={handleMoviePress} />

          {/* 2. Section: Davom ettirish (Continue Watching Glass Cards) */}
          <View style={styles.sectionWrap}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleRow}>
                <Ionicons name="time-outline" size={18} color="#ffffff" />
                <Text style={styles.sectionTitle}>Davom ettirish</Text>
              </View>
              <Text style={styles.sectionMetaBadge}>2 ta film</Text>
            </View>

            <View style={styles.continueWatchingStack}>
              {/* Dune 2 */}
              <Pressable
                onPress={() => handleMoviePress('kadr-dune2')}
                accessibilityRole="button"
                accessibilityLabel="Dune: 2-Qism davom ettirish"
              >
                <GlassSurface
                  variant="card"
                  radius={radii.card}
                  blur={false}
                  style={styles.cwCard}
                  contentStyle={styles.cwCardInner}
                >
                  <View style={styles.cwThumbWrap}>
                    <Image
                      source={localArt['poster-dune2']}
                      style={styles.cwThumbImage}
                      contentFit="cover"
                    />
                    <View style={styles.playOrb}>
                      <Ionicons name="play" size={15} color="#ffffff" />
                    </View>
                  </View>

                  <View style={styles.cwInfoCol}>
                    <View style={styles.cwTopRow}>
                      <View style={styles.cwTitleWrap}>
                        <Text style={styles.cwTitle} numberOfLines={1}>
                          Dune: 2-Qism
                        </Text>
                        <View style={styles.cwBadgeRow}>
                          <View style={styles.badgeGlass}>
                            <Text style={styles.badgeTextGlass}>4K HDR</Text>
                          </View>
                          <View style={styles.badgeGlass}>
                            <Text style={styles.badgeTextGlass}>DOLBY</Text>
                          </View>
                        </View>
                      </View>
                      <Text style={styles.cwRemainingText}>1h 14m qoldi</Text>
                    </View>

                    {/* Luminous Silver/White Progress Rail */}
                    <View style={styles.cwProgressCol}>
                      <View style={styles.progressBarTrack}>
                        <View style={[styles.progressBarFill, { width: '68%' }]} />
                      </View>
                      <View style={styles.progressLabelsRow}>
                        <Text style={styles.progressPercentText}>68% ko'rildi</Text>
                        <Text style={styles.restartBtnText}>Boshidan</Text>
                      </View>
                    </View>
                  </View>
                </GlassSurface>
              </Pressable>

              {/* Interstellar */}
              <Pressable
                onPress={() => handleMoviePress('kadr-interstellar')}
                accessibilityRole="button"
                accessibilityLabel="Interstellar davom ettirish"
              >
                <GlassSurface
                  variant="card"
                  radius={radii.card}
                  blur={false}
                  style={styles.cwCard}
                  contentStyle={styles.cwCardInner}
                >
                  <View style={styles.cwThumbWrap}>
                    <Image
                      source={localArt['genre-scifi']}
                      style={styles.cwThumbImage}
                      contentFit="cover"
                    />
                    <View style={styles.playOrb}>
                      <Ionicons name="play" size={15} color="#ffffff" />
                    </View>
                  </View>

                  <View style={styles.cwInfoCol}>
                    <View style={styles.cwTopRow}>
                      <View style={styles.cwTitleWrap}>
                        <Text style={styles.cwTitle} numberOfLines={1}>
                          Interstellar
                        </Text>
                        <View style={styles.cwBadgeRow}>
                          <View style={styles.badgeGlass}>
                            <Text style={styles.badgeTextGlass}>IMAX 70MM</Text>
                          </View>
                        </View>
                      </View>
                      <Text style={styles.cwRemainingText}>45 daqiqa qoldi</Text>
                    </View>

                    {/* Luminous Silver/White Progress Rail */}
                    <View style={styles.cwProgressCol}>
                      <View style={styles.progressBarTrack}>
                        <View style={[styles.progressBarFill, { width: '82%' }]} />
                      </View>
                      <View style={styles.progressLabelsRow}>
                        <Text style={styles.progressPercentText}>82% ko'rildi</Text>
                        <Text style={styles.restartBtnText}>Boshidan</Text>
                      </View>
                    </View>
                  </View>
                </GlassSurface>
              </Pressable>
            </View>
          </View>

          {/* 3. Section: Hozir trendda (Trending Unified Glass Rail) */}
          <View style={styles.sectionWrap}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleRow}>
                <Ionicons name="flame" size={18} color="#ffffff" />
                <Text style={styles.sectionTitle}>Hozir trendda</Text>
              </View>
              <Pressable
                onPress={() => router.push('/(tabs)/search' as any)}
                style={styles.seeAllLink}
                accessibilityRole="button"
                accessibilityLabel="Hozir trendda barchasi"
              >
                <Text style={styles.seeAllText}>Barchasi</Text>
                <Ionicons name="chevron-forward" size={14} color="#ffffff" />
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
                />
              )}

              {data?.topRated && data.topRated.length > 0 && (
                <Row
                  title="Yuqori reytingli durdonalar"
                  movies={data.topRated}
                  onMoviePress={movie => handleMoviePress(movie.id)}
                />
              )}

              {data?.kids && data.kids.length > 0 && (
                <Row
                  title="Bolalar uchun"
                  movies={data.kids}
                  onMoviePress={movie => handleMoviePress(movie.id)}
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
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.20)',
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
    color: 'rgba(255, 255, 255, 0.70)',
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 9999,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.18)',
  },
  seeAllLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  seeAllText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#ffffff',
  },
  continueWatchingStack: {
    paddingHorizontal: spacing.md,
    gap: 10,
  },
  cwCard: {
    width: '100%',
    borderRadius: radii.card,
  },
  cwCardInner: {
    flexDirection: 'row',
    padding: 10,
    gap: 12,
    alignItems: 'center',
  },
  cwThumbWrap: {
    width: 105,
    height: 76,
    borderRadius: 12,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: 'rgba(15, 19, 31, 0.60)',
  },
  cwThumbImage: {
    width: '100%',
    height: '100%',
  },
  playOrb: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: [{ translateX: -16 }, { translateY: -16 }],
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.40)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 6,
    elevation: 4,
    paddingLeft: 2,
  },
  cwInfoCol: {
    flex: 1,
    justifyContent: 'space-between',
    height: 76,
    paddingVertical: 2,
  },
  cwTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  cwTitleWrap: {
    flex: 1,
    marginRight: 6,
  },
  cwTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#ffffff',
  },
  cwBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 3,
  },
  badgeGlass: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.20)',
    paddingHorizontal: 6,
    paddingVertical: 1.5,
    borderRadius: 4,
  },
  badgeTextGlass: {
    fontSize: 9,
    fontWeight: '600',
    color: '#ffffff',
  },
  cwRemainingText: {
    fontSize: 10,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.85)',
  },
  cwProgressCol: {
    gap: 3,
  },
  progressBarTrack: {
    height: 5,
    borderRadius: 2.5,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
    borderRadius: 2.5,
  },
  progressLabelsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressPercentText: {
    fontSize: 10,
    color: 'rgba(255, 255, 255, 0.70)',
  },
  restartBtnText: {
    fontSize: 10,
    color: '#ffffff',
    fontWeight: '600',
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
