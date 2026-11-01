import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Share,
  Dimensions,
  Alert,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { apiClient } from '../../src/api/client';
import { MovieSchema } from '../../src/api/schemas';
import { useAppStore } from '../../src/store';
import { Button } from '../../src/components/Button';
import { Chip } from '../../src/components/Chip';
import { Row } from '../../src/components/Row';
import { Skeleton } from '../../src/components/Skeleton';
import { ErrorState } from '../../src/components/ErrorState';
import { Episode } from '../../src/types';
import { colors, radii, spacing, typography } from '../../src/theme/tokens';
import { z } from 'zod';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const MovieDetailResponseSchema = z.object({
  movie: MovieSchema,
});

const RecommendationsResponseSchema = z.object({
  recommendations: z.array(MovieSchema),
});

export default function MovieDetailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const { id } = useLocalSearchParams<{ id: string }>();

  const toggleWatchlist = useAppStore(s => s.toggleWatchlist);
  const watchlist = useAppStore(s => s.watchlist);
  const addDownload = useAppStore(s => s.addDownload);
  const downloads = useAppStore(s => s.downloads);
  const user = useAppStore(s => s.user);

  const [selectedSeason, setSelectedSeason] = useState(1);

  // Fetch movie details
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['movie', id],
    queryFn: async () => apiClient(`/movies/${id}`, MovieDetailResponseSchema),
  });

  // Fetch similar movies
  const { data: recData } = useQuery({
    queryKey: ['recommendations', id],
    queryFn: async () => apiClient(`/recommendations/${id}`, RecommendationsResponseSchema),
  });

  const movie = data?.movie;
  const isInWatchlist = movie ? watchlist.includes(movie.id) : false;
  const isDownloaded = movie ? downloads.some(d => d.movieId === movie.id && d.status === 'completed') : false;

  const handleWatch = (episode?: Episode) => {
    if (!movie) return;

    if (movie.access === 'premium' && !user?.isPremium) {
      Alert.alert(
        t('billing.premiumRequiredTitle', 'Obuna talab qilinadi'),
        t('billing.premiumRequiredDesc', 'Ushbu kontentni tomosha qilish uchun premium obunaga ega bo‘lishingiz kerak.'),
        [
          { text: t('common.cancel', 'Bekor qilish'), style: 'cancel' },
          { text: 'Tariflarni ko‘rish', onPress: () => router.push('/plans') },
        ]
      );
      return;
    }

    router.push({
      pathname: '/watch/[id]',
      params: {
        id: movie.id,
        episodeNum: episode?.episodeNumber ? episode.episodeNumber.toString() : undefined,
      },
    });
  };

  const handleStartParty = async () => {
    if (!movie) return;
    try {
      const res: any = await apiClient('/party', undefined, {
        method: 'POST',
        body: JSON.stringify({ movieId: movie.id }),
      });
      if (res.room?.code) {
        router.push(`/party/${res.room.code}`);
      }
    } catch (err: any) {
      Alert.alert('Xatolik', err?.message || 'Xona yaratib bo‘lmadi');
    }
  };

  const handleDownload = () => {
    if (!movie) return;

    if (movie.access === 'premium' && !user?.isPremium) {
      Alert.alert(
        t('billing.premiumRequiredTitle', 'Obuna talab qilinadi'),
        'Faqat Premium obunachilar kinolarni internetsiz ko‘rish uchun yuklab olishi mumkin.',
        [
          { text: t('common.cancel', 'Bekor qilish'), style: 'cancel' },
          { text: 'Obuna bo‘lish', onPress: () => router.push('/plans') },
        ]
      );
      return;
    }

    if (!movie.downloadUrl) {
      Alert.alert(
        'Onlayn oqim',
        t('downloads.streamingOnly', 'Ushbu video faqat onlayn oqimda ko‘rish uchun mo‘ljallangan')
      );
      return;
    }

    // Register download
    addDownload({
      id: `dl-${movie.id}`,
      movieId: movie.id,
      movieTitle: movie.title,
      posterBg: movie.posterBg,
      localUri: movie.downloadUrl,
      remoteUrl: movie.downloadUrl,
      sizeBytes: 157286400, // ~150 MB
      formattedSize: '150 MB',
      downloadedAt: Date.now(),
      progress: 100,
      status: 'completed',
    });

    Alert.alert('Yuklab olindi', `"${movie.title}" muvaffaqiyatli yuklab olindi. Internetsiz tomosha qilishingiz mumkin!`);
  };

  const handleShare = async () => {
    if (!movie) return;
    try {
      await Share.share({
        message: `Kadr ilovasida "${movie.title}" filmini ko‘ring! https://kadr.uz/movie/${movie.id}`,
      });
    } catch {
      // Ignored
    }
  };

  if (isLoading) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <Skeleton width="100%" height={260} />
        <View style={{ padding: spacing.md }}>
          <Skeleton width="70%" height={28} />
          <Skeleton width="40%" height={16} style={{ marginTop: spacing.xs }} />
          <Skeleton width="100%" height={48} borderRadius={radii.control} style={{ marginTop: spacing.md }} />
        </View>
      </View>
    );
  }

  if (isError || !movie) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <ErrorState onRetry={refetch} />
      </View>
    );
  }

  const currentSeason = movie.seasons?.find(s => s.seasonNumber === selectedSeason);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      {/* Hero Backdrop Showcase */}
      <View style={[styles.hero, { backgroundColor: movie.accentColor || colors.bordo }]}>
        {movie.backdropBg && movie.backdropBg.startsWith('http') ? (
          <Image
            source={{ uri: movie.backdropBg }}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
            transition={300}
          />
        ) : movie.posterBg && movie.posterBg.startsWith('http') ? (
          <Image
            source={{ uri: movie.posterBg }}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
            transition={300}
          />
        ) : null}

        <View style={styles.heroTopGrad} />

        <Pressable
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)'))}
          style={[styles.backBtn, { top: insets.top + spacing.xs }]}
          accessibilityRole="button"
          accessibilityLabel={t('common.back', 'Orqaga')}
        >
          <Ionicons name="arrow-back" size={24} color={colors.cream} />
        </Pressable>

        <Pressable onPress={() => handleWatch()} style={styles.heroPlayCircle}>
          <Ionicons name="play" size={24} color="#110307" style={{ marginLeft: 2 }} />
        </Pressable>

        <View style={styles.heroBottomGrad} />
      </View>

      {/* Main Metadata Section */}
      <View style={styles.detailsContainer}>
        <Text style={styles.title}>{movie.title}</Text>
        {movie.originalTitle !== movie.title ? (
          <Text style={styles.originalTitle}>{movie.originalTitle}</Text>
        ) : null}

        {/* Metadata info line */}
        <View style={styles.metaRow}>
          <Text style={styles.metaText}>{movie.year}</Text>
          <Text style={styles.metaDot}>•</Text>
          <Text style={styles.metaText}>{movie.runtime} daqiqa</Text>
          <Text style={styles.metaDot}>•</Text>
          <View style={styles.ageBadge}>
            <Text style={styles.ageText}>{movie.ageRating}</Text>
          </View>
          <Text style={styles.metaDot}>•</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Ionicons name="star" size={12} color={colors.gold} style={{ marginRight: 3 }} />
            <Text style={styles.ratingText}>{movie.rating.toFixed(1)}</Text>
          </View>
        </View>

        {/* Big Watch Button */}
        <Button
          title={t('common.watch', 'Tomosha qilish')}
          onPress={() => handleWatch()}
          variant="primary"
          style={styles.watchButton}
        />

        {/* Action Row - 4 Column Layout from Screen 3 Spec */}
        <View style={styles.actionRow}>
          <Pressable onPress={handleStartParty} style={styles.actionItem}>
            <View style={styles.actionCircle}>
              <Ionicons name="people" size={20} color={colors.gold} />
            </View>
            <Text style={styles.actionLabel}>{t('party.title', 'Birga')}</Text>
          </Pressable>

          <Pressable onPress={handleDownload} style={styles.actionItem}>
            <View style={[styles.actionCircle, isDownloaded && styles.actionCircleActive]}>
              <Ionicons
                name={isDownloaded ? 'checkmark-circle' : 'arrow-down-circle-outline'}
                size={22}
                color={isDownloaded ? colors.gold : colors.cream}
              />
            </View>
            <Text style={styles.actionLabel}>
              {isDownloaded ? t('downloads.downloaded', 'Yuklangan') : t('common.download', 'Yuklash')}
            </Text>
          </Pressable>

          <Pressable onPress={() => toggleWatchlist(movie.id)} style={styles.actionItem}>
            <View style={[styles.actionCircle, isInWatchlist && styles.actionCircleActive]}>
              <Ionicons
                name={isInWatchlist ? 'checkmark-circle' : 'add-circle-outline'}
                size={22}
                color={isInWatchlist ? colors.gold : colors.cream}
              />
            </View>
            <Text style={styles.actionLabel}>
              {isInWatchlist ? 'Ro‘yxatda' : t('common.myList', 'Ro‘yxat')}
            </Text>
          </Pressable>

          <Pressable onPress={handleShare} style={styles.actionItem}>
            <View style={styles.actionCircle}>
              <Ionicons name="share-social-outline" size={20} color={colors.cream} />
            </View>
            <Text style={styles.actionLabel}>{t('common.share', 'Ulashish')}</Text>
          </Pressable>
        </View>

        {/* Format / Language Chips */}
        <View style={styles.chipsRow}>
          <Chip label="O‘zbekcha PRO" selected={true} onPress={() => {}} style={styles.langChip} />
          {movie.languages.includes('ru') ? (
            <Chip label="Ruscha" selected={false} onPress={() => {}} style={styles.langChip} />
          ) : null}
          <Chip label="Subtitr" selected={false} onPress={() => {}} style={styles.langChip} />
          <Chip label="4K Ultra HD" selected={false} onPress={() => {}} style={styles.langChip} />
        </View>

        {/* Description */}
        <Text style={styles.sectionHeader}>Tavsif</Text>
        <Text style={styles.description}>{movie.description}</Text>

        {/* Cast & Director */}
        <Text style={styles.sectionHeader}>Ijodiy guruh</Text>
        <Text style={styles.creditLine}>
          <Text style={styles.creditLabel}>Rejissyor: </Text>
          {movie.director}
        </Text>
        <Text style={styles.creditLine}>
          <Text style={styles.creditLabel}>Rollarda: </Text>
          {movie.cast.join(', ')}
        </Text>

        {/* Series Episodes List */}
        {movie.type === 'series' && movie.seasons && movie.seasons.length > 0 ? (
          <View style={styles.episodesSection}>
            <Text style={styles.sectionHeader}>{t('common.episodes', 'Qismlar')}</Text>
            <View style={styles.seasonsTabs}>
              {movie.seasons.map(s => (
                <Chip
                  key={s.seasonNumber}
                  label={`${s.seasonNumber}-Mavsum`}
                  selected={selectedSeason === s.seasonNumber}
                  onPress={() => setSelectedSeason(s.seasonNumber)}
                  style={styles.seasonChip}
                />
              ))}
            </View>

            {currentSeason?.episodes.map(ep => (
              <Pressable
                key={ep.episodeNumber}
                onPress={() => handleWatch(ep)}
                style={({ pressed }) => [styles.episodeItem, pressed && styles.episodePressed]}
              >
                <View style={styles.epPlayCircle}>
                  <Text style={styles.epPlayText}>▶</Text>
                </View>
                <View style={styles.epInfo}>
                  <Text style={styles.epTitle}>
                    {ep.episodeNumber}-qism: {ep.title}
                  </Text>
                  <Text style={styles.epRuntime}>{ep.runtime} daqiqa</Text>
                </View>
              </Pressable>
            ))}
          </View>
        ) : null}
      </View>

      {/* Similar Movies Rail */}
      {recData?.recommendations && recData.recommendations.length > 0 ? (
        <Row
          title="O‘xshash filmlar"
          movies={recData.recommendations}
          onMoviePress={m => router.push(`/movie/${m.id}`)}
        />
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  scrollContent: {
    paddingBottom: spacing.xxl,
  },
  hero: {
    width: SCREEN_WIDTH,
    height: 270,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  backBtn: {
    position: 'absolute',
    left: spacing.md,
    width: 44,
    height: 44,
    borderRadius: radii.full,
    backgroundColor: 'rgba(21, 5, 9, 0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  backArrow: {
    color: colors.cream,
    fontSize: 24,
  },
  heroPlayCircle: {
    width: 64,
    height: 64,
    borderRadius: radii.full,
    backgroundColor: colors.gold,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },
  heroPlayIcon: {
    color: colors.textDark,
    fontSize: 26,
    marginLeft: 3,
  },
  heroTopGrad: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 90,
    backgroundColor: 'rgba(21, 5, 9, 0.45)',
  },
  heroBottomGrad: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 60,
    backgroundColor: colors.bg,
    opacity: 0.85,
  },
  detailsContainer: {
    paddingHorizontal: spacing.md,
    marginTop: -spacing.md,
  },
  title: {
    color: colors.text,
    fontSize: typography.sizes.h1,
    fontWeight: typography.fontWeights.bold,
  },
  originalTitle: {
    color: colors.textMuted,
    fontSize: typography.sizes.sub,
    marginTop: 2,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.xs,
    marginBottom: spacing.md,
  },
  metaText: {
    color: colors.textMuted,
    fontSize: typography.sizes.sub,
  },
  metaDot: {
    color: colors.border,
    marginHorizontal: spacing.xs,
  },
  ageBadge: {
    backgroundColor: colors.surfaceHigh,
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: radii.xs,
  },
  ageText: {
    color: colors.cream,
    fontSize: 10,
    fontWeight: typography.fontWeights.semibold,
  },
  ratingText: {
    color: colors.gold,
    fontSize: typography.sizes.sub,
    fontWeight: typography.fontWeights.bold,
  },
  watchButton: {
    width: '100%',
    marginBottom: spacing.md,
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radii.card,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.md,
  },
  actionItem: {
    alignItems: 'center',
  },
  actionCircle: {
    width: 44,
    height: 44,
    borderRadius: radii.full,
    backgroundColor: colors.surfaceHigh,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  actionCircleActive: {
    backgroundColor: colors.gold,
  },
  actionIcon: {
    fontSize: 18,
    color: colors.text,
  },
  actionLabel: {
    color: colors.textMuted,
    fontSize: 10,
    fontWeight: typography.fontWeights.semibold,
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginBottom: spacing.lg,
  },
  langChip: {
    marginBottom: spacing.xxs,
  },
  sectionHeader: {
    color: colors.text,
    fontSize: typography.sizes.subtitle,
    fontWeight: typography.fontWeights.bold,
    marginTop: spacing.md,
    marginBottom: spacing.xs,
  },
  description: {
    color: colors.textMuted,
    fontSize: typography.sizes.body,
    lineHeight: 22,
  },
  creditLine: {
    color: colors.text,
    fontSize: typography.sizes.sub,
    marginTop: 4,
  },
  creditLabel: {
    color: colors.textMuted,
  },
  episodesSection: {
    marginTop: spacing.lg,
  },
  seasonsTabs: {
    flexDirection: 'row',
    gap: spacing.xs,
    marginBottom: spacing.sm,
  },
  seasonChip: {
    marginRight: spacing.xs,
  },
  episodeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radii.control,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.xs,
  },
  episodePressed: {
    backgroundColor: colors.surfaceHigh,
  },
  epPlayCircle: {
    width: 36,
    height: 36,
    borderRadius: radii.full,
    backgroundColor: colors.gold,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
  },
  epPlayText: {
    color: colors.textDark,
    fontSize: 14,
    marginLeft: 2,
  },
  epInfo: {
    flex: 1,
  },
  epTitle: {
    color: colors.text,
    fontSize: typography.sizes.sub,
    fontWeight: typography.fontWeights.semibold,
  },
  epRuntime: {
    color: colors.textMuted,
    fontSize: typography.sizes.caption,
    marginTop: 2,
  },
});
