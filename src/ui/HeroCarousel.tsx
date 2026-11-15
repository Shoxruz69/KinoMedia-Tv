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
import { radii, spacing } from '../theme/tokens';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CAROUSEL_MARGIN = 16;
const CAROUSEL_WIDTH = SCREEN_WIDTH - CAROUSEL_MARGIN * 2;
const CAROUSEL_HEIGHT = Math.min(Math.round(SCREEN_WIDTH * 1.06), 420);

export interface HeroSlideItem {
  id: string;
  movieId: string;
  title: string;
  year?: number;
  genre?: string;
  duration?: string;
  imdbRating?: string;
  kadrScore?: string;
  description?: string;
  tag: string;
  tagColor: 'cyan' | 'amber';
  imageSource: any;
}

const DEFAULT_SLIDES: HeroSlideItem[] = [
  {
    id: 's1',
    movieId: 'kadr-interstellar',
    title: 'INTERSTELLAR',
    year: 2014,
    genre: 'Ilmiy-fantastik',
    duration: '2 soat 49 daqiqa',
    imdbRating: '8.6',
    kadrScore: '9.2',
    description: "Insoniyatning omon qolishi uchun yulduzlar orasidagi so'nggi umid...",
    tag: 'KADR ORIGINAL',
    tagColor: 'cyan',
    imageSource: localArt['wallpaper-interstellar'],
  },
  {
    id: 's2',
    movieId: 'kadr-gladiator2',
    title: 'GLADIATOR II',
    year: 2024,
    genre: 'Tarixiy, Jangari',
    duration: '2 soat 28 daqiqa',
    imdbRating: '8.9',
    kadrScore: '9.4',
    description: "Rim imperiyasining buyukligi va arenadagi shon-sharaf uchun kurash...",
    tag: 'PREMYERA',
    tagColor: 'amber',
    imageSource: localArt['trailer-gladiator2'],
  },
  {
    id: 's3',
    movieId: 'kadr-dune2',
    title: 'DUNE: 2-QISM',
    year: 2024,
    genre: 'Fantastika, Sarguzasht',
    duration: '2 soat 46 daqiqa',
    imdbRating: '8.8',
    kadrScore: '9.3',
    description: "Pol Atreydes Arrakis cho'llarida o'z qismati va qasos yo'lini topadi...",
    tag: 'IMAX 70MM',
    tagColor: 'cyan',
    imageSource: localArt['wallpaper-dune'],
  },
  {
    id: 's4',
    movieId: 'kadr-bladerunner2049',
    title: 'BLADE RUNNER 2049',
    year: 2017,
    genre: 'Kiberpank, Drama',
    duration: '2 soat 44 daqiqa',
    imdbRating: '8.8',
    kadrScore: '9.1',
    description: "Kelajak dunyosida insoniylik mohiyatini qidirayotgan replikant taqdiri...",
    tag: 'NEO-NOIR',
    tagColor: 'cyan',
    imageSource: localArt['poster-bladerunner2049'],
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

            {/* Bottom Linear Scrim for Title Legibility fading into #080C12 */}
            <LinearGradient
              colors={[
                'transparent',
                'rgba(8, 12, 18, 0.40)',
                'rgba(8, 12, 18, 0.85)',
                '#080C12',
              ]}
              locations={[0, 0.35, 0.70, 1]}
              style={styles.bottomGradientScrim}
              pointerEvents="none"
            />

            {/* Content overlay container */}
            <View style={styles.heroContentContainer} pointerEvents="box-none">
              {/* Badges Row: KADR ORIGINAL + 4K HDR */}
              <View style={styles.heroBadgesRow}>
                <View style={styles.kadrOriginalPill}>
                  <Text style={styles.kadrOriginalText}>KADR ORIGINAL</Text>
                </View>
                <View style={styles.hdrPill}>
                  <Text style={styles.hdrText}>4K HDR</Text>
                </View>
              </View>

              {/* Title crossfade */}
              <View style={styles.titleCrossfadeWrap}>
                <Animated.View style={[styles.titleAnimWrap, titleStyle]}>
                  <Text style={styles.heroTitleText} numberOfLines={1}>
                    {currentSlide.title}
                  </Text>
                  <Text style={styles.heroMetaLine} numberOfLines={1}>
                    {`${currentSlide.year || 2024}  •  ${currentSlide.genre || 'Ilmiy-fantastik'}  •  ${currentSlide.duration || '2 soat'}`}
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
                    <Text style={styles.heroTitleText} numberOfLines={1}>
                      {incomingSlide.title}
                    </Text>
                    <Text style={styles.heroMetaLine} numberOfLines={1}>
                      {`${incomingSlide.year || 2024}  •  ${incomingSlide.genre || 'Ilmiy-fantastik'}  •  ${incomingSlide.duration || '2 soat'}`}
                    </Text>
                  </Animated.View>
                )}
              </View>

              {/* Rating Row: ★ 8.6 IMDb + 👥 9.2 KADR */}
              <View style={styles.heroRatingsRow}>
                <View style={styles.imdbBadgePill}>
                  <Ionicons name="star" size={11} color="#F5B041" />
                  <Text style={styles.imdbBadgeText}>
                    {` ${currentSlide.imdbRating || '8.8'} `}
                  </Text>
                  <Text style={styles.imdbLabelMuted}>IMDb</Text>
                </View>
                <View style={styles.kadrBadgePill}>
                  <Ionicons name="people" size={12} color="#1AD2F3" />
                  <Text style={styles.kadrBadgeText}>
                    {` ${currentSlide.kadrScore || '9.2'} KADR`}
                  </Text>
                </View>
              </View>

              {/* Description */}
              {currentSlide.description ? (
                <Text style={styles.heroDescriptionText} numberOfLines={2}>
                  {currentSlide.description}
                </Text>
              ) : null}

              {/* Action Buttons Row: ▶ Tomosha qilish (Cyan CTA) + [+] Button */}
              <View style={styles.heroActionButtonsRow}>
                <Pressable
                  onPress={() => onSlidePress?.(currentSlide.movieId)}
                  style={styles.heroPrimaryBtn}
                  accessibilityRole="button"
                  accessibilityLabel="Tomosha qilish"
                >
                  <LinearGradient
                    colors={['#00C4E8', '#26DCFA']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.heroPrimaryGradient}
                  >
                    <Ionicons name="play" size={17} color="#04131A" />
                    <Text style={styles.heroPrimaryBtnText}>Tomosha qilish</Text>
                  </LinearGradient>
                </Pressable>

                <Pressable
                  onPress={() => onSlidePress?.(currentSlide.movieId)}
                  style={styles.heroSecondaryBtn}
                  accessibilityRole="button"
                  accessibilityLabel="Ro'yxatga qo'shish"
                >
                  <Ionicons name="add" size={22} color="#FFFFFF" />
                </Pressable>
              </View>
            </View>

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
    height: 280,
    zIndex: 25,
  },
  heroContentContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 16,
    paddingBottom: 22,
    zIndex: 30,
  },
  heroBadgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  kadrOriginalPill: {
    backgroundColor: 'rgba(26, 210, 243, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(26, 210, 243, 0.35)',
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 9999,
  },
  kadrOriginalText: {
    color: '#1AD2F3',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  hdrPill: {
    backgroundColor: 'rgba(245, 176, 65, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(245, 176, 65, 0.35)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 9999,
  },
  hdrText: {
    color: '#F5B041',
    fontSize: 10,
    fontWeight: '700',
  },
  titleCrossfadeWrap: {
    position: 'relative',
    minHeight: 52,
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
  heroTitleText: {
    fontSize: 26,
    fontWeight: '900',
    color: '#ffffff',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    textShadowColor: 'rgba(0, 0, 0, 0.9)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 6,
  },
  heroMetaLine: {
    fontSize: 12,
    color: '#8492A6',
    fontWeight: '500',
    marginTop: 2,
  },
  heroRatingsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 6,
  },
  imdbBadgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#161D27',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    paddingHorizontal: 7,
    paddingVertical: 2.5,
    borderRadius: 6,
  },
  imdbBadgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  imdbLabelMuted: {
    color: '#8492A6',
    fontSize: 10,
    fontWeight: '600',
  },
  kadrBadgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#161D27',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    paddingHorizontal: 7,
    paddingVertical: 2.5,
    borderRadius: 6,
  },
  kadrBadgeText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '700',
  },
  heroDescriptionText: {
    fontSize: 12,
    lineHeight: 16,
    color: '#CBD5E1',
    marginTop: 6,
  },
  heroActionButtonsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 10,
  },
  heroPrimaryBtn: {
    flex: 1,
    height: 44,
    borderRadius: 14,
    overflow: 'hidden',
    shadowColor: '#1AD2F3',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.30,
    shadowRadius: 20,
    elevation: 6,
  },
  heroPrimaryGradient: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  heroPrimaryBtnText: {
    color: '#04131A',
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  heroSecondaryBtn: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#161D27',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.10)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pageIndicatorRow: {
    position: 'absolute',
    bottom: 6,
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
    width: 22,
    backgroundColor: '#1AD2F3',
    shadowColor: '#1AD2F3',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 6,
    elevation: 3,
  },
  capsuleDotInactive: {
    width: 5,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
  },
});
