import React, { useState, useRef, useMemo, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  useWindowDimensions,
  StyleSheet,
} from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  cancelAnimation,
  Easing,
  SharedValue,
} from 'react-native-reanimated';
import {
  GestureDetector,
  usePanGesture,
  useTapGesture,
  useExclusiveGestures,
} from 'react-native-gesture-handler';
import { scheduleOnRN } from 'react-native-worklets';

import { localArt } from '../../assets/art';
import { HybridGlassSurface } from './HybridGlassSurface';
import {
  FAN_BANNER_HEIGHT,
  FAN_CARD_TOP,
  FAN_CARD_BOTTOM,
  FAN_CARD_HEIGHT,
  FAN_PIVOT_MULTIPLIER,
  FAN_ROTATION_DEG_PER_CARD,
  FAN_DRAG_WIDTH_RATIO,
  FAN_SNAP_THRESHOLD_CARDS,
  FAN_SNAP_DURATION_MS,
  formatFanDuration,
} from './heroCarouselMath';

export interface FanHeroMovie {
  id: string;
  title: string;
  genres?: string[];
  runtime?: number;
  rating?: number;
  qualityBadge?: string;
  posterBg?: string;
  backdropBg?: string;
  imageSource?: string | number;
}

export interface FanHeroBannerProps {
  movies?: FanHeroMovie[];
  onSelectMovie: (movieId: string) => void;
}

const SNAP_EASING = Easing.out(Easing.cubic);

export const DEFAULT_FAN_HERO_MOVIES: FanHeroMovie[] = [
  {
    id: 'kadr-gladiator2',
    title: 'Gladiator II',
    genres: ['Tarixiy', 'Jangari'],
    runtime: 148,
    rating: 8.9,
    qualityBadge: '4K',
    imageSource: localArt['trailer-gladiator2'],
  },
  {
    id: 'kadr-dune2',
    title: 'Dune: 2-Qism',
    genres: ['Fantastika', 'Drama'],
    runtime: 166,
    rating: 8.8,
    qualityBadge: '4K',
    imageSource: localArt['wallpaper-dune'],
  },
  {
    id: 'kadr-interstellar',
    title: 'Interstellar',
    genres: ['Kosmos', 'Drama'],
    runtime: 169,
    rating: 8.9,
    qualityBadge: '4K',
    posterBg: 'https://image.tmdb.org/t/p/w1280/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg',
  },
  {
    id: 'kadr-bladerunner2049',
    title: 'Blade Runner 2049',
    genres: ['Kiberpank', 'Triller'],
    runtime: 164,
    rating: 8.8,
    qualityBadge: '4K',
    imageSource: localArt['wallpaper-bladerunner'],
  },
  {
    id: 'kadr-oppenheimer',
    title: 'Oppenheimer',
    genres: ['Biografiya', 'Drama'],
    runtime: 180,
    rating: 8.9,
    qualityBadge: '4K',
    imageSource: localArt['wallpaper-oppenheimer'],
  },
];

function resolveLocalFallbackArt(movie: FanHeroMovie) {
  const id = (movie.id || '').toLowerCase();
  const t = (movie.title || '').toLowerCase();
  if (id === 'kadr-gladiator2' || t.includes('gladiator')) {
    return localArt['trailer-gladiator2'];
  }
  if (id === 'kadr-dune2' || t.includes('dune')) {
    return localArt['wallpaper-dune'];
  }
  if (id === 'kadr-bladerunner2049' || t.includes('blade runner')) {
    return localArt['wallpaper-bladerunner'];
  }
  if (id === 'kadr-oppenheimer' || t.includes('oppenheimer')) {
    return localArt['wallpaper-oppenheimer'];
  }
  return localArt['wallpaper-dune'];
}

function resolveCardImageSource(movie: FanHeroMovie, failed: boolean) {
  if (failed) {
    return resolveLocalFallbackArt(movie);
  }
  if (movie.imageSource !== undefined) {
    return typeof movie.imageSource === 'string'
      ? { uri: movie.imageSource }
      : movie.imageSource;
  }
  const remoteUrl = movie.posterBg || movie.backdropBg;
  if (remoteUrl && remoteUrl.startsWith('http')) {
    return { uri: remoteUrl };
  }
  return resolveLocalFallbackArt(movie);
}

