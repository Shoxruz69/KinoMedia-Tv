import React, { useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Animated,
  Pressable,
  RefreshControl,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { KinoMediaLogo } from '../../src/components/KinoMediaLogo';
import { AppGradientBackground } from '../../src/ui/AppGradientBackground';
import { FanHeroBanner, FanHeroMovie } from '../../src/ui/FanHeroBanner';
import { AccordionTopTen, AccordionTopTenMovie } from '../../src/ui/AccordionTopTen';
import { HybridGlassSurface } from '../../src/ui/HybridGlassSurface';
import { HYBRID_GLASS_HEADER_SCROLL_THRESHOLD } from '../../src/ui/hybridGlassSupport';
import { MovieCard } from '../../src/components/MovieCard';
import { Row } from '../../src/components/Row';
import { RowSkeleton } from '../../src/components/Skeleton';
import { ErrorState } from '../../src/components/ErrorState';
import { fetchHomeFeed, apiMovieToCatalogMovie, mergeMoviesById } from '../../src/api/catalog';
import { getCatalogMovie, getMoviesByCategory, getTop10WeeklyMovies } from '../../src/data/kadrCatalog';
import { LIBRARY_CATALOG, getLibraryCoverSource, LibraryItem } from '../../src/data/libraryCatalog';
import { useAppStore } from '../../src/store';
import { colors, radii, spacing } from '../../src/theme/tokens';
import { localArt } from '../../assets/art';
import { canNavigate } from '../../src/utils/safeNavigation';
import { formatRemainingTime as formatLocalRemainingTime } from '../../src/utils/userStats';

const CONTINUE_WATCHING_FALLBACK = [
  {
    id: 'kadr-dune2',
    title: 'Dune: 2-Qism',
    progress: 0.68,
    remaining: '1:12:36 qoldi',
    image: localArt['wallpaper-dune'],
  },
  {
    id: 'kadr-bladerunner2049',
    title: 'Blade Runner 2049',
    progress: 0.45,
    remaining: '24:10 qoldi',
    image: localArt['poster-bladerunner2049'],
  },
  {
    id: 'kadr-interstellar',
    title: 'Interstellar',
    progress: 0.82,
    remaining: '45:00 qoldi',
    image: { uri: 'https://image.tmdb.org/t/p/w1280/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg' },
  },
  {
    id: 'kadr-gladiator2',
    title: 'Gladiator II',
    progress: 0.30,
    remaining: '1:54:12 qoldi',
    image: localArt['wallpaper-gladiator'],
  },
];

function formatRemainingTime(remainingSec: number): string {
  const safe = Math.max(60, Math.floor(remainingSec));
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = safe % 60;
  if (h > 0) {
    return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')} qoldi`;
  }
  return `${m}:${String(s).padStart(2, '0')} qoldi`;
}

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const activeProfile = useAppStore(s => s.activeProfile);
  const watchProgress = useAppStore(s => s.watchProgress);
  const scrollY = useRef(new Animated.Value(0)).current;
  const headerBarHeight = insets.top + 56;

  const headerGlassOpacity = scrollY.interpolate({
    inputRange: [
      Math.max(0, HYBRID_GLASS_HEADER_SCROLL_THRESHOLD - 12),
      HYBRID_GLASS_HEADER_SCROLL_THRESHOLD + 18,
    ],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  });

  const handleMainScroll = React.useMemo(
    () =>
      Animated.event(
        [{ nativeEvent: { contentOffset: { y: scrollY } } }],
        { useNativeDriver: Platform.OS !== 'web' }
      ),
    [scrollY]
  );

  const { data, isLoading, isError, refetch, isRefetching } = useQuery({
    queryKey: ['home', activeProfile?.maxAge],
    queryFn: () =>
      fetchHomeFeed(activeProfile?.isKids ? activeProfile.maxAge : undefined),
  });

  const trendingMovies = React.useMemo(() => {
    if (data?.trending && data.trending.length > 0) {
      return data.trending.map(apiMovieToCatalogMovie);
    }
    return getMoviesByCategory('trending').slice(0, 8);
  }, [data?.trending]);

  const heroFanMovies: FanHeroMovie[] = React.useMemo(() => {
    return trendingMovies.slice(0, 7).map(m => ({
      id: m.id,
      title: m.title,
      genres: m.genres,
      runtime: m.runtime,
      rating: m.rating,
      qualityBadge: '4K',
      posterBg: m.posterBg,
      backdropBg: m.backdropBg,
    }));
  }, [trendingMovies]);

  const topTenAccordionMovies: AccordionTopTenMovie[] = React.useMemo(() => {
    return mergeMoviesById(trendingMovies, getTop10WeeklyMovies())
      .slice(0, 5)
      .map(m => ({
        id: m.id,
        title: m.title,
        genres: m.genres,
        runtime: m.runtime,
        posterBg: m.posterBg,
        backdropBg: m.backdropBg,
      }));
  }, [trendingMovies]);

  const continueWatchingItems = React.useMemo(() => {
    const localItems = Object.entries(watchProgress)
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
            ? Math.min(0.95, Math.max(0.05, entry.positionSeconds / effectiveDuration))
            : 0.1;
        return {
          id: movieId,
          title: catalogMovie?.title || movieId,
          progress,
          remaining: formatLocalRemainingTime(
            entry.positionSeconds,
            effectiveDuration,
            entry.isCompleted
          ),
          image: catalogMovie?.posterBg?.startsWith('http')
            ? { uri: catalogMovie.posterBg }
            : localArt['wallpaper-dune'],
        };
      });

    if (localItems.length > 0) {
      return localItems;
    }

    if (data?.continueWatching && data.continueWatching.length > 0) {
      return data.continueWatching.map(item => ({
        id: item.movie.id,
        title: item.movie.title,
        progress:
          item.durationSec > 0
            ? Math.min(0.95, Math.max(0.05, item.positionSec / item.durationSec))
            : 0.35,
        remaining: formatRemainingTime(Math.max(0, item.durationSec - item.positionSec)),
        image: item.movie.posterBg
          ? { uri: item.movie.posterBg }
          : localArt['wallpaper-dune'],
      }));
    }
    return CONTINUE_WATCHING_FALLBACK;
  }, [data?.continueWatching, watchProgress]);

  const handleMoviePress = React.useCallback(
    (movieId: string) => {
      if (!canNavigate(`movie:${movieId}`)) return;
      router.push({
        pathname: '/movie/[id]',
        params: { id: movieId },
      });
    },
    [router]
  );

  const handleOpenCategory = React.useCallback(
    (sectionKey: string, sectionTitle: string) => {
      if (!canNavigate(`category:${sectionKey}`)) return;
      router.push({
        pathname: '/category/[key]',
        params: { key: sectionKey, title: sectionTitle },
      });
    },
    [router]
  );

  const handleOpenTopTen = React.useCallback(() => {
    handleOpenCategory('top-10', 'TOP-10 hafta');
  }, [handleOpenCategory]);

  const handleOpenLibrary = React.useCallback(() => {
    if (!canNavigate('route:library', 450)) return;
    router.push('/library' as any);
  }, [router]);

  const handleOpenLibraryItem = React.useCallback(
    (item: LibraryItem) => {
      if (!canNavigate(`read:${item.id}`, 450)) return;
      if (item.type === 'book') {
        router.push({ pathname: '/read/book/[id]', params: { id: item.id } } as any);
      } else {
        router.push({ pathname: '/read/comic/[id]', params: { id: item.id } } as any);
      }
    },
    [router]
  );

  return (
    <AppGradientBackground style={styles.container}>
      <StatusBar style="dark" />
      {/* Zone 3: Sticky Top Brand Header (Warm Off-White #D8D4CC highlight at y=0, smooth Hybrid Glass when scrolled y > 24) */}
      <View
        style={[
          styles.stickyHeader,
          { height: headerBarHeight, paddingTop: insets.top },
        ]}
      >
        <Animated.View
          pointerEvents="none"
          style={[StyleSheet.absoluteFill, { opacity: headerGlassOpacity }]}
        >
          <HybridGlassSurface
            zone="header"
            blurTint="light"
            intensity={22}
            borderRadius={0}
            borderWidth={0}
            tintColor="rgba(216, 212, 204, 0.80)"
            fallbackColor="rgba(216, 212, 204, 0.94)"
            style={StyleSheet.absoluteFill}
          />
          <View style={styles.stickyHeaderHairline} />
        </Animated.View>
        <KinoMediaLogo size={34} />
        <Pressable
          onPress={handleOpenLibrary}
          style={[styles.headerLibraryBtn, { top: insets.top + 10 }]}
          accessibilityRole="button"
          accessibilityLabel="Kitoblar va komikslar kutubxonasi"
        >
          <Ionicons name="book-outline" size={16} color="#F6EFE4" />
          <Text style={styles.headerLibraryText}>Kutubxona</Text>
        </Pressable>
      </View>

      <Animated.ScrollView
        showsVerticalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={handleMainScroll}
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: headerBarHeight + 4,
            paddingBottom: insets.bottom + 112,
          },
        ]}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={() => {
              void refetch();
            }}
            progressViewOffset={headerBarHeight}
            tintColor={colors.canvasSlateTop}
            colors={[colors.aqua, colors.burgundy]}
          />
        }
      >
          {/* 1. Interactive 60 FPS "Fan" (Playing-Cards) Hero Banner Carousel */}
          <FanHeroBanner
            movies={heroFanMovies}
            onSelectMovie={handleMoviePress}
          />

          {/* 2. Section: Davom ettirish (Continue Watching Landscape Cards) */}
          <View style={styles.sectionWrap}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleRow}>
                <Ionicons name="time-outline" size={18} color={colors.aqua} />
                <Text style={styles.sectionTitle}>Davom ettirish</Text>
              </View>
              <Pressable
                onPress={() => handleOpenCategory('continue-watching', 'Davom ettirish')}
                style={styles.seeAllLink}
                accessibilityRole="button"
                accessibilityLabel="Davom ettirish barchasi"
              >
                <Text style={styles.seeAllText}>Barchasi</Text>
                <Ionicons name="chevron-forward" size={14} color={colors.onSlateCanvasSecondary} />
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
                  <View style={styles.cwGlassWrapper}>
                    <View style={styles.cwGlassInner}>
                      <Image
                        source={item.image}
                        style={StyleSheet.absoluteFill}
                        contentFit="cover"
                        cachePolicy="memory-disk"
                      />
                      <LinearGradient
                        colors={[
                          'transparent',
                          'rgba(84, 22, 34, 0.42)',
                          'rgba(36, 11, 17, 0.94)',
                        ]}
                        locations={[0, 0.45, 1]}
                        style={StyleSheet.absoluteFill}
                      />

                      {/* Centered Play Orb */}
                      <View style={styles.playOrbCenter}>
                        <Ionicons
                          name="play"
                          size={14}
                          color="#85CED1"
                          style={{ marginLeft: 2 }}
                        />
                      </View>

                      {/* Bottom Metadata & Progress */}
                      <View style={styles.cwBottomContainer}>
                        <Text style={styles.cwLandscapeTitle} numberOfLines={1}>
                          {item.title}
                        </Text>

                        {/* Aqua Progress Bar */}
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
                    </View>
                  </View>
                </Pressable>
              ))}
            </ScrollView>
          </View>

          {/* 2b. Section: TOP-10 hafta (Compact 60 FPS Accordion Showcase with Rank Badges) */}
          <AccordionTopTen
            title="TOP-10 hafta"
            movies={topTenAccordionMovies}
            onSelectMovie={handleMoviePress}
            onSeeAllPress={handleOpenTopTen}
          />

          {/* 2c. Section: Kitoblar, Manga va Komikslar (Editorial Reading Rail) */}
          <View style={styles.sectionWrap}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleRow}>
                <Ionicons name="book-outline" size={18} color={colors.aqua} />
                <Text style={styles.sectionTitle}>Kitoblar, Manga va Komikslar</Text>
              </View>
              <Pressable
                onPress={handleOpenLibrary}
                style={styles.seeAllLink}
                accessibilityRole="button"
                accessibilityLabel="Kutubxona barchasi"
              >
                <Text style={styles.seeAllText}>Barchasi</Text>
                <Ionicons name="chevron-forward" size={14} color={colors.onSlateCanvasSecondary} />
              </Pressable>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.trendingRail}
            >
              {LIBRARY_CATALOG.map(item => (
                <Pressable
                  key={item.id}
                  onPress={() => handleOpenLibraryItem(item)}
                  style={styles.libraryRailCard}
                  accessibilityRole="button"
                  accessibilityLabel={`${item.title} o'qish`}
                >
                  <Image
                    source={getLibraryCoverSource(item.coverArtKey)}
                    style={StyleSheet.absoluteFill}
                    contentFit="cover"
                    cachePolicy="memory-disk"
                  />
                  <LinearGradient
                    colors={['rgba(36, 11, 17, 0.15)', 'rgba(36, 11, 17, 0.92)']}
                    locations={[0.35, 1]}
                    style={StyleSheet.absoluteFill}
                  />
                  <View
                    style={[
                      styles.libraryTypeBadge,
                      item.type === 'comic' && styles.libraryTypeBadgeComic,
                    ]}
                  >
                    <Text
                      style={[
                        styles.libraryTypeBadgeText,
                        item.type === 'comic' && styles.libraryTypeBadgeTextComic,
                      ]}
                    >
                      {item.type === 'book'
                        ? 'KITOB'
                        : item.type === 'manga'
                        ? 'MANGA'
                        : 'KOMIKS'}
                    </Text>
                  </View>
                  <View style={styles.libraryRailFooter}>
                    <Text style={styles.libraryRailTitle} numberOfLines={2}>
                      {item.title}
                    </Text>
                    <Text style={styles.libraryRailAuthor} numberOfLines={1}>
                      {item.author}
                    </Text>
                  </View>
                </Pressable>
              ))}
            </ScrollView>
          </View>

          {/* 3. Section: Hozir trendda (Trending Editorial Rail) */}
          <View style={styles.sectionWrap}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleRow}>
                <Ionicons name="flame" size={18} color={colors.aqua} />
                <Text style={styles.sectionTitle}>Hozir trendda</Text>
              </View>
              <Pressable
                onPress={() => handleOpenCategory('trending', 'Hozir trendda')}
                style={styles.seeAllLink}
                accessibilityRole="button"
                accessibilityLabel="Hozir trendda barchasi"
              >
                <Text style={styles.seeAllText}>Barchasi</Text>
                <Ionicons name="chevron-forward" size={14} color={colors.onSlateCanvasSecondary} />
              </Pressable>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.trendingRail}
            >
              {trendingMovies.map((film, index) => (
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
                  titleColor={colors.onSlateCanvas}
                  seeAllColor={colors.onSlateCanvasSecondary}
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
                  titleColor={colors.onSlateCanvas}
                  seeAllColor={colors.onSlateCanvasSecondary}
                />
              )}

              {data?.kids && data.kids.length > 0 && (
                <Row
                  title="Bolalar uchun"
                  movies={data.kids}
                  onMoviePress={movie => handleMoviePress(movie.id)}
                  onSeeAllPress={() => handleOpenCategory('kids', 'Bolalar uchun')}
                  seeAllText="Barchasi >"
                  titleColor={colors.onSlateCanvas}
                  seeAllColor={colors.onSlateCanvasSecondary}
                />
              )}
            </>
          )}
      </Animated.ScrollView>
    </AppGradientBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  stickyHeader: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    zIndex: 40,
  },
  stickyHeaderHairline: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 1,
    backgroundColor: 'rgba(26, 31, 38, 0.16)',
  },
  scrollContent: {
    paddingBottom: 112,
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
    color: colors.onSlateCanvas,
    letterSpacing: -0.2,
  },
  sectionMetaBadge: {
    fontSize: 11,
    fontWeight: '600',
    color: '#E6DCCB',
    backgroundColor: '#541622',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 9999,
    borderWidth: 1,
    borderColor: 'rgba(107, 31, 46, 0.28)',
  },
  seeAllLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  seeAllText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.onSlateCanvasSecondary,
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
    backgroundColor: '#6B1F2E',
    borderWidth: 1,
    borderColor: 'rgba(107, 31, 46, 0.28)',
  },
  cwGlassWrapper: {
    width: 220,
    height: 130,
    borderRadius: radii.card,
    overflow: 'hidden',
    backgroundColor: '#6B1F2E',
    borderWidth: 1,
    borderColor: 'rgba(107, 31, 46, 0.28)',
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
    backgroundColor: 'rgba(84, 22, 34, 0.80)',
    borderWidth: 1.5,
    borderColor: '#85CED1',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#240B11',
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
    color: '#F6EFE4',
    letterSpacing: 0.1,
    marginBottom: 5,
  },
  cwProgressBarTrack: {
    width: '100%',
    height: 3,
    borderRadius: 1.5,
    backgroundColor: '#541622',
    overflow: 'hidden',
    marginBottom: 4,
  },
  cwProgressBarFill: {
    height: '100%',
    backgroundColor: '#85CED1',
    borderRadius: 1.5,
    shadowColor: '#85CED1',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.85,
    shadowRadius: 4,
  },
  cwTimeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cwTimeText: {
    fontSize: 10.5,
    color: '#E6DCCB',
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
  headerLibraryBtn: {
    position: 'absolute',
    right: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: '#6B1F2E',
    borderWidth: 1,
    borderColor: 'rgba(133, 206, 209, 0.35)',
  },
  headerLibraryText: {
    color: '#F6EFE4',
    fontSize: 11.5,
    fontWeight: '800',
  },
  libraryRailCard: {
    width: 132,
    height: 192,
    borderRadius: 16,
    overflow: 'hidden',
    marginRight: 10,
    backgroundColor: '#541622',
    borderWidth: 1,
    borderColor: 'rgba(107, 31, 46, 0.25)',
    justifyContent: 'space-between',
    padding: 9,
  },
  libraryTypeBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 7,
    paddingVertical: 2.5,
    borderRadius: 6,
    backgroundColor: '#6B1F2E',
  },
  libraryTypeBadgeComic: {
    backgroundColor: '#85CED1',
  },
  libraryTypeBadgeText: {
    color: '#F6EFE4',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.4,
  },
  libraryTypeBadgeTextComic: {
    color: '#240B11',
  },
  libraryRailFooter: {
    gap: 2,
  },
  libraryRailTitle: {
    color: '#F6EFE4',
    fontSize: 12.5,
    fontWeight: '800',
    lineHeight: 16,
  },
  libraryRailAuthor: {
    color: '#E6DCCB',
    fontSize: 10.5,
    fontWeight: '600',
    opacity: 0.88,
  },
});
