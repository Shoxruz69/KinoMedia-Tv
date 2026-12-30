import React, { useState, useRef, useMemo, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  useWindowDimensions,
  StyleSheet,
} from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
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
  ACCORDION_BANNER_HEIGHT,
  ACCORDION_CARD_GAP,
  ACCORDION_CARD_RADIUS,
  ACCORDION_MAX_ITEMS,
  ACCORDION_DRAG_WIDTH_RATIO,
  ACCORDION_SNAP_THRESHOLD_CARDS,
  ACCORDION_SNAP_DURATION_MS,
  computeAccordionDimensions,
  formatFanDuration,
} from './heroCarouselMath';

export interface AccordionHeroMovie {
  id: string;
  title: string;
  genres?: string[];
  runtime?: number;
  posterBg?: string;
  backdropBg?: string;
  imageSource?: string | number;
}

export interface AccordionHeroBannerProps {
  movies?: AccordionHeroMovie[];
  onSelectMovie: (movieId: string) => void;
  /** Show crisp 1-5 rank badges on every card (used by TOP-10 hafta). */
  showRankBadges?: boolean;
}

const HORIZONTAL_PADDING = 14;
const RANK_BADGE_SIZE = 22;
const SNAP_EASING = Easing.out(Easing.cubic);

export const DEFAULT_ACCORDION_HERO_MOVIES: AccordionHeroMovie[] = [
  {
    id: 'kadr-gladiator2',
    title: 'Gladiator II',
    genres: ['Tarixiy', 'Jangari'],
    runtime: 148,
    imageSource: localArt['trailer-gladiator2'],
  },
  {
    id: 'kadr-dune2',
    title: 'Dune: 2-Qism',
    genres: ['Fantastika', 'Drama'],
    runtime: 166,
    imageSource: localArt['wallpaper-dune'],
  },
  {
    id: 'kadr-interstellar',
    title: 'Interstellar',
    genres: ['Kosmos', 'Drama'],
    runtime: 169,
    posterBg: 'https://image.tmdb.org/t/p/w1280/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg',
  },
  {
    id: 'kadr-bladerunner2049',
    title: 'Blade Runner 2049',
    genres: ['Kiberpank', 'Triller'],
    runtime: 164,
    imageSource: localArt['wallpaper-bladerunner'],
  },
  {
    id: 'kadr-oppenheimer',
    title: 'Oppenheimer',
    genres: ['Biografiya', 'Drama'],
    runtime: 180,
    imageSource: localArt['wallpaper-oppenheimer'],
  },
];