interface FanCardItemProps {
  movie: FanHeroMovie;
  index: number;
  count: number;
  cardHeight: number;
  pos: SharedValue<number>;
}

/**
 * Single playing-card item inside the Fan carousel.
 * All rotation, cross-platform pivotY (1.2 * cardHeight), stacking zIndex/elevation,
 * opacity, and active cyan border run 100% on the UI thread via Reanimated.
 */
const FanCardItem = React.memo(function FanCardItem({
  movie,
  index,
  count,
  cardHeight,
  pos,
}: FanCardItemProps) {
  const [imageFailed, setImageFailed] = useState(false);

  const imageSource = useMemo(
    () => resolveCardImageSource(movie, imageFailed),
    [movie, imageFailed]
  );

  const metaPillLabel = useMemo(() => {
    const primaryGenre = movie.genres && movie.genres.length > 0 ? movie.genres[0] : 'Kino';
    return `${primaryGenre} • ${formatFanDuration(movie.runtime)}`;
  }, [movie.genres, movie.runtime]);

  const pivotY = cardHeight * FAN_PIVOT_MULTIPLIER;

  const animatedCardStyle = useAnimatedStyle(() => {
    let d = 0;
    if (count > 1) {
      const half = count / 2;
      d = (((index - pos.value) % count) + count) % count;
      if (d > half) {
        d -= count;
      }
    }

    const absD = Math.abs(d);
    const angle = d * FAN_ROTATION_DEG_PER_CARD;
    const zIndex = 100 - Math.round(absD * 10);
    const elevation = Math.max(0, 20 - Math.round(absD * 6));
    const isFront = absD < 0.35;

    let opacity = 1;
    if (absD > 2.6) {
      opacity = 0;
    } else if (absD > 2.15) {
      opacity = Math.max(0, 1 - (absD - 2.15) / 0.45) * 0.76;
    } else {
      opacity = Math.max(0.76, 1 - absD * 0.11);
    }

    return {
      zIndex,
      elevation,
      opacity,
      borderWidth: isFront ? 1.5 : 1,
      borderColor: isFront ? '#85CED1' : 'rgba(107, 31, 46, 0.35)',
      transform: [
        { translateY: pivotY },
        { rotate: `${angle}deg` },
        { translateY: -pivotY },
      ],
    };
  }, [index, count, pivotY]);

  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.fanCard, animatedCardStyle]}
    >
      <Image
        source={imageSource}
        style={StyleSheet.absoluteFill}
        contentFit="cover"
        cachePolicy="memory-disk"
        priority="high"
        onError={() => setImageFailed(true)}
      />

      {/* Smooth Editorial Burgundy Bottom Gradient Scrim */}
      <LinearGradient
        colors={['transparent', 'rgba(84, 22, 34, 0.38)', 'rgba(36, 11, 17, 0.92)']}
        locations={[0, 0.48, 1]}
        style={StyleSheet.absoluteFill}
      />

      {/* Zone 2: Top-Right Compact Hybrid Glass Rating / 4K Badge (solid burgundy pill on Android for 60 FPS) */}
      <View style={styles.topBadgesRow}>
        <HybridGlassSurface
          zone="badge"
          intensity={18}
          borderRadius={999}
          borderColor="rgba(133, 206, 209, 0.42)"
          tintColor="rgba(107, 31, 46, 0.72)"
          fallbackColor="rgba(84, 22, 34, 0.88)"
          contentStyle={styles.topBadgeContent}
        >
          <Ionicons name="star" size={10} color="#F5B041" />
          <Text style={styles.topBadgeText}>
            {(movie.rating || 8.8).toFixed(1)}
          </Text>
          <Text style={styles.topBadgeDivider}>•</Text>
          <Text style={styles.topBadgeQuality}>{movie.qualityBadge || '4K'}</Text>
        </HybridGlassSurface>
      </View>

      {/* Bottom-Left Bold Ivory Title + Zone 2 Compact Hybrid Glass Genre/Duration Pill */}
      <View style={styles.cardFooter}>
        <Text style={styles.cardTitle} numberOfLines={2}>
          {movie.title}
        </Text>
        <HybridGlassSurface
          zone="badge"
          intensity={18}
          borderRadius={999}
          borderColor="rgba(133, 206, 209, 0.42)"
          tintColor="rgba(107, 31, 46, 0.72)"
          fallbackColor="rgba(84, 22, 34, 0.88)"
          style={styles.hybridMetaPill}
          contentStyle={styles.hybridMetaPillContent}
        >
          <Text style={styles.matteMetaText} numberOfLines={1}>
            {metaPillLabel}
          </Text>
        </HybridGlassSurface>
      </View>
    </Animated.View>
  );
});

