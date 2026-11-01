import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Pressable,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { KadrLogo } from '../../src/components/KadrLogo';
import { Row } from '../../src/components/Row';
import { Chip } from '../../src/components/Chip';
import { RowSkeleton } from '../../src/components/Skeleton';
import { ErrorState } from '../../src/components/ErrorState';
import { apiClient } from '../../src/api/client';
import { HomeResponseSchema } from '../../src/api/schemas';
import { useAppStore } from '../../src/store';
import { Movie, Genre } from '../../src/types';
import { colors, radii, spacing, typography } from '../../src/theme/tokens';

const MOODS: Array<{ key: Genre; labelUz: string; emoji: string }> = [
  { key: 'comedy', labelUz: 'Kulgi', emoji: '😂' },
  { key: 'horror', labelUz: 'Qo‘rqinch', emoji: '😱' },
  { key: 'romance', labelUz: 'Romantik', emoji: '❤️' },
  { key: 'action', labelUz: 'Jangari', emoji: '💥' },
  { key: 'drama', labelUz: 'Drama', emoji: '🎭' },
  { key: 'animation', labelUz: 'Multfilm', emoji: '🎨' },
];

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();

  const activeProfile = useAppStore(s => s.activeProfile);
  const [selectedMood, setSelectedMood] = useState<Genre | null>(null);

  const { data, isLoading, isError, refetch, isRefetching } = useQuery({
    queryKey: ['home', activeProfile?.maxAge],
    queryFn: async () => {
      const q = activeProfile?.isKids ? `?maxAge=${activeProfile.maxAge}` : '';
      return apiClient(`/home${q}`, HomeResponseSchema);
    },
  });

  const handleMoviePress = (movie: Movie) => {
    router.push({
      pathname: '/movie/[id]',
      params: { id: movie.id },
    });
  };

  const handleMoodSelect = (moodKey: Genre) => {
    setSelectedMood(prev => (prev === moodKey ? null : moodKey));
  };

  // Progress map for continue watching
  const progressMap: Record<string, number> = {};
  if (data?.continueWatching) {
    for (const cw of data.continueWatching) {
      if (cw.durationSec > 0) {
        progressMap[cw.movieId] = cw.positionSec / cw.durationSec;
      }
    }
  }

  const continueWatchingMovies = data?.continueWatching.map(cw => cw.movie) || [];

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Top Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <KadrLogo size={36} />
          <Text style={styles.logoText}>
            Kadr<Text style={styles.logoDot}>.</Text>
          </Text>
        </View>

        <Pressable
          onPress={() => router.push('/(auth)/profiles')}
          accessible={true}
          accessibilityRole="button"
          accessibilityLabel={t('profile.switchProfile', 'Profilni almashtirish')}
          style={styles.avatarButton}
        >
          <Text style={styles.avatarText}>
            {activeProfile?.isKids ? '👶' : '👤'}
          </Text>
        </Pressable>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={() => {
              void refetch();
            }}
            tintColor={colors.gold}
            colors={[colors.gold]}
          />
        }
      >
        {/* Greeting */}
        <Text style={styles.greeting}>
          {t('home.greeting', 'Salom! Bugun nima ko‘ramiz?')}
        </Text>

        {/* Big Signature Card: "Menga kino tanla" */}
        <Pressable
          onPress={() => router.push('/pick')}
          accessible={true}
          accessibilityRole="button"
          accessibilityLabel={t('home.pickBannerTitle', 'Menga kino tanla')}
          style={({ pressed }) => [styles.pickCard, pressed && styles.cardPressed]}
        >
          <View style={styles.pickCardInner}>
            <Text style={styles.pickIcon}>✨</Text>
            <View style={styles.pickCardTextContainer}>
              <Text style={styles.pickTitle}>
                {t('home.pickBannerTitle', 'Menga kino tanla')}
              </Text>
              <Text style={styles.pickSubtitle}>
                {t('home.pickBannerSubtitle', '3 savol, 10 soniya, tayyor kino')}
              </Text>
            </View>
            <Text style={styles.pickArrow}>→</Text>
          </View>
        </Pressable>

        {/* Mood Chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.moodsScroll}
        >
          {MOODS.map(m => (
            <Chip
              key={m.key}
              label={`${m.emoji} ${t(`moods.${m.key}`, m.labelUz)}`}
              selected={selectedMood === m.key}
              onPress={() => handleMoodSelect(m.key)}
              style={styles.moodChip}
            />
          ))}
        </ScrollView>

        {isLoading ? (
          <View>
            <RowSkeleton />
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
                title={`${MOODS.find(m => m.key === selectedMood)?.emoji} ${t(`moods.${selectedMood}`)}`}
                movies={data.moods[selectedMood] || []}
                onMoviePress={handleMoviePress}
              />
            )}

            {/* Continue watching rail */}
            {continueWatchingMovies.length > 0 && (
              <Row
                title={t('home.continueWatching', 'Davom ettirish')}
                movies={continueWatchingMovies}
                onMoviePress={handleMoviePress}
                progressMap={progressMap}
              />
            )}

            {/* Trending rail */}
            <Row
              title={t('home.trending', 'Trendda 🔥')}
              movies={data?.trending || []}
              onMoviePress={handleMoviePress}
            />

            {/* New releases rail */}
            <Row
              title={t('home.newReleases', 'Yangi')}
              movies={data?.newReleases || []}
              onMoviePress={handleMoviePress}
            />

            {/* Top rated rail */}
            <Row
              title={t('home.topRated', 'Yuqori reyting ⭐')}
              movies={data?.topRated || []}
              onMoviePress={handleMoviePress}
            />

            {/* Kids rail */}
            {data?.kids && data.kids.length > 0 && (
              <Row
                title={t('home.kids', 'Bolalar uchun 🎈')}
                movies={data.kids}
                onMoviePress={handleMoviePress}
              />
            )}

            {/* Comedy Mood rail */}
            {data?.moods.comedy && !selectedMood && (
              <Row
                title="Quvnoq kulgi 😂"
                movies={data.moods.comedy}
                onMoviePress={handleMoviePress}
              />
            )}

            {/* Action Mood rail */}
            {data?.moods.action && !selectedMood && (
              <Row
                title="Shiddatli jangari 💥"
                movies={data.moods.action}
                onMoviePress={handleMoviePress}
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
    backgroundColor: colors.bg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoText: {
    color: colors.text,
    fontSize: typography.sizes.title,
    fontWeight: typography.fontWeights.bold,
    marginLeft: spacing.xs,
    letterSpacing: -0.5,
  },
  logoDot: {
    color: colors.gold,
  },
  avatarButton: {
    width: 36,
    height: 36,
    borderRadius: radii.full,
    backgroundColor: colors.surfaceHigh,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  avatarText: {
    fontSize: 18,
  },
  scrollContent: {
    paddingBottom: spacing.xxl,
  },
  greeting: {
    color: colors.text,
    fontSize: typography.sizes.h2,
    fontWeight: typography.fontWeights.bold,
    paddingHorizontal: spacing.md,
    marginTop: spacing.sm,
    marginBottom: spacing.sm,
  },
  pickCard: {
    marginHorizontal: spacing.md,
    marginBottom: spacing.md,
    borderRadius: radii.card,
    backgroundColor: colors.gold,
    overflow: 'hidden',
  },
  cardPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
  pickCardInner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
  },
  pickIcon: {
    fontSize: 26,
    marginRight: spacing.sm,
  },
  pickCardTextContainer: {
    flex: 1,
  },
  pickTitle: {
    color: colors.textDark,
    fontSize: typography.sizes.subtitle,
    fontWeight: typography.fontWeights.bold,
  },
  pickSubtitle: {
    color: 'rgba(26, 10, 14, 0.75)',
    fontSize: typography.sizes.caption,
    fontWeight: typography.fontWeights.semibold,
    marginTop: 2,
  },
  pickArrow: {
    color: colors.textDark,
    fontSize: 22,
    fontWeight: typography.fontWeights.bold,
    marginLeft: spacing.xs,
  },
  moodsScroll: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.xs,
    gap: spacing.xs,
  },
  moodChip: {
    marginRight: spacing.xs,
  },
});
