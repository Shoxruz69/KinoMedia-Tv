import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ViewStyle,
  Animated,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import {
  ImpactFeedbackStyle,
  safeHapticImpact,
  safeHapticSelection,
} from '../utils/haptics';
import { Genre } from '../types';
import { useAppStore } from '../store';
import { localArt } from '../../assets/art';
import { canNavigate } from '../utils/safeNavigation';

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
    tier?: string;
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

export const MovieCard = React.memo(function MovieCard({
  movie,
  onPress,
  width = 120,
  height = 182,
  progressPercent,
  style,
}: MovieCardProps) {
  const [imageError, setImageError] = useState(false);
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const isSaved = useAppStore(
    s => s.watchlist.includes(movie.id) || s.favorites.includes(movie.id)
  );
  const toggleWatchlist = useAppStore(s => s.toggleWatchlist);

  // Evaluate access tier: Bepul vs Obuna
  const isFree =
    movie.isFree !== undefined
      ? movie.isFree
      : movie.access === 'free' ||
        movie.tier === 'BEPUL' ||
        movie.badge?.toLowerCase() === 'bepul';

  const handlePress = () => {
    if (!canNavigate(`movie_card:${movie.id}`, 500)) return;
    safeHapticSelection();
    onPress(movie);
  };

  const handleFavorite = (e: any) => {
    e?.stopPropagation?.();
    safeHapticImpact(ImpactFeedbackStyle.Medium);

    Animated.sequence([
      Animated.spring(scaleAnim, {
        toValue: 1.25,
        friction: 3,
        tension: 140,
        useNativeDriver: Platform.OS !== 'web',
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 5,
        tension: 100,
        useNativeDriver: Platform.OS !== 'web',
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
    <View style={[styles.outerCard, { width, height }, style]}>
      <Pressable
        onPress={handlePress}
        accessibilityRole="button"
        accessibilityLabel={`${movie.title}, reyting ${movie.rating || 8.8}`}
        style={({ pressed }) => [styles.cardPressable, pressed && styles.pressed]}
      >
        {/* 1. Full-Bleed Poster Image (Memory-Disk Cached for Instant 3-Col Scroll) */}
        <Image
          source={getPosterSource()}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          cachePolicy="memory-disk"
          recyclingKey={movie.id}
          priority="high"
          transition={120}
          onError={() => setImageError(true)}
        />

        {/* 2. Strong Bottom Dark Gradient Scrim for Legibility */}
        <LinearGradient
          colors={[
            'transparent',
            'rgba(8, 12, 18, 0.40)',
            'rgba(8, 12, 18, 0.78)',
            'rgba(8, 12, 18, 0.96)',
          ]}
          locations={[0, 0.32, 0.68, 1]}
          style={styles.bottomGradientScrim}
          pointerEvents="none"
        />

        {/* 3. Top-Left: High-Contrast OBUNA / BEPUL Badge */}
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

        {/* 5. Bottom INSIDE Card: Movie Title + Rating Badge (ZERO text outside!) */}
        <View style={styles.bottomInfoWrap} pointerEvents="none">
          <Text style={styles.movieTitle} numberOfLines={2}>
            {movie.title}
          </Text>
          <View style={styles.ratingBadge}>
            <Ionicons name="star" size={10} color="#F5B041" />
            <Text style={styles.ratingText}>{(movie.rating || 8.8).toFixed(1)}</Text>
          </View>
        </View>

        {/* Optional Progress Bar (for Continue Watching Rail) */}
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
      </Pressable>

      {/* 4. Top-Right: Favorite Heart Button (Sibling to avoid nested <button> on Web) */}
      <Pressable
        onPress={handleFavorite}
        style={styles.heartButton}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        accessibilityRole="button"
        accessibilityLabel={
          isSaved ? "Sevimlilardan o'chirish" : "Sevimlilarga qo'shish"
        }
      >
        <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
          <Ionicons
            name={isSaved ? 'heart' : 'heart-outline'}
            size={15}
            color={isSaved ? '#FF4D6D' : 'rgba(255, 255, 255, 0.90)'}
          />
        </Animated.View>
      </Pressable>
    </View>
  );
});

const styles = StyleSheet.create({
  outerCard: {
    marginRight: 0,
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
  cardPressable: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  pressed: {
    opacity: 0.90,
    transform: [{ scale: 0.98 }],
  },
  bottomGradientScrim: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 110,
  },
  accessBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    paddingHorizontal: 7,
    paddingVertical: 2.5,
    borderRadius: 6,
    borderWidth: 1,
    backgroundColor: 'rgba(8, 12, 18, 0.85)',
    zIndex: 10,
  },
  accessBadgeSub: {
    borderColor: 'rgba(245, 176, 65, 0.55)',
  },
  accessBadgeFree: {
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
    backgroundColor: 'rgba(8, 12, 18, 0.80)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  bottomInfoWrap: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    right: 8,
    flexDirection: 'column',
    alignItems: 'flex-start',
    zIndex: 10,
  },
  movieTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
    lineHeight: 15,
    letterSpacing: -0.1,
    textShadowColor: 'rgba(0, 0, 0, 0.95)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  ratingBadge: {
    marginTop: 4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3.5,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    backgroundColor: 'rgba(8, 12, 18, 0.85)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.10)',
  },
  ratingText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
    lineHeight: 12,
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
});
