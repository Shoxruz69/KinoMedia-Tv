import React, { useRef, useEffect, useCallback } from 'react';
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

export const CARD_HEIGHT = 316;
export const CARD_SPACING = 12;
export const SNAP_INTERVAL = CARD_HEIGHT + CARD_SPACING; // 328
export const STAGE_HEIGHT = 364; // Allows top & bottom neighboring cards to peek cleanly like CineRama

/**
 * CineRama-style Top Hero Banner Carousel
 * Vertical (Up/Down) Paging & Peek Cards with Smooth Scaling & Dimming
 */
export function VerticalHeroBanner({
  slides = DEFAULT_HERO_SLIDES,
  onSelectMovie,
  onSlidePress,
}: Props) {
  const { width: screenWidth } = useWindowDimensions();
  const cardWidth = Math.round(screenWidth * 0.76);
  const verticalPad = (STAGE_HEIGHT - CARD_HEIGHT) / 2;

  const scrollY = useRef(new Animated.Value(0)).current;
  const listRef = useRef<FlatList<HeroMovieSlide>>(null);
  const currentIndexRef = useRef(0);
  const isDraggingRef = useRef(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const stopAuto = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const startAuto = useCallback(() => {
    stopAuto();
    if (slides.length <= 1) return;
    timerRef.current = setInterval(() => {
      if (isDraggingRef.current) return;
      const next = (currentIndexRef.current + 1) % slides.length;
      currentIndexRef.current = next;
      listRef.current?.scrollToOffset({
        offset: next * SNAP_INTERVAL,
        animated: true,
      });
    }, 4000);
  }, [slides.length, stopAuto]);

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
    const idx = Math.round(offsetY / SNAP_INTERVAL);
    if (idx >= 0 && idx < slides.length) {
      currentIndexRef.current = idx;
    }
    isDraggingRef.current = false;
    startAuto();
  };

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

  return (
    <View style={[styles.stage, { height: STAGE_HEIGHT }]}>
      <Animated.FlatList
        ref={listRef}
        data={slides}
        keyExtractor={item => item.id}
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
            outputRange: [0.42, 1, 0.42],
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
                  marginBottom: index === slides.length - 1 ? 0 : CARD_SPACING,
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
                  colors={['transparent', 'rgba(8, 12, 18, 0.70)', '#080C12']}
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
    marginTop: 4,
    marginBottom: 8,
  },
  cardContainer: {
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: '#131922',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.10)',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.75,
    shadowRadius: 36,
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
    height: 120,
  },
  titleWrap: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 18,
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
