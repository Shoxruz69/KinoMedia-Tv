import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  FlatList,
  Pressable,
  RefreshControl,
  Dimensions,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { AetherLogo } from '../../src/components/KadrLogo';
import { Row } from '../../src/components/Row';
import { RowSkeleton } from '../../src/components/Skeleton';
import { ErrorState } from '../../src/components/ErrorState';
import { apiClient } from '../../src/api/client';
import { HomeResponseSchema } from '../../src/api/schemas';
import { useAppStore } from '../../src/store';
import { Genre } from '../../src/types';
import { colors, radii, spacing } from '../../src/theme/tokens';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const BANNER_HEIGHT = 230;
const TRENDING_CARD_WIDTH = 188;

interface BannerSlide {
  id: string;
  movieId: string;
  title: string;
  tag: string;
  tagType: 'cyan' | 'amber';
  imageUrl: string;
}

const BANNER_SLIDES: BannerSlide[] = [
  {
    id: 'b1',
    movieId: 'kadr-gladiator2',
    title: 'Eng yaxshi jangchilar olami',
    tag: 'Premyera',
    tagType: 'cyan',
    imageUrl:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuB6IrSj33b83s_aNBCy6xN2iyj_PY8xUr6MhNNGBH6SOJBXaPj7R1sisracCGY2eQ3iuK7HD87MVF5mARQAVsFFrQigM5VZm3e48Q9bTlruzM6bE6e2VyM1RlIOeSRTiG2_wAwJNF_OAz2e2sSaDO_X0LwZCtAg2vMXnTJDA3ae-q7-qmayGvTSWp6lQU8lGvoYfhlt1RhNVHW4iypAmf1oiKmF_WkDXMRWQo26wq17LnZfh_iwQD7cBw',
  },
  {
    id: 'b2',
    movieId: 'kadr-dune2',
    title: 'Dune: 2-Qism',
    tag: 'IMAX 70MM',
    tagType: 'amber',
    imageUrl:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuDHjojQwa29ioq6tkZ9YJB4WlxjvmY80N7QBJq_OMluPQxRotPverK5XiyrjmpOmAGJXVdkJttg8vnWnjYPO03P6xzozqb1cqdil4pF5ltKKEP9TErmykcEHhVPz5tbOKWN8CTqQYzkVh_S6NXHMSFTkj9z3YymJ9ZMKTiHcSkX-Gb5Pp04FjbuxfThYsNAhkCLxMFALpOBDHhO79XZo7EI7XDMfoQh4pBwhAd_2DhJ',
  },
  {
    id: 'b3',
    movieId: 'kadr-interstellar',
    title: 'Interstellar',
    tag: 'Klassika',
    tagType: 'cyan',
    imageUrl:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuDna_doR6g2UH1EeiieELRWW73ssFmPa8F8v6XUdWiNq3YRitHc26o8uEGsAzobmNsWGkNPhA3KYl_ZjEARqZzn6dkF1nBa4p2ahBsQxROZlbWRll0pBMwM3Muk1LB9O_8_Zog6xBVGASnjYeYECo849q8uc2XNbgBxC8szs7l2VzG-myQEqSkYsKh_jO_-yo2OhG-4U8UdzPxOr0aod3xLlNy7y24lKoEOcK7IcvyT',
  },
  {
    id: 'b4',
    movieId: 'kadr-bladerunner2049',
    title: 'Blade Runner 2049',
    tag: 'Neo-Noir',
    tagType: 'cyan',
    imageUrl:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuCELrKmZCqiMKaJIVWBiE9fnNuuaq6oR5SM5L_V36i-3XlLQch00YN7EDXXOpoCUPGfaviqbaiTgkAQgoDv7D-05yrInkPogwGUFhgxhby4b2_jPbfefoc_DhAdf1ZFMrOZQBVerpCsmj6d12Eg5p-PuqpINRzimZtj8E3j1CUfeAtQbt24gsPYDwpzCeFTFzOQ0kETa30CgcclzMXSzleuz0vfTBEQc8WiPeb3tvc9',
  },
  {
    id: 'b5',
    movieId: 'kadr-gladiator2',
    title: 'Gladiator II',
    tag: 'Top 1 Film',
    tagType: 'amber',
    imageUrl:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuAkgJSib122uszqNqZOe4i6Lu7plv9Wjzev_ABwOZ9HrRkmjwYt9kw3JFECJqTKA7PFRvplh1vry2TFJmmAfGfRD-sSfvbge3ohMkbVX_rLACgqs7RFGKro4U7Mjwwa6cTsN7WYWqYdVeuXTrTqzE-I6r67usLKSm-oUW6z-qQl2omprXBDQ5fhD_ARKrxEuxTwIOid1aGW_svM_4dMaeXvGmM8XSrkXuhUBU2IPRNN',
  },
];

