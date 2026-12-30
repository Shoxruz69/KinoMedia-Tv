import React, { useState, useMemo, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Share,
  Alert,
  BackHandler,
  Platform,
  useWindowDimensions,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';

import { fetchMovieById, fetchRecommendations } from '../../src/api/catalog';
import { AppGradientBackground } from '../../src/ui/AppGradientBackground';
import { useAppStore } from '../../src/store';
import { Skeleton } from '../../src/components/Skeleton';
import { ErrorState } from '../../src/components/ErrorState';
import { MovieCard } from '../../src/components/MovieCard';
import {
  MovieEpisodesSection,
  EpisodeCardItem,
} from '../../src/components/movie/MovieEpisodesSection';
import { MovieCastSection } from '../../src/components/movie/MovieCastSection';
import { MovieDetailModals } from '../../src/components/movie/MovieDetailModals';
import { Episode, Movie } from '../../src/types';
import { radii, spacing } from '../../src/theme/tokens';
import { localArt } from '../../assets/art';
import {
  getCatalogMovie,
  getBilingualSubtitle,
  getMoviesByGenre,
  getDirectorAvatar,
  getActorAvatar,
  CastMember,
} from '../../src/data/kadrCatalog';
import { canNavigate, safeBack } from '../../src/utils/safeNavigation';

const FALLBACK_CAST: CastMember[] = [
  {
    id: 'c1',
    name: 'Timothée Chalamet',
    role: 'Pol Atreydes',
    imageUrl: getActorAvatar('timothée chalamet'),
  },
  {
    id: 'c2',
    name: 'Zendaya',
    role: 'Chani',
    imageUrl: getActorAvatar('zendaya'),
  },
  {
    id: 'c3',
    name: 'Rebecca Ferguson',
    role: 'Ledi Jessica',
    imageUrl: getActorAvatar('rebecca ferguson'),
  },
  {
    id: 'c4',
    name: 'Javier Bardem',
    role: 'Stilgar',
    imageUrl: getActorAvatar('javier bardem'),
  },
  {
    id: 'c5',
    name: 'Austin Butler',
    role: 'Feyd-Rauta',
    imageUrl: getActorAvatar('austin butler'),
  },
];

const MOVIE_STILLS = [
  {
    id: 't1',
    badge: 'Rasmiy Treyler 4K',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuA4GCRMW80d-YY_Oya7TscW9z8snRKpurgjplGPzJaQ50G7j2ng1ZdxpE4T7j-JA7_8_u0ucUyOuP06hNniYBXpK1CjcwOxQMr1sdaGqVY1aBMLt0RSgBr6BjdmTonhdSOjwAWTnyzVunOduipJZrQrbsefIq1PSGZzKhCzjhUbm1rtI6nHDZSPrvzJVPy8DXrqbAzziYzrjDEAG3M9ak9P9Qy5e_VISwxmfxjQAIwH',
    hasPlay: true,
  },
  {
    id: 't2',
    badge: 'Kadr 1',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuDLeAHVVM-h1sbCXdKTKHzl0s1s2zYDL8sJ5NoJQaWKFy4elndXbNin5t85rVNMeUM0FZnML2A2Cvg4TFUlUbh8BHHiDvrwj4gA9aYLHmXlUpSR91OotJFVWe11NqyEgZQdJltvmYDm0KCGZx3yJ2RfQGgLU-xuB4_hwGLscB09t76UZ0JLxueEY8sg3_KM_DrHifLwcQEmYrZOYWF2V95yjeA1x83Rk0QpLoIb78jV',
    hasPlay: false,
  },
  {
    id: 't3',
    badge: 'Kadr 2',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuD6pV21rbQ8VhYMXRAxOP2y3Bd-s-5dNSFKxA2yvsaGsZs4nSS-l0aCUhX0npMkuXrML1EBR26Xo2-fhnEqJhvScNQRLKzGyOYWxuatMdIyjk0oqR2sNt5RK5RQ2KAvDQXgR5Ygtm7P40afQ2Z0KImb6IigiD3e3yzfzvuX4CCk_HnlJjlR_cCJYZYQpf9MpKPVCpyWs19O58KIG72B-Iz6Oiqi_IjIt5gDuTj6WmSp',
    hasPlay: false,
  },
];

function formatRuntimeFull(mins: number): string {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${h} soat ${m} daqiqa`;
}

/**
 * Movie Detail Screen (Monochrome Slate-to-Light AppGradientBackground + Editorial Burgundy)
 * Split into memoized subcomponents (MovieEpisodesSection, MovieCastSection, MovieDetailModals)
 * and backed by unified API + catalog fallback (`src/api/catalog.ts`).
 */
export default function MovieDetailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width: screenWidth } = useWindowDimensions();
  const cardWidth3Col = Math.floor((screenWidth - 12 * 2 - 8 * 2) / 3);
  const cardHeight3Col = Math.round(cardWidth3Col * 1.52);
  const { t } = useTranslation();
  const params = useLocalSearchParams<{ id?: string }>();
  const movieId = params.id || 'kadr-dune2';

  const toggleFavorite = useAppStore(s => s.toggleFavorite);
  const favorites = useAppStore(s => s.favorites);
  const addDownload = useAppStore(s => s.addDownload);
  const downloads = useAppStore(s => s.downloads);
  const user = useAppStore(s => s.user);

  const [selectedGenreModal, setSelectedGenreModal] = useState<string | null>(null);
  const [seasonsModalVisible, setSeasonsModalVisible] = useState(false);
  const [activeSeasonNumber, setActiveSeasonNumber] = useState(1);

  // Android Hardware BackHandler: close open Genre or Seasons modal before navigating back
  useEffect(() => {
    if (Platform.OS === 'web' || (!selectedGenreModal && !seasonsModalVisible)) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (seasonsModalVisible) {
        setSeasonsModalVisible(false);
        return true;
      }
      if (selectedGenreModal !== null) {
        setSelectedGenreModal(null);
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, [selectedGenreModal, seasonsModalVisible]);

  // Fetch movie details via unified API client with clean catalog fallback
  const {
    data: movie,
    isLoading,
    isError,
    refetch,
  } = useQuery<Movie>({
    queryKey: ['movie', movieId],
    queryFn: () => fetchMovieById(movieId),
  });

  // Fetch recommendations via unified API client with clean catalog fallback
  const { data: recommendations = [] } = useQuery<Movie[]>({
    queryKey: ['recommendations', movieId],
    queryFn: () => fetchRecommendations(movieId),
  });

  const catalogMovie = useMemo(() => getCatalogMovie(movieId), [movieId]);

  const title = movie?.title || catalogMovie?.title || 'Dune: 2-Qism';
  const originalTitle = movie?.originalTitle || catalogMovie?.originalTitle || title;
  const bilingualSubtitle = useMemo(() => {
    return getBilingualSubtitle(catalogMovie || { title, originalTitle });
  }, [catalogMovie, title, originalTitle]);

  const year = movie?.year || catalogMovie?.year || 2024;
  const runtime = movie?.runtime || catalogMovie?.runtime || 166;
  const ageRating = movie?.ageRating || '16+';
  const director = movie?.director || catalogMovie?.director || 'Denis Villeneuve';
  const description =
    movie?.description ||
    catalogMovie?.description ||
    'Pol Atreydes Chani va Fremenlar bilan birlashib, uning oilasini yoʻq qilgan fitnachilarga qarshi qasos yoʻliga chiqadi.';

  const genres: string[] = useMemo(() => {
    if (catalogMovie?.genres && catalogMovie.genres.length > 0) {
      return catalogMovie.genres;
    }
    if (movie?.genres && Array.isArray(movie.genres) && movie.genres.length > 0) {
      return movie.genres.map(g => (typeof g === 'string' ? g : (g as any).name || 'Kino'));
    }
    return ['Fantastika', 'Sarguzasht', 'Drama'];
  }, [movie, catalogMovie]);

  const backdropUri =
    movie?.backdropBg ||
    catalogMovie?.backdropBg ||
    'https://lh3.googleusercontent.com/aida-public/AB6AXuB_Low_rw3-O10WrQtmkWv1cHveWq6xmBG_Nva8vUZsuWe3rDH1GBkkb0Ddd3dyWbgWDAe14nGe_-ncw75d4pmFuURJ2flU94Q49tsz2t76YgEa0HeZAOjSVPazb146N3Dr5RG_ZLVUrfh_WXtl6FFfHvdH70V8aYQ16Gk_rjfuF_fb0ysHA1Bh8wKXsSiEs_ISPRIEVRzgt38Wi6dQ4QrLyXlIw_eaffXJu1Mu2nju';

  // Resolved Cast members: prefer curated portraits, then real API cast, then fallback
  const resolvedCast: CastMember[] = useMemo(() => {
    if (catalogMovie?.cast && catalogMovie.cast.length > 0) {
      return catalogMovie.cast;
    }
    if (movie?.cast && movie.cast.length > 0) {
      return movie.cast.map((name, idx) => ({
        id: `${movie.id}-cast-${idx}`,
        name,
        role: idx === 0 ? 'Bosh rol' : 'Aktyor',
        imageUrl: getActorAvatar(name),
      }));
    }
    return FALLBACK_CAST;
  }, [catalogMovie, movie]);

  const leadActor: CastMember = resolvedCast[0] || FALLBACK_CAST[0]!;
  const supportingActors = useMemo(() => resolvedCast.slice(1), [resolvedCast]);
  const directorAvatar = useMemo(() => getDirectorAvatar(director), [director]);

  const genreMovies = useMemo(() => {
    if (!selectedGenreModal) return [];
    return getMoviesByGenre(selectedGenreModal);
  }, [selectedGenreModal]);

  const isFavorite = movie ? favorites.includes(movie.id) : favorites.includes(movieId);
  const isDownloaded = downloads.some(
    d => d.movieId === (movie?.id || movieId) && d.status === 'completed'
  );

  const handleOpenPlans = useCallback(() => {
    if (!canNavigate('plans', 500)) return;
    router.push('/plans');
  }, [router]);

  const handleWatch = useCallback(
    (episode?: Episode | EpisodeCardItem) => {
      const targetMovieId = movie?.id || movieId;
      const access = movie?.access || catalogMovie?.access || 'free';

      if (access === 'premium' && !user?.isPremium) {
        Alert.alert(
          t('billing.premiumRequiredTitle', 'Obuna talab qilinadi'),
          t(
            'billing.premiumRequiredDesc',
            'Ushbu kontentni tomosha qilish uchun premium obunaga ega bo‘lishingiz kerak.'
          ),
          [
            { text: t('common.cancel', 'Bekor qilish'), style: 'cancel' },
            { text: 'Tariflarni ko‘rish', onPress: handleOpenPlans },
          ]
        );
        return;
      }

      if (!canNavigate(`watch:${targetMovieId}`)) return;

      const epNum = (episode as any)?.number || (episode as any)?.episodeNumber;
      router.push({
        pathname: '/watch/[id]',
        params: {
          id: targetMovieId,
          episodeNum: epNum ? epNum.toString() : undefined,
        },
      });
    },
    [movie, movieId, catalogMovie, user?.isPremium, t, handleOpenPlans, router]
  );

  const handleToggleFav = useCallback(() => {
    const targetId = movie?.id || movieId;
    toggleFavorite(targetId);
  }, [movie?.id, movieId, toggleFavorite]);

  const handleDownload = useCallback(() => {
    const targetId = movie?.id || movieId;
    const access = movie?.access || catalogMovie?.access || 'free';

    if (access === 'premium' && !user?.isPremium) {
      Alert.alert(
        t('billing.premiumRequiredTitle', 'Obuna talab qilinadi'),
        'Faqat Premium obunachilar kinolarni internetsiz ko‘rish uchun yuklab olishi mumkin.',
        [
          { text: t('common.cancel', 'Bekor qilish'), style: 'cancel' },
          { text: 'Obuna bo‘lish', onPress: handleOpenPlans },
        ]
      );
      return;
    }

    addDownload({
      id: `dl-${targetId}`,
      movieId: targetId,
      movieTitle: title,
      posterBg: movie?.posterBg || catalogMovie?.posterBg || '',
      localUri:
        movie?.downloadUrl ||
        'https://www.w3schools.com/html/mov_bbb.mp4',
      remoteUrl:
        movie?.downloadUrl ||
        'https://www.w3schools.com/html/mov_bbb.mp4',
      sizeBytes: 157286400,
      formattedSize: '150 MB',
      downloadedAt: Date.now(),
      progress: 100,
      status: 'completed',
    });

    Alert.alert(
      'Yuklab olindi',
      `"${title}" muvaffaqiyatli yuklab olindi. Internetsiz tomosha qilishingiz mumkin!`
    );
  }, [movie, movieId, catalogMovie, user?.isPremium, t, handleOpenPlans, addDownload, title]);

  const handleShare = useCallback(async () => {
    const targetId = movie?.id || movieId;
    try {
      await Share.share({
        message: `KinoMedia Tv ilovasida "${title}" filmini 4K sifatda tomosha qiling! https://kinomedia.uz/movie/${targetId}`,
      });
    } catch {}
  }, [movie?.id, movieId, title]);

  const handleOpenActor = useCallback(
    (actor: CastMember) => {
      if (!canNavigate(`actor:${actor.name}`)) return;
      router.push({
        pathname: '/actor/[name]',
        params: {
          name: encodeURIComponent(actor.name),
          avatar: actor.imageUrl,
          role: actor.role,
        },
      });
    },
    [router]
  );

  const handleOpenDirector = useCallback(() => {
    if (!canNavigate(`actor:${director}`)) return;
    router.push({
      pathname: '/actor/[name]',
      params: {
        name: encodeURIComponent(director),
        avatar: directorAvatar,
        role: 'Rejissyor',
      },
    });
  }, [director, directorAvatar, router]);

  const handleOpenSeasons = useCallback(() => setSeasonsModalVisible(true), []);
  const handleCloseSeasons = useCallback(() => setSeasonsModalVisible(false), []);
  const handleSelectSeason = useCallback((seasonNum: number) => {
    setActiveSeasonNumber(seasonNum);
    setSeasonsModalVisible(false);
  }, []);
  const handleCloseGenreModal = useCallback(() => setSelectedGenreModal(null), []);
  const handleSelectGenreMovie = useCallback(
    (id: string) => {
      if (!canNavigate(`movie:${id}`)) return;
      setSelectedGenreModal(null);
      router.push({ pathname: '/movie/[id]', params: { id } });
    },
    [router]
  );

  const similarList = useMemo(
    () =>
      recommendations.slice(0, 3).map(r => ({
        id: r.id,
        title: r.title,
        year: r.year,
        rating: r.rating,
        posterBg: r.posterBg,
        access: r.access,
        isFree: r.access === 'free',
        tier: r.access === 'free' ? 'BEPUL' : 'OBUNA',
      })),
    [recommendations]
  );

  if (isLoading && !catalogMovie) {
    return (
      <AppGradientBackground style={[styles.container, { paddingTop: insets.top }]}>
        <Skeleton width="100%" height={320} />
        <View style={{ padding: spacing.md, gap: 12 }}>
          <Skeleton width="70%" height={28} />
          <Skeleton width="40%" height={16} />
          <Skeleton width="100%" height={52} borderRadius={radii.control} />
        </View>
      </AppGradientBackground>
    );
  }

  if (isError && !catalogMovie) {
    return (
      <AppGradientBackground style={[styles.container, { paddingTop: insets.top }]}>
        <ErrorState onRetry={refetch} />
      </AppGradientBackground>
    );
  }

  return (
    <AppGradientBackground style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 90 },
        ]}
      >
        {/* 1. HERO VIDEO VIEWPORT AREA */}
        <View style={styles.heroViewport}>
          <Image
            source={
              backdropUri
                ? { uri: backdropUri }
                : localArt['trailer-gladiator2'] || localArt['poster-dune2']
            }
            style={StyleSheet.absoluteFill}
            contentFit="cover"
            cachePolicy="memory-disk"
            transition={300}
          />

          <LinearGradient
            colors={[
              'rgba(26, 31, 38, 0.62)',
              'transparent',
              'rgba(43, 50, 60, 0.62)',
              '#2B323C',
            ]}
            locations={[0, 0.35, 0.78, 1]}
            style={StyleSheet.absoluteFill}
          />

          {/* Top Navigation Row: Back Left, Title Center, Slightly Larger Share Button Alone Top-Right */}
          <View style={[styles.heroNavRow, { paddingTop: insets.top + 8 }]}>
            <Pressable
              onPress={() => safeBack(router)}
              accessibilityRole="button"
              accessibilityLabel="Orqaga"
              style={styles.backBtn}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Ionicons name="arrow-back" size={20} color="#F6EFE4" />
            </Pressable>

            <Text style={styles.topNavTitle} numberOfLines={1}>
              {title}
            </Text>

            <Pressable
              onPress={handleShare}
              accessibilityRole="button"
              accessibilityLabel="Ulashish"
              style={styles.shareBtnLarge}
            >
              <Ionicons name="share-social-outline" size={22} color="#F6EFE4" />
            </Pressable>
          </View>

          {/* Center Play Button Trigger */}
          <Pressable
            onPress={() => handleWatch()}
            accessibilityRole="button"
            accessibilityLabel="Ijro etish"
            style={styles.centerPlayBtnWrap}
          >
            <View style={styles.centerPlayOuterRing}>
              <LinearGradient
                colors={['#85CED1', '#A6DFE2']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.centerPlayGradientCircle}
              >
                <Ionicons
                  name="play"
                  size={26}
                  color="#240B11"
                  style={{ marginLeft: 3 }}
                />
              </LinearGradient>
            </View>
          </Pressable>
        </View>

        {/* 2. CENTERED CINEMATIC TITLE & BILINGUAL SUBTITLE */}
        <View style={styles.movieHeaderCentered}>
          <Text style={styles.movieCenteredTitle}>{title.toUpperCase()}</Text>
          {bilingualSubtitle ? (
            <Text style={styles.movieBilingualSubtitle}>{bilingualSubtitle}</Text>
          ) : null}
          <Text style={styles.movieCenteredMeta}>
            {`${year}  •  ${genres.join(', ').toLowerCase()}  •  ${formatRuntimeFull(runtime)}`}
          </Text>
        </View>

        {/* 3. BALANCED 3-BUTTON CTA ROW: [ Download ] + [ ▶ Tomosha qilish ] + [ Like Heart ] */}
        <View style={styles.ctaRow}>
          <Pressable
            onPress={handleDownload}
            accessibilityRole="button"
            accessibilityLabel="Yuklab olish"
            style={({ pressed }) => [
              styles.sideActionBtn,
              pressed && { opacity: 0.85 },
            ]}
          >
            <Ionicons
              name={isDownloaded ? 'checkmark-circle' : 'download-outline'}
              size={22}
              color={isDownloaded ? '#85CED1' : '#F6EFE4'}
            />
          </Pressable>

          <Pressable
            onPress={() => handleWatch()}
            accessibilityRole="button"
            accessibilityLabel="Tomosha qilish"
            style={({ pressed }) => [
              styles.watchPrimaryBtn,
              pressed && { opacity: 0.9, transform: [{ scale: 0.985 }] },
            ]}
          >
            <Ionicons name="play" size={18} color="#240B11" />
            <Text style={styles.watchPrimaryText}>Tomosha qilish</Text>
          </Pressable>

          <Pressable
            onPress={handleToggleFav}
            accessibilityRole="button"
            accessibilityLabel="Sevimlilar"
            style={({ pressed }) => [
              styles.sideActionBtn,
              isFavorite && styles.sideActionBtnLiked,
              pressed && { opacity: 0.85 },
            ]}
          >
            <Ionicons
              name={isFavorite ? 'heart' : 'heart-outline'}
              size={22}
              color={isFavorite ? '#FF4D6D' : '#F6EFE4'}
            />
          </Pressable>
        </View>

        {/* 4. INTERACTIVE GENRE CHIPS */}
        <View style={styles.genreChipsSection}>
          <Text style={styles.sectionSubHeading}>Janri:</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.genreChipsRail}
          >
            {genres.map(genre => (
              <Pressable
                key={genre}
                onPress={() => {
                  setSelectedGenreModal(genre);
                }}
                style={styles.genreChip}
                accessibilityRole="button"
                accessibilityLabel={`Janr: ${genre}`}
              >
                <Text style={styles.genreChipText}>{genre}</Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>

        {/* 5. MEMOIZED EPISODES GRID */}
        <MovieEpisodesSection
          activeSeasonNumber={activeSeasonNumber}
          onOpenSeasons={handleOpenSeasons}
          onWatchEpisode={handleWatch}
          onOpenPlans={handleOpenPlans}
        />

        {/* 6. COMPACT SYNOPSIS & STRUCTURED METADATA */}
        <View style={styles.synopsisSection}>
          <Text style={styles.sectionTitle}>Film haqida qisqacha:</Text>
          <Text style={styles.synopsisBodyText}>{description}</Text>

          <View style={styles.solidMetaCard}>
            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>Davlat</Text>
              <Text style={styles.metaValue}>AQSH, Kanada</Text>
            </View>
            <View style={styles.metaDivider} />
            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>Til</Text>
              <Text style={styles.metaValue}>O'zbekcha, Inglizcha (sub)</Text>
            </View>
            <View style={styles.metaDivider} />
            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>Yosh cheklovi</Text>
              <Text style={styles.metaValue}>{ageRating}</Text>
            </View>
          </View>
        </View>

        {/* 7. MEMOIZED TWO-TIER CAST & PINNED DIRECTOR SECTION */}
        <MovieCastSection
          leadActor={leadActor}
          supportingActors={supportingActors}
          director={director}
          directorAvatar={directorAvatar}
          totalPeopleCount={Math.max(14, resolvedCast.length + 1)}
          onOpenActor={handleOpenActor}
          onOpenDirector={handleOpenDirector}
        />

        {/* 8. LAVHALAR VA TREYLERLAR */}
        <View style={styles.trailersSection}>
          <View style={styles.sectionHeaderRow}>
            <View style={styles.sectionHeaderLeft}>
              <Ionicons name="film-outline" size={17} color="#FFB95F" />
              <Text style={styles.sectionTitle}>Lavhalar va Treylerlar</Text>
            </View>
            <Text style={styles.sectionCountText}>4 ta</Text>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.trailersRail}
          >
            {MOVIE_STILLS.map(item => (
              <Pressable
                key={item.id}
                onPress={() => handleWatch()}
                style={[
                  styles.trailerCardItem,
                  item.hasPlay ? styles.trailerCardItemWide : styles.trailerCardItemNormal,
                ]}
                accessibilityRole="button"
                accessibilityLabel={item.badge}
              >
                <Image
                  source={{ uri: item.image }}
                  style={styles.trailerCardImage}
                  contentFit="cover"
                  cachePolicy="memory-disk"
                />
                <LinearGradient
                  colors={['transparent', 'rgba(36, 11, 17, 0.88)']}
                  style={StyleSheet.absoluteFill}
                />

                {item.hasPlay && (
                  <View style={styles.trailerPlayOrb}>
                    <Ionicons
                      name="play"
                      size={16}
                      color="#240B11"
                      style={{ marginLeft: 2 }}
                    />
                  </View>
                )}

                <View style={styles.trailerBadgeTag}>
                  <Text style={styles.trailerBadgeText}>{item.badge}</Text>
                </View>
              </Pressable>
            ))}
          </ScrollView>
        </View>

        {/* 9. O'XSHASH KINOLAR (3-COLUMN UNIFIED MovieCard) */}
        <View style={styles.similarSection}>
          <View style={styles.sectionHeaderRow}>
            <View style={styles.sectionHeaderLeft}>
              <View style={[styles.verticalCyanBar, { backgroundColor: '#FFB95F' }]} />
              <Text style={styles.sectionTitle}>O'xshash kinolar</Text>
            </View>
            <Pressable
              onPress={() => {
                const targetId = movie?.id || movieId;
                if (!canNavigate('category:similar')) return;
                router.push({
                  pathname: '/category/[key]',
                  params: {
                    key: 'similar',
                    title: "O'xshash kinolar",
                    movieId: targetId,
                  },
                });
              }}
              style={styles.seeAllLink}
              accessibilityRole="button"
              accessibilityLabel="Barchasi"
            >
              <Text style={styles.seeAllLinkText}>Barchasi</Text>
              <Ionicons name="chevron-forward" size={13} color="#4A1923" />
            </Pressable>
          </View>

          <View style={styles.similarGrid}>
            {similarList.map(item => (
              <MovieCard
                key={item.id}
                movie={item}
                width={cardWidth3Col}
                height={cardHeight3Col}
                style={{ marginRight: 0 }}
                onPress={() => {
                  if (!canNavigate(`movie:${item.id}`)) return;
                  router.push({
                    pathname: '/movie/[id]',
                    params: { id: item.id },
                  });
                }}
              />
            ))}
          </View>
        </View>
      </ScrollView>

      {/* MEMOIZED GENRE & SEASONS MODALS */}
      <MovieDetailModals
        topInset={insets.top}
        bottomInset={insets.bottom}
        cardWidth3Col={cardWidth3Col}
        cardHeight3Col={cardHeight3Col}
        selectedGenreModal={selectedGenreModal}
        genreMovies={genreMovies}
        onCloseGenreModal={handleCloseGenreModal}
        onSelectGenreMovie={handleSelectGenreMovie}
        seasonsModalVisible={seasonsModalVisible}
        activeSeasonNumber={activeSeasonNumber}
        onCloseSeasonsModal={handleCloseSeasons}
        onSelectSeason={handleSelectSeason}
      />
    </AppGradientBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  scrollContent: {
    paddingBottom: 40,
  },
  heroViewport: {
    position: 'relative',
    width: '100%',
    height: 310,
    justifyContent: 'space-between',
    backgroundColor: '#6B1F2E',
  },
  heroNavRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    zIndex: 10,
  },
  topNavTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: '800',
    color: '#F6EFE4',
    textAlign: 'center',
    paddingHorizontal: 12,
    textShadowColor: 'rgba(36, 11, 17, 0.75)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#6B1F2E',
    borderWidth: 1,
    borderColor: 'rgba(133, 206, 209, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  shareBtnLarge: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#6B1F2E',
    borderWidth: 1,
    borderColor: 'rgba(133, 206, 209, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerPlayBtnWrap: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    marginLeft: -33,
    marginTop: -33,
    zIndex: 5,
  },
  centerPlayOuterRing: {
    width: 66,
    height: 66,
    borderRadius: 33,
    backgroundColor: 'rgba(133, 206, 209, 0.24)',
    borderWidth: 1.5,
    borderColor: '#85CED1',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#240B11',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.45,
    shadowRadius: 14,
    elevation: 8,
  },
  centerPlayGradientCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  movieHeaderCentered: {
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 10,
  },
  movieCenteredTitle: {
    fontSize: 25,
    fontWeight: '900',
    color: '#F1EFEA',
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  movieBilingualSubtitle: {
    fontSize: 13.5,
    fontWeight: '600',
    color: '#D8D4CC',
    marginTop: 4,
    textAlign: 'center',
  },
  movieCenteredMeta: {
    fontSize: 13,
    color: '#D8D4CC',
    marginTop: 6,
    textAlign: 'center',
  },
  ctaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    marginTop: 16,
  },
  sideActionBtn: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: '#6B1F2E',
    borderWidth: 1,
    borderColor: 'rgba(107, 31, 46, 0.28)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sideActionBtnLiked: {
    borderColor: '#FF4D6D',
    backgroundColor: '#541622',
  },
  watchPrimaryBtn: {
    flex: 1,
    height: 52,
    borderRadius: 16,
    backgroundColor: '#85CED1',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowColor: '#240B11',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.22,
    shadowRadius: 12,
    elevation: 6,
  },
  watchPrimaryText: {
    color: '#240B11',
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  genreChipsSection: {
    marginTop: 20,
  },
  sectionSubHeading: {
    fontSize: 13,
    fontWeight: '700',
    color: '#D8D4CC',
    paddingHorizontal: 16,
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  genreChipsRail: {
    paddingHorizontal: 16,
    gap: 8,
  },
  genreChip: {
    backgroundColor: '#6B1F2E',
    borderWidth: 1,
    borderColor: 'rgba(107, 31, 46, 0.28)',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  genreChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#F6EFE4',
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    marginBottom: 14,
  },
  sectionHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  verticalCyanBar: {
    width: 3.5,
    height: 18,
    borderRadius: 2,
    backgroundColor: '#85CED1',
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#F1EFEA',
  },
  sectionCountText: {
    fontSize: 13,
    color: '#D8D4CC',
  },
  synopsisSection: {
    marginTop: 24,
    paddingHorizontal: 16,
  },
  synopsisBodyText: {
    fontSize: 13,
    lineHeight: 21,
    color: '#D8D4CC',
    marginTop: 8,
  },
  solidMetaCard: {
    backgroundColor: '#6B1F2E',
    borderWidth: 1,
    borderColor: 'rgba(107, 31, 46, 0.28)',
    borderRadius: 16,
    padding: 14,
    marginTop: 14,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  metaLabel: {
    fontSize: 13,
    color: '#E6DCCB',
  },
  metaValue: {
    fontSize: 13,
    fontWeight: '600',
    color: '#F6EFE4',
  },
  metaDivider: {
    height: 1,
    backgroundColor: 'rgba(230, 220, 203, 0.16)',
    marginVertical: 8,
  },
  trailersSection: {
    marginTop: 24,
  },
  trailersRail: {
    paddingHorizontal: 16,
    gap: 10,
  },
  trailerCardItem: {
    height: 112,
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: '#6B1F2E',
    position: 'relative',
    borderWidth: 1,
    borderColor: 'rgba(107, 31, 46, 0.28)',
  },
  trailerCardItemWide: {
    width: 200,
  },
  trailerCardItemNormal: {
    width: 170,
  },
  trailerCardImage: {
    width: '100%',
    height: '100%',
  },
  trailerPlayOrb: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    marginLeft: -17,
    marginTop: -17,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#85CED1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  trailerBadgeTag: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    backgroundColor: 'rgba(84, 22, 34, 0.88)',
    borderWidth: 1,
    borderColor: 'rgba(133, 206, 209, 0.35)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  trailerBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#F6EFE4',
  },
  similarSection: {
    marginTop: 24,
  },
  seeAllLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  seeAllLinkText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#D8D4CC',
  },
  similarGrid: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 12,
    marginTop: 4,
  },
});
