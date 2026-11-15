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
const CAROUSEL_HEIGHT = 236;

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

interface SelfContainedSlideProps {
  item: HeroSlideItem;
  style?: any;
  isTopCurtain?: boolean;
  scrimStyle?: any;
  imageAnimStyle?: any;
}

/**
 * Self-Contained Slide: Owns its own image, dark bottom gradient, and centered title.
 * Locked inside a single overflow: hidden container so image and title can never desynchronize.
 */
function SelfContainedSlide({
  item,
  style,
  isTopCurtain,
  scrimStyle,
  imageAnimStyle,
}: SelfContainedSlideProps) {
  return (
    <Animated.View
      style={[
        styles.slideContainer,
        isTopCurtain && styles.topCurtainShadow,
        style,
      ]}
      pointerEvents="none"
    >
      {/* Poster Image */}
      <Animated.View style={[StyleSheet.absoluteFill, imageAnimStyle]}>
        <Image
          source={item.imageSource}
          style={styles.bannerImage}
          contentFit="cover"
          priority="high"
        />
      </Animated.View>

      {/* Outgoing dark scrim overlay */}
      {scrimStyle && (
        <Animated.View
          style={[styles.slideScrim, scrimStyle]}
          pointerEvents="none"
        />
      )}

      {/* Dark gradient scrim at the bottom for title legibility */}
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
          {item.title}
        </Text>
      </View>
    </Animated.View>
  );
}