function resolveLocalFallbackArt(movie: AccordionHeroMovie) {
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

function resolveCardImageSource(movie: AccordionHeroMovie, failed: boolean) {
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

interface AccordionCardItemProps {
  movie: AccordionHeroMovie;
  index: number;
  activeWidth: number;
  narrowWidth: number;
  showRankBadges: boolean;
  position: SharedValue<number>;
}

/**
 * Single Accordion card running width, border highlight, rank badge offset, and title/pill opacity
 * strictly on the Reanimated UI thread at 60 FPS (zero React re-renders during drag/snap/tap).
 * Uses a fixed-width centered cover image inside the clipped card so textures never rescale mid-swipe.
 */
const AccordionCardItem = React.memo(function AccordionCardItem({
  movie,
  index,
  activeWidth,
  narrowWidth,
  showRankBadges,
  position,
}: AccordionCardItemProps) {
  const [imageFailed, setImageFailed] = useState(false);

  const imageSource = useMemo(
    () => resolveCardImageSource(movie, imageFailed),
    [movie, imageFailed]
  );

  const metaPillLabel = useMemo(() => {
    const primaryGenre =
      movie.genres && movie.genres.length > 0 ? movie.genres[0] : 'Kino';
    return `${primaryGenre} • ${formatFanDuration(movie.runtime)}`;
  }, [movie.genres, movie.runtime]);

  const collapsedRankLeft = Math.min(
    10,
    Math.max(2, (narrowWidth - RANK_BADGE_SIZE) / 2)
  );
  const imageWidth = Math.ceil(activeWidth) + 2;

  const animatedCardStyle = useAnimatedStyle(() => {
    const dist = Math.abs(index - position.value);
    const t = Math.max(0, 1 - dist);
    const width = narrowWidth + (activeWidth - narrowWidth) * t;
    const isFront = dist < 0.35;

    return {
      width,
      borderWidth: isFront ? 1.5 : 1,
      borderColor: isFront ? '#85CED1' : 'rgba(107, 31, 46, 0.28)',
    };
  }, [index, activeWidth, narrowWidth]);

  const animatedContentStyle = useAnimatedStyle(() => {
    const dist = Math.abs(index - position.value);
    const opacity = Math.max(0, 1 - dist * 2);
    return {
      opacity,
    };
  }, [index]);

  const animatedRankStyle = useAnimatedStyle(() => {
    const dist = Math.abs(index - position.value);
    const t = Math.max(0, 1 - dist);
    const isFront = dist < 0.35;
    return {
      left: collapsedRankLeft + (10 - collapsedRankLeft) * t,
      borderColor: isFront ? '#85CED1' : 'rgba(133, 206, 209, 0.55)',
    };
  }, [index, collapsedRankLeft]);

  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.card, animatedCardStyle]}
    >
      {/* Full-Bleed Fixed-Width Centered Poster (zero texture rescaling during width animation) */}
      <Image
        source={imageSource}
        style={{ width: imageWidth, height: ACCORDION_BANNER_HEIGHT }}
        contentFit="cover"
        contentPosition="center"
        cachePolicy="memory-disk"
        priority="high"
        onError={() => setImageFailed(true)}
      />

      {/* Smooth Editorial Burgundy Bottom Gradient for Crisp Readability */}
      <LinearGradient
        colors={['rgba(84, 22, 34, 0.14)', 'rgba(84, 22, 34, 0.36)', 'rgba(36, 11, 17, 0.94)']}
        locations={[0, 0.48, 1]}
        style={StyleSheet.absoluteFill}
      />

      {/* Crisp Rank Number Pill (1-5) — readable both on narrow strips and expanded active card */}
      {showRankBadges && (
        <Animated.View style={[styles.rankBadge, animatedRankStyle]}>
          <Text style={styles.rankBadgeText}>{index + 1}</Text>
        </Animated.View>
      )}

      {/* Active-Only Bottom-Left Title + Genre/Duration Pill (solid translucent burgundy on Android) */}
      <Animated.View
        style={[
          styles.cardFooter,
          { width: Math.max(120, activeWidth) },
          animatedContentStyle,
        ]}
      >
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
          style={styles.metaPill}
          contentStyle={styles.metaPillContent}
        >
          <Text style={styles.metaPillText} numberOfLines={1}>
            {metaPillLabel}
          </Text>
        </HybridGlassSurface>
      </Animated.View>
    </Animated.View>
  );
});

/**
 * 60 FPS Reusable "Accordion" Hero Banner Carousel
 * - Up to 5 movies side by side (6px gap), height 184, borderRadius 18, warm oat cream #E6DCCB background
 * - Active card ~58% width; remaining narrow strips share leftover width equally
 * - Pure UI-thread Reanimated width, rank & opacity interpolation (zero JS re-renders on drag/tap)
 * - Fast 190ms cubic ease-out snap (clamped 0..n-1, no looping, no bounce)
 * - Dragging 40% of banner width moves 1 card; tap narrow strip to expand; tap active card to open /movie/[id]
 * - Vertical scroll safe (activeOffsetX [-12, 12], failOffsetY [-10, 10]), no autoplay
 */
