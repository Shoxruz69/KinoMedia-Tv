import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  Pressable,
  AccessibilityInfo,
} from 'react-native';
import { Image } from 'expo-image';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
  runOnJS,
} from 'react-native-reanimated';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { localArt } from '../../assets/art';
import { spacing } from '../theme/tokens';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CAROUSEL_WIDTH = SCREEN_WIDTH; // 100% full-width edge-to-edge
const CAROUSEL_HEIGHT = 240;
const HALF_WIDTH = CAROUSEL_WIDTH / 2;

export interface HeroSlideItem {
  id: string;
  movieId: string;
  title: string;
  imageSource: any;
  year?: number;
  genre?: string;
  duration?: string;
  imdbRating?: string;
  kadrScore?: string;
  description?: string;
  tag?: string;
  tagColor?: 'cyan' | 'amber';
}

const DEFAULT_SLIDES: HeroSlideItem[] = [
  {
    id: 's1',
    movieId: 'kadr-gladiator2',
    title: 'GLADIATOR II',
    imageSource: localArt['wallpaper-gladiator'],
  },
  {
    id: 's2',
    movieId: 'kadr-dune2',
    title: 'DUNE: 2-QISM',
    imageSource: localArt['wallpaper-dune'],
  },
  {
    id: 's3',
    movieId: 'kadr-interstellar',
    title: 'INTERSTELLAR',
    imageSource: localArt['wallpaper-interstellar'],
  },
  {
    id: 's4',
    movieId: 'kadr-oppenheimer',
    title: 'OPPENHEIMER',
    imageSource: localArt['wallpaper-oppenheimer'],
  },
  {
    id: 's5',
    movieId: 'kadr-bladerunner2049',
    title: 'BLADE RUNNER 2049',
    imageSource: localArt['wallpaper-bladerunner'],
  },
];

interface HeroCarouselProps {
  slides?: HeroSlideItem[];
  onSlidePress?: (movieId: string) => void;
}

