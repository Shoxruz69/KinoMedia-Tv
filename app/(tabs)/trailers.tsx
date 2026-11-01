import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  FlatList,
  Pressable,
  Share,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { apiClient } from '../../src/api/client';
import { useAppStore } from '../../src/store';
import { z } from 'zod';
import { colors, radii, spacing, typography } from '../../src/theme/tokens';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const TrailersResponseSchema = z.object({
  trailers: z.array(
    z.object({
      id: z.string(),
      title: z.string(),
      description: z.string(),
      trailerUrl: z.string(),
      posterBg: z.string(),
      rating: z.number(),
      year: z.number(),
      genres: z.array(z.string()),
    })
  ),
});

export default function TrailersScreen() {
  const router = useRouter();
  const { t } = useTranslation();

  const toggleWatchlist = useAppStore(s => s.toggleWatchlist);
  const watchlist = useAppStore(s => s.watchlist);

  const [activeIndex, setActiveIndex] = useState(0);
  const [isMuted, setIsMuted] = useState(true);

  const { data } = useQuery({
    queryKey: ['trailers'],
    queryFn: async () => apiClient('/trailers', TrailersResponseSchema),
  });

  const trailers = data?.trailers || [];

  const handleShare = async (title: string) => {
    try {
      await Share.share({
        message: `Kadr ilovasida "${title}" treyleri va filmini tomosha qiling!`,
      });
    } catch {
      // Ignored
    }
  };

  const onViewableItemsChanged = useRef(({ viewableItems }: any) => {
    if (viewableItems && viewableItems.length > 0) {
      setActiveIndex(viewableItems[0].index || 0);
    }
  }).current;

  return (
    <View style={styles.container}>
      <FlatList
        data={trailers}
        keyExtractor={item => item.id}
        pagingEnabled
        showsVerticalScrollIndicator={false}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={{ itemVisiblePercentThreshold: 80 }}
        renderItem={({ item, index }) => {
          const isCurrent = index === activeIndex;
          const isInList = watchlist.includes(item.id);

          return (
            <View style={styles.trailerPage}>
              {item.posterBg && item.posterBg.startsWith('http') ? (
                <Image
                  source={{ uri: item.posterBg }}
                  style={StyleSheet.absoluteFill}
                  contentFit="cover"
                  transition={250}
                />
              ) : null}
              <View style={styles.trailerOverlay} />

              {/* Central Visual Showcase */}
              <View style={styles.centerBadge}>
                <Ionicons name="play" size={24} color={colors.gold} />
                <Text style={styles.previewTag}>
                  {isCurrent ? (isMuted ? 'Ovoz o‘chiq' : 'Treyler yangramoqda') : 'Treyler'}
                </Text>
              </View>

              {/* Action Sidebar */}
              <View style={styles.actionSidebar}>
                <Pressable
                  onPress={() => setIsMuted(!isMuted)}
                  accessible={true}
                  accessibilityRole="button"
                  accessibilityLabel="Ovozni yoqish/o‘chirish"
                  style={styles.actionButton}
                >
                  <Ionicons
                    name={isMuted ? 'volume-mute' : 'volume-high'}
                    size={24}
                    color={colors.text}
                  />
                  <Text style={styles.actionLabel}>{isMuted ? 'Ovozsiz' : 'Ovozli'}</Text>
                </Pressable>

                <Pressable
                  onPress={() => toggleWatchlist(item.id)}
                  accessible={true}
                  accessibilityRole="button"
                  accessibilityLabel={isInList ? 'Ro‘yxatdan chiqarish' : 'Ro‘yxatga qo‘shish'}
                  style={styles.actionButton}
                >
                  <Ionicons
                    name={isInList ? 'checkmark-circle' : 'add-circle-outline'}
                    size={24}
                    color={isInList ? colors.gold : colors.text}
                  />
                  <Text style={styles.actionLabel}>
                    {isInList ? 'Ro‘yxatda' : t('common.myList', 'Ro‘yxat')}
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() => handleShare(item.title)}
                  accessible={true}
                  accessibilityRole="button"
                  accessibilityLabel={t('common.share', 'Ulashish')}
                  style={styles.actionButton}
                >
                  <Ionicons name="share-social-outline" size={24} color={colors.text} />
                  <Text style={styles.actionLabel}>{t('common.share', 'Ulashish')}</Text>
                </Pressable>
              </View>

              {/* Bottom Info Overlay */}
              <View style={styles.bottomInfo}>
                <Text style={styles.title}>{item.title}</Text>
                <View style={styles.metaRow}>
                  <Text style={styles.meta}>{item.year}</Text>
                  <Text style={styles.metaDot}>•</Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
                    <Ionicons name="star" size={12} color={colors.gold} />
                    <Text style={styles.ratingText}>{item.rating}</Text>
                  </View>
                  <Text style={styles.metaDot}>•</Text>
                  <Text style={styles.meta}>{item.genres.join(', ')}</Text>
                </View>
                <Text style={styles.description} numberOfLines={2}>
                  {item.description}
                </Text>

                <Pressable
                  onPress={() => router.push(`/movie/${item.id}`)}
                  accessible={true}
                  accessibilityRole="button"
                  accessibilityLabel={t('common.watch', 'Ko‘rish')}
                  style={styles.watchNowBtn}
                >
                  <Ionicons name="play" size={18} color="#120308" style={{ marginRight: 6 }} />
                  <Text style={styles.watchNowText}>{t('common.watch', 'Kinoni ko‘rish')}</Text>
                </Pressable>
              </View>
            </View>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  trailerPage: {
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT - 60, // Account for bottom tabs
    justifyContent: 'space-between',
    padding: spacing.lg,
    position: 'relative',
    backgroundColor: colors.surfaceHigh,
  },
  trailerOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(21, 5, 9, 0.45)',
  },
  centerBadge: {
    position: 'absolute',
    top: '38%',
    left: '30%',
    right: '30%',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(21, 5, 9, 0.65)',
    paddingVertical: spacing.md,
    borderRadius: radii.card,
  },
  playIcon: {
    color: colors.gold,
    fontSize: 36,
  },
  previewTag: {
    color: colors.cream,
    fontSize: typography.sizes.caption,
    marginTop: spacing.xxs,
  },
  actionSidebar: {
    position: 'absolute',
    right: spacing.md,
    bottom: 120,
    alignItems: 'center',
    gap: spacing.md,
  },
  actionButton: {
    alignItems: 'center',
    backgroundColor: 'rgba(42, 15, 25, 0.75)',
    padding: spacing.xs,
    borderRadius: radii.card,
    width: 60,
  },
  actionIcon: {
    color: colors.gold,
    fontSize: 22,
  },
  actionLabel: {
    color: colors.text,
    fontSize: 10,
    fontWeight: typography.fontWeights.semibold,
    marginTop: 2,
    textAlign: 'center',
  },
  bottomInfo: {
    position: 'absolute',
    bottom: spacing.lg,
    left: spacing.md,
    right: 80,
  },
  title: {
    color: colors.text,
    fontSize: typography.sizes.h2,
    fontWeight: typography.fontWeights.bold,
    textShadowColor: 'rgba(0,0,0,0.8)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  meta: {
    color: colors.gold,
    fontSize: typography.sizes.sub,
    fontWeight: typography.fontWeights.semibold,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginVertical: 4,
  },
  metaDot: {
    color: colors.textMuted,
    fontSize: 12,
  },
  ratingText: {
    color: colors.gold,
    fontSize: typography.sizes.sub,
    fontWeight: typography.fontWeights.bold,
  },
  description: {
    color: colors.text,
    fontSize: typography.sizes.sub,
    lineHeight: 18,
    textShadowColor: 'rgba(0,0,0,0.8)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  watchNowBtn: {
    backgroundColor: colors.gold,
    borderRadius: radii.control,
    paddingVertical: spacing.xs + 2,
    paddingHorizontal: spacing.md,
    marginTop: spacing.sm,
    alignSelf: 'flex-start',
  },
  watchNowText: {
    color: colors.textDark,
    fontSize: typography.sizes.sub,
    fontWeight: typography.fontWeights.bold,
  },
});
