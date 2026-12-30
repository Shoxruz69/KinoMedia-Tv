import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  useWindowDimensions,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';

import { MovieCard } from '../../src/components/MovieCard';
import { AppGradientBackground } from '../../src/ui/AppGradientBackground';
import { fetchActorMovies } from '../../src/api/catalog';
import { getMoviesByActor, getActorInfo } from '../../src/data/kadrCatalog';
import { canNavigate, safeBack } from '../../src/utils/safeNavigation';

/**
 * Actor Filmography Screen
 * Shows ONLY movies and series available on the KinoMedia Tv platform for the selected actor.
 * Uses reusable Monochrome Slate-to-Light AppGradientBackground + Editorial Burgundy cards.
 */
export default function ActorFilmographyScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width: screenWidth } = useWindowDimensions();
  const params = useLocalSearchParams<{ name: string; avatar?: string; role?: string }>();

  const horizontalPad = 12;
  const gap = 8;
  const cardWidth = Math.floor((screenWidth - horizontalPad * 2 - gap * 2) / 3);
  const cardHeight = Math.round(cardWidth * 1.52);

  const rawName = params.name ? decodeURIComponent(params.name) : 'Aktyor';
  const actorInfo = useMemo(() => {
    const info = getActorInfo(rawName);
    return {
      name: info.name,
      avatar: params.avatar || info.avatar,
      role: params.role || info.role,
    };
  }, [rawName, params.avatar, params.role]);

  // Query unified platform catalog (API + fallback) for movies featuring this actor/director
  const fallbackActorMovies = useMemo(() => getMoviesByActor(rawName), [rawName]);
  const { data: actorMovies = fallbackActorMovies } = useQuery({
    queryKey: ['actor-movies', rawName],
    queryFn: () => fetchActorMovies(rawName),
    initialData: fallbackActorMovies,
  });

  const handleMoviePress = (movie: any) => {
    if (!canNavigate(`movie:${movie.id}`)) return;
    router.push({
      pathname: '/movie/[id]',
      params: { id: movie.id },
    });
  };

  return (
    <AppGradientBackground style={[styles.container, { paddingTop: insets.top }]}>
      {/* 1. TOP NAVIGATION BAR */}
      <View style={styles.topBar}>
        <Pressable
          onPress={() => safeBack(router)}
          style={styles.circleBackBtn}
          accessibilityRole="button"
          accessibilityLabel="Orqaga"
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Ionicons name="arrow-back" size={20} color="#F6EFE4" />
        </Pressable>

        <Text style={styles.topBarTitle} numberOfLines={1}>
          {actorInfo.name}
        </Text>

        <View style={styles.topBarSpacer} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 48 },
        ]}
      >
        {/* 2. ACTOR HERO (Circular Portrait + Name + Character Role) */}
        <View style={styles.actorHeroSection}>
          <View style={styles.portraitRing}>
            <Image
              source={{ uri: actorInfo.avatar }}
              style={styles.portraitImage}
              contentFit="cover"
              transition={250}
            />
          </View>

          <Text style={styles.actorNameHeading}>{actorInfo.name}</Text>
          <Text style={styles.actorRoleSub}>{actorInfo.role}</Text>

          {/* Platform Availability Pill */}
          <View style={styles.platformBadgePill}>
            <Ionicons name="film-outline" size={13} color="#85CED1" />
            <Text style={styles.platformBadgeText}>
              KinoMedia Tv dagi filmlari ({actorMovies.length})
            </Text>
          </View>
        </View>

        {/* 3. PLATFORM-FILTERED MOVIES GRID (ONLY MOVIES AVAILABLE ON KADR!) */}
        <View style={styles.gridSection}>
          <View style={styles.gridSectionHeader}>
            <View style={styles.headerCyanBar} />
            <Text style={styles.gridSectionTitle}>Filmlar va seriallar</Text>
          </View>

          {actorMovies.length === 0 ? (
            <View style={styles.emptyWrap}>
              <Ionicons name="film-outline" size={42} color="#D8D4CC" />
              <Text style={styles.emptyTitle}>Hozircha filmlar mavjud emas</Text>
              <Text style={styles.emptyDesc}>
                {actorInfo.role === 'Rejissyor'
                  ? "Ushbu rejissyor tomonidan suratga olingan yangi filmlar tez orada platformaga qo'shiladi."
                  : "Ushbu aktyor ishtirokidagi yangi filmlar tez orada platformaga qo'shiladi."}
              </Text>
            </View>
          ) : (
            <View style={styles.moviesGrid}>
              {actorMovies.map(movie => (
                <MovieCard
                  key={movie.id}
                  movie={{
                    id: movie.id,
                    title: movie.title,
                    rating: movie.rating,
                    posterBg: movie.posterBg,
                    year: movie.year,
                    tier: movie.tier,
                    isFree: movie.isFree,
                    access: movie.access,
                  }}
                  width={cardWidth}
                  height={cardHeight}
                  style={{ marginRight: 0 }}
                  onPress={() => handleMoviePress(movie)}
                />
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </AppGradientBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    height: 54,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(26, 31, 38, 0.16)',
  },
  circleBackBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#6B1F2E',
    borderWidth: 1,
    borderColor: 'rgba(133, 206, 209, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  topBarTitle: {
    color: '#1A1F26',
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: 0.2,
    flex: 1,
    textAlign: 'center',
    marginHorizontal: 10,
  },
  topBarSpacer: {
    width: 38,
  },
  scrollContent: {
    paddingTop: 16,
  },
  actorHeroSection: {
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 20,
  },
  portraitRing: {
    width: 132,
    height: 132,
    borderRadius: 66,
    borderWidth: 2,
    borderColor: '#85CED1',
    padding: 3,
    backgroundColor: '#6B1F2E',
    shadowColor: '#240B11',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 6,
    marginBottom: 12,
  },
  portraitImage: {
    width: '100%',
    height: '100%',
    borderRadius: 63,
  },
  actorNameHeading: {
    color: '#F1EFEA',
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: 0.3,
    textAlign: 'center',
  },
  actorRoleSub: {
    color: '#D8D4CC',
    fontSize: 13,
    fontWeight: '500',
    marginTop: 2,
    textAlign: 'center',
  },
  platformBadgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#6B1F2E',
    borderWidth: 1,
    borderColor: 'rgba(133, 206, 209, 0.38)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 9999,
    marginTop: 12,
  },
  platformBadgeText: {
    color: '#85CED1',
    fontSize: 11.5,
    fontWeight: '700',
  },
  gridSection: {
    marginTop: 18,
    paddingHorizontal: 12,
  },
  gridSectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 14,
  },
  headerCyanBar: {
    width: 4,
    height: 18,
    borderRadius: 2,
    backgroundColor: '#85CED1',
  },
  gridSectionTitle: {
    color: '#F1EFEA',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  moviesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  emptyWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 48,
    paddingHorizontal: 24,
  },
  emptyTitle: {
    color: '#F1EFEA',
    fontSize: 16,
    fontWeight: '700',
    marginTop: 12,
    marginBottom: 6,
  },
  emptyDesc: {
    color: '#D8D4CC',
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 18,
  },
});
