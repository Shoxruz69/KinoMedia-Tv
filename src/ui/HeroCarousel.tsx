import React, { useRef, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  Image,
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

export interface HeroSlideItem {
  id: string;
  movieId?: string;
  title: string;
  image?: any;
  imageSource?: any;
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

interface HeroBannerCarouselProps {
  slides?: HeroSlideItem[];
  onSelectMovie?: (movieId: string) => void;
  onSlidePress?: (movieId: string) => void;
}

/**
 * Native Hardware-Accelerated Horizontal Paging Hero Carousel
 * Powered by React Native FlatList with pagingEnabled and GPU scroll-snapping.
 * Zero manual coordinate math, zero z-index conflicts, and zero image-title desync.
 */
export function HeroCarousel({
  slides = DEFAULT_SLIDES,
  onSelectMovie,
  onSlidePress,
}: HeroBannerCarouselProps) {
  const { width: screenWidth } = useWindowDimensions();
  const flatListRef = useRef<FlatList<HeroSlideItem>>(null);
  const currentIndexRef = useRef(0);
  const isUserDraggingRef = useRef(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const stopAutoScroll = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const startAutoScroll = useCallback(() => {
    stopAutoScroll();
    if (slides.length <= 1) return;

    timerRef.current = setInterval(() => {
      if (isUserDraggingRef.current) return;
      const nextIndex = (currentIndexRef.current + 1) % slides.length;
      currentIndexRef.current = nextIndex;
      flatListRef.current?.scrollToIndex({
        index: nextIndex,
        animated: true,
      });
    }, 4000);
  }, [slides.length, stopAutoScroll]);

  useEffect(() => {
    startAutoScroll();
    return () => stopAutoScroll();
  }, [startAutoScroll, stopAutoScroll]);

  const handleScrollBeginDrag = () => {
    isUserDraggingRef.current = true;
    stopAutoScroll();
  };

  const handleMomentumScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offsetX = e.nativeEvent.contentOffset.x;
    const settledIndex = Math.round(offsetX / screenWidth);
    if (settledIndex >= 0 && settledIndex < slides.length) {
      currentIndexRef.current = settledIndex;
    }
    isUserDraggingRef.current = false;
    startAutoScroll();
  };

  const getItemLayout = useCallback(
    (_: ArrayLike<HeroSlideItem> | null | undefined, index: number) => ({
      length: screenWidth,
      offset: screenWidth * index,
      index,
    }),
    [screenWidth]
  );

  const handlePressItem = (item: HeroSlideItem) => {
    try {
      void Haptics.selectionAsync();
    } catch {
      // ignore
    }
    const targetMovieId = item.movieId || item.id;
    if (onSelectMovie) {
      onSelectMovie(targetMovieId);
    } else if (onSlidePress) {
      onSlidePress(targetMovieId);
    }
  };

  return (
    <View style={[styles.wrapper, { width: screenWidth }]}>
      <FlatList
        ref={flatListRef}
        data={slides}
        keyExtractor={item => item.id}
        horizontal
        pagingEnabled
        bounces={false}
        decelerationRate="fast"
        snapToInterval={screenWidth}
        snapToAlignment="start"
        showsHorizontalScrollIndicator={false}
        getItemLayout={getItemLayout}
        onScrollBeginDrag={handleScrollBeginDrag}
        onMomentumScrollEnd={handleMomentumScrollEnd}
        onScrollToIndexFailed={info => {
          flatListRef.current?.scrollToOffset({
            offset: info.index * screenWidth,
            animated: true,
          });
        }}
        scrollEventThrottle={16}
        renderItem={({ item }) => {
          const rawImage = item.image ?? item.imageSource;
          const imageSource =
            typeof rawImage === 'string' ? { uri: rawImage } : rawImage;

          return (
            <Pressable
              onPress={() => handlePressItem(item)}
              style={[styles.slide, { width: screenWidth }]}
              accessibilityRole="button"
              accessibilityLabel={`${item.title} filmini tomosha qilish`}
            >
              <Image
                source={imageSource}
                style={styles.poster}
                resizeMode="cover"
              />
              <LinearGradient
                colors={['transparent', 'rgba(8, 12, 18, 0.72)', '#080C12']}
                locations={[0.35, 0.72, 1]}
                style={styles.gradient}
                pointerEvents="none"
              />
              <View style={styles.titleContainer} pointerEvents="none">
                <Text style={styles.title} numberOfLines={1}>
                  {item.title.toUpperCase()}
                </Text>
              </View>
            </Pressable>
          );
        }}
      />
    </View>
  );
}

export const HeroBannerCarousel = HeroCarousel;

const styles = StyleSheet.create({
  wrapper: {
    height: 236,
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
    marginTop: 8,
    marginBottom: 4,
  },
  slide: {
    height: 236,
    position: 'relative',
    overflow: 'hidden',
  },
  poster: {
    width: '100%',
    height: '100%',
  },
  gradient: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 112,
  },
  titleContainer: {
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
    letterSpacing: 0.8,
    textAlign: 'center',
    textTransform: 'uppercase',
    textShadowColor: 'rgba(0, 0, 0, 0.9)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 10,
  },
});
