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
import { Ionicons } from '@expo/vector-icons';
import { GlassSurface } from './GlassSurface';
import { localArt } from '../../assets/art';
import { colors, radii, spacing } from '../theme/tokens';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CAROUSEL_MARGIN = 16;
const CAROUSEL_WIDTH = SCREEN_WIDTH - CAROUSEL_MARGIN * 2;
const CAROUSEL_HEIGHT = Math.round(CAROUSEL_WIDTH / 2.2); // ~2.2:1 aspect ratio

export interface HeroSlideItem {
  id: string;
  movieId: string;
  title: string;
  tag: string;
  tagColor: 'cyan' | 'amber';
  imageSource: any;
}

const DEFAULT_SLIDES: HeroSlideItem[] = [
  {
    id: 's1',
    movieId: 'kadr-gladiator2',
    title: 'Gladiator II',
    tag: 'Top 1 Film',
    tagColor: 'amber',
    imageSource: localArt['poster-gladiator2'],
  },
  {
    id: 's2',
    movieId: 'kadr-dune2',
    title: 'Dune: 2-Qism',
    tag: 'IMAX 70MM',
    tagColor: 'cyan',
    imageSource: localArt['poster-dune2'],
  },
  {
    id: 's3',
    movieId: 'kadr-bladerunner2049',
    title: 'Blade Runner 2049',
    tag: 'Neo-Noir',
    tagColor: 'cyan',
    imageSource: localArt['poster-bladerunner2049'],
  },
  {
    id: 's4',
    movieId: 'kadr-interstellar',
    title: 'Interstellar',
    tag: 'Klassika',
    tagColor: 'cyan',
    imageSource: localArt['wallpaper-interstellar'],
  },
  {
    id: 's5',
    movieId: 'kadr-action',
    title: 'Jangchilar Olami',
    tag: 'Premyera',
    tagColor: 'amber',
    imageSource: localArt['genre-action'],
  },
  {
    id: 's6',
    movieId: 'kadr-thriller',
    title: 'Qorong‘u Shahar',
    tag: 'Triller',
    tagColor: 'amber',
    imageSource: localArt['genre-thriller'],
  },
  {
    id: 's7',
    movieId: 'kadr-animation',
    title: 'Sehrli Vodiy',
    tag: 'Animatsiya',
    tagColor: 'cyan',
    imageSource: localArt['genre-animation'],
  },
  {
    id: 's8',
    movieId: 'kadr-horror',
    title: 'Mistika O‘rmoni',
    tag: 'Qo‘rqinch',
    tagColor: 'cyan',
    imageSource: localArt['genre-horror'],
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
  const touchPauseRef = useRef(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduceMotion);
  }, []);

  const total = slides.length;

  const advanceSlide = useCallback(
    (targetNext?: number) => {
      if (isTransitioning) return;
      const incoming =
        targetNext !== undefined ? targetNext : (currentIndex + 1) % total;
      setNextIndex(incoming);
      setIsTransitioning(true);

      const easing = Easing.bezier(0.22, 1, 0.36, 1);
      progress.value = withTiming(
        1,
        { duration: 520, easing },
        finished => {
          if (finished) {
            runOnJS(finalizeSlide)(incoming);
          }
        }
      );
    },
    [currentIndex, isTransitioning, progress, total]
  );

  const finalizeSlide = (incoming: number) => {
    setCurrentIndex(incoming);
    progress.value = 0;
    setIsTransitioning(false);
  };

  // Auto-advance every 3s
  useEffect(() => {
    if (reduceMotion) return;

    const runTimer = () => {
      timerRef.current = setTimeout(() => {
        if (!touchPauseRef.current && !isTransitioning) {
          advanceSlide();
        }
        runTimer();
      }, 3000);
    };

    runTimer();

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [advanceSlide, isTransitioning, reduceMotion]);

  // Finger-driven gesture handler
  const panGesture = Gesture.Pan()
    .onBegin(() => {
      touchPauseRef.current = true;
    })
    .onEnd(e => {
      touchPauseRef.current = true;
      setTimeout(() => {
        touchPauseRef.current = false;
      }, 4000);

      if (e.velocityX < -300 || e.translationX < -60) {
        runOnJS(advanceSlide)();
      } else if (e.velocityX > 300 || e.translationX > 60) {
        const prev = (currentIndex - 1 + total) % total;
        runOnJS(advanceSlide)(prev);
      }
    });

  // Reanimated transform styles
  // Outgoing banner style
  const outgoingStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: -progress.value * 0.3 * CAROUSEL_WIDTH }],
  }));

  // Scrim on outgoing banner
  const scrimStyle = useAnimatedStyle(() => ({
    opacity: progress.value * 0.45,
  }));

  // Incoming banner style (slides in from right edge on top)
  const incomingStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: (1 - progress.value) * CAROUSEL_WIDTH }],
  }));

  // Title crossfade
  const titleStyle = useAnimatedStyle(() => ({
    opacity: 1 - progress.value,
    transform: [{ translateY: progress.value * -6 }],
  }));

  const incomingTitleStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [{ translateY: (1 - progress.value) * 6 }],
  }));

  const currentSlide = slides[currentIndex] || slides[0]!;
  const incomingSlide = slides[nextIndex] || slides[0]!;

  return (
    <View style={styles.outerContainer}>
      <GestureDetector gesture={panGesture}>
        <View style={styles.carouselFrame}>
          {/* Glass 32dp Module Wrapper */}
          <GlassSurface
            variant="card"
            radius={radii.module}
            blur={true}
            style={styles.glassModule}
            contentStyle={styles.glassContent}
          >
            {/* Outgoing Banner */}
            <Animated.View style={[styles.slideLayer, outgoingStyle]}>
              <Image
                source={currentSlide.imageSource}
                style={styles.bannerImage}
                contentFit="cover"
              />
              {/* Dimming Scrim */}
              <Animated.View style={[styles.darkScrim, scrimStyle]} />
            </Animated.View>

            {/* Incoming Banner (Renders on Top) */}
            {isTransitioning && (
              <Animated.View
                style={[styles.slideLayer, styles.incomingLayer, incomingStyle]}
              >
                <Image
                  source={incomingSlide.imageSource}
                  style={styles.bannerImage}
                  contentFit="cover"
                />
              </Animated.View>
            )}

            {/* Bottom Linear Scrim for Title Legibility */}
            <LinearGradient
              colors={['transparent', 'rgba(10, 14, 26, 0.70)', '#0a0e1a']}
              style={styles.bottomGradientScrim}
              pointerEvents="none"
            />

            {/* Glass Bar with Centered Bold Title & Ko'rish Pill */}
            <Pressable
              onPress={() => onSlidePress?.(currentSlide.movieId)}
              style={styles.captionBar}
            >
              {/* Title crossfade stack */}
              <View style={styles.titleWrap}>
                <Animated.View style={[styles.titleAnimWrap, titleStyle]}>
                  <View
                    style={[
                      styles.tagPill,
                      currentSlide.tagColor === 'amber'
                        ? styles.tagAmber
                        : styles.tagCyan,
                    ]}
                  >
                    <Text
                      style={[
                        styles.tagText,
                        currentSlide.tagColor === 'amber'
                          ? styles.tagTextAmber
                          : styles.tagTextCyan,
                      ]}
                    >
                      {currentSlide.tag}
                    </Text>
                  </View>
                  <Text style={styles.movieTitle} numberOfLines={1}>
                    {currentSlide.title}
                  </Text>
                </Animated.View>

                {isTransitioning && (
                  <Animated.View
                    style={[
                      styles.titleAnimWrap,
                      styles.incomingTitleAbsolute,
                      incomingTitleStyle,
                    ]}
                  >
                    <View
                      style={[
                        styles.tagPill,
                        incomingSlide.tagColor === 'amber'
                          ? styles.tagAmber
                          : styles.tagCyan,
                      ]}
                    >
                      <Text
                        style={[
                          styles.tagText,
                          incomingSlide.tagColor === 'amber'
                            ? styles.tagTextAmber
                            : styles.tagTextCyan,
                        ]}
                      >
                        {incomingSlide.tag}
                      </Text>
                    </View>
                    <Text style={styles.movieTitle} numberOfLines={1}>
                      {incomingSlide.title}
                    </Text>
                  </Animated.View>
                )}
              </View>

              {/* Small Glass Ko'rish Pill */}
              <View style={styles.watchPill}>
                <Ionicons name="play" size={13} color="#ffffff" />
                <Text style={styles.watchPillText}>Ko'rish</Text>
              </View>
            </Pressable>

            {/* Liquid Capsule Page Indicators */}
            <View style={styles.pageIndicatorRow} pointerEvents="none">
              {slides.map((_, i) => {
                const isActive = i === currentIndex;
                return (
                  <View
                    key={i}
                    style={[
                      styles.capsuleDot,
                      isActive ? styles.capsuleDotActive : styles.capsuleDotInactive,
                    ]}
                  />
                );
              })}
            </View>
          </GlassSurface>
        </View>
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
  },
  glassModule: {
    width: CAROUSEL_WIDTH,
    height: CAROUSEL_HEIGHT,
    borderRadius: radii.module,
    overflow: 'hidden',
  },
  glassContent: {
    flex: 1,
    position: 'relative',
    overflow: 'hidden',
  },
  slideLayer: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: CAROUSEL_WIDTH,
    height: CAROUSEL_HEIGHT,
  },
  incomingLayer: {
    zIndex: 20,
  },
  bannerImage: {
    width: '100%',
    height: '100%',
  },
  darkScrim: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#000000',
  },
  bottomGradientScrim: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 90,
    zIndex: 25,
  },
  captionBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 14,
    paddingBottom: 16,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    zIndex: 30,
  },
  titleWrap: {
    flex: 1,
    marginRight: 10,
    position: 'relative',
    height: 48,
    justifyContent: 'flex-end',
  },
  titleAnimWrap: {
    alignItems: 'flex-start',
  },
  incomingTitleAbsolute: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  tagPill: {
    paddingHorizontal: 7,
    paddingVertical: 1.5,
    borderRadius: 9999,
    marginBottom: 3,
    borderWidth: 1,
  },
  tagCyan: {
    backgroundColor: 'rgba(76, 215, 246, 0.22)',
    borderColor: 'rgba(76, 215, 246, 0.45)',
  },
  tagAmber: {
    backgroundColor: 'rgba(255, 185, 95, 0.22)',
    borderColor: 'rgba(255, 185, 95, 0.45)',
  },
  tagText: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  tagTextCyan: {
    color: colors.cyan,
  },
  tagTextAmber: {
    color: colors.amber,
  },
  movieTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#ffffff',
    letterSpacing: 0.2,
    textShadowColor: 'rgba(0, 0, 0, 0.8)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  watchPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.38)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 9999,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 4,
  },
  watchPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#ffffff',
    textShadowColor: 'rgba(0, 0, 0, 0.6)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  pageIndicatorRow: {
    position: 'absolute',
    bottom: 5,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    zIndex: 35,
  },
  capsuleDot: {
    height: 4,
    borderRadius: 2,
  },
  capsuleDotActive: {
    width: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.90)',
    shadowColor: '#ffffff',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.7,
    shadowRadius: 5,
    elevation: 3,
  },
  capsuleDotInactive: {
    width: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.35)',
  },
});
