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
const CAROUSEL_MARGIN = 16;
const CAROUSEL_WIDTH = SCREEN_WIDTH - CAROUSEL_MARGIN * 2;
const CAROUSEL_HEIGHT = 236; // Clean compact widescreen cinema banner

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
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);

  const progress = useSharedValue(0);
  const swipeDir = useSharedValue(1); // 1 = forward (left swipe), -1 = backward (right swipe)
  const breathScale = useSharedValue(1);

  const touchPauseRef = useRef(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const nextIndexRef = useRef(1);
  const total = slides.length;

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduceMotion);
  }, []);

  // Gentle Breath subtle ambient motion on active slide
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

  const finalizeSlide = useCallback(
    (incoming: number) => {
      setCurrentIndex(incoming);
      progress.value = 0;
      setIsTransitioning(false);
      touchPauseRef.current = false;
    },
    [progress]
  );

  const advanceSlide = useCallback(
    (targetNext?: number, direction = 1) => {
      if (isTransitioning) return;
      const incoming =
        targetNext !== undefined
          ? targetNext
          : (currentIndex + direction + total) % total;

      setNextIndex(incoming);
      nextIndexRef.current = incoming;
      setIsTransitioning(true);
      swipeDir.value = direction;

      if (reduceMotion) {
        finalizeSlide(incoming);
        return;
      }

      // Apple-grade smooth deceleration curve: cubic-bezier(0.25, 1, 0.5, 1)
      const easing = Easing.bezier(0.25, 1, 0.5, 1);
      progress.value = withTiming(
        1,
        { duration: 550, easing },
        finished => {
          if (finished) {
            runOnJS(finalizeSlide)(incoming);
          }
        }
      );
    },
    [currentIndex, finalizeSlide, isTransitioning, progress, reduceMotion, swipeDir, total]
  );

  // Auto-advance every 4.2 seconds
  useEffect(() => {
    if (reduceMotion) return;

    const runTimer = () => {
      timerRef.current = setTimeout(() => {
        if (!touchPauseRef.current && !isTransitioning) {
          advanceSlide();
        }
        runTimer();
      }, 4200);
    };

    runTimer();

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [advanceSlide, isTransitioning, reduceMotion]);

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

  // Interactive Finger-Tracking Touch Gesture
  const panGesture = Gesture.Pan()
    .activeOffsetX([-10, 10])
    .failOffsetY([-10, 10])
    .onBegin(() => {
      touchPauseRef.current = true;
    })
    .onUpdate(e => {
      if (isTransitioning) return;
      const width = CAROUSEL_WIDTH;
      const deltaX = e.translationX;
      const dir = deltaX < 0 ? 1 : -1;
      const target = (currentIndex + dir + total) % total;

      if (nextIndexRef.current !== target) {
        nextIndexRef.current = target;
        runOnJS(setNextIndex)(target);
      }
      swipeDir.value = dir;
      const p = Math.min(Math.abs(deltaX) / width, 1);
      progress.value = p;
    })
    .onEnd(e => {
      touchPauseRef.current = true;
      setTimeout(() => {
        touchPauseRef.current = false;
      }, 4200);

      const deltaX = e.translationX;
      const vx = e.velocityX;

      if (Math.abs(deltaX) < 6 && Math.abs(e.translationY) < 6) {
        // Tap -> Open Movie Detail Screen
        const currentMovieId = slides[currentIndex]?.movieId || '';
        if (currentMovieId) {
          runOnJS(handleSlidePress)(currentMovieId);
        }
        return;
      }

      const width = CAROUSEL_WIDTH;
      if (Math.abs(deltaX) > width * 0.16 || Math.abs(vx) > 300) {
        const dir = deltaX < 0 || vx < -300 ? 1 : -1;
        const target = (currentIndex + dir + total) % total;
        swipeDir.value = dir;
        runOnJS(advanceSlide)(target, dir);
      } else {
        // Snap back smoothly
        const curve = Easing.bezier(0.25, 1, 0.5, 1);
        progress.value = withTiming(0, { duration: 320, easing: curve }, () => {
          touchPauseRef.current = false;
        });
      }
    });

  // Reanimated "Cinema Window Parallax" Dual-Layer Animation
  // Outgoing Slide Container: retreats at 28% speed + gentle 0.95 depth scale
  const outgoingSlideStyle = useAnimatedStyle(() => {
    const p = progress.value;
    const dir = swipeDir.value;
    const outX = dir > 0 ? -CAROUSEL_WIDTH * 0.28 * p : CAROUSEL_WIDTH * 0.28 * p;
    const outScale = 1 - p * 0.05;
    return {
      transform: [{ translateX: outX }, { scale: outScale }],
    };
  });

  // Outgoing Inner Image: internal counter-shift (+12% parallax window pan)
  const outgoingImageStyle = useAnimatedStyle(() => {
    const p = progress.value;
    const dir = swipeDir.value;
    const imgX = (dir > 0 ? 1 : -1) * CAROUSEL_WIDTH * 0.12 * p;
    return {
      transform: [
        { translateX: imgX },
        { scale: breathScale.value },
      ],
    };
  });

  // Dark scrim on outgoing slide (soft 0.45 dark cinema dimming, zero blue!)
  const outgoingScrimStyle = useAnimatedStyle(() => ({
    opacity: progress.value * 0.45,
  }));

  // Incoming Slide Container: glides across from edge at 100% speed with natural dark shadow
  const incomingSlideStyle = useAnimatedStyle(() => {
    const p = progress.value;
    const dir = swipeDir.value;
    const inX = dir > 0 ? CAROUSEL_WIDTH * (1 - p) : -CAROUSEL_WIDTH * (1 - p);
    return {
      transform: [{ translateX: inX }],
    };
  });

  // Incoming Inner Image: internal counter-shift (-14% parallax camera pan + gentle settling scale)
  const incomingImageStyle = useAnimatedStyle(() => {
    const p = progress.value;
    const dir = swipeDir.value;
    const imgX = (dir > 0 ? -1 : 1) * CAROUSEL_WIDTH * 0.14 * (1 - p);
    const imgScale = 1 + (1 - p) * 0.03;
    return {
      transform: [{ translateX: imgX }, { scale: imgScale }],
    };
  });

  // Outgoing title: subtle upward drift and crossfade exit
  const outgoingTitleStyle = useAnimatedStyle(() => ({
    opacity: 1 - progress.value,
    transform: [{ translateY: progress.value * -6 }],
  }));

  // Incoming title: synchronized upward glide (6px -> 0px, 0.35 -> 1 opacity)
  const incomingTitleStyle = useAnimatedStyle(() => ({
    opacity: 0.35 + progress.value * 0.65,
    transform: [{ translateY: (1 - progress.value) * 6 }],
  }));

  const currentSlide = slides[currentIndex] || slides[0]!;
  const incomingSlide = slides[nextIndex] || slides[0]!;

  return (
    <View style={styles.outerContainer}>
      <GestureDetector gesture={panGesture}>
        <Pressable
          style={styles.carouselFrame}
          onPress={() => handleSlidePress(currentSlide.movieId)}
          accessibilityRole="button"
          accessibilityLabel={`${currentSlide.title} filmini tomosha qilish`}
        >
          {/* 1. Outgoing / Active Slide (Bottom Layer, zIndex: 10) */}
          <Animated.View style={[styles.slideLayer, outgoingSlideStyle]}>
            {/* Parallax Image Wrapper Sized 116% to Allow Internal Camera Pan */}
            <Animated.View style={[styles.parallaxImageContainer, outgoingImageStyle]}>
              <Image
                source={currentSlide.imageSource}
                style={styles.bannerImage}
                contentFit="cover"
                priority="high"
              />
            </Animated.View>

            {/* Natural Dark Cinema Scrim */}
            <Animated.View style={[styles.slideDimmer, outgoingScrimStyle]} pointerEvents="none" />

            {/* Bottom Gradient Scrim for Clean Title Legibility */}
            <LinearGradient
              colors={[
                'transparent',
                'rgba(8, 12, 18, 0.35)',
                'rgba(8, 12, 18, 0.78)',
                '#080C12',
              ]}
              locations={[0, 0.40, 0.72, 1]}
              style={styles.bottomGradientScrim}
              pointerEvents="none"
            />

            {/* Centered Movie Title ONLY (Zero Clutter) */}
            <Animated.View
              style={[styles.heroTitleWrap, outgoingTitleStyle]}
              pointerEvents="none"
            >
              <Text style={styles.heroTitleText} numberOfLines={1}>
                {currentSlide.title}
              </Text>
            </Animated.View>
          </Animated.View>

          {/* 2. Incoming Slide (Top Layer, zIndex: 20 with Natural Dark Shadow — ZERO Blue Glow) */}
          {isTransitioning && (
            <Animated.View
              style={[styles.slideLayer, styles.incomingSlideFrame, incomingSlideStyle]}
              pointerEvents="none"
            >
              {/* Internal Counter-Shift Parallax Image */}
              <Animated.View style={[styles.parallaxImageContainer, incomingImageStyle]}>
                <Image
                  source={incomingSlide.imageSource}
                  style={styles.bannerImage}
                  contentFit="cover"
                  priority="high"
                />
              </Animated.View>

              {/* Bottom Gradient Scrim */}
              <LinearGradient
                colors={[
                  'transparent',
                  'rgba(8, 12, 18, 0.35)',
                  'rgba(8, 12, 18, 0.78)',
                  '#080C12',
                ]}
                locations={[0, 0.40, 0.72, 1]}
                style={styles.bottomGradientScrim}
              />

              {/* Incoming Centered Movie Title with Synchronized Glide */}
              <Animated.View
                style={[styles.heroTitleWrap, incomingTitleStyle]}
              >
                <Text style={styles.heroTitleText} numberOfLines={1}>
                  {incomingSlide.title}
                </Text>
              </Animated.View>
            </Animated.View>
          )}
        </Pressable>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  outerContainer: {
    width: SCREEN_WIDTH,
    alignItems: 'center',
    marginVertical: spacing.sm,
  },
  carouselFrame: {
    width: CAROUSEL_WIDTH,
    height: CAROUSEL_HEIGHT,
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: '#0D131C',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.65,
    shadowRadius: 34,
    elevation: 10,
    position: 'relative',
  },
  slideLayer: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: CAROUSEL_WIDTH,
    height: CAROUSEL_HEIGHT,
    overflow: 'hidden',
    zIndex: 10,
  },
  /* Natural dark depth shadow on incoming frame — 100% clean, ZERO blue / cyan glow! */
  incomingSlideFrame: {
    zIndex: 20,
    borderWidth: 0,
    shadowColor: '#000000',
    shadowOffset: { width: -14, height: 0 },
    shadowOpacity: 0.65,
    shadowRadius: 32,
    elevation: 12,
  },
  /* Inner image sized wider (116%, left: -8%) for smooth internal window parallax */
  parallaxImageContainer: {
    position: 'absolute',
    top: 0,
    left: '-8%',
    width: '116%',
    height: '100%',
  },
  bannerImage: {
    width: '100%',
    height: '100%',
  },
  slideDimmer: {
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
    height: 115,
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
    fontSize: 20,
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
