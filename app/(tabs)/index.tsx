import React, { useState } from 'react';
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
import { Row } from '../../src/components/Row';
import { RowSkeleton } from '../../src/components/Skeleton';
import { ErrorState } from '../../src/components/ErrorState';
import { apiClient } from '../../src/api/client';
import { HomeResponseSchema } from '../../src/api/schemas';
import { useAppStore } from '../../src/store';
import { Genre } from '../../src/types';
import { colors, radii, spacing } from '../../src/theme/tokens';
import { localArt } from '../../assets/art';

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

  const [selectedMood, setSelectedMood] = useState<Genre | null>(null);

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

  const handleMoodSelect = (moodKey: Genre | null) => {
    try {
      Haptics.selectionAsync();
    } catch {
      // fallback
    }
    setSelectedMood(prev => (prev === moodKey ? null : moodKey));
  };

  return (
    <LiquidWallpaper>
      <View style={[styles.container, { paddingTop: insets.top }]}>
        {/* Header: Fixed Top Glass Bar */}
        <View style={styles.header}>
          <KadrBrand size={38} />

          <Pressable
            onPress={() => router.push('/(auth)/profiles')}
            style={styles.profileAvatarOrb}
            accessibilityRole="button"
            accessibilityLabel="Profilni almashtirish"
          >
            <Ionicons
              name={activeProfile?.isKids ? 'happy' : 'person'}
              size={17}
              color={colors.cyan}
            />
          </Pressable>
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
          {/* 1. Hero Parallax Carousel of Section 6 (On Top) */}
          <HeroCarousel onSlidePress={handleMoviePress} />

          {/* 2. User Greeting Section */}
          <View style={styles.greetingSection}>
            <Text style={styles.greetingTitle}>
              Xush kelibsiz, {activeProfile?.name || 'Kinochi'}
            </Text>
            <Text style={styles.greetingSubtitle}>
              Bugun qanday kino ko‘rmoqchisiz?
            </Text>
          </View>

          {/* 3. Signature Callout Glass Banner: "Menga kino tanla" */}
          <Pressable
            onPress={() => router.push('/pick')}
            accessibilityRole="button"
            accessibilityLabel="Menga kino tanla!"
            style={({ pressed }) => [pressed && styles.cardPressed]}
          >
            <GlassSurface
              variant="card"
              radius={radii.card}
              blur={true}
              style={styles.bannerCard}
              contentStyle={styles.bannerContent}
            >
              <View style={styles.bannerEyebrowRow}>
                <View style={styles.aiTagPill}>
                  <Ionicons name="sparkles" size={12} color={colors.cyan} />
                  <Text style={styles.aiTagText}>10 SONIYADA TANLASH</Text>
                </View>
              </View>

              <Text style={styles.bannerTitle}>Menga kino tanla!</Text>
              <Text style={styles.bannerSubtitle}>
                3 ta tezkor savol orqali ayni kayfiyatingizga mos filmni toping.
              </Text>

              <View style={styles.bannerActionRow}>
                <View style={styles.glowPillBtn}>
                  <Text style={styles.glowPillBtnText}>Boshlash</Text>
                  <Ionicons name="arrow-forward" size={14} color="#003640" />
                </View>
              </View>
            </GlassSurface>
          </Pressable>

          {/* 4. Mood Filter Chips - Pure Glass Capsules with Vector Icons */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.moodsScroll}
          >
            <Pressable
              onPress={() => handleMoodSelect(null)}
              style={styles.chipPressable}
            >
              <GlassSurface
                variant={selectedMood === null ? 'active' : 'pill'}
                radius={radii.full}
                blur={false}
                style={styles.chipGlass}
                contentStyle={styles.chipInner}
              >
                <Ionicons
                  name="grid-outline"
                  size={14}
                  color={selectedMood === null ? colors.cyanFixed : colors.onSurfaceVariant}
                />
                <Text
                  style={[
                    styles.chipText,
                    selectedMood === null && styles.chipTextActive,
                  ]}
                >
                  Barchasi
                </Text>
              </GlassSurface>
            </Pressable>

            {MOODS.map(m => {
              const isSelected = selectedMood === m.key;
              return (
                <Pressable
                  key={m.key}
                  onPress={() => handleMoodSelect(m.key)}
                  style={styles.chipPressable}
                >
                  <GlassSurface
                    variant={isSelected ? 'active' : 'pill'}
                    radius={radii.full}
                    blur={false}
                    style={styles.chipGlass}
                    contentStyle={styles.chipInner}
                  >
                    <Ionicons
                      name={m.icon}
                      size={14}
                      color={isSelected ? colors.cyanFixed : colors.onSurfaceVariant}
                    />
                    <Text
                      style={[
                        styles.chipText,
                        isSelected && styles.chipTextActive,
                      ]}
                    >
                      {m.labelUz}
                    </Text>
                  </GlassSurface>
                </Pressable>
              );
            })}
          </ScrollView>

          {/* 5. Section: Davom ettirish (Continue Watching Glass Cards) */}
          <View style={styles.sectionWrap}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleRow}>
                <Ionicons name="time-outline" size={18} color={colors.cyan} />
                <Text style={styles.sectionTitle}>Davom ettirish</Text>
              </View>
              <Text style={styles.sectionMetaBadge}>2 ta film</Text>
            </View>

            <View style={styles.continueWatchingStack}>
              {/* Dune 2 */}
              <Pressable
                onPress={() => handleMoviePress('kadr-dune2')}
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
                      <Ionicons name="play" size={15} color={colors.cyan} />
                    </View>
                  </View>

                  <View style={styles.cwInfoCol}>
                    <View style={styles.cwTopRow}>
                      <View style={styles.cwTitleWrap}>
                        <Text style={styles.cwTitle} numberOfLines={1}>
                          Dune: 2-Qism
                        </Text>
                        <View style={styles.cwBadgeRow}>
                          <View style={styles.badgeCyan}>
                            <Text style={styles.badgeTextCyan}>4K HDR</Text>
                          </View>
                          <View style={styles.badgeAmber}>
                            <Text style={styles.badgeTextAmber}>DOLBY</Text>
                          </View>
                        </View>
                      </View>
                      <Text style={styles.cwRemainingText}>1h 14m qoldi</Text>
                    </View>

                    {/* Progress Rail */}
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
                      <Ionicons name="play" size={15} color={colors.cyan} />
                    </View>
                  </View>

                  <View style={styles.cwInfoCol}>
                    <View style={styles.cwTopRow}>
                      <View style={styles.cwTitleWrap}>
                        <Text style={styles.cwTitle} numberOfLines={1}>
                          Interstellar
                        </Text>
                        <View style={styles.cwBadgeRow}>
                          <View style={styles.badgeCyan}>
                            <Text style={styles.badgeTextCyan}>IMAX 70MM</Text>
                          </View>
                        </View>
                      </View>
                      <Text style={styles.cwRemainingText}>45 daqiqa qoldi</Text>
                    </View>

                    {/* Progress Rail */}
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

          {/* 6. Section: Hozir trendda (Trending Liquid Glass Rail) */}
          <View style={styles.sectionWrap}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleRow}>
                <Ionicons name="flame" size={18} color={colors.amber} />
                <Text style={styles.sectionTitle}>Hozir trendda</Text>
              </View>
              <Pressable
                onPress={() => router.push('/(tabs)/search')}
                style={styles.seeAllLink}
              >
                <Text style={styles.seeAllText}>Barchasi</Text>
                <Ionicons name="chevron-forward" size={14} color={colors.cyan} />
              </Pressable>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.trendingRail}
            >
              {[
                {
                  id: 'kadr-gladiator2',
                  title: 'Gladiator II',
                  year: 2024,
                  genre: 'Tarixiy, Jangari',
                  rank: 'TOP 1',
                  rating: 8.9,
                  format: '4K UHD',
                  artKey: 'poster-gladiator2' as const,
                },
                {
                  id: 'kadr-bladerunner2049',
                  title: 'Blade Runner 2049',
                  year: 2017,
                  genre: 'Kiberpank, Neo-noir',
                  rank: 'TOP 2',
                  rating: 8.8,
                  format: 'Dolby 5.1',
                  artKey: 'poster-bladerunner2049' as const,
                },
                {
                  id: 'kadr-dune2',
                  title: 'Dune: 2-Qism',
                  year: 2024,
                  genre: 'Fantastika, Drama',
                  rank: 'TOP 3',
                  rating: 8.8,
                  format: 'IMAX 70mm',
                  artKey: 'poster-dune2' as const,
                },
              ].map(film => {
                const isSaved = watchlist.includes(film.id);
                return (
                  <Pressable
                    key={film.id}
                    onPress={() => handleMoviePress(film.id)}
                  >
                    <GlassSurface
                      variant="card"
                      radius={radii.card}
                      blur={false}
                      style={styles.trendingCard}
                      contentStyle={styles.trendingCardInner}
                    >
                      <View style={styles.trendingPosterWrap}>
                        <Image
                          source={localArt[film.artKey]}
                          style={styles.trendingPosterImg}
                          contentFit="cover"
                        />
                        <View style={styles.trendingPosterScrim} />

                        {/* Top Rank Badge & Bookmark */}
                        <View style={styles.cardTopRow}>
                          <View style={styles.rankPillBadge}>
                            <Text style={styles.rankPillText}>{film.rank}</Text>
                          </View>
                          <Pressable
                            onPress={() => {
                              try {
                                Haptics.selectionAsync();
                              } catch {
                                // fallback
                              }
                              toggleWatchlist(film.id);
                            }}
                            style={styles.cardBookmarkOrb}
                          >
                            <Ionicons
                              name={isSaved ? 'bookmark' : 'bookmark-outline'}
                              size={13}
                              color={isSaved ? colors.amber : '#ffffff'}
                            />
                          </Pressable>
                        </View>

                        {/* Rating Overlay */}
                        <View style={styles.cardRatingBadge}>
                          <Ionicons name="star" size={11} color={colors.amber} />
                          <Text style={styles.cardRatingText}>
                            {film.rating.toFixed(1)}
                          </Text>
                        </View>
                      </View>

                      <View style={styles.trendingInfoCol}>
                        <Text style={styles.trendingTitle} numberOfLines={1}>
                          {film.title}
                        </Text>
                        <Text style={styles.trendingMeta} numberOfLines={1}>
                          {`${film.year} \u2022 ${film.genre}`}
                        </Text>
                        <View style={styles.trendingBadgesRow}>
                          <View style={styles.badgeCyan}>
                            <Text style={styles.badgeTextCyan}>O'zbekcha</Text>
                          </View>
                          <View style={styles.badgeGlass}>
                            <Text style={styles.badgeTextGlass}>{film.format}</Text>
                          </View>
                        </View>
                      </View>
                    </GlassSurface>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>

          {/* Catalog Rows (Loading, Error or Dynamic Feed) */}
          {isLoading ? (
            <View style={styles.loaderWrap}>
              <RowSkeleton />
              <RowSkeleton />
            </View>
          ) : isError ? (
            <ErrorState onRetry={refetch} />
          ) : (
            <>
              {selectedMood && data?.moods[selectedMood] && (
                <Row
                  title={MOODS.find(m => m.key === selectedMood)?.labelUz || 'Tanlangan'}
                  movies={data.moods[selectedMood] || []}
                  onMoviePress={movie => handleMoviePress(movie.id)}
                />
              )}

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
  profileAvatarOrb: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(76, 215, 246, 0.4)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.cyan,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  greetingSection: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xs,
  },
  greetingTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#ffffff',
    letterSpacing: -0.3,
  },
  greetingSubtitle: {
    fontSize: 13,
    color: colors.onSurfaceVariant,
    marginTop: 2,
  },
  bannerCard: {
    position: 'relative',
    marginHorizontal: spacing.md,
    marginTop: spacing.xs,
    marginBottom: spacing.md,
  },
  bannerContent: {
    padding: spacing.md,
  },
  cardPressed: {
    opacity: 0.88,
    transform: [{ scale: 0.98 }],
  },
  bannerEyebrowRow: {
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
    borderColor: 'rgba(76, 215, 246, 0.35)',
  },
  aiTagText: {
    fontSize: 9,
    fontWeight: '700',
    color: colors.cyan,
    letterSpacing: 0.8,
  },
  bannerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#ffffff',
    marginBottom: 4,
  },
  bannerSubtitle: {
    fontSize: 13,
    color: colors.onSurfaceVariant,
    lineHeight: 18,
    marginBottom: spacing.sm,
  },
  bannerActionRow: {
    flexDirection: 'row',
  },
  glowPillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.cyan,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: radii.full,
    shadowColor: colors.cyan,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.6,
    shadowRadius: 10,
    elevation: 4,
  },
  glowPillBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#003640',
  },
  moodsScroll: {
    paddingHorizontal: spacing.md,
    gap: 8,
    paddingBottom: spacing.sm,
  },
  chipPressable: {
    overflow: 'visible',
  },
  chipGlass: {
    borderRadius: radii.full,
  },
  chipInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 13,
    paddingVertical: 7,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.onSurfaceVariant,
  },
  chipTextActive: {
    color: colors.primaryFixed,
    fontWeight: '700',
  },
  sectionWrap: {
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
    fontSize: 18,
    fontWeight: '700',
    color: '#ffffff',
    letterSpacing: -0.2,
  },
  sectionMetaBadge: {
    fontSize: 11,
    color: colors.onSurfaceVariant,
  },
  seeAllLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  seeAllText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.cyan,
  },
  continueWatchingStack: {
    gap: 12,
  },
  cwCard: {
    borderRadius: radii.card,
  },
  cwCardInner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    gap: 12,
  },
  cwThumbWrap: {
    width: 108,
    height: 76,
    borderRadius: 14,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: colors.surfaceContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cwThumbImage: {
    width: '100%',
    height: '100%',
  },
  playOrb: {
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
  badgeCyan: {
    backgroundColor: 'rgba(76, 215, 246, 0.15)',
    paddingHorizontal: 6,
    paddingVertical: 1.5,
    borderRadius: 4,
  },
  badgeTextCyan: {
    fontSize: 9,
    fontWeight: '700',
    color: colors.cyan,
  },
  badgeAmber: {
    backgroundColor: 'rgba(255, 185, 95, 0.15)',
    paddingHorizontal: 6,
    paddingVertical: 1.5,
    borderRadius: 4,
  },
  badgeTextAmber: {
    fontSize: 9,
    fontWeight: '700',
    color: colors.amber,
  },
  badgeGlass: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    paddingHorizontal: 6,
    paddingVertical: 1.5,
    borderRadius: 4,
  },
  badgeTextGlass: {
    fontSize: 9,
    fontWeight: '600',
    color: colors.onSurfaceVariant,
  },
  cwRemainingText: {
    fontSize: 10,
    fontWeight: '600',
    color: colors.amber,
  },
  cwProgressCol: {
    gap: 3,
  },
  progressBarTrack: {
    height: 5,
    borderRadius: 2.5,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: colors.cyan,
    borderRadius: 2.5,
  },
  progressLabelsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressPercentText: {
    fontSize: 10,
    color: colors.onSurfaceVariant,
  },
  restartBtnText: {
    fontSize: 10,
    color: '#ffffff',
    fontWeight: '600',
  },
  trendingRail: {
    gap: 12,
    paddingVertical: 4,
  },
  trendingCard: {
    width: 184,
    borderRadius: radii.card,
  },
  trendingCardInner: {
    padding: 10,
  },
  trendingPosterWrap: {
    width: '100%',
    height: 230,
    borderRadius: 16,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: colors.surfaceContainer,
  },
  trendingPosterImg: {
    width: '100%',
    height: '100%',
  },
  trendingPosterScrim: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(10, 14, 26, 0.25)',
  },
  cardTopRow: {
    position: 'absolute',
    top: 8,
    left: 8,
    right: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rankPillBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 9999,
    backgroundColor: 'rgba(255, 185, 95, 0.25)',
    borderWidth: 1,
    borderColor: 'rgba(255, 185, 95, 0.5)',
  },
  rankPillText: {
    fontSize: 9,
    fontWeight: '800',
    color: colors.amber,
  },
  cardBookmarkOrb: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(15, 25, 45, 0.75)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardRatingBadge: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: 'rgba(15, 25, 45, 0.85)',
    borderRadius: 10,
    paddingHorizontal: 7,
    paddingVertical: 2.5,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.18)',
  },
  cardRatingText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '700',
  },
  trendingInfoCol: {
    paddingTop: 8,
    paddingHorizontal: 2,
    gap: 2,
  },
  trendingTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#ffffff',
  },
  trendingMeta: {
    fontSize: 11,
    color: colors.onSurfaceVariant,
  },
  trendingBadgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  loaderWrap: {
    paddingTop: spacing.md,
  },
});
