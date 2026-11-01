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
import { Ionicons } from '@expo/vector-icons';
import { KadrLogo } from '../../src/components/KadrLogo';
import { Row } from '../../src/components/Row';
import { RowSkeleton } from '../../src/components/Skeleton';
import { ErrorState } from '../../src/components/ErrorState';
import { apiClient } from '../../src/api/client';
import { HomeResponseSchema } from '../../src/api/schemas';
import { useAppStore } from '../../src/store';
import { Movie, Genre } from '../../src/types';
import { colors, radii, spacing, typography } from '../../src/theme/tokens';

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

  const handleMoodSelect = (moodKey: Genre | null) => {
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
      {/* Top Header - Screen 1 Dev Top */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <KadrLogo size={30} />
          <Text style={styles.logoText}>KADR</Text>
        </View>

        <Pressable
          onPress={() => router.push('/(auth)/profiles')}
          accessible={true}
          accessibilityRole="button"
          accessibilityLabel={t('profile.switchProfile', 'Profilni almashtirish')}
          style={styles.avatarButton}
        >
          <Ionicons
            name={activeProfile?.isKids ? 'happy' : 'person'}
            size={16}
            color={colors.gold}
          />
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
        {/* User Greeting Block */}
        <View style={styles.greetingSection}>
          <Text style={styles.greetingTitle}>
            Xush kelibsiz, {activeProfile?.name || 'Mehmon'}
          </Text>
          <Text style={styles.greetingSubtitle}>
            Bugun qanday kino ko‘rmoqchisiz?
          </Text>
        </View>

        {/* Signature Callout Banner: "Menga kino tanla" */}
        <Pressable
          onPress={() => router.push('/pick')}
          accessible={true}
          accessibilityRole="button"
          accessibilityLabel="Menga kino tanla!"
          style={({ pressed }) => [styles.bannerCard, pressed && styles.cardPressed]}
        >
          <View style={styles.bannerEyebrowRow}>
            <Text style={styles.bannerEyebrow}>10 SONIYADA TANLASH</Text>
            <Ionicons name="sparkles" size={14} color={colors.gold} />
          </View>
          <Text style={styles.bannerTitle}>Menga kino tanla!</Text>
          <Text style={styles.bannerSubtitle}>
            3 ta tezkor savol orqali ayni kayfiyatingizga mos filmni toping.
          </Text>
          <View style={styles.bannerActionRow}>
            <View style={styles.bannerButton}>
              <Text style={styles.bannerButtonText}>Boshlash</Text>
              <Ionicons name="arrow-forward" size={14} color="#110307" />
            </View>
          </View>
        </Pressable>

        {/* Mood Filter Chips - NO RAW EMOJIS, ONLY VECTOR ICONS */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.moodsScroll}
        >
          <Pressable
            onPress={() => setSelectedMood(null)}
            style={[styles.chip, selectedMood === null ? styles.chipActive : styles.chipInactive]}
          >
            <Ionicons
              name="grid-outline"
              size={13}
              color={selectedMood === null ? '#120308' : colors.textMuted}
            />
            <Text style={[styles.chipText, selectedMood === null && styles.chipTextActive]}>
              Barchasi
            </Text>
          </Pressable>

          {MOODS.map(m => {
            const isSelected = selectedMood === m.key;
            return (
              <Pressable
                key={m.key}
                onPress={() => handleMoodSelect(m.key)}
                style={[styles.chip, isSelected ? styles.chipActive : styles.chipInactive]}
              >
                <Ionicons
                  name={m.icon}
                  size={13}
                  color={isSelected ? '#120308' : colors.textMuted}
                />
                <Text style={[styles.chipText, isSelected && styles.chipTextActive]}>
                  {m.labelUz}
                </Text>
              </Pressable>
            );
          })}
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
                title={MOODS.find(m => m.key === selectedMood)?.labelUz || 'Tanlangan'}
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
              title={t('home.trending', 'Hozir trendda')}
              movies={data?.trending || []}
              onMoviePress={handleMoviePress}
            />

            {/* New releases rail */}
            <Row
              title={t('home.newReleases', 'Yangi premyeralar')}
              movies={data?.newReleases || []}
              onMoviePress={handleMoviePress}
            />

            {/* Top rated rail */}
            <Row
              title={t('home.topRated', 'Yuqori reyting')}
              movies={data?.topRated || []}
              onMoviePress={handleMoviePress}
            />

            {/* Kids rail */}
            {data?.kids && data.kids.length > 0 && (
              <Row
                title={t('home.kids', 'Bolalar uchun')}
                movies={data.kids}
                onMoviePress={handleMoviePress}
              />
            )}

            {/* Comedy Mood rail */}
            {data?.moods.comedy && !selectedMood && (
              <Row
                title="Quvnoq kulgi"
                movies={data.moods.comedy}
                onMoviePress={handleMoviePress}
              />
            )}

            {/* Action Mood rail */}
            {data?.moods.action && !selectedMood && (
              <Row
                title="Shiddatli jangari"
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
    paddingVertical: spacing.sm,
    backgroundColor: 'rgba(17, 3, 7, 0.95)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(74, 26, 42, 0.5)',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  logoText: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  avatarButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: colors.gold,
    backgroundColor: colors.surfaceHigh,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    paddingBottom: spacing.xxl,
  },
  greetingSection: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    paddingBottom: spacing.xs,
  },
  greetingTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  greetingSubtitle: {
    color: colors.textMuted,
    fontSize: typography.sizes.caption + 1,
    marginTop: 2,
  },
  bannerCard: {
    marginHorizontal: spacing.md,
    marginTop: spacing.sm,
    marginBottom: spacing.md,
    borderRadius: radii.card,
    backgroundColor: '#2A0F19',
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
  },
  cardPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
  bannerEyebrowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  bannerEyebrow: {
    color: colors.gold,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  bannerTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 4,
  },
  bannerSubtitle: {
    color: colors.textMuted,
    fontSize: typography.sizes.caption,
    lineHeight: 16,
    marginBottom: spacing.sm,
  },
  bannerActionRow: {
    flexDirection: 'row',
  },
  bannerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.gold,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: radii.sm,
  },
  bannerButtonText: {
    color: '#110307',
    fontSize: 12,
    fontWeight: '700',
  },
  moodsScroll: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.sm,
    gap: 6,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radii.full,
  },
  chipInactive: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: 'rgba(74, 26, 42, 0.7)',
  },
  chipActive: {
    backgroundColor: colors.gold,
  },
  chipText: {
    fontSize: 12,
    color: colors.textMuted,
    fontWeight: '600',
  },
  chipTextActive: {
    color: '#120308',
    fontWeight: '700',
  },
});