/**
 * 60 FPS Interactive "Fan" (Playing-Cards) Hero Banner Carousel
 * - Editorial Magazine (#E6DCCB canvas, #6B1F2E burgundy cards, #85CED1 aqua accent)
 * - Infinitely wrapping playing-card arc (17deg/card, 170% vertical pivot via translateY/rotate/-translateY)
 * - 1:1 natural UI-thread pan physics (75% banner width = 1.0 card; > 0.15 card threshold; 280ms ease-out snap)
 * - Tap (< 8px movement) opens front movie detail (/movie/[id]); no autoplay
 */
export const FanHeroBanner = React.memo(function FanHeroBanner({
  movies,
  onSelectMovie,
}: FanHeroBannerProps) {
  const { width: screenWidth } = useWindowDimensions();
  const fallbackBannerWidth = Math.max(260, Math.round(screenWidth));
  const [measuredWidth, setMeasuredWidth] = useState(fallbackBannerWidth);

  const items = useMemo(() => {
    const source = movies !== undefined ? movies : DEFAULT_FAN_HERO_MOVIES;
    const seen = new Set<string>();
    const deduped: FanHeroMovie[] = [];
    for (const item of source) {
      if (item && item.id && !seen.has(item.id)) {
        seen.add(item.id);
        deduped.push(item);
      }
    }
    return deduped;
  }, [movies]);

  const count = items.length;
  const itemsRef = useRef<FanHeroMovie[]>(items);
  itemsRef.current = items;
  const lastTapAtRef = useRef(0);

  const pos = useSharedValue(0);
  const startPos = useSharedValue(0);
  const didSnap = useSharedValue(true);
  const bannerWidthSV = useSharedValue(fallbackBannerWidth);

  useEffect(() => {
    bannerWidthSV.value = measuredWidth > 0 ? measuredWidth : fallbackBannerWidth;
  }, [measuredWidth, fallbackBannerWidth, bannerWidthSV]);

  useEffect(() => {
    if (count <= 1) {
      pos.value = 0;
      startPos.value = 0;
      didSnap.value = true;
    }
  }, [count, pos, startPos, didSnap]);

  const handleOpenFrontIndex = useCallback(
    (wrappedIndex: number) => {
      const now = Date.now();
      if (now - lastTapAtRef.current < 450) return;
      lastTapAtRef.current = now;
      const list = itemsRef.current;
      const target = list[wrappedIndex];
      if (target?.id) {
        onSelectMovie(target.id);
      }
    },
    [onSelectMovie]
  );

  const panGesture = usePanGesture({
    enabled: count > 1,
    activeOffsetX: [-12, 12],
    failOffsetY: [-10, 10],
    onActivate: () => {
      'worklet';
      cancelAnimation(pos);
      startPos.value = pos.value;
      didSnap.value = false;
    },
    onUpdate: event => {
      'worklet';
      const dragUnit = Math.max(1, bannerWidthSV.value * FAN_DRAG_WIDTH_RATIO);
      // Drag Left (translationX < 0) -> pos increases -> Next card (+1)
      // Drag Right (translationX > 0) -> pos decreases -> Previous card (-1)
      pos.value = startPos.value - event.translationX / dragUnit;
    },
    onDeactivate: () => {
      'worklet';
      if (didSnap.value) return;
      didSnap.value = true;

      const base = Math.round(startPos.value);
      const delta = pos.value - base;
      let target = base;
      if (Math.abs(delta) > FAN_SNAP_THRESHOLD_CARDS) {
        if (Math.abs(delta) < 1) {
          target = delta > 0 ? base + 1 : base - 1;
        } else {
          target = Math.round(pos.value);
        }
      }

      pos.value = withTiming(target, {
        duration: FAN_SNAP_DURATION_MS,
        easing: SNAP_EASING,
      });
    },
    onFinalize: () => {
      'worklet';
      if (!didSnap.value) {
        didSnap.value = true;
        pos.value = withTiming(Math.round(pos.value), {
          duration: FAN_SNAP_DURATION_MS,
          easing: SNAP_EASING,
        });
      }
    },
  });

  const tapGesture = useTapGesture({
    enabled: count > 0,
    maxDistance: 8,
    onActivate: () => {
      'worklet';
      if (count <= 0) return;
      const snapped = Math.round(pos.value);
      const wrapped = ((snapped % count) + count) % count;
      scheduleOnRN(handleOpenFrontIndex, wrapped);
    },
  });

  const composedGesture = useExclusiveGestures(panGesture, tapGesture);

  if (count === 0) return null;

  return (
    <View style={styles.outerWrap}>
      <GestureDetector gesture={composedGesture}>
        <View
          style={styles.bannerContainer}
          onLayout={e => {
            const w = Math.round(e.nativeEvent.layout.width);
            if (w > 0 && w !== measuredWidth) {
              setMeasuredWidth(w);
            }
          }}
          accessibilityRole="adjustable"
          accessibilityLabel="Tavsiya etilgan filmlar karuseli"
        >
          {items.map((movie, index) => (
            <FanCardItem
              key={movie.id}
              movie={movie}
              index={index}
              count={count}
              cardHeight={FAN_CARD_HEIGHT}
              pos={pos}
            />
          ))}
        </View>
      </GestureDetector>
    </View>
  );
});