export function HeroCarousel({
  slides = DEFAULT_SLIDES,
  onSlidePress,
}: HeroCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [nextIndex, setNextIndex] = useState(1);
  const [isTurning, setIsTurning] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);

  const progress = useSharedValue(0);
  const flipDir = useSharedValue(1); // 1 = forward (left swipe), -1 = backward (right swipe)
  const breathScale = useSharedValue(1);

  const touchPauseRef = useRef(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const nextIndexRef = useRef(1);
  const total = slides.length;

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduceMotion);
  }, []);

  // Subtle breathing zoom on stationary active page
  const startBreath = useCallback(() => {
    if (reduceMotion) {
      breathScale.value = 1;
      return;
    }
    breathScale.value = 1;
    breathScale.value = withTiming(1.045, {
      duration: 5000,
      easing: Easing.out(Easing.quad),
    });
  }, [breathScale, reduceMotion]);

  useEffect(() => {
    startBreath();
  }, [currentIndex, startBreath]);

  const finalizePage = useCallback(
    (incoming: number) => {
      setCurrentIndex(incoming);
      progress.value = 0;
      setIsTurning(false);
      touchPauseRef.current = false;
    },
    [progress]
  );

  const flipToPage = useCallback(
    (targetNext?: number, direction = 1) => {
      if (isTurning) return;
      const incoming =
        targetNext !== undefined
          ? targetNext
          : (currentIndex + direction + total) % total;

      setNextIndex(incoming);
      nextIndexRef.current = incoming;
      setIsTurning(true);
      flipDir.value = direction;

      if (reduceMotion) {
        finalizePage(incoming);
        return;
      }

      // Smooth book page-turn deceleration curve
      const easing = Easing.bezier(0.22, 1, 0.36, 1);
      progress.value = withTiming(
        1,
        { duration: 640, easing },
        finished => {
          if (finished) {
            runOnJS(finalizePage)(incoming);
          }
        }
      );
    },
    [currentIndex, finalizePage, isTurning, progress, reduceMotion, flipDir, total]
  );

  // Auto-advance every 4.5 seconds
  useEffect(() => {
    if (reduceMotion) return;

    const runTimer = () => {
      timerRef.current = setTimeout(() => {
        if (!touchPauseRef.current && !isTurning) {
          flipToPage();
        }
        runTimer();
      }, 4500);
    };

    runTimer();

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [flipToPage, isTurning, reduceMotion]);

  const handlePagePress = useCallback(
    (movieId: string) => {
      try {
        void Haptics.selectionAsync();
      } catch {
        // fallback
      }
      onSlidePress?.(movieId);
    },
    [onSlidePress]
  );

  // Interactive 1:1 Finger-Drag 3D Page Turning
  const panGesture = Gesture.Pan()
    .activeOffsetX([-10, 10])
    .failOffsetY([-10, 10])
    .onBegin(() => {
      touchPauseRef.current = true;
    })
    .onUpdate(e => {
      if (isTurning) return;
      const width = CAROUSEL_WIDTH;
      const deltaX = e.translationX;
      const dir = deltaX < 0 ? 1 : -1;
      const target = (currentIndex + dir + total) % total;

      if (nextIndexRef.current !== target) {
        nextIndexRef.current = target;
        runOnJS(setNextIndex)(target);
      }
      flipDir.value = dir;
      const p = Math.min(Math.abs(deltaX) / width, 1);
      progress.value = p;
    })
    .onEnd(e => {
      touchPauseRef.current = true;
      setTimeout(() => {
        touchPauseRef.current = false;
      }, 4500);

      const deltaX = e.translationX;
      const vx = e.velocityX;

      if (Math.abs(deltaX) < 6 && Math.abs(e.translationY) < 6) {
        // Tap -> Open Movie Detail Screen
        const currentMovieId = slides[currentIndex]?.movieId || '';
        if (currentMovieId) {
          runOnJS(handlePagePress)(currentMovieId);
        }
        return;
      }

      const width = CAROUSEL_WIDTH;
      if (Math.abs(deltaX) > width * 0.16 || Math.abs(vx) > 300) {
        const dir = deltaX < 0 || vx < -300 ? 1 : -1;
        const target = (currentIndex + dir + total) % total;
        flipDir.value = dir;
        runOnJS(flipToPage)(target, dir);
      } else {
        // Snap back flat
        const curve = Easing.bezier(0.22, 1, 0.36, 1);
        progress.value = withTiming(0, { duration: 320, easing: curve }, () => {
          touchPauseRef.current = false;
        });
      }
    });

  // Reanimated 3D Book Page-Flip Physics
  // Current Page Style (Folds left around left spine on forward flip)
  const currentPageStyle = useAnimatedStyle(() => {
    const p = progress.value;
    const dir = flipDir.value;

    if (dir > 0) {
      // Forward: Current page folds left around spine: rotateY 0 -> -108deg
      const angle = -p * 108;
      const isPastFold = angle <= -90;
      return {
        zIndex: 20,
        opacity: isPastFold ? 0 : 1,
        transform: [
          { perspective: 1400 },
          { translateX: -HALF_WIDTH },
          { rotateY: `${angle}deg` },
          { translateX: HALF_WIDTH },
          { scale: 1 },
        ],
      };
    }

    // Backward: Current page stays underneath and recedes subtly: scale 1 -> 0.985
    const scale = 1 - p * 0.015;
    return {
      zIndex: 10,
      opacity: 1,
      transform: [
        { perspective: 1400 },
        { scale },
      ],
    };
  });

  // Next / Target Page Style (Underneath on forward flip, unfolds from spine on backward flip)
  const nextPageStyle = useAnimatedStyle(() => {
    const p = progress.value;
    const dir = flipDir.value;

    if (dir > 0) {
      // Forward: Next page waits flat underneath: scale 0.985 -> 1.0
      const scale = 0.985 + p * 0.015;
      return {
        zIndex: 10,
        opacity: 1,
        transform: [
          { perspective: 1400 },
          { scale },
        ],
      };
    }

    // Backward: Previous page unfolds from left spine: rotateY -108deg -> 0deg
    const angle = -108 * (1 - p);
    const isPastFold = angle <= -90;
    return {
      zIndex: 20,
      opacity: isPastFold ? 0 : 1,
      transform: [
        { perspective: 1400 },
        { translateX: -HALF_WIDTH },
        { rotateY: `${angle}deg` },
        { translateX: HALF_WIDTH },
        { scale: 1 },
      ],
    };
  });

  // Page Crease & Fold Shading for Current Page
  const currentShadeStyle = useAnimatedStyle(() => {
    const p = progress.value;
    const dir = flipDir.value;
    return {
      opacity: dir > 0 ? p * 0.85 : p * 0.55,
    };
  });

  // Page Crease & Fold Shading for Next Page
  const nextShadeStyle = useAnimatedStyle(() => {
    const p = progress.value;
    const dir = flipDir.value;
    return {
      opacity: dir > 0 ? 0.65 * (1 - p) : 0.85 * (1 - p),
    };
  });

  // Stationary Active Slide Artwork Breathing Scale
  const activeImageStyle = useAnimatedStyle(() => ({
    transform: [{ scale: breathScale.value }],
  }));

  const currentSlide = slides[currentIndex] || slides[0]!;
  const incomingSlide = slides[nextIndex] || slides[0]!;

  return (
    <View style={styles.outerContainer}>
      <GestureDetector gesture={panGesture}>
        <Pressable
          style={styles.bookFrame}
          onPress={() => handlePagePress(currentSlide.movieId)}
          accessibilityRole="button"
          accessibilityLabel={`${currentSlide.title} filmini tomosha qilish`}
        >
          {/* 1. Underlying Page Layer (Renders Next Page when turning forward) */}
          {isTurning && (
            <Animated.View style={[styles.pageSlide, nextPageStyle]} pointerEvents="none">
              <Image
                source={incomingSlide.imageSource}
                style={styles.bannerImage}
                contentFit="cover"
                priority="high"
              />

              {/* Dynamic Page Fold Shading */}
              <Animated.View style={[styles.pageShadingWrap, nextShadeStyle]} pointerEvents="none">
                <LinearGradient
                  colors={[
                    'rgba(0, 0, 0, 0.55)',
                    'rgba(255, 255, 255, 0.14)',
                    'rgba(0, 0, 0, 0.05)',
                    'rgba(0, 0, 0, 0.45)',
                  ]}
                  locations={[0, 0.14, 0.45, 1]}
                  start={{ x: 0, y: 0.5 }}
                  end={{ x: 1, y: 0.5 }}
                  style={StyleSheet.absoluteFill}
                />
              </Animated.View>

              {/* Bottom Dark Gradient Scrim */}
              <LinearGradient
                colors={[
                  'transparent',
                  'rgba(8, 12, 18, 0.35)',
                  'rgba(8, 12, 18, 0.70)',
                  '#080C12',
                ]}
                locations={[0, 0.35, 0.70, 1]}
                style={styles.bottomGradientScrim}
                pointerEvents="none"
              />

              {/* Centered Movie Title ONLY */}
              <View style={styles.heroTitleWrap} pointerEvents="none">
                <Text style={styles.heroTitleText} numberOfLines={1}>
                  {incomingSlide.title}
                </Text>
              </View>
            </Animated.View>
          )}

          {/* 2. Top Leaf / Current Page Layer */}
          <Animated.View
            style={[
              styles.pageSlide,
              currentPageStyle,
              isTurning && styles.turningLeafShadow,
            ]}
          >
            <Animated.View style={[StyleSheet.absoluteFill, !isTurning && activeImageStyle]}>
              <Image
                source={currentSlide.imageSource}
                style={styles.bannerImage}
                contentFit="cover"
                priority="high"
              />
            </Animated.View>

            {/* Dynamic Fold Shading & Paper Crease Highlight */}
            {isTurning && (
              <Animated.View style={[styles.pageShadingWrap, currentShadeStyle]} pointerEvents="none">
                <LinearGradient
                  colors={[
                    'rgba(0, 0, 0, 0.55)',
                    'rgba(255, 255, 255, 0.14)',
                    'rgba(0, 0, 0, 0.05)',
                    'rgba(0, 0, 0, 0.45)',
                  ]}
                  locations={[0, 0.14, 0.45, 1]}
                  start={{ x: 0, y: 0.5 }}
                  end={{ x: 1, y: 0.5 }}
                  style={StyleSheet.absoluteFill}
                />
              </Animated.View>
            )}

            {/* Bottom Dark Gradient Scrim */}
            <LinearGradient
              colors={[
                'transparent',
                'rgba(8, 12, 18, 0.35)',
                'rgba(8, 12, 18, 0.70)',
                '#080C12',
              ]}
              locations={[0, 0.35, 0.70, 1]}
              style={styles.bottomGradientScrim}
              pointerEvents="none"
            />

            {/* Centered Movie Title ONLY (Zero Clutter) */}
            <View style={styles.heroTitleWrap} pointerEvents="none">
              <Text style={styles.heroTitleText} numberOfLines={1}>
                {currentSlide.title}
              </Text>
            </View>
          </Animated.View>
        </Pressable>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  outerContainer: {
    width: SCREEN_WIDTH,
    alignItems: 'center',
    marginVertical: spacing.xs,
    paddingHorizontal: 0,
  },
  bookFrame: {
    width: CAROUSEL_WIDTH,
    height: CAROUSEL_HEIGHT,
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: '#080C12',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.65,
    shadowRadius: 34,
    elevation: 10,
    position: 'relative',
  },
  pageSlide: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: CAROUSEL_WIDTH,
    height: CAROUSEL_HEIGHT,
    borderRadius: 24,
    overflow: 'hidden',
    backfaceVisibility: 'hidden',
  },
  turningLeafShadow: {
    shadowColor: '#000000',
    shadowOffset: { width: 18, height: 0 },
    shadowOpacity: 0.75,
    shadowRadius: 38,
    elevation: 16,
  },
  bannerImage: {
    width: '100%',
    height: '100%',
  },
  pageShadingWrap: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  bottomGradientScrim: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 112,
  },
  heroTitleWrap: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroTitleText: {
    fontSize: 21,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.9)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 10,
  },
});
