import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ViewStyle,
  Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { Genre } from '../types';
import { useAppStore } from '../store';
import { localArt } from '../../assets/art';

export interface MovieCardProps {
  movie: {
    id: string;
    title: string;
    year?: number;
    rating?: number;
    posterBg?: string;
    genres?: string[] | Genre[];
    access?: 'free' | 'premium' | 'subscription';
    isFree?: boolean;
    runtime?: number;
    [key: string]: any;
  };
  onPress: (movie: any) => void;
  width?: number;
  height?: number;
  progressPercent?: number; // 0 to 1.0 (for continue watching rail)
  style?: ViewStyle;
  rank?: string;
  badge?: string;
  formatTag?: string;
}

export function MovieCard({
  movie,
  onPress,
  width = 120,
  height = 176,
  progressPercent,
  style,
}: MovieCardProps) {
  const [imageError, setImageError] = useState(false);
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const watchlist = useAppStore(s => s.watchlist);
  const favorites = useAppStore(s => s.favorites);
  const toggleWatchlist = useAppStore(s => s.toggleWatchlist);

  const isSaved = watchlist.includes(movie.id) || favorites.includes(movie.id);

  // Evaluate access tier: Bepul vs Obuna
  const isFree =
    movie.isFree !== undefined
      ? movie.isFree
      : movie.access === 'free' || movie.badge?.toLowerCase() === 'bepul';

  const handlePress = () => {
    try {
      Haptics.selectionAsync();
    } catch {
      // fallback
    }
    onPress(movie);
  };

  const handleFavorite = (e: any) => {
    e?.stopPropagation?.();
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch {
      // fallback
    }

    Animated.sequence([
      Animated.spring(scaleAnim, {
        toValue: 1.25,
        friction: 3,
        tension: 140,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 5,
        tension: 100,
        useNativeDriver: true,
      }),
    ]).start();

    toggleWatchlist(movie.id);
  };

  // Determine image source: remote 4K URL or local art fallback
  const getPosterSource = () => {
    if (!imageError && movie.posterBg && movie.posterBg.startsWith('http')) {
      const upgradedUrl = movie.posterBg
        .replace('/w780/', '/w1280/')
        .replace('/w500/', '/w1280/')
        .replace('w=800', 'w=2160&q=95&auto=format&fit=crop');
      return { uri: upgradedUrl };
    }
    // High-resolution local art mappings
    const t = movie.title?.toLowerCase() || '';
    if (movie.id === 'kadr-gladiator2' || t.includes('gladiator')) {
      return localArt['poster-gladiator2'];
    }
    if (movie.id === 'kadr-bladerunner2049' || t.includes('blade runner')) {
      return localArt['poster-bladerunner2049'];
    }
    if (movie.id === 'kadr-dune2' || t.includes('dune')) {
      return localArt['poster-dune2'];
    }
    if (movie.id === 'kadr-interstellar' || t.includes('interstellar')) {
      return localArt['wallpaper-interstellar'];
    }
    if (movie.id === 'kadr-oppenheimer' || t.includes('oppenheimer')) {
      return localArt['wallpaper-oppenheimer'];
    }
    if (movie.id === 'kadr-inception' || t.includes('inception')) {
      return localArt['genre-scifi'];
    }
    if (movie.genres?.includes('action')) {
      return localArt['genre-action'];
    }
    if (movie.genres?.includes('animation')) {
      return localArt['genre-animation'];
    }
    if (movie.genres?.includes('drama')) {
      return localArt['genre-history'];
    }
    return localArt['genre-scifi'];
  };

  return (
    <Pressable
      onPress={handlePress}
      accessibilityRole="button"
      accessibilityLabel={`${movie.title}, reyting ${movie.rating}`}
      style={({ pressed }) => [
        styles.outerCard,
        { width },
        pressed && styles.pressed,
        style,
      ]}
    >
      {/* 1. Poster Box (aspect-[2/3], rounded-2xl, border 1px solid rgba(255,255,255,0.10)) */}
      <View style={[styles.posterBox, { height }]}>
        <Image
          source={getPosterSource()}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          priority="high"
          transition={200}
          onError={() => setImageError(true)}
        />

        {/* Clean bottom dark gradient scrim */}
        <LinearGradient
          colors={['transparent', 'rgba(8, 12, 18, 0.35)', 'rgba(8, 12, 18, 0.90)']}
          locations={[0.55, 0.75, 1]}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />

        {/* 1. Top-Left: Obuna / Bepul Access Badge */}
        <View
          style={[
            styles.accessBadge,
            isFree ? styles.accessBadgeFree : styles.accessBadgeSub,
          ]}
        >
          <Text
            style={[
              styles.accessBadgeText,
              isFree ? styles.accessTextFree : styles.accessTextSub,
            ]}
          >
            {isFree ? 'BEPUL' : 'OBUNA'}
          </Text>
        </View>

        {/* 2. Top-Right: Favorite Heart Button (Adds to Sevimlilar!) */}
        <Pressable
          onPress={handleFavorite}
          style={styles.heartButton}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          accessibilityRole="button"
          accessibilityLabel={isSaved ? "Sevimlilardan o'chirish" : "Sevimlilarga qo'shish"}
        >
          <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
            <Ionicons
              name={isSaved ? 'heart' : 'heart-outline'}
              size={15}
              color={isSaved ? '#FF4D6D' : 'rgba(255, 255, 255, 0.90)'}
            />
          </Animated.View>
        </Pressable>

        {/* 3. Bottom-Left: Rating Pill (Matches Reference Image 2: ★ 8.9) */}
        <View style={styles.ratingPill}>
          <Ionicons name="star" size={11} color="#F5B041" />
          <Text style={styles.ratingText}>{(movie.rating || 8.8).toFixed(1)}</Text>
        </View>

        {/* Optional Progress Bar (for Continue Watching) */}
        {typeof progressPercent === 'number' && progressPercent > 0 && (
          <View style={styles.progressBarTrack}>
            <View
              style={[
                styles.progressBarFill,
                { width: `${Math.min(Math.round(progressPercent * 100), 100)}%` },
              ]}
            />
          </View>
        )}
      </View>

      {/* 4. Compact Movie Title Directly Underneath (Clean single line, no year/genres/tags) */}
      <Text style={styles.movieTitle} numberOfLines={1}>
        {movie.title}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  outerCard: {
    marginRight: 10,
    flexDirection: 'column',
  },
  pressed: {
    opacity: 0.88,
    transform: [{ scale: 0.98 }],
  },
  posterBox: {
    width: '100%',
    borderRadius: 16,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#131922',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.10)',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 4,
  },
  accessBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    paddingHorizontal: 7,
    paddingVertical: 2.5,
    borderRadius: 6,
    borderWidth: 1,
    zIndex: 10,
  },
  accessBadgeSub: {
    backgroundColor: 'rgba(245, 176, 65, 0.20)',
    borderColor: 'rgba(245, 176, 65, 0.55)',
  },
  accessBadgeFree: {
    backgroundColor: 'rgba(26, 210, 243, 0.20)',
    borderColor: 'rgba(26, 210, 243, 0.55)',
  },
  accessBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  accessTextSub: {
    color: '#F5B041',
  },
  accessTextFree: {
    color: '#1AD2F3',
  },
  heartButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(8, 12, 18, 0.65)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  ratingPill: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: 'rgba(8, 12, 18, 0.80)',
    borderRadius: 8,
    paddingHorizontal: 6,
    paddingVertical: 2.5,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.10)',
    zIndex: 10,
  },
  ratingText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '700',
  },
  progressBarTrack: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.20)',
    zIndex: 15,
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#1AD2F3',
  },
  movieTitle: {
    marginTop: 6,
    paddingHorizontal: 2,
    fontSize: 12,
    fontWeight: '600',
    color: '#ffffff',
    lineHeight: 16,
    letterSpacing: -0.1,
  },
});
