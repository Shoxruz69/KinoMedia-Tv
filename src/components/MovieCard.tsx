import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import * as Haptics from 'expo-haptics';
import { Movie } from '../types';
import { colors, radii, spacing, typography } from '../theme/tokens';

export interface MovieCardProps {
  movie: Movie;
  onPress: (movie: Movie) => void;
  width?: number;
  height?: number;
  progressPercent?: number; // 0 to 1.0 (for continue watching rail)
  style?: ViewStyle;
}

export function MovieCard({
  movie,
  onPress,
  width = 130,
  height = 195,
  progressPercent,
  style,
}: MovieCardProps) {
  const handlePress = () => {
    try {
      Haptics.selectionAsync();
    } catch {
      // Haptic fallback
    }
    onPress(movie);
  };

  const hasProgress = typeof progressPercent === 'number' && progressPercent > 0;
  const [imageError, setImageError] = useState(false);
  const hasValidImage = Boolean(movie.posterBg && movie.posterBg.startsWith('http') && !imageError);

  return (
    <Pressable
      onPress={handlePress}
      accessible={true}
      accessibilityRole="button"
      accessibilityLabel={`${movie.title}, ${movie.year}, reyting ${movie.rating}`}
      style={({ pressed }) => [
        styles.container,
        { width },
        pressed && styles.pressed,
        style,
      ]}
    >
      <View
        style={[
          styles.poster,
          { width, height, backgroundColor: movie.accentColor || colors.surfaceHigh },
        ]}
      >
        {hasValidImage ? (
          <Image
            source={{ uri: movie.posterBg }}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
            transition={200}
            onError={() => setImageError(true)}
          />
        ) : null}

        {/* Subtle top shadow overlay for badges */}
        <View style={styles.topVignette} />

        {/* Rating badge */}
        <View style={styles.ratingBadge}>
          <Ionicons name="star" size={10} color={colors.gold} style={{ marginRight: 3 }} />
          <Text style={styles.ratingText}>{movie.rating.toFixed(1)}</Text>
        </View>

        {/* Age rating or Premium badge */}
        {movie.access === 'premium' ? (
          <View style={styles.premiumBadge}>
            <Text style={styles.premiumText}>PREMIUM</Text>
          </View>
        ) : (
          <View style={styles.ageBadge}>
            <Text style={styles.ageText}>{movie.ageRating}</Text>
          </View>
        )}

        {/* Fallback poster title overlay only when artwork is NOT an image */}
        {!hasValidImage ? (
          <View style={styles.posterOverlay}>
            <Text style={styles.posterTitle} numberOfLines={2}>
              {movie.title}
            </Text>
          </View>
        ) : null}

        {/* Progress bar at the bottom */}
        {hasProgress ? (
          <View style={styles.progressBarTrack}>
            <View
              style={[
                styles.progressBarFill,
                { width: `${Math.min(Math.round(progressPercent * 100), 100)}%` },
              ]}
            />
          </View>
        ) : null}
      </View>

      <Text style={styles.title} numberOfLines={1}>
        {movie.title}
      </Text>
      {hasProgress ? (
        <Text style={styles.progressPercentText} numberOfLines={1}>
          {Math.round(progressPercent * 100)}% ko‘rildi
        </Text>
      ) : (
        <Text style={styles.meta} numberOfLines={1}>
          {`${movie.year} \u2022 ${movie.runtime} daq`}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    marginRight: spacing.sm,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.97 }],
  },
  poster: {
    borderRadius: radii.card,
    overflow: 'hidden',
    position: 'relative',
    justifyContent: 'space-between',
    padding: spacing.xs,
    borderWidth: 1,
    borderColor: colors.border,
  },
  topVignette: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 40,
    backgroundColor: 'rgba(0, 0, 0, 0.25)',
  },
  ratingBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(21, 5, 9, 0.85)',
    paddingHorizontal: spacing.xxs + 2,
    paddingVertical: 2,
    borderRadius: radii.sm,
  },
  ratingStar: {
    color: colors.gold,
    fontSize: 10,
    marginRight: 2,
  },
  ratingText: {
    color: colors.gold,
    fontSize: typography.sizes.caption,
    fontWeight: typography.fontWeights.bold,
  },
  premiumBadge: {
    position: 'absolute',
    top: spacing.xs,
    right: spacing.xs,
    backgroundColor: colors.gold,
    paddingHorizontal: 4,
    paddingVertical: 2,
    borderRadius: radii.xs,
  },
  premiumText: {
    color: colors.textDark,
    fontSize: 8,
    fontWeight: typography.fontWeights.bold,
  },
  ageBadge: {
    position: 'absolute',
    top: spacing.xs,
    right: spacing.xs,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 4,
    paddingVertical: 2,
    borderRadius: radii.xs,
  },
  ageText: {
    color: colors.cream,
    fontSize: 9,
    fontWeight: typography.fontWeights.semibold,
  },
  posterOverlay: {
    marginTop: 'auto',
    marginBottom: spacing.xs,
  },
  posterTitle: {
    color: colors.text,
    fontSize: typography.sizes.sub,
    fontWeight: typography.fontWeights.bold,
    textShadowColor: 'rgba(0,0,0,0.8)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  progressBarTrack: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
  },
  progressBarFill: {
    height: 4,
    backgroundColor: colors.gold,
  },
  title: {
    color: colors.text,
    fontSize: typography.sizes.sub,
    fontWeight: typography.fontWeights.semibold,
    marginTop: spacing.xxs + 2,
  },
  meta: {
    color: colors.textMuted,
    fontSize: typography.sizes.caption,
    marginTop: 2,
  },
  progressPercentText: {
    color: colors.gold,
    fontSize: typography.sizes.caption,
    fontWeight: typography.fontWeights.semibold,
    marginTop: 2,
  },
});

