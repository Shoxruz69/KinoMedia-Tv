import React, { useRef, useState, useEffect, useCallback } from 'react';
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
import { wrapCarouselIndex, calculateGestureStep } from './heroCarouselMath';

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

export const CARD_HEIGHT = 298;
export const CARD_SPACING = 10;
export const SNAP_INTERVAL = CARD_HEIGHT + CARD_SPACING; // 308
export const STAGE_HEIGHT = 368; // Leaves 35px top & bottom so ~25px of prev/next posters peek clearly
export const LOOP_MULTIPLIER = 40;

/**
 * CineRama-style Single-Step Vertical Hero Banner
 * PanResponder-controlled 1-slide-per-swipe physics (Zero nested VirtualizedList, zero multi-slide skipping)
 */
export function VerticalHeroBanner({
  slides = DEFAULT_HERO_SLIDES,
  onSelectMovie,
  onSlidePress,
}: Props) {
  const { width: screenWidth } = useWindowDimensions();
  const cardWidth = Math.round(screenWidth * 0.76);
  const total = slides.length;

  const [activeIndex, setActiveIndex] = useState(0);
  const activeIndexRef = useRef(0);
  const dragY = useRef(new Animated.Value(0)).current;
  const isAnimatingRef = useRef(false);
  const isTouchingRef = useRef(false);
  const autoTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const wrapIndex = useCallback(
    (idx: number) => wrapCarouselIndex(idx, total),
    [total]
  );

  const triggerSelect = useCallback(
    (movieId: string) => {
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

  const stepByOne = useCallback(
    (direction: 1 | -1) => {
      if (total <= 1 || isAnimatingRef.current) return;
      isAnimatingRef.current = true;

      // Animate strictly 1 step (-SNAP_INTERVAL for next, +SNAP_INTERVAL for previous)
      Animated.timing(dragY, {
        toValue: -direction * SNAP_INTERVAL,
        duration: 320,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start(({ finished }) => {
        if (finished) {
          const nextIdx = wrapIndex(activeIndexRef.current + direction);
          activeIndexRef.current = nextIdx;
          setActiveIndex(nextIdx);
          dragY.setValue(0);
        }
        isAnimatingRef.current = false;
      });
    },
    [dragY, total, wrapIndex]
  );

  const startAuto = useCallback(() => {
    stopAuto();
    if (total <= 1) return;
    autoTimerRef.current = setInterval(() => {
      if (!isTouchingRef.current && !isAnimatingRef.current) {
        stepByOne(1);
      }
    }, 4000);
  }, [stopAuto, stepByOne, total]);

  useEffect(() => {
    startAuto();
    return () => stopAuto();
  }, [startAuto, stopAuto]);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, gesture) =>
        Math.abs(gesture.dy) > 4 && Math.abs(gesture.dy) > Math.abs(gesture.dx),
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: () => {
        isTouchingRef.current = true;
        stopAuto();
        dragY.stopAnimation();
      },
      onPanResponderMove: (_, gesture) => {
        if (isAnimatingRef.current || total <= 1) return;
        // Clamp finger drag to +-1 card interval so user can never drag across multiple slides at once
        const clamped = Math.max(-SNAP_INTERVAL, Math.min(SNAP_INTERVAL, gesture.dy));
        dragY.setValue(clamped);
      },
      onPanResponderRelease: (_, gesture) => {
        isTouchingRef.current = false;

        // Clean tap -> open movie detail
        if (Math.abs(gesture.dy) < 8 && Math.abs(gesture.dx) < 8) {
          dragY.setValue(0);
          const tappedMovie = slides[activeIndexRef.current];
          if (tappedMovie) {
            triggerSelect(tappedMovie.movieId || tappedMovie.id);
          }
          startAuto();
          return;
        }

        // Fast flick OR drag past 36px -> commit strictly 1 slide step!
        const step = calculateGestureStep(gesture.dy, gesture.vy);
        if (step !== 0) {
          stepByOne(step);
          startAuto();
        } else {
          // Snap back smoothly to current center slide
          isAnimatingRef.current = true;
          Animated.spring(dragY, {
            toValue: 0,
            tension: 120,
            friction: 14,
            useNativeDriver: true,
          }).start(() => {
            isAnimatingRef.current = false;
            startAuto();
          });
        }
      },
      onPanResponderTerminate: () => {
        isTouchingRef.current = false;
        dragY.setValue(0);
        startAuto();
      },
    })
  ).current;

  if (total === 0) return null;

  // Render 5 relative slots (-2, -1, 0, +1, +2) around activeIndex for seamless infinite peeking
  const relativeOffsets = [-2, -1, 0, 1, 2];

  return (
    <View style={[styles.stage, { height: STAGE_HEIGHT }]} {...panResponder.panHandlers}>
      {relativeOffsets.map(rel => {
        const slideIndex = wrapIndex(activeIndex + rel);
        const item = slides[slideIndex]!;
        const baseOffset = rel * SNAP_INTERVAL;

        const translateY = Animated.add(dragY, baseOffset);

        const scale = translateY.interpolate({
          inputRange: [-SNAP_INTERVAL, 0, SNAP_INTERVAL],
          outputRange: [0.9, 1, 0.9],
          extrapolate: 'clamp',
        });

        const opacity = translateY.interpolate({
          inputRange: [
            -SNAP_INTERVAL * 1.5,
            -SNAP_INTERVAL,
            0,
            SNAP_INTERVAL,
            SNAP_INTERVAL * 1.5,
          ],
          outputRange: [0.25, 0.58, 1, 0.58, 0.25],
          extrapolate: 'clamp',
        });

        const rawImage = item.image ?? item.imageSource;
        const imageSrc =
          typeof rawImage === 'string' ? { uri: rawImage } : rawImage;

        return (
          <Animated.View
            key={`slot_${rel}_${item.id}`}
            pointerEvents="none"
            style={[
              styles.cardContainer,
              {
                width: cardWidth,
                height: CARD_HEIGHT,
                transform: [{ translateY }, { scale }],
                opacity,
                zIndex: rel === 0 ? 10 : 5 - Math.abs(rel),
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
    </View>
  );
}

const styles = StyleSheet.create({
  stage: {
    width: '100%',
    backgroundColor: '#080C12',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
    marginBottom: 8,
  },
  cardContainer: {
    position: 'absolute',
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
    justifyContent: 'center',
  },
  title: {
    color: '#FFFFFF',
    fontSize: 21,
    fontWeight: '800',
    letterSpacing: 0.6,
    textAlign: 'center',
    textTransform: 'uppercase',
    textShadowColor: 'rgba(0, 0, 0, 0.9)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 10,
  },
});