export function HeroCarousel({
  slides = DEFAULT_SLIDES,
  onSlidePress,
}: HeroCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [nextIndex, setNextIndex] = useState(1);
  const [isAnimating, setIsAnimating] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);

  const progress = useSharedValue(0);
  const slideDir = useSharedValue(1); // 1 = forward (left swipe), -1 = backward (right swipe)
  const breathScale = useSharedValue(1);

  const touchActiveRef = useRef(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const nextIndexRef = useRef(1);
  const total = slides.length;

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduceMotion);
  }, []);

  // Subtle breathing zoom on stationary active slide artwork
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

  // Clean timer management (singleton pattern, zero overlapping intervals)
  const clearAutoTimer = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const finalizeSlide = useCallback(
    (targetIdx: number) => {
      setCurrentIndex(targetIdx);
      progress.value = 0;
      setIsAnimating(false);
      touchActiveRef.current = false;
    },
    [progress]
  );

  const resetIdle = useCallback(() => {
    progress.value = 0;
    setIsAnimating(false);
    touchActiveRef.current = false;
  }, [progress]);

  // Transition to target slide with silky smooth curtain glide
  const goToSlide = useCallback(
    (targetIdx: number, direction: 1 | -1 = 1) => {
      if (isAnimating || targetIdx === currentIndex) return;
      setIsAnimating(true);
      setNextIndex(targetIdx);
      nextIndexRef.current = targetIdx;
      slideDir.value = direction;

      if (reduceMotion) {
        finalizeSlide(targetIdx);
        return;
      }

      progress.value = 0;
      const easing = Easing.bezier(0.22, 1, 0.36, 1);
      progress.value = withTiming(
        1,
        { duration: 420, easing },
        finished => {
          if (finished) {
            runOnJS(finalizeSlide)(targetIdx);
          }
        }
      );
    },
    [currentIndex, finalizeSlide, isAnimating, progress, reduceMotion, slideDir]
  );

  const startAutoTimer = useCallback(() => {
    clearAutoTimer();
    if (reduceMotion) return;

    timerRef.current = setTimeout(() => {
      if (!touchActiveRef.current && !isAnimating) {
        const next = (currentIndex + 1) % total;
        goToSlide(next, 1);
      }
    }, 4200);
  }, [clearAutoTimer, currentIndex, goToSlide, isAnimating, reduceMotion, total]);

  useEffect(() => {
    if (!isAnimating && !touchActiveRef.current) {
      startAutoTimer();
    }
    return () => {
      clearAutoTimer();
    };
  }, [currentIndex, isAnimating, startAutoTimer, clearAutoTimer]);

  const handleSlidePress = useCallback(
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

  // Silky-Smooth Bidirectional Pan Gesture (1:1 Finger Tracking)
  const panGesture = Gesture.Pan()
    .activeOffsetX([-10, 10])
    .failOffsetY([-10, 10])
    .onBegin(() => {
      touchActiveRef.current = true;
      runOnJS(clearAutoTimer)();
    })
    .onUpdate(e => {
      if (isAnimating) return;
      const width = CAROUSEL_WIDTH;
      // Clamp deltaX strictly within [-width, +width]
      const deltaX = Math.max(-width, Math.min(width, e.translationX));
      if (deltaX === 0) return;

      const dir: 1 | -1 = deltaX < 0 ? 1 : -1;
      const target = (currentIndex + dir + total) % total;

      if (nextIndexRef.current !== target) {
        nextIndexRef.current = target;
        runOnJS(setNextIndex)(target);
      }
      slideDir.value = dir;
      const p = Math.min(Math.abs(deltaX) / width, 1);
      progress.value = p;
    })
    .onEnd(e => {
      touchActiveRef.current = true;

      const deltaX = e.translationX;
      const vx = e.velocityX;

      // Clean tap -> open movie detail
      if (Math.abs(deltaX) < 6 && Math.abs(e.translationY) < 6) {
        const currentMovieId = slides[currentIndex]?.movieId || '';
        if (currentMovieId) {
          runOnJS(handleSlidePress)(currentMovieId);
        }
        runOnJS(resetIdle)();
        return;
      }

      const width = CAROUSEL_WIDTH;
      const threshold = width * 0.16;

      if (Math.abs(deltaX) >= threshold || Math.abs(vx) > 300) {
        // Commit transition to incoming slide
        const dir: 1 | -1 = deltaX < 0 || vx < -300 ? 1 : -1;
        const target = (currentIndex + dir + total) % total;
        slideDir.value = dir;
        runOnJS(setIsAnimating)(true);

        const easing = Easing.bezier(0.22, 1, 0.36, 1);
        progress.value = withTiming(
          1,
          { duration: 340, easing },
          finished => {
            if (finished) {
              runOnJS(finalizeSlide)(target);
            }
          }
        );
      } else {
        // Snap back to current slide
        runOnJS(setIsAnimating)(true);
        const easing = Easing.bezier(0.22, 1, 0.36, 1);
        progress.value = withTiming(
          0,
          { duration: 280, easing },
          finished => {
            if (finished) {
              runOnJS(resetIdle)();
            }
          }
        );
      }
    });

  // Animated style for Incoming Top Curtain Slide (Entering from right or left at 1:1 speed)
  const incomingSlideStyle = useAnimatedStyle(() => {
    const p = progress.value;
    const dir = slideDir.value;
    const width = CAROUSEL_WIDTH;
    const incomingX = p === 1 ? 0 : (dir > 0 ? (1 - p) * width : -(1 - p) * width);

    return {
      zIndex: 20,
      transform: [{ translateX: incomingX }],
    };
  });

  // Animated style for Outgoing Base Slide (Underneath, slipping subtly behind incoming curtain)
  const outgoingSlideStyle = useAnimatedStyle(() => {
    const p = progress.value;
    const dir = slideDir.value;
    const width = CAROUSEL_WIDTH;
    const outgoingX = p === 0 ? 0 : (dir > 0 ? -p * 0.32 * width : p * 0.32 * width);

    return {
      zIndex: 10,
      transform: [{ translateX: outgoingX }],
    };
  });

  // Animated style for Outgoing Slide Dark Scrim
  const outgoingScrimStyle = useAnimatedStyle(() => {
    const p = progress.value;
    return {
      opacity: p * 0.45,
    };
  });

  // Active stationary artwork subtle breathing
  const activeImageAnimStyle = useAnimatedStyle(() => ({
    transform: [{ scale: breathScale.value }],
  }));

  const currentSlide = slides[currentIndex] || slides[0]!;
  const incomingSlide = slides[nextIndex] || slides[0]!;

  return (
    <View style={styles.outerContainer}>
      <GestureDetector gesture={panGesture}>
        <Pressable
          style={styles.sliderFrame}
          onPress={() => handleSlidePress(currentSlide.movieId)}
          accessibilityRole="button"
          accessibilityLabel={`${currentSlide.title} filmini tomosha qilish`}
        >
          {/* 1. Base / Outgoing Slide Layer */}
          <SelfContainedSlide
            item={currentSlide}
            style={outgoingSlideStyle}
            scrimStyle={outgoingScrimStyle}
            imageAnimStyle={!isAnimating ? activeImageAnimStyle : undefined}
          />

          {/* 2. Top Curtain / Incoming Slide Layer */}
          <SelfContainedSlide
            item={incomingSlide}
            style={incomingSlideStyle}
            isTopCurtain
          />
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
  sliderFrame: {
    width: CAROUSEL_WIDTH,
    height: CAROUSEL_HEIGHT,
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: '#080C12',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.65,
    shadowRadius: 34,
    elevation: 10,
    position: 'relative',
  },
  slideContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: CAROUSEL_WIDTH,
    height: CAROUSEL_HEIGHT,
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: '#080C12',
  },
  topCurtainShadow: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.75,
    shadowRadius: 32,
    elevation: 16,
  },
  bannerImage: {
    width: '100%',
    height: '100%',
  },
  slideScrim: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#080C12',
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
