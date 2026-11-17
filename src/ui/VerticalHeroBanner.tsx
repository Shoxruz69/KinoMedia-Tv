import React, { useRef, useEffect, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  Image,
  Animated,
  PanResponder,
  Easing,
  useWindowDimensions,
  StyleSheet,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { localArt } from '../../assets/art';
import { canNavigate } from '../utils/safeNavigation';

export interface HeroMovieSlide {
  id: string;
  movieId?: string;
  title: string;
  image?: string | number | any;
  imageSource?: string | number | any;
}

export const DEFAULT_HERO_SLIDES: HeroMovieSlide[] = [
  {
    id: 'kadr-gladiator2',
    movieId: 'kadr-gladiator2',
    title: 'Gladiator II',
    image: localArt['wallpaper-gladiator'],
    imageSource: localArt['wallpaper-gladiator'],
  },
  {
    id: 'kadr-dune2',
    movieId: 'kadr-dune2',
    title: 'Dune: 2-Qism',
    image: localArt['wallpaper-dune'],
    imageSource: localArt['wallpaper-dune'],
  },
  {
    id: 'kadr-interstellar',
    movieId: 'kadr-interstellar',
    title: 'Interstellar',
    image: localArt['wallpaper-interstellar'],
    imageSource: localArt['wallpaper-interstellar'],
  },
  {
    id: 'kadr-oppenheimer',
    movieId: 'kadr-oppenheimer',
    title: 'Oppenheimer',
    image: localArt['wallpaper-oppenheimer'],
    imageSource: localArt['wallpaper-oppenheimer'],
  },
  {
    id: 'kadr-bladerunner2049',
    movieId: 'kadr-bladerunner2049',
    title: 'Blade Runner 2049',
    image: localArt['wallpaper-bladerunner'],
    imageSource: localArt['wallpaper-bladerunner'],
  },
];

interface Props {
  slides?: HeroMovieSlide[];
  onSelectMovie?: (movieId: string) => void;
  onSlidePress?: (movieId: string) => void;
}

export const CARD_HEIGHT = 296;
export const CARD_SPACING = 12;
export const SNAP_INTERVAL = CARD_HEIGHT + CARD_SPACING; // 308
export const STAGE_HEIGHT = 368; // 36px top & bottom padding -> 24px of prev & next cards ALWAYS peek!
export const LOOP_COPIES = 30;
export const LOOP_MULTIPLIER = 30;

/**
 * CineRama-style Single Continuous Vertical Track Hero Banner
 * Continuous translateY column (Zero position: absolute re-render race condition / snap-back glitch)
 * 24px of neighboring posters ALWAYS peek cleanly at top & bottom.
 */
export function VerticalHeroBanner({
  slides = DEFAULT_HERO_SLIDES,
  onSelectMovie,
  onSlidePress,
}: Props) {
  const { width: screenWidth } = useWindowDimensions();
  const cardWidth = Math.round(screenWidth * 0.76);
  const baseCount = slides.length;

  const trackItems = useMemo(() => {
    if (baseCount === 0) return [];
    const list: Array<HeroMovieSlide & { _uid: string }> = [];
    for (let c = 0; c < LOOP_COPIES; c++) {
      for (let i = 0; i < baseCount; i++) {
        const slide = slides[i];
        if (slide) {
          list.push({
            ...slide,
            _uid: `${slide.id}_${c}_${i}`,
          });
        }
      }
    }
    return list;
  }, [slides, baseCount]);

  const startIndex = useMemo(
    () => (baseCount > 0 ? Math.floor(LOOP_COPIES / 2) * baseCount : 0),
    [baseCount]
  );

  // Continuous track offset: negative values move the track upward
  const currentIndexRef = useRef(startIndex);
  const trackY = useRef(new Animated.Value(-startIndex * SNAP_INTERVAL)).current;
  const isAnimatingRef = useRef(false);
  const isTouchingRef = useRef(false);
  const autoTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (baseCount > 0) {
      currentIndexRef.current = startIndex;
      trackY.setValue(-startIndex * SNAP_INTERVAL);
    }
  }, [baseCount, startIndex, trackY]);

  const triggerSelect = useCallback(
    (movieId: string) => {
      if (!canNavigate(`movie:${movieId}`)) return;
      try {
        void Haptics.selectionAsync();
      } catch {
        // ignore
      }
      if (onSelectMovie) onSelectMovie(movieId);
      else if (onSlidePress) onSlidePress(movieId);
    },
    [onSelectMovie, onSlidePress]
  );

  const stopAuto = useCallback(() => {
    if (autoTimerRef.current) {
      clearInterval(autoTimerRef.current);
      autoTimerRef.current = null;
    }
  }, []);

  const animateToIndex = useCallback(
    (targetIdx: number) => {
      if (baseCount <= 1) return;
      isAnimatingRef.current = true;

      Animated.timing(trackY, {
        toValue: -targetIdx * SNAP_INTERVAL,
        duration: 340,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start(({ finished }) => {
        if (finished) {
          let settled = targetIdx;
          // Silently recenter in middle block only when far from center (zero visual flash)
          const minBound = baseCount * 3;
          const maxBound = trackItems.length - baseCount * 3;
          if (settled < minBound || settled > maxBound) {
            const mod = ((settled % baseCount) + baseCount) % baseCount;
            settled = startIndex + mod;
            trackY.setValue(-settled * SNAP_INTERVAL);
          }
          currentIndexRef.current = settled;
        }
        isAnimatingRef.current = false;
      });
    },
    [baseCount, startIndex, trackItems.length, trackY]
  );

  const startAuto = useCallback(() => {
    stopAuto();
    if (baseCount <= 1) return;
    autoTimerRef.current = setInterval(() => {
      if (!isTouchingRef.current && !isAnimatingRef.current) {
        animateToIndex(currentIndexRef.current + 1);
      }
    }, 4000);
  }, [animateToIndex, baseCount, stopAuto]);

  useEffect(() => {
    startAuto();
    return () => stopAuto();
  }, [startAuto, stopAuto]);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, g) =>
        Math.abs(g.dy) > 4 && Math.abs(g.dy) > Math.abs(g.dx),
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: () => {
        isTouchingRef.current = true;
        stopAuto();
        trackY.stopAnimation();
        isAnimatingRef.current = false;
      },
      onPanResponderMove: (_, g) => {
        if (baseCount <= 1) return;
        const clampedDy = Math.max(-SNAP_INTERVAL, Math.min(SNAP_INTERVAL, g.dy));
        const baseOffset = -currentIndexRef.current * SNAP_INTERVAL;
        trackY.setValue(baseOffset + clampedDy);
      },
      onPanResponderRelease: (_, g) => {
        isTouchingRef.current = false;

        // Clean Tap -> Open Movie Detail
        if (Math.abs(g.dy) < 8 && Math.abs(g.dx) < 8) {
          const activeMovie = trackItems[currentIndexRef.current];
          if (activeMovie) {
            triggerSelect(activeMovie.movieId || activeMovie.id);
          }
          startAuto();
          return;
        }

        // Strictly 1 slide step per swipe (Up -> +1, Down -> -1)
        if (g.dy < -32 || g.vy < -0.25) {
          animateToIndex(currentIndexRef.current + 1);
        } else if (g.dy > 32 || g.vy > 0.25) {
          animateToIndex(currentIndexRef.current - 1);
        } else {
          animateToIndex(currentIndexRef.current);
        }
        startAuto();
      },
      onPanResponderTerminate: () => {
        isTouchingRef.current = false;
        animateToIndex(currentIndexRef.current);
        startAuto();
      },
    })
  ).current;

  if (baseCount === 0) return null;

  const topCenterPad = (STAGE_HEIGHT - CARD_HEIGHT) / 2; // 36px

  return (
    <View style={[styles.stage, { height: STAGE_HEIGHT }]} {...panResponder.panHandlers}>
      <Animated.View
        pointerEvents="none"
        style={[
          styles.track,
          {
            paddingTop: topCenterPad,
            transform: [{ translateY: trackY }],
          },
        ]}
      >
        {trackItems.map((item, index) => {
          // Center offset when this index is active: -index * SNAP_INTERVAL
          const centerY = -index * SNAP_INTERVAL;
          const inputRange = [
            centerY - SNAP_INTERVAL,
            centerY,
            centerY + SNAP_INTERVAL,
          ];

          const scale = trackY.interpolate({
            inputRange,
            outputRange: [0.9, 1, 0.9],
            extrapolate: 'clamp',
          });

          const opacity = trackY.interpolate({
            inputRange,
            outputRange: [0.58, 1, 0.58],
            extrapolate: 'clamp',
          });

          const rawImg = item.image ?? item.imageSource;
          const imageSrc = typeof rawImg === 'string' ? { uri: rawImg } : rawImg;

          return (
            <Animated.View
              key={item._uid}
              style={[
                styles.card,
                {
                  width: cardWidth,
                  height: CARD_HEIGHT,
                  marginBottom: CARD_SPACING,
                  transform: [{ scale }],
                  opacity,
                },
              ]}
            >
              <Image
                source={imageSrc}
                style={styles.poster}
                resizeMode="cover"
              />
              <LinearGradient
                colors={['transparent', 'rgba(8, 12, 18, 0.72)', '#080C12']}
                locations={[0.45, 0.78, 1]}
                style={styles.scrim}
              />
              <View style={styles.titleWrap}>
                <Text style={styles.title} numberOfLines={2}>
                  {item.title.toUpperCase()}
                </Text>
              </View>
            </Animated.View>
          );
        })}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  stage: {
    width: '100%',
    backgroundColor: '#080C12',
    overflow: 'hidden',
    alignItems: 'center',
    marginTop: 2,
    marginBottom: 8,
  },
  track: {
    alignItems: 'center',
  },
  card: {
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: '#131922',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.75,
    shadowRadius: 22,
    elevation: 12,
  },
  poster: {
    width: '100%',
    height: '100%',
  },
  scrim: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 115,
  },
  titleWrap: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 16,
    alignItems: 'center',
  },
  title: {
    color: '#FFFFFF',
    fontSize: 21,
    fontWeight: '800',
    letterSpacing: 0.6,
    textAlign: 'center',
  },
});
