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
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { Genre } from '../types';
import { GlassSurface } from '../ui/GlassSurface';
import { useAppStore } from '../store';
import { localArt } from '../../assets/art';
import { colors, radii } from '../theme/tokens';

export interface MovieCardProps {
  movie: {
    id: string;
    title: string;
    year: number;
    rating: number;
    posterBg?: string;
    genres?: string[] | Genre[];
    access?: 'free' | 'premium';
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
  width = 188,
  progressPercent,
  style,
  rank,
  badge,
  formatTag,
}: MovieCardProps) {
  const [imageError, setImageError] = useState(false);
  const watchlist = useAppStore(s => s.watchlist);
  const toggleWatchlist = useAppStore(s => s.toggleWatchlist);

  const isSaved = watchlist.includes(movie.id);

  const handlePress = () => {
    try {
      Haptics.selectionAsync();
    } catch {
      // fallback
    }
    onPress(movie);
  };

  const handleBookmark = (e: any) => {
    e?.stopPropagation?.();
    try {
      Haptics.selectionAsync();
    } catch {
      // fallback
    }
    toggleWatchlist(movie.id);
  };

  // Determine image source: remote 4K URL or local art fallback
  const getPosterSource = () => {
    if (!imageError && movie.posterBg && movie.posterBg.startsWith('http')) {
      // Upgrade any TMDB w780 or Unsplash w=800 URLs to 4K UHD
      const upgradedUrl = movie.posterBg
        .replace('/w780/', '/w1280/')
        .replace('/w500/', '/w1280/')
        .replace('w=800', 'w=2160&q=95&auto=format&fit=crop');
      return { uri: upgradedUrl };
    }
    // High-resolution local art mappings
    if (movie.id === 'kadr-gladiator2' || movie.title?.toLowerCase().includes('gladiator')) {
      return localArt['poster-gladiator2'];
    }
    if (movie.id === 'kadr-bladerunner2049' || movie.title?.toLowerCase().includes('blade runner')) {
      return localArt['poster-bladerunner2049'];
    }
    if (movie.id === 'kadr-dune2' || movie.title?.toLowerCase().includes('dune')) {
      return localArt['poster-dune2'];
    }
    if (movie.id === 'kadr-interstellar' || movie.title?.toLowerCase().includes('interstellar')) {
      return localArt['wallpaper-interstellar'];
    }
    if (movie.id === 'kadr-oppenheimer' || movie.title?.toLowerCase().includes('oppenheimer')) {
      return localArt['wallpaper-oppenheimer'];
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

  // Status badge text
  const badgeLabel =
    rank ||
    badge ||
    (movie.year >= 2024
      ? 'PREMYERA'
      : movie.access === 'premium'
      ? 'PREMIUM'
      : '4K');

  // Format label: e.g. "4K UHD" or "Dolby 5.1" or "IMAX 70mm"
  const resolvedFormat = formatTag || '4K UHD';

  // Genre string formatting
  const genreList = Array.isArray(movie.genres) ? movie.genres : [];
  const genreString =
    genreList.length > 0
      ? genreList
          .slice(0, 2)
          .map(g => g.charAt(0).toUpperCase() + g.slice(1))
          .join(', ')
      : 'Drama, Action';

  return (
    <Pressable
      onPress={handlePress}
      accessibilityRole="button"
      accessibilityLabel={`${movie.title}, ${movie.year}, reyting ${movie.rating}`}
      style={({ pressed }) => [
        styles.outerWrapper,
        { width },
        pressed && styles.pressed,
        style,
      ]}
    >
      <GlassSurface
        variant="card"
        radius={radii.card}
        blur={false}
        style={styles.glassContainer}
        contentStyle={styles.cardContent}
      >
        {/* 1. Poster Container: 100% full width of card, flush with top/left/right edges, stops just above title */}
        <View style={styles.posterContainer}>
          <Image
            source={getPosterSource()}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
            priority="high"
            transition={200}
            onError={() => setImageError(true)}
          />

          {/* Subtle bottom gradient at the very bottom edge of the poster */}
          <LinearGradient
            colors={['transparent', 'rgba(0, 0, 0, 0.20)', 'rgba(0, 0, 0, 0.75)']}
            locations={[0.5, 0.75, 1]}
            style={StyleSheet.absoluteFill}
          />

          {/* Top Badges (4K / PREMIUM + Bookmark) */}
          <View style={styles.topActionsRow}>
            <View style={styles.topBadgePill}>
              <Text style={styles.topBadgeText} numberOfLines={1}>
                {badgeLabel}
              </Text>
            </View>

            <Pressable
              onPress={handleBookmark}
              style={styles.bookmarkOrb}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              accessibilityRole="button"
              accessibilityLabel={isSaved ? "Ro'yxatdan o'chirish" : "Ro'yxatga saqlash"}
            >
              <Ionicons
                name={isSaved ? 'bookmark' : 'bookmark-outline'}
                size={14}
                color={isSaved ? colors.amber : '#ffffff'}
              />
            </Pressable>
          </View>

          {/* Rating Badge (Bottom-left of the poster, just above the title area) */}
          <View style={styles.ratingPill}>
            <Ionicons name="star" size={11} color="#FFB95F" />
            <Text style={styles.ratingText}>{(movie.rating || 8.8).toFixed(1)}</Text>
          </View>

          {/* Optional Progress Bar */}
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

        {/* 2. Bottom Text & Tags Container (Padding ONLY here, below the image!) */}
        <View style={styles.infoCol}>
          <Text style={styles.movieTitle} numberOfLines={1}>
            {movie.title}
          </Text>

          <View style={styles.metaRow}>
            <Text style={styles.metaYear}>{movie.year}</Text>
            <Text style={styles.metaBullet}>•</Text>
            <Text style={styles.metaGenres} numberOfLines={1}>
              {genreString}
            </Text>
          </View>

          {/* Bottom Tags Row */}
          <View style={styles.bottomTagsRow}>
            <View style={styles.glassTagPill}>
              <Text style={styles.glassTagText}>O'zbekcha</Text>
            </View>
            <View style={styles.glassTagPillSecondary}>
              <Text style={styles.glassTagTextSecondary}>{resolvedFormat}</Text>
            </View>
          </View>
        </View>
      </GlassSurface>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  outerWrapper: {
    marginRight: 12,
  },
  pressed: {
    opacity: 0.88,
    transform: [{ scale: 0.98 }],
  },
  glassContainer: {
    width: '100%',
    borderRadius: radii.card,
    overflow: 'hidden',
  },
  cardContent: {
    padding: 0,
    flexDirection: 'column',
  },
  posterContainer: {
    width: '100%',
    height: 240,
    borderTopLeftRadius: radii.card,
    borderTopRightRadius: radii.card,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#050b16',
  },
  topActionsRow: {
    position: 'absolute',
    top: 10,
    left: 10,
    right: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    zIndex: 10,
  },
  topBadgePill: {
    paddingHorizontal: 8,
    paddingVertical: 2.5,
    borderRadius: 9999,
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.35)',
  },
  topBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#ffffff',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  bookmarkOrb: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.30)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ratingPill: {
    position: 'absolute',
    bottom: 8,
    left: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3.5,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    borderRadius: 9999,
    paddingHorizontal: 8,
    paddingVertical: 2.5,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.22)',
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
    height: 3.5,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    zIndex: 15,
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
  },
  infoCol: {
    flexDirection: 'column',
    gap: 3,
    paddingHorizontal: 12,
    paddingTop: 10,
    paddingBottom: 12,
  },
  movieTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#ffffff',
    letterSpacing: -0.2,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 1,
  },
  metaYear: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.70)',
  },
  metaBullet: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.50)',
  },
  metaGenres: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.70)',
    flex: 1,
  },
  bottomTagsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingTop: 4,
  },
  glassTagPill: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.20)',
    borderRadius: 9999,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  glassTagPillSecondary: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.16)',
    borderRadius: 9999,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  glassTagText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#ffffff',
  },
  glassTagTextSecondary: {
    fontSize: 10,
    fontWeight: '500',
    color: 'rgba(255, 255, 255, 0.85)',
  },
});
