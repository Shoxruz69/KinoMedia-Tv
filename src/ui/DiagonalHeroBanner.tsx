import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import {
  View,
  Animated,
  AppState,
  PanResponder,
  Pressable,
  Easing,
  useWindowDimensions,
  StyleSheet,
  Platform,
} from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { safeHapticSelection } from '../utils/haptics';
import { localArt } from '../../assets/art';
import { canNavigate } from '../utils/safeNavigation';
import {
  DIAGONAL_SLANT_DEG,
  DIAGONAL_WIPE_DURATION_MS,
  DIAGONAL_AUTO_ADVANCE_MS,
  DIAGONAL_SWIPE_THRESHOLD_PX,
  DIAGONAL_STAGE_HEIGHT,
  DIAGONAL_SIDE_MARGIN,
  DIAGONAL_BORDER_RADIUS,
  computeDiagonalWipeGeometry,
  calculateHorizontalSwipeStep,
  wrapCarouselIndex,
} from './heroCarouselMath';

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
    id: 'kadr-bladerunner2049',
    movieId: 'kadr-bladerunner2049',
    title: 'Blade Runner 2049',
    image: localArt['wallpaper-bladerunner'],
    imageSource: localArt['wallpaper-bladerunner'],
  },
  {
    id: 'kadr-oppenheimer',
    movieId: 'kadr-oppenheimer',
    title: 'Oppenheimer',
    image: localArt['wallpaper-oppenheimer'],
    imageSource: localArt['wallpaper-oppenheimer'],
  },
];

interface DiagonalHeroBannerProps {
  slides?: HeroMovieSlide[];
  onSelectMovie?: (movieId: string) => void;
  onSlidePress?: (movieId: string) => void;
}

const BEAM_WIDTH = 28;
const WIPE_EASING = Easing.bezier(0.22, 1, 0.36, 1);

function resolveImageSource(slide?: HeroMovieSlide) {
  if (!slide) return undefined;
  const raw = slide.image ?? slide.imageSource;
  return typeof raw === 'string' ? { uri: raw } : raw;
}

/**
 * Diagonal IMAX Kadr Hero Banner
 * - 14px left & right outer margins, 26px smooth arch border-radius, zero progress bar
 * - 620ms cubic-bezier(0.22, 1, 0.36, 1) diagonal wipe (112deg forward / 68deg backward)
 * - Soft translucent white diagonal light beam along the exact split seam (no neon blue lines)
 * - Decoupled bottom title cross-fade (opacity 0->1 + translateY 6->0) preventing split/overlapping text
 * - 3000ms (3-second) endless auto-advance + horizontal touch/mouse swipe (40px threshold)
 */