interface TrendingFilm {
  id: string;
  title: string;
  year: number;
  genre: string;
  topBadge: string;
  topBadgeColor: 'amber' | 'cyan';
  rating: number;
  format: string;
  imageUrl: string;
}

const STATIC_TRENDING: TrendingFilm[] = [
  {
    id: 'kadr-gladiator2',
    title: 'Gladiator II',
    year: 2024,
    genre: 'Tarixiy, Jangari',
    topBadge: 'TOP 1',
    topBadgeColor: 'amber',
    rating: 8.9,
    format: '4K UHD',
    imageUrl:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuAkgJSib122uszqNqZOe4i6Lu7plv9Wjzev_ABwOZ9HrRkmjwYt9kw3JFECJqTKA7PFRvplh1vry2TFJmmAfGfRD-sSfvbge3ohMkbVX_rLACgqs7RFGKro4U7Mjwwa6cTsN7WYWqYdVeuXTrTqzE-I6r67usLKSm-oUW6z-qQl2omprXBDQ5fhD_ARKrxEuxTwIOid1aGW_svM_4dMaeXvGmM8XSrkXuhUBU2IPRNN',
  },
  {
    id: 'kadr-bladerunner2049',
    title: 'Blade Runner 2049',
    year: 2017,
    genre: 'Kiberpank, Neo-noir',
    topBadge: 'TOP 2',
    topBadgeColor: 'cyan',
    rating: 8.8,
    format: 'Dolby 5.1',
    imageUrl:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuCELrKmZCqiMKaJIVWBiE9fnNuuaq6oR5SM5L_V36i-3XlLQch00YN7EDXXOpoCUPGfaviqbaiTgkAQgoDv7D-05yrInkPogwGUFhgxhby4b2_jPbfefoc_DhAdf1ZFMrOZQBVerpCsmj6d12Eg5p-PuqpINRzimZtj8E3j1CUfeAtQbt24gsPYDwpzCeFTFzOQ0kETa30CgcclzMXSzleuz0vfTBEQc8WiPeb3tvc9',
  },
  {
    id: 'kadr-oppenheimer',
    title: 'Oppenheimer',
    year: 2023,
    genre: 'Biografiya, Drama',
    topBadge: 'OSKAR',
    topBadgeColor: 'amber',
    rating: 9.2,
    format: 'IMAX',
    imageUrl:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuD6OUgWgiKGPC46X9tcrv_BgM0_fHbZu1CKxEKasnUd0ofzzfDhZif92DRvzeRXWaO6cpl-NI5z4yndRPxt5hqmeCCDImpLXTA4ISU4lokfjq9tK2pK-jWXfp2mcfNAQU5WzmrbxOJnhGXaRXiVg__hl-b-NL1bADnI3IdlUkTQ9KuWLUeeDtNfBqhaMmdO-iXyDiXZ0OgWo0qRKjzV2ecZQLFsuVUoSRRyD4TYofDd',
  },
];

interface MoodOption {
  key: Genre;
  labelUz: string;
  icon: keyof typeof Ionicons.glyphMap;
}