export const AccordionHeroBanner = React.memo(function AccordionHeroBanner({
  movies,
  onSelectMovie,
  showRankBadges = false,
}: AccordionHeroBannerProps) {
  const { width: screenWidth } = useWindowDimensions();
  const fallbackBannerWidth = Math.max(
    240,
    Math.round(screenWidth - HORIZONTAL_PADDING * 2)
  );
  const [measuredWidth, setMeasuredWidth] = useState(fallbackBannerWidth);

  const items = useMemo(() => {
    const source = movies !== undefined ? movies : DEFAULT_ACCORDION_HERO_MOVIES;
    const seen = new Set<string>();
    const deduped: AccordionHeroMovie[] = [];
    for (const item of source) {
      if (item && item.id && !seen.has(item.id)) {
        seen.add(item.id);
        deduped.push(item);
        if (deduped.length >= ACCORDION_MAX_ITEMS) break;
      }
    }
    return deduped;
  }, [movies]);

  const count = items.length;
  const itemsRef = useRef<AccordionHeroMovie[]>(items);
  itemsRef.current = items;
  const lastTapAtRef = useRef(0);

  const bannerWidth = measuredWidth > 0 ? measuredWidth : fallbackBannerWidth;
  const dims = useMemo(
    () => computeAccordionDimensions(bannerWidth, count, ACCORDION_CARD_GAP),
    [bannerWidth, count]
  );

  const position = useSharedValue(0);
  const startPos = useSharedValue(0);
  const didSnap = useSharedValue(true);
  const bannerWidthSV = useSharedValue(bannerWidth);
  const activeWidthSV = useSharedValue(dims.activeWidth);
  const narrowWidthSV = useSharedValue(dims.narrowWidth);

  useEffect(() => {
    bannerWidthSV.value = bannerWidth;
    activeWidthSV.value = dims.activeWidth;
    narrowWidthSV.value = dims.narrowWidth;
  }, [bannerWidth, dims.activeWidth, dims.narrowWidth, bannerWidthSV, activeWidthSV, narrowWidthSV]);

  useEffect(() => {
    if (count <= 0) return;
    const maxIdx = Math.max(0, count - 1);
    if (count === 1) {
      position.value = 0;
      startPos.value = 0;
      didSnap.value = true;
    } else if (position.value > maxIdx) {
      position.value = maxIdx;
      startPos.value = maxIdx;
      didSnap.value = true;
    }
  }, [count, position, startPos, didSnap]);

  const handleOpenMovieByIndex = useCallback(
    (idx: number) => {
      const now = Date.now();
      if (now - lastTapAtRef.current < 450) return;
      lastTapAtRef.current = now;
      const target = itemsRef.current[idx];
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
      cancelAnimation(position);
      startPos.value = position.value;
      didSnap.value = false;
    },
    onUpdate: event => {
      'worklet';
      const maxIdx = Math.max(0, count - 1);
      const dragUnit = Math.max(1, bannerWidthSV.value * ACCORDION_DRAG_WIDTH_RATIO);
      // Drag Left (translationX < 0) -> Next card (+1), clamped [0, n - 1]
      const raw = startPos.value - event.translationX / dragUnit;
      position.value = Math.max(0, Math.min(maxIdx, raw));
    },
    onDeactivate: () => {
      'worklet';
      if (didSnap.value) return;
      didSnap.value = true;

      const maxIdx = Math.max(0, count - 1);
      const base = Math.max(0, Math.min(maxIdx, Math.round(startPos.value)));
      const delta = position.value - base;
      let target = base;
      if (Math.abs(delta) > ACCORDION_SNAP_THRESHOLD_CARDS) {
        if (Math.abs(delta) < 1) {
          target = delta > 0 ? base + 1 : base - 1;
        } else {
          target = Math.round(position.value);
        }
      }
      target = Math.max(0, Math.min(maxIdx, target));

      position.value = withTiming(target, {
        duration: ACCORDION_SNAP_DURATION_MS,
        easing: SNAP_EASING,
      });
    },
    onFinalize: () => {
      'worklet';
      if (!didSnap.value) {
        didSnap.value = true;
        const maxIdx = Math.max(0, count - 1);
        const target = Math.max(0, Math.min(maxIdx, Math.round(position.value)));
        position.value = withTiming(target, {
          duration: ACCORDION_SNAP_DURATION_MS,
          easing: SNAP_EASING,
        });
      }
    },
  });

  const tapGesture = useTapGesture({
    enabled: count > 0,
    maxDistance: 8,
    onActivate: event => {
      'worklet';
      if (count <= 0) return;

      const curPos = position.value;
      const curActive = Math.max(0, Math.min(count - 1, Math.round(curPos)));
      const aw = activeWidthSV.value;
      const nw = narrowWidthSV.value;

      // Exact hit-test of tapped card index at live float position
      let tappedIdx = count - 1;
      let cursor = 0;
      for (let i = 0; i < count; i++) {
        const dist = Math.abs(i - curPos);
        const t = Math.max(0, 1 - dist);
        const w = nw + (aw - nw) * t;
        if (event.x <= cursor + w + ACCORDION_CARD_GAP / 2 || i === count - 1) {
          tappedIdx = i;
          break;
        }
        cursor += w + ACCORDION_CARD_GAP;
      }

      if (tappedIdx === curActive) {
        scheduleOnRN(handleOpenMovieByIndex, tappedIdx);
      } else {
        cancelAnimation(position);
        position.value = withTiming(tappedIdx, {
          duration: ACCORDION_SNAP_DURATION_MS,
          easing: SNAP_EASING,
        });
      }
    },
  });

  const composedGesture = useExclusiveGestures(panGesture, tapGesture);

  if (count === 0) return null;

  return (
    <View style={styles.outerWrap}>
      <GestureDetector gesture={composedGesture}>
        <View
          style={styles.rowContainer}
          onLayout={e => {
            const w = Math.round(e.nativeEvent.layout.width);
            if (w > 0 && w !== measuredWidth) {
              setMeasuredWidth(w);
            }
          }}
          accessibilityRole="adjustable"
          accessibilityLabel="Tavsiya etilgan filmlar akkordeon karuseli"
        >
          {items.map((movie, index) => (
            <AccordionCardItem
              key={movie.id}
              movie={movie}
              index={index}
              activeWidth={dims.activeWidth}
              narrowWidth={dims.narrowWidth}
              showRankBadges={showRankBadges}
              position={position}
            />
          ))}
        </View>
      </GestureDetector>
    </View>
  );
});