export function DiagonalHeroBanner({
  slides = DEFAULT_HERO_SLIDES,
  onSelectMovie,
  onSlidePress,
}: DiagonalHeroBannerProps) {
  const { width: screenWidth } = useWindowDimensions();
  const stageWidth = Math.max(240, Math.round(screenWidth - DIAGONAL_SIDE_MARGIN * 2));
  const stageHeight = DIAGONAL_STAGE_HEIGHT;
  const slideCount = slides.length;

  const [baseIndex, setBaseIndex] = useState(0);
  const [wipeState, setWipeState] = useState<{
    targetIndex: number;
    direction: 1 | -1;
    runId: number;
  }>({
    targetIndex: slideCount > 1 ? 1 : 0,
    direction: 1,
    runId: 0,
  });
  const [displayedTitle, setDisplayedTitle] = useState(
    slides[0]?.title ?? ''
  );

  const currentIndexRef = useRef(0);
  const baseIndexRef = useRef(0);
  baseIndexRef.current = baseIndex;
  const isAnimatingRef = useRef(false);
  const isTouchingRef = useRef(false);
  const pendingSettleIndexRef = useRef<number | null>(null);
  const autoTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const wipeProgress = useRef(new Animated.Value(0)).current;
  const titleOpacity = useRef(new Animated.Value(1)).current;
  const titleTranslateY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (slideCount > 0) {
      currentIndexRef.current = 0;
      setBaseIndex(0);
      setDisplayedTitle(slides[0]?.title ?? '');
      wipeProgress.setValue(0);
      titleOpacity.setValue(1);
      titleTranslateY.setValue(0);
      isAnimatingRef.current = false;
      pendingSettleIndexRef.current = null;
    }
  }, [slideCount, slides, wipeProgress, titleOpacity, titleTranslateY]);

  // Once baseIndex has committed to the new slide image, silently reset wipeProgress to 0
  // so there is zero 1-frame flash between the incoming wipe layer and base image.
  useEffect(() => {
    if (
      pendingSettleIndexRef.current !== null &&
      baseIndex === pendingSettleIndexRef.current
    ) {
      pendingSettleIndexRef.current = null;
      wipeProgress.setValue(0);
      isAnimatingRef.current = false;
    }
  }, [baseIndex, wipeProgress]);

  const stopAuto = useCallback(() => {
    if (autoTimerRef.current) {
      clearInterval(autoTimerRef.current);
      autoTimerRef.current = null;
    }
  }, []);

  const goToSlide = useCallback(
    (direction: 1 | -1) => {
      if (isAnimatingRef.current || slideCount <= 1) return;
      isAnimatingRef.current = true;

      const nextIndex = wrapCarouselIndex(
        currentIndexRef.current + direction,
        slideCount
      );
      const nextTitle = slides[nextIndex]?.title ?? '';

      wipeProgress.setValue(0);
      setWipeState(prev => ({
        targetIndex: nextIndex,
        direction,
        runId: prev.runId + 1,
      }));

      const useNative = Platform.OS !== 'web';
      // Decoupled Title Cross-Fade outside the diagonal mask
      Animated.parallel([
        Animated.timing(titleOpacity, {
          toValue: 0,
          duration: 210,
          easing: Easing.out(Easing.quad),
          useNativeDriver: useNative,
        }),
        Animated.timing(titleTranslateY, {
          toValue: 6,
          duration: 210,
          easing: Easing.out(Easing.quad),
          useNativeDriver: useNative,
        }),
      ]).start(({ finished }) => {
        if (!finished) return;
        setDisplayedTitle(nextTitle);
        Animated.parallel([
          Animated.timing(titleOpacity, {
            toValue: 1,
            duration: 330,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: useNative,
          }),
          Animated.timing(titleTranslateY, {
            toValue: 0,
            duration: 330,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: useNative,
          }),
        ]).start();
      });
    },
    [slideCount, slides, wipeProgress, titleOpacity, titleTranslateY]
  );

  // Trigger native-driven diagonal wipe once the target wipe image & direction have committed
  useEffect(() => {
    if (wipeState.runId === 0 || slideCount <= 1) return;

    const targetIdx = wipeState.targetIndex;
    Animated.timing(wipeProgress, {
      toValue: 1,
      duration: DIAGONAL_WIPE_DURATION_MS,
      easing: WIPE_EASING,
      useNativeDriver: Platform.OS !== 'web',
    }).start(({ finished }) => {
      if (!finished) {
        isAnimatingRef.current = false;
        return;
      }
      currentIndexRef.current = targetIdx;
      setDisplayedTitle(slides[targetIdx]?.title ?? '');
      titleOpacity.setValue(1);
      titleTranslateY.setValue(0);

      if (baseIndexRef.current === targetIdx) {
        wipeProgress.setValue(0);
        isAnimatingRef.current = false;
      } else {
        pendingSettleIndexRef.current = targetIdx;
        setBaseIndex(targetIdx);
      }
    });
  }, [
    wipeState.runId,
    wipeState.targetIndex,
    slideCount,
    slides,
    wipeProgress,
    titleOpacity,
    titleTranslateY,
  ]);

  const startAuto = useCallback(() => {
    stopAuto();
    if (slideCount <= 1) return;
    autoTimerRef.current = setInterval(() => {
      if (!isTouchingRef.current && !isAnimatingRef.current) {
        goToSlide(1);
      }
    }, DIAGONAL_AUTO_ADVANCE_MS);
  }, [goToSlide, slideCount, stopAuto]);

  useEffect(() => {
    startAuto();
    const appSub = AppState.addEventListener('change', nextState => {
      if (nextState === 'active') {
        startAuto();
      } else {
        stopAuto();
      }
    });
    return () => {
      stopAuto();
      appSub.remove();
    };
  }, [startAuto, stopAuto]);

  const handleOpenActiveMovie = useCallback(() => {
    const activeSlide = slides[currentIndexRef.current];
    if (!activeSlide) return;
    const movieId = activeSlide.movieId || activeSlide.id;
    if (!canNavigate(`movie:${movieId}`)) return;
    safeHapticSelection();
    if (onSelectMovie) onSelectMovie(movieId);
    else if (onSlidePress) onSlidePress(movieId);
  }, [slides, onSelectMovie, onSlidePress]);

  const goToSlideRef = useRef(goToSlide);
  goToSlideRef.current = goToSlide;
  const startAutoRef = useRef(startAuto);
  startAutoRef.current = startAuto;
  const stopAutoRef = useRef(stopAuto);
  stopAutoRef.current = stopAuto;

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onMoveShouldSetPanResponder: (_, g) =>
        Math.abs(g.dx) > 10 && Math.abs(g.dx) > Math.abs(g.dy),
      onMoveShouldSetPanResponderCapture: (_, g) =>
        Math.abs(g.dx) > 12 && Math.abs(g.dx) > Math.abs(g.dy) * 1.15,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: () => {
        isTouchingRef.current = true;
        stopAutoRef.current();
      },
      onPanResponderRelease: (_, g) => {
        isTouchingRef.current = false;
        const step = calculateHorizontalSwipeStep(
          g.dx,
          g.vx,
          DIAGONAL_SWIPE_THRESHOLD_PX
        );
        if (step !== 0) {
          goToSlideRef.current(step);
        }
        startAutoRef.current();
      },
      onPanResponderTerminate: () => {
        isTouchingRef.current = false;
        startAutoRef.current();
      },
    })
  ).current;

  const geometry = useMemo(
    () =>
      computeDiagonalWipeGeometry(
        stageWidth,
        stageHeight,
        wipeState.direction,
        DIAGONAL_SLANT_DEG
      ),
    [stageWidth, stageHeight, wipeState.direction]
  );

  if (slideCount === 0) return null;

  const maskTranslateX = wipeProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [geometry.maskStartTranslateX, geometry.maskEndTranslateX],
  });

  const counterMaskTranslateX = wipeProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [-geometry.maskStartTranslateX, -geometry.maskEndTranslateX],
  });

  const beamTranslateX = wipeProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [geometry.beamStartTranslateX, geometry.beamEndTranslateX],
  });

  const beamOpacity = wipeProgress.interpolate({
    inputRange: [0, 0.16, 0.5, 0.84, 1],
    outputRange: [0, 0.55, 0.92, 0.55, 0],
  });

  const wipeVisibility = wipeProgress.interpolate({
    inputRange: [0, 0.001, 1],
    outputRange: [0, 1, 1],
  });

  const beamHeight = Math.ceil(stageHeight * 1.45);
  const baseImageSource = resolveImageSource(slides[baseIndex]);
  const nextImageSource = resolveImageSource(slides[wipeState.targetIndex]);

  return (
    <View style={styles.outerSection} {...panResponder.panHandlers}>
      <Pressable
        onPress={handleOpenActiveMovie}
        onPressIn={() => {
          isTouchingRef.current = true;
          stopAuto();
        }}
        onPressOut={() => {
          isTouchingRef.current = false;
          startAuto();
        }}
        accessibilityRole="button"
        accessibilityLabel={`${displayedTitle} banneri`}
        style={[
          styles.stage,
          {
            width: stageWidth,
            height: stageHeight,
          },
        ]}
      >
        {/* 1. Base Layer (Current Movie Artwork — Cached via expo-image) */}
        {baseImageSource && (
          <Image
            source={baseImageSource}
            style={styles.artworkImage}
            contentFit="cover"
            cachePolicy="memory-disk"
            priority="high"
          />
        )}

        {/* 2. Diagonal Wipe Layer (Counter-Rotated Stationary Incoming Artwork) */}
        <Animated.View
          pointerEvents="none"
          collapsable={false}
          style={[
            styles.diagonalMaskWrapper,
            {
              width: geometry.maskWidth,
              height: geometry.maskHeight,
              left: (stageWidth - geometry.maskWidth) / 2,
              top: (stageHeight - geometry.maskHeight) / 2,
              opacity: wipeVisibility,
              transform: [
                { rotate: `${geometry.angleDeg}deg` },
                { translateX: maskTranslateX },
              ],
            },
          ]}
        >
          <Animated.View
            pointerEvents="none"
            collapsable={false}
            style={[
              styles.diagonalCounterStage,
              {
                width: stageWidth,
                height: stageHeight,
                left: (geometry.maskWidth - stageWidth) / 2,
                top: (geometry.maskHeight - stageHeight) / 2,
                transform: [
                  { translateX: counterMaskTranslateX },
                  { rotate: `${-geometry.angleDeg}deg` },
                ],
              },
            ]}
          >
            {nextImageSource && (
              <Image
                source={nextImageSource}
                style={styles.artworkImage}
                contentFit="cover"
                cachePolicy="memory-disk"
                priority="high"
              />
            )}
          </Animated.View>
        </Animated.View>

        {/* 3. Soft Translucent White Diagonal Light Beam (Zero Neon Blue Lines) */}
        <Animated.View
          pointerEvents="none"
          style={[
            styles.lightBeam,
            {
              width: BEAM_WIDTH,
              height: beamHeight,
              left: (stageWidth - BEAM_WIDTH) / 2,
              top: (stageHeight - beamHeight) / 2,
              opacity: beamOpacity,
              transform: [
                { rotate: `${geometry.angleDeg}deg` },
                { translateX: beamTranslateX },
              ],
            },
          ]}
        >
          <LinearGradient
            colors={[
              'rgba(255, 255, 255, 0)',
              'rgba(255, 255, 255, 0.08)',
              'rgba(255, 255, 255, 0.26)',
              'rgba(255, 255, 255, 0.48)',
              'rgba(255, 255, 255, 0.26)',
              'rgba(255, 255, 255, 0.08)',
              'rgba(255, 255, 255, 0)',
            ]}
            locations={[0, 0.16, 0.34, 0.5, 0.66, 0.84, 1]}
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>

        {/* 4. Bottom Dark Vignette + Decoupled Cross-Fading Title (Never Split/Overlapped) */}
        <LinearGradient
          pointerEvents="none"
          colors={['transparent', 'rgba(8, 12, 18, 0.75)', '#080C12']}
          locations={[0, 0.58, 1]}
          style={styles.bottomVignette}
        >
          <Animated.Text
            numberOfLines={2}
            style={[
              styles.heroTitleText,
              {
                opacity: titleOpacity,
                transform: [{ translateY: titleTranslateY }],
              },
            ]}
          >
            {displayedTitle.toUpperCase()}
          </Animated.Text>
        </LinearGradient>
      </Pressable>
    </View>
  );
}

export default DiagonalHeroBanner;

const styles = StyleSheet.create({
  outerSection: {
    width: '100%',
    paddingHorizontal: DIAGONAL_SIDE_MARGIN,
    paddingTop: 4,
    paddingBottom: 8,
    alignItems: 'center',
  },
  stage: {
    borderRadius: DIAGONAL_BORDER_RADIUS,
    overflow: 'hidden',
    backgroundColor: '#131922',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.10)',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 18 },
    shadowOpacity: 0.85,
    shadowRadius: 24,
    elevation: 14,
    position: 'relative',
  },
  artworkImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
  },
  diagonalMaskWrapper: {
    position: 'absolute',
    overflow: 'hidden',
  },
  diagonalCounterStage: {
    position: 'absolute',
  },
  lightBeam: {
    position: 'absolute',
  },
  bottomVignette: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 125,
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingBottom: 20,
    paddingHorizontal: 20,
  },
  heroTitleText: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: 0.6,
    textAlign: 'center',
  },
});
