import React, { useRef, useEffect, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  Image,
  Animated,
  FlatList,
  Pressable,
  useWindowDimensions,
  NativeSyntheticEvent,
  NativeScrollEvent,
  StyleSheet,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { localArt } from '../../assets/art';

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
export const STAGE_HEIGHT = 368; // Leaves 35px top & bottom -> ~25px of prev/next cards visibly peeking!
export const LOOP_MULTIPLIER = 40;

/**
 * CineRama-style Top Hero Banner Carousel
 * Visible Top/Bottom Peeking Cards + True Bidirectional Infinite Loop
 */
export function VerticalHeroBanner({
  slides = DEFAULT_HERO_SLIDES,
  onSelectMovie,
  onSlidePress,
}: Props) {
  const { width: screenWidth } = useWindowDimensions();
  const cardWidth = Math.round(screenWidth * 0.76);
  const verticalPad = (STAGE_HEIGHT - CARD_HEIGHT) / 2; // 35px

  const baseCount = slides.length;
  const middleStartIndex = useMemo(
    () => (baseCount > 0 ? Math.floor(LOOP_MULTIPLIER / 2) * baseCount : 0),
    [baseCount]
  );

  // Build infinite virtual loop list so top & bottom neighbors ALWAYS peek (even at slide #1)
  const loopedSlides = useMemo(() => {
    if (baseCount === 0) return [];
    const arr: Array<HeroMovieSlide & { _loopKey: string }> = [];
    for (let m = 0; m < LOOP_MULTIPLIER; m++) {
      for (let i = 0; i < baseCount; i++) {
        const item = slides[i]!;
        arr.push({
          ...item,
          _loopKey: `${item.id}_loop_${m}_${i}`,
        });
      }
    }
    return arr;
  }, [slides, baseCount]);

  const scrollY = useRef(new Animated.Value(middleStartIndex * SNAP_INTERVAL)).current;
  const listRef = useRef<FlatList<HeroMovieSlide & { _loopKey: string }>>(null);
  const currentIndexRef = useRef(middleStartIndex);
  const isDraggingRef = useRef(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Jump immediately to the middle block on mount so top & bottom peeking cards are visible right away
  useEffect(() => {
    if (baseCount > 0) {
      currentIndexRef.current = middleStartIndex;
      const initialOffset = middleStartIndex * SNAP_INTERVAL;
      scrollY.setValue(initialOffset);
      const frameId = requestAnimationFrame(() => {
        listRef.current?.scrollToOffset({ offset: initialOffset, animated: false });
      });
      return () => cancelAnimationFrame(frameId);
    }
  }, [baseCount, middleStartIndex, scrollY]);

  const stopAuto = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const startAuto = useCallback(() => {
    stopAuto();
    if (baseCount <= 1) return;
    timerRef.current = setInterval(() => {
      if (isDraggingRef.current) return;
      const next = currentIndexRef.current + 1;
      currentIndexRef.current = next;
      listRef.current?.scrollToOffset({
        offset: next * SNAP_INTERVAL,
        animated: true,
      });
    }, 4000);
  }, [baseCount, stopAuto]);

  useEffect(() => {
    startAuto();
    return () => stopAuto();
  }, [startAuto, stopAuto]);

  const handleScrollBeginDrag = () => {
    isDraggingRef.current = true;
    stopAuto();
  };

  const handleMomentumScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offsetY = e.nativeEvent.contentOffset.y;
    let settledIndex = Math.round(offsetY / SNAP_INTERVAL);

    // Silently re-center into the middle loop block if user scrolls far up or down
    if (baseCount > 1) {
      const minSafe = baseCount * 4;
      const maxSafe = loopedSlides.length - baseCount * 4;
      if (settledIndex < minSafe || settledIndex > maxSafe) {
        const normalizedMod = ((settledIndex % baseCount) + baseCount) % baseCount;
        settledIndex = middleStartIndex + normalizedMod;
        const resetOffset = settledIndex * SNAP_INTERVAL;
        listRef.current?.scrollToOffset({ offset: resetOffset, animated: false });
      }
    }

    currentIndexRef.current = settledIndex;
    isDraggingRef.current = false;
    startAuto();
  };

  const getItemLayout = useCallback(
    (_: ArrayLike<HeroMovieSlide & { _loopKey: string }> | null | undefined, index: number) => ({
      length: SNAP_INTERVAL,
      offset: SNAP_INTERVAL * index,
      index,
    }),
    []
  );

  const handlePressItem = (item: HeroMovieSlide) => {
    try {
      void Haptics.selectionAsync();
    } catch {
      // fallback
    }
    const targetId = item.movieId || item.id;
    if (onSelectMovie) {
      onSelectMovie(targetId);
    } else if (onSlidePress) {
      onSlidePress(targetId);
    }
  };

  if (baseCount === 0) return null;

  return (
    <View style={[styles.stage, { height: STAGE_HEIGHT }]}>
      <Animated.FlatList
        ref={listRef as any}
        data={loopedSlides}
        keyExtractor={item => item._loopKey}
        initialScrollIndex={middleStartIndex}
        getItemLayout={getItemLayout}
        showsVerticalScrollIndicator={false}
        nestedScrollEnabled
        snapToInterval={SNAP_INTERVAL}
        snapToAlignment="start"
        decelerationRate="fast"
        bounces={false}
        contentContainerStyle={{
          paddingVertical: verticalPad,
          alignItems: 'center',
        }}
        onScrollBeginDrag={handleScrollBeginDrag}
        onMomentumScrollEnd={handleMomentumScrollEnd}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: true }
        )}
        scrollEventThrottle={16}
        renderItem={({ item, index }) => {
          const inputRange = [
            (index - 1) * SNAP_INTERVAL,
            index * SNAP_INTERVAL,
            (index + 1) * SNAP_INTERVAL,
          ];

          const scale = scrollY.interpolate({
            inputRange,
            outputRange: [0.9, 1, 0.9],
            extrapolate: 'clamp',
          });

          const opacity = scrollY.interpolate({
            inputRange,
            outputRange: [0.58, 1, 0.58],
            extrapolate: 'clamp',
          });

          const rawImage = item.image ?? item.imageSource;
          const imageSrc =
            typeof rawImage === 'string' ? { uri: rawImage } : rawImage;

          return (
            <Animated.View
              style={[
                styles.cardContainer,
                {
                  width: cardWidth,
                  height: CARD_HEIGHT,
                  marginBottom: CARD_SPACING,
                  transform: [{ scale }],
                  opacity,
                },
              ]}
            >
              <Pressable
                onPress={() => handlePressItem(item)}
                style={styles.pressable}
                accessibilityRole="button"
                accessibilityLabel={`${item.title} filmini ko'rish`}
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
                  pointerEvents="none"
                />
                <View style={styles.titleWrap} pointerEvents="none">
                  <Text style={styles.title} numberOfLines={2}>
                    {item.title.toUpperCase()}
                  </Text>
                </View>
              </Pressable>
            </Animated.View>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  stage: {
    width: '100%',
    backgroundColor: '#080C12',
    overflow: 'hidden',
    marginTop: 2,
    marginBottom: 8,
  },
  cardContainer: {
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
  pressable: {
    width: '100%',
    height: '100%',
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