export default AccordionHeroBanner;

const styles = StyleSheet.create({
  outerWrap: {
    width: '100%',
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingTop: 2,
    paddingBottom: 4,
    backgroundColor: 'transparent',
  },
  rowContainer: {
    width: '100%',
    height: ACCORDION_BANNER_HEIGHT,
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: ACCORDION_CARD_GAP,
    overflow: 'hidden',
    backgroundColor: 'transparent',
  },
  card: {
    height: ACCORDION_BANNER_HEIGHT,
    borderRadius: ACCORDION_CARD_RADIUS,
    overflow: 'hidden',
    backgroundColor: '#6B1F2E',
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rankBadge: {
    position: 'absolute',
    top: 8,
    width: RANK_BADGE_SIZE,
    height: RANK_BADGE_SIZE,
    borderRadius: RANK_BADGE_SIZE / 2,
    backgroundColor: 'rgba(84, 22, 34, 0.92)',
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 6,
  },
  rankBadgeText: {
    color: '#85CED1',
    fontSize: 11.5,
    fontWeight: '900',
    includeFontPadding: false,
    textAlign: 'center',
  },
  cardFooter: {
    position: 'absolute',
    left: 0,
    bottom: 0,
    paddingHorizontal: 11,
    paddingBottom: 11,
    alignItems: 'flex-start',
  },
  cardTitle: {
    color: '#F6EFE4',
    fontSize: 15,
    fontWeight: '800',
    lineHeight: 19,
    letterSpacing: 0.1,
  },
  metaPill: {
    marginTop: 5,
    alignSelf: 'flex-start',
  },
  metaPillContent: {
    paddingHorizontal: 8.5,
    paddingVertical: 3,
  },
  metaPillText: {
    color: '#E6DCCB',
    fontSize: 10.5,
    fontWeight: '700',
  },
});