const MOODS: MoodOption[] = [
  { key: 'comedy', labelUz: 'Kulgi', icon: 'happy-outline' },
  { key: 'action', labelUz: 'Jangari', icon: 'flash-outline' },
  { key: 'horror', labelUz: 'Qo‘rqinch', icon: 'skull-outline' },
  { key: 'romance', labelUz: 'Romantika', icon: 'heart-outline' },
  { key: 'drama', labelUz: 'Drama', icon: 'film-outline' },
  { key: 'animation', labelUz: 'Multfilm', icon: 'color-palette-outline' },
];

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const activeProfile = useAppStore(s => s.activeProfile);
  const watchlist = useAppStore(s => s.watchlist);
  const toggleWatchlist = useAppStore(s => s.toggleWatchlist);

  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [selectedMood, setSelectedMood] = useState<Genre | null>(null);
  const bannerFlatListRef = useRef<FlatList<BannerSlide>>(null);

  const { data, isLoading, isError, refetch, isRefetching } = useQuery({
    queryKey: ['home', activeProfile?.maxAge],
    queryFn: async () => {
      const q = activeProfile?.isKids ? `?maxAge=${activeProfile.maxAge}` : '';
      return apiClient(`/home${q}`, HomeResponseSchema);
    },
  });

  // Carousel auto-advance
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlideIndex(prev => {
        const next = (prev + 1) % BANNER_SLIDES.length;
        bannerFlatListRef.current?.scrollToIndex({
          index: next,
          animated: true,
        });
        return next;
      });
    }, 4500);

    return () => clearInterval(timer);
  }, []);

  const handleBannerScroll = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      const offset = e.nativeEvent.contentOffset.x;
      const index = Math.round(offset / SCREEN_WIDTH);
      if (index >= 0 && index < BANNER_SLIDES.length) {
        setActiveSlideIndex(index);
      }
    },
    []
  );

  const handleMoviePress = (movieId: string) => {
    try {
      Haptics.selectionAsync();
    } catch {
      // noop
    }
    router.push({
      pathname: '/movie/[id]',
      params: { id: movieId },
    });
  };

  const handleMoodSelect = (moodKey: Genre | null) => {
    try {
      Haptics.selectionAsync();
    } catch {
      // noop
    }
    setSelectedMood(prev => (prev === moodKey ? null : moodKey));
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Liquid Ambient Background Overlay */}
      <View style={styles.ambientBackground} pointerEvents="none">
        <View style={styles.ambientGlowCyan} />
        <View style={styles.ambientGlowAmber} />
      </View>

      {/* Top Header: Spherical Cyan & Amber Liquid Glass Logo + Brand */}
      <View style={styles.header}>
        <View style={styles.headerBrand}>
          <AetherLogo size={36} />
          <View style={styles.headerTitleWrap}>
            <Text style={styles.headerBrandText}>KADR</Text>
            <Text style={styles.headerSubText}>CINEMA AI</Text>
          </View>
        </View>

        <Pressable
          onPress={() => router.push('/(auth)/profiles')}
          style={styles.profileButton}
          accessibilityRole="button"
          accessibilityLabel="Profilni almashtirish"
        >
          <Ionicons
            name={activeProfile?.isKids ? 'happy' : 'person'}
            size={16}
            color={colors.cyan}
          />
        </Pressable>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 95 },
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
        {/* Full-Width Movie Banner Carousel */}
        <View style={styles.carouselContainer}>
          <FlatList
            ref={bannerFlatListRef}
            data={BANNER_SLIDES}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={handleBannerScroll}
            keyExtractor={item => item.id}
            getItemLayout={(_, index) => ({
              length: SCREEN_WIDTH,
              offset: SCREEN_WIDTH * index,
              index,
            })}
            renderItem={({ item }) => (
              <Pressable
                onPress={() => handleMoviePress(item.movieId)}
                style={styles.bannerSlide}
              >
                <Image
                  source={{ uri: item.imageUrl }}
                  style={styles.bannerImage}
                  contentFit="cover"
                  transition={250}
                />
                {/* Dark Vignette Scrim */}
                <View style={styles.bannerScrim} />

                {/* Banner Caption */}
                <View style={styles.bannerCaption}>
                  <View
                    style={[
                      styles.bannerTagPill,
                      item.tagType === 'amber'
                        ? styles.bannerTagPillAmber
                        : styles.bannerTagPillCyan,
                    ]}
                  >
                    <Text
                      style={[
                        styles.bannerTagText,
                        item.tagType === 'amber'
                          ? styles.bannerTagTextAmber
                          : styles.bannerTagTextCyan,
                      ]}
                    >
                      {item.tag}
                    </Text>
                  </View>
                  <Text style={styles.bannerTitle} numberOfLines={1}>
                    {item.title}
                  </Text>
                </View>
              </Pressable>
            )}
          />

          {/* Liquid Glass Dots Indicators */}
          <View style={styles.carouselDotsContainer}>
            {BANNER_SLIDES.map((slide, idx) => (
              <View
                key={slide.id}
                style={[
                  styles.carouselDot,
                  idx === activeSlideIndex
                    ? styles.carouselDotActive
                    : styles.carouselDotInactive,
                ]}
              />
            ))}
          </View>
        </View>

        {/* Section: Davom eting (Continue Watching Glass Cards) */}
        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionTitleRow}>
              <Ionicons name="time-outline" size={18} color={colors.cyan} />
              <Text style={styles.sectionTitle}>Davom eting</Text>
            </View>
            <Text style={styles.sectionMetaBadge}>2 ta film</Text>
          </View>

          <View style={styles.continueWatchingStack}>
            {/* Card 1: Dune: 2-Qism */}
            <Pressable
              onPress={() => handleMoviePress('kadr-dune2')}
              style={styles.liquidGlassCard}
            >
              <View style={styles.cwThumbWrap}>
                <Image
                  source={{
                    uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDHjojQwa29ioq6tkZ9YJB4WlxjvmY80N7QBJq_OMluPQxRotPverK5XiyrjmpOmAGJXVdkJttg8vnWnjYPO03P6xzozqb1cqdil4pF5ltKKEP9TErmykcEHhVPz5tbOKWN8CTqQYzkVh_S6NXHMSFTkj9z3YymJ9ZMKTiHcSkX-Gb5Pp04FjbuxfThYsNAhkCLxMFALpOBDHhO79XZo7EI7XDMfoQh4pBwhAd_2DhJ',
                  }}
                  style={styles.cwThumbImage}
                  contentFit="cover"
                  transition={200}
                />
                <View style={styles.playButtonOrb}>
                  <Ionicons name="play" size={16} color={colors.cyan} />
                </View>
              </View>

              <View style={styles.cwInfoCol}>
                <View style={styles.cwTopRow}>
                  <View style={styles.cwTitleWrap}>
                    <Text style={styles.cwTitle} numberOfLines={1}>
                      Dune: 2-Qism
                    </Text>
                    <View style={styles.cwBadgeRow}>
                      <View style={styles.cwFormatPillCyan}>
                        <Text style={styles.cwFormatTextCyan}>4K HDR</Text>
                      </View>
                      <View style={styles.cwFormatPillAmber}>
                        <Text style={styles.cwFormatTextAmber}>DOLBY</Text>
                      </View>
                    </View>
                  </View>
                  <Text style={styles.cwRemainingText}>1h 14m qoldi</Text>
                </View>

                {/* Progress rail */}
                <View style={styles.cwProgressCol}>
                  <View style={styles.cwProgressBarTrack}>
                    <View style={[styles.cwProgressBarFill, { width: '68%' }]} />
                  </View>
                  <View style={styles.cwProgressLabels}>
                    <Text style={styles.cwProgressPercent}>68% ko'rildi</Text>
                    <Text style={styles.cwRestartBtn}>Boshidan</Text>
                  </View>
                </View>
              </View>
            </Pressable>

            {/* Card 2: Interstellar */}
            <Pressable
              onPress={() => handleMoviePress('kadr-interstellar')}
              style={styles.liquidGlassCard}
            >
              <View style={styles.cwThumbWrap}>
                <Image
                  source={{
                    uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDna_doR6g2UH1EeiieELRWW73ssFmPa8F8v6XUdWiNq3YRitHc26o8uEGsAzobmNsWGkNPhA3KYl_ZjEARqZzn6dkF1nBa4p2ahBsQxROZlbWRll0pBMwM3Muk1LB9O_8_Zog6xBVGASnjYeYECo849q8uc2XNbgBxC8szs7l2VzG-myQEqSkYsKh_jO_-yo2OhG-4U8UdzPxOr0aod3xLlNy7y24lKoEOcK7IcvyT',
                  }}
                  style={styles.cwThumbImage}
                  contentFit="cover"
                  transition={200}
                />
                <View style={styles.playButtonOrb}>
                  <Ionicons name="play" size={16} color={colors.cyan} />
                </View>
              </View>

              <View style={styles.cwInfoCol}>
                <View style={styles.cwTopRow}>
                  <View style={styles.cwTitleWrap}>
                    <Text style={styles.cwTitle} numberOfLines={1}>
                      Interstellar
                    </Text>
                    <View style={styles.cwBadgeRow}>
                      <View style={styles.cwFormatPillCyan}>
                        <Text style={styles.cwFormatTextCyan}>IMAX 70MM</Text>
                      </View>
                    </View>
                  </View>
                  <Text style={styles.cwRemainingText}>45 daqiqa qoldi</Text>
                </View>

                {/* Progress rail */}
                <View style={styles.cwProgressCol}>
                  <View style={styles.cwProgressBarTrack}>
                    <View style={[styles.cwProgressBarFill, { width: '82%' }]} />
                  </View>
                  <View style={styles.cwProgressLabels}>
                    <Text style={styles.cwProgressPercent}>82% ko'rildi</Text>
                    <Text style={styles.cwRestartBtn}>Boshidan</Text>
                  </View>
                </View>
              </View>
            </Pressable>
          </View>
        </View>

        {/* Section: Hozir trendda (Trending Liquid Glass Cards) */}
        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionTitleRow}>
              <Ionicons name="flame" size={18} color={colors.amber} />
              <Text style={styles.sectionTitle}>Hozir trendda</Text>
            </View>
            <Pressable
              onPress={() => router.push('/(tabs)/search')}
              style={styles.sectionAllLink}
            >
              <Text style={styles.sectionAllText}>Barchasi</Text>
              <Ionicons name="chevron-forward" size={14} color={colors.cyan} />
            </Pressable>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.trendingScroll}
          >
            {STATIC_TRENDING.map(film => {
              const isSaved = watchlist.includes(film.id);
              return (
                <Pressable
                  key={film.id}
                  onPress={() => handleMoviePress(film.id)}
                  style={styles.trendingCard}
                >
                  <View style={styles.trendingPosterWrap}>
                    <Image
                      source={{ uri: film.imageUrl }}
                      style={styles.trendingPoster}
                      contentFit="cover"
                      transition={200}
                    />
                    <View style={styles.trendingPosterOverlay} />

                    {/* Top Action Pills */}
                    <View style={styles.trendingTopRow}>
                      <View
                        style={[
                          styles.trendingTopPill,
                          film.topBadgeColor === 'amber'
                            ? styles.trendingTopPillAmber
                            : styles.trendingTopPillCyan,
                        ]}
                      >
                        <Text
                          style={[
                            styles.trendingTopText,
                            film.topBadgeColor === 'amber'
                              ? styles.trendingTopTextAmber
                              : styles.trendingTopTextCyan,
                          ]}
                        >
                          {film.topBadge}
                        </Text>
                      </View>

                      <Pressable
                        onPress={() => {
                          try {
                            Haptics.selectionAsync();
                          } catch {
                            // noop
                          }
                          toggleWatchlist(film.id);
                        }}
                        style={styles.bookmarkOrb}
                        accessibilityLabel="Sevimlilarga qo'shish"
                      >
                        <Ionicons
                          name={isSaved ? 'bookmark' : 'bookmark-outline'}
                          size={13}
                          color={isSaved ? colors.amber : '#ffffff'}
                        />
                      </Pressable>
                    </View>

                    {/* Rating Overlay */}
                    <View style={styles.ratingBadgePill}>
                      <Ionicons name="star" size={11} color={colors.amber} />
                      <Text style={styles.ratingBadgeText}>
                        {film.rating.toFixed(1)}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.trendingDetailsCol}>
                    <Text style={styles.trendingMovieTitle} numberOfLines={1}>
                      {film.title}
                    </Text>
                    <Text style={styles.trendingMovieMeta} numberOfLines={1}>
                      {film.year} • {film.genre}
                    </Text>
                    <View style={styles.trendingTagRow}>
                      <View style={styles.uzbekDubPill}>
                        <Text style={styles.uzbekDubText}>O'zbekcha</Text>
                      </View>
                      <View style={styles.formatChip}>
                        <Text style={styles.formatChipText}>{film.format}</Text>
                      </View>
                    </View>
                  </View>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        {/* AI Glass Hero Card: "Menga kino tanla" */}
        <Pressable
          onPress={() => router.push('/pick')}
          style={({ pressed }) => [
            styles.aiGlassCard,
            pressed && styles.cardPressed,
          ]}
        >
          <View style={styles.aiEyebrowRow}>
            <View style={styles.aiTagPill}>
              <Ionicons name="sparkles" size={12} color={colors.cyan} />
              <Text style={styles.aiTagText}>CINEMA AI TAVSIYASI</Text>
            </View>
          </View>
          <Text style={styles.aiCardTitle}>Menga kino tanla!</Text>
          <Text style={styles.aiCardSubtitle}>
            3 ta tezkor savol orqali ayni kayfiyatingizga mos filmni toping.
          </Text>
          <View style={styles.aiActionRow}>
            <View style={styles.aiButtonPill}>
              <Text style={styles.aiButtonText}>Boshlash</Text>
              <Ionicons name="arrow-forward" size={14} color="#003640" />
            </View>
          </View>
        </Pressable>

        {/* Mood Filter Chips - NO RAW EMOJIS */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.moodsScroll}
        >
          <Pressable
            onPress={() => handleMoodSelect(null)}
            style={[
              styles.moodChip,
              selectedMood === null
                ? styles.moodChipActive
                : styles.moodChipInactive,
            ]}
          >
            <Ionicons
              name="grid-outline"
              size={13}
              color={selectedMood === null ? '#003640' : colors.textLiquidMuted}
            />
            <Text
              style={[
                styles.moodChipText,
                selectedMood === null && styles.moodChipTextActive,
              ]}
            >
              Barchasi
            </Text>
          </Pressable>

          {MOODS.map(m => {
            const isSelected = selectedMood === m.key;
            return (
              <Pressable
                key={m.key}
                onPress={() => handleMoodSelect(m.key)}
                style={[
                  styles.moodChip,
                  isSelected
                    ? styles.moodChipActive
                    : styles.moodChipInactive,
                ]}
              >
                <Ionicons
                  name={m.icon}
                  size={13}
                  color={isSelected ? '#003640' : colors.textLiquidMuted}
                />
                <Text
                  style={[
                    styles.moodChipText,
                    isSelected && styles.moodChipTextActive,
                  ]}
                >
                  {m.labelUz}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Loading, Error or Dynamic Feed */}
        {isLoading ? (
          <View style={styles.loaderWrap}>
            <RowSkeleton />
            <RowSkeleton />
          </View>
        ) : isError ? (
          <ErrorState onRetry={refetch} />
        ) : (
          <>
            {/* Filtered by mood rail if selected */}
            {selectedMood && data?.moods[selectedMood] && (
              <Row
                title={MOODS.find(m => m.key === selectedMood)?.labelUz || 'Tanlangan'}
                movies={data.moods[selectedMood] || []}
                onMoviePress={movie => handleMoviePress(movie.id)}
              />
            )}

            {/* New Releases Rail */}
            {data?.newReleases && data.newReleases.length > 0 && (
              <Row
                title="Yangi premyeralar"
                movies={data.newReleases}
                onMoviePress={movie => handleMoviePress(movie.id)}
              />
            )}

            {/* Top Rated Rail */}
            {data?.topRated && data.topRated.length > 0 && (
              <Row
                title="Yuqori reytingli durdonalar"
                movies={data.topRated}
                onMoviePress={movie => handleMoviePress(movie.id)}
              />
            )}

            {/* Kids Rail */}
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
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0e1a',
  },
  ambientBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    overflow: 'hidden',
  },
  ambientGlowCyan: {
    position: 'absolute',
    top: -60,
    left: -40,
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: 'rgba(76, 215, 246, 0.08)',
  },
  ambientGlowAmber: {
    position: 'absolute',
    top: 300,
    right: -60,
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: 'rgba(255, 185, 95, 0.06)',
  },
  header: {
    height: 58,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    backgroundColor: 'rgba(10, 14, 26, 0.75)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.12)',
    zIndex: 50,
  },
  headerBrand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  headerTitleWrap: {
    justifyContent: 'center',
  },
  headerBrandText: {
    fontSize: 18,
    fontWeight: '800',
    color: '#ffffff',
    letterSpacing: 1.2,
  },
  headerSubText: {
    fontSize: 9,
    fontWeight: '700',
    color: colors.cyan,
    letterSpacing: 2,
    marginTop: -2,
  },
  profileButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(76, 215, 246, 0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    paddingBottom: 40,
  },
  carouselContainer: {
    width: SCREEN_WIDTH,
    height: BANNER_HEIGHT,
    position: 'relative',
    backgroundColor: '#000000',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  bannerSlide: {
    width: SCREEN_WIDTH,
    height: BANNER_HEIGHT,
    position: 'relative',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  bannerImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: SCREEN_WIDTH,
    height: BANNER_HEIGHT,
  },
  bannerScrim: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(10, 14, 26, 0.35)',
  },
  bannerCaption: {
    width: '100%',
    paddingBottom: 28,
    paddingHorizontal: spacing.md,
    alignItems: 'center',
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(10, 14, 26, 0.55)',
  },
  bannerTagPill: {
    paddingHorizontal: 8,
    paddingVertical: 2.5,
    borderRadius: 9999,
    marginBottom: 4,
    borderWidth: 1,
  },
  bannerTagPillCyan: {
    backgroundColor: 'rgba(76, 215, 246, 0.2)',
    borderColor: 'rgba(76, 215, 246, 0.45)',
  },
  bannerTagPillAmber: {
    backgroundColor: 'rgba(255, 185, 95, 0.2)',
    borderColor: 'rgba(255, 185, 95, 0.45)',
  },
  bannerTagText: {
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  bannerTagTextCyan: {
    color: colors.cyan,
  },
  bannerTagTextAmber: {
    color: colors.amber,
  },
  bannerTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#ffffff',
    textAlign: 'center',
    letterSpacing: 0.3,
  },
  carouselDotsContainer: {
    position: 'absolute',
    bottom: 8,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  carouselDot: {
    height: 5,
    borderRadius: 2.5,
  },
  carouselDotActive: {
    width: 22,
    backgroundColor: colors.cyan,
    shadowColor: colors.cyan,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 6,
    elevation: 4,
  },
  carouselDotInactive: {
    width: 5,
    backgroundColor: 'rgba(255, 255, 255, 0.35)',
  },
  sectionContainer: {
    marginTop: spacing.md,
    paddingHorizontal: spacing.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#ffffff',
    letterSpacing: 0.2,
  },
  sectionMetaBadge: {
    fontSize: 11,
    color: colors.textLiquidMuted,
  },
  sectionAllLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  sectionAllText: {
    fontSize: 13,
    color: colors.cyan,
    fontWeight: '600',
  },
  continueWatchingStack: {
    gap: 12,
  },
  liquidGlassCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.16)',
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 6,
  },
  cwThumbWrap: {
    width: 108,
    height: 76,
    borderRadius: 12,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#1b1f2c',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cwThumbImage: {
    width: '100%',
    height: '100%',
  },
  playButtonOrb: {
    position: 'absolute',
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(15, 25, 45, 0.75)',
    borderWidth: 1.5,
    borderColor: colors.cyan,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.cyan,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 8,
    elevation: 6,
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
  cwFormatPillCyan: {
    backgroundColor: 'rgba(76, 215, 246, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(76, 215, 246, 0.35)',
    borderRadius: 4,
    paddingHorizontal: 5,
    paddingVertical: 1,
  },
  cwFormatTextCyan: {
    fontSize: 9,
    fontWeight: '700',
    color: colors.cyan,
  },
  cwFormatPillAmber: {
    backgroundColor: 'rgba(255, 185, 95, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(255, 185, 95, 0.35)',
    borderRadius: 4,
    paddingHorizontal: 5,
    paddingVertical: 1,
  },
  cwFormatTextAmber: {
    fontSize: 9,
    fontWeight: '700',
    color: colors.amber,
  },
  cwRemainingText: {
    fontSize: 10,
    fontWeight: '600',
    color: colors.amber,
  },
  cwProgressCol: {
    gap: 3,
  },
  cwProgressBarTrack: {
    height: 5,
    borderRadius: 2.5,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    overflow: 'hidden',
  },
  cwProgressBarFill: {
    height: '100%',
    backgroundColor: colors.cyan,
    borderRadius: 2.5,
  },
  cwProgressLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cwProgressPercent: {
    fontSize: 10,
    color: colors.textLiquidMuted,
  },
  cwRestartBtn: {
    fontSize: 10,
    color: '#ffffff',
    fontWeight: '600',
  },
  trendingScroll: {
    gap: 12,
    paddingVertical: 4,
  },
  trendingCard: {
    width: TRENDING_CARD_WIDTH,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.16)',
    padding: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.45,
    shadowRadius: 18,
    elevation: 8,
  },
  trendingPosterWrap: {
    width: '100%',
    height: 235,
    borderRadius: 14,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#1b1f2c',
  },
  trendingPoster: {
    width: '100%',
    height: '100%',
  },
  trendingPosterOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(10, 14, 26, 0.25)',
  },
  trendingTopRow: {
    position: 'absolute',
    top: 8,
    left: 8,
    right: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  trendingTopPill: {
    borderRadius: 9999,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderWidth: 1,
  },
  trendingTopPillAmber: {
    backgroundColor: 'rgba(255, 185, 95, 0.22)',
    borderColor: 'rgba(255, 185, 95, 0.5)',
  },
  trendingTopPillCyan: {
    backgroundColor: 'rgba(76, 215, 246, 0.22)',
    borderColor: 'rgba(76, 215, 246, 0.5)',
  },
  trendingTopText: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  trendingTopTextAmber: {
    color: colors.amber,
  },
  trendingTopTextCyan: {
    color: colors.cyan,
  },
  bookmarkOrb: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(15, 25, 45, 0.75)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ratingBadgePill: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: 'rgba(15, 25, 45, 0.82)',
    borderRadius: 10,
    paddingHorizontal: 7,
    paddingVertical: 2.5,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.18)',
  },
  ratingBadgeText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '700',
  },
  trendingDetailsCol: {
    paddingTop: 8,
    paddingHorizontal: 2,
    gap: 2,
  },
  trendingMovieTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#ffffff',
  },
  trendingMovieMeta: {
    fontSize: 11,
    color: colors.textLiquidMuted,
  },
  trendingTagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  uzbekDubPill: {
    backgroundColor: 'rgba(76, 215, 246, 0.15)',
    borderRadius: 9999,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  uzbekDubText: {
    fontSize: 9,
    fontWeight: '700',
    color: colors.cyan,
  },
  formatChip: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 9999,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  formatChipText: {
    fontSize: 9,
    fontWeight: '600',
    color: colors.textLiquidMuted,
  },
  aiGlassCard: {
    marginHorizontal: spacing.md,
    marginTop: spacing.lg,
    borderRadius: radii.card,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(76, 215, 246, 0.35)',
    padding: spacing.md,
    shadowColor: colors.cyan,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 6,
  },
  cardPressed: {
    opacity: 0.88,
    transform: [{ scale: 0.98 }],
  },
  aiEyebrowRow: {
    flexDirection: 'row',
    marginBottom: 6,
  },
  aiTagPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(76, 215, 246, 0.15)',
    paddingHorizontal: 8,
    paddingVertical: 2.5,
    borderRadius: 9999,
    borderWidth: 1,
    borderColor: 'rgba(76, 215, 246, 0.3)',
  },
  aiTagText: {
    color: colors.cyan,
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  aiCardTitle: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 4,
  },
  aiCardSubtitle: {
    color: colors.textLiquidMuted,
    fontSize: 12,
    lineHeight: 17,
    marginBottom: spacing.sm,
  },
  aiActionRow: {
    flexDirection: 'row',
  },
  aiButtonPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.cyan,
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: radii.full,
  },
  aiButtonText: {
    color: '#003640',
    fontSize: 12,
    fontWeight: '700',
  },
  moodsScroll: {
    paddingHorizontal: spacing.md,
    marginTop: spacing.md,
    paddingBottom: spacing.sm,
    gap: 6,
  },
  moodChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radii.full,
  },
  moodChipInactive: {
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
  },
  moodChipActive: {
    backgroundColor: colors.cyan,
  },
  moodChipText: {
    fontSize: 12,
    color: colors.textLiquidMuted,
    fontWeight: '600',
  },
  moodChipTextActive: {
    color: '#003640',
    fontWeight: '700',
  },
  loaderWrap: {
    paddingTop: spacing.md,
  },
});