export default FanHeroBanner;

const styles = StyleSheet.create({
  outerWrap: {
    width: '100%',
    marginHorizontal: 0,
    paddingTop: 4,
    paddingBottom: 24,
    marginBottom: 6,
    overflow: 'visible',
  },
  bannerContainer: {
    width: '100%',
    height: FAN_BANNER_HEIGHT,
    overflow: 'visible',
    position: 'relative',
  },
  fanCard: {
    position: 'absolute',
    top: FAN_CARD_TOP,
    bottom: FAN_CARD_BOTTOM,
    left: '24%',
    right: '24%',
    borderRadius: 22,
    overflow: 'hidden',
    backgroundColor: '#6B1F2E',
    shadowColor: '#240B11',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.42,
    shadowRadius: 16,
  },
  topBadgesRow: {
    position: 'absolute',
    top: 10,
    right: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  topBadgeContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3.5,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  topBadgeText: {
    color: '#F6EFE4',
    fontSize: 10,
    fontWeight: '800',
  },
  topBadgeDivider: {
    color: 'rgba(230, 220, 203, 0.55)',
    fontSize: 9,
  },
  topBadgeQuality: {
    color: '#85CED1',
    fontSize: 9.5,
    fontWeight: '800',
  },
  cardFooter: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 12,
    paddingBottom: 12,
    alignItems: 'flex-start',
  },
  cardTitle: {
    color: '#F6EFE4',
    fontSize: 15,
    fontWeight: '800',
    lineHeight: 19,
    letterSpacing: 0.1,
  },
  hybridMetaPill: {
    marginTop: 6,
    alignSelf: 'flex-start',
  },
  hybridMetaPillContent: {
    paddingHorizontal: 9,
    paddingVertical: 3,
  },
  matteMetaText: {
    color: '#E6DCCB',
    fontSize: 10.5,
    fontWeight: '700',
  },
});
