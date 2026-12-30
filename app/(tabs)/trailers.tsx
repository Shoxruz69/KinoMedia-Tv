import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  FlatList,
  Share,
  Platform,
  Animated,
  Easing,
  BackHandler,
  useWindowDimensions,
} from 'react-native';
import { Image } from 'expo-image';
import { useRouter, useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useVideoPlayer, VideoView } from 'expo-video';
import Svg, { Path } from 'react-native-svg';
import { KinoMediaLogo } from '../../src/components/KinoMediaLogo';
import { AppGradientBackground } from '../../src/ui/AppGradientBackground';
import { TrailerCommentsModal } from '../../src/components/trailers/TrailerCommentsModal';
import { localArt } from '../../assets/art';
import { colors, radii } from '../../src/theme/tokens';
import { useAppStore } from '../../src/store';
import { canNavigate } from '../../src/utils/safeNavigation';

interface TrailerItem {
  id: string;
  movieId: string;
  title: string;
  year: string;
  rating: string;
  genres: string;
  quality: string;
  logline: string;
  dubbing: string;
  artKey: keyof typeof localArt;
  videoUrl: string;
  likes: string;
  comments: string;
}

const TRAILER_FEED: TrailerItem[] = [
  {
    id: 't-gladiator2',
    movieId: 'kadr-gladiator2',
    title: 'Gladiator II',
    year: '2024',
    rating: '8.7',
    genres: 'Jangari, Tarixiy',
    quality: '4K HDR',
    logline: 'Rim imperiyasi qulash arafasida. Yangi qahramon afsonaviy Kolizey qumlarida sharaf va ozodlik uchun kurashga kirishadi.',
    dubbing: 'KinoMedia Tv • Rasmiy O‘zbekcha',
    artKey: 'trailer-gladiator2',
    videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
    likes: '42.8k',
    comments: '1.4k',
  },
  {
    id: 't-dune2',
    movieId: 'kadr-dune2',
    title: 'Dune: 2-Qism',
    year: '2024',
    rating: '8.8',
    genres: 'Fantastika, Sarguzasht',
    quality: 'IMAX 70mm',
    logline: 'Pol Atreydes va Fremenlar imperiyaga qarshi misli ko‘rilmagan muqaddas qasos jangini boshlaydilar.',
    dubbing: 'KinoMedia Tv • Rasmiy O‘zbekcha',
    artKey: 'poster-dune2',
    videoUrl: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
    likes: '58.2k',
    comments: '2.1k',
  },
  {
    id: 't-bladerunner2049',
    movieId: 'kadr-bladerunner2049',
    title: 'Blade Runner 2049',
    year: '2017',
    rating: '8.8',
    genres: 'Kiberpank, Neo-noir',
    quality: 'Dolby Atmos',
    logline: 'Yashirin sirlar jamiyatning so‘nggi qoldiqlarini ham butunlay yo‘q qilib yuborishi mumkin bo‘lgan dahshatli haqiqat.',
    dubbing: 'KinoMedia Tv • Rasmiy O‘zbekcha',
    artKey: 'poster-bladerunner2049',
    videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
    likes: '34.6k',
    comments: '980',
  },
  {
    id: 't-interstellar',
    movieId: 'kadr-interstellar',
    title: 'Interstellar',
    year: '2014',
    rating: '9.2',
    genres: 'Kosmos, Drama',
    quality: 'IMAX 70mm',
    logline: 'Insoniyat kelajagi uchun yulduzlararo sayohatga chiqqan tadqiqotchilar jamoasining buyuk qahramonlik missiyasi.',
    dubbing: 'KinoMedia Tv • Rasmiy O‘zbekcha',
    artKey: 'genre-scifi',
    videoUrl: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
    likes: '71.5k',
    comments: '3.4k',
  },
];

interface TrailerVideoLayerProps {
  videoUrl: string;
  isActive: boolean;
  isMuted: boolean;
  isPaused: boolean;
}

/**
 * Isolated Video Layer mounted ONLY for the active slide (activeIndex)
 * and immediate next slide (activeIndex + 1) to eliminate RAM/GPU lag.
 */
const TrailerVideoLayer = React.memo(function TrailerVideoLayer({
  videoUrl,
  isActive,
  isMuted,
  isPaused,
}: TrailerVideoLayerProps) {
  const player = useVideoPlayer(videoUrl, p => {
    p.loop = true;
    p.muted = isMuted;
    if (isActive && !isPaused) {
      try {
        p.play();
      } catch {
        // ignore web autoplay restriction
      }
    }
  });

  useEffect(() => {
    if (!player) return;
    player.muted = isMuted;
  }, [player, isMuted]);

  useEffect(() => {
    if (!player) return;
    if (isActive && !isPaused) {
      try {
        player.play();
      } catch {
        // ignore web autoplay restriction
      }
    } else {
      try {
        player.pause();
      } catch {
        // ignore pause error
      }
      if (!isActive) {
        try {
          player.currentTime = 0;
        } catch {
          // ignore seek bounds
        }
      }
    }
  }, [player, isActive, isPaused]);

  return (
    <VideoView
      player={player}
      style={StyleSheet.absoluteFill}
      contentFit="cover"
      nativeControls={false}
    />
  );
});

interface TrailerSlideProps {
  item: TrailerItem;
  isActive: boolean;
  shouldMountVideo: boolean;
  isMuted: boolean;
  isPaused: boolean;
  containerHeight: number;
  windowWidth: number;
  bottomOffset: number;
  isLiked: boolean;
  isSaved: boolean;
  spinInterpolate: Animated.AnimatedInterpolation<string>;
  pulseAnim: Animated.Value;
  bar1Anim: Animated.Value;
  bar2Anim: Animated.Value;
  bar3Anim: Animated.Value;
  onTogglePlayPause: (id: string) => void;
  onToggleLike: (id: string) => void;
  onToggleBookmark: (movieId: string) => void;
  onOpenComments: (item: TrailerItem) => void;
  onShare: (item: TrailerItem) => void;
  onWatch: (movieId: string) => void;
}

const TrailerSlide = React.memo(function TrailerSlide({
  item,
  isActive,
  shouldMountVideo,
  isMuted,
  isPaused,
  containerHeight,
  windowWidth,
  bottomOffset,
  isLiked,
  isSaved,
  spinInterpolate,
  pulseAnim,
  bar1Anim,
  bar2Anim,
  bar3Anim,
  onTogglePlayPause,
  onToggleLike,
  onToggleBookmark,
  onOpenComments,
  onShare,
  onWatch,
}: TrailerSlideProps) {
  return (
    <View style={[styles.page, { height: containerHeight, width: windowWidth }]}>
      {/* Background Poster Thumbnail (Instant Cached Fallback) */}
      <Image
        source={localArt[item.artKey]}
        style={StyleSheet.absoluteFill}
        contentFit="cover"
        cachePolicy="memory-disk"
      />

      {/* Mount Video Decoder ONLY for Active & Next Trailer (Zero Background RAM Waste) */}
      {shouldMountVideo && (
        <TrailerVideoLayer
          videoUrl={item.videoUrl}
          isActive={isActive}
          isMuted={isMuted}
          isPaused={isPaused}
        />
      )}

      {/* Subtle Cinematic Vignette Fades Top & Bottom */}
      <LinearGradient
        colors={['rgba(0, 0, 0, 0.40)', 'transparent', 'rgba(0, 0, 0, 0.78)']}
        locations={[0, 0.35, 1]}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />

      {/* Tap anywhere on backdrop to Toggle Play / Pause */}
      <Pressable
        style={StyleSheet.absoluteFill}
        onPress={() => onTogglePlayPause(item.id)}
      />

      {/* 4. Custom Brand Pause ("Stop") Indicator Using New KinoMedia Tv Play Triangle */}
      {isPaused && (
        <View style={styles.centerPlayOverlay} pointerEvents="none">
          <View style={styles.pauseBrandBadge}>
            <Svg width={30} height={30} viewBox="0 0 100 100">
              {/* Deep Burgundy Right Highlight Edge */}
              <Path
                d="M 32 18 L 84 48 C 89 51 89 57 84 60 L 32 90 C 27 93 22 89.5 22 84 L 22 24 C 22 18.5 27 15 32 18 Z"
                fill="#6B1F2E"
              />
              {/* Aqua Splash Rounded Play Triangle */}
              <Path
                d="M 27 19 L 77 48 C 82 51 82 57 77 60 L 27 89 C 22.5 91.6 17 88.2 17 83 L 17 25 C 17 19.8 22.5 16.4 27 19 Z"
                fill="#85CED1"
              />
            </Svg>
          </View>
        </View>
      )}

      {/* Top Floating Premyera Treyleri Badge */}
      <View
        style={[styles.topMetaShelf, { top: 68 }]}
        pointerEvents="box-none"
      >
        <View style={styles.premyeraBadge}>
          <Animated.View style={[styles.liveCyanDot, { opacity: pulseAnim }]} />
          <Text style={styles.premyeraText}>PREMYERA TREYLERI</Text>

          {/* Equalizer Audio Visualizer Bars (100% Native Driver scaleY) */}
          <View style={styles.equalizerRow}>
            <Animated.View style={[styles.equalizerBar, { height: 14, transform: [{ scaleY: bar1Anim }], backgroundColor: '#ffffff' }]} />
            <Animated.View style={[styles.equalizerBar, { height: 14, transform: [{ scaleY: bar2Anim }], backgroundColor: colors.cyan }]} />
            <Animated.View style={[styles.equalizerBar, { height: 14, transform: [{ scaleY: bar3Anim }], backgroundColor: '#ffffff' }]} />
          </View>
        </View>
      </View>

      {/* Bottom Interactive Area */}
      <View
        style={[styles.bottomDeckRow, { bottom: bottomOffset }]}
        pointerEvents="box-none"
      >
        {/* 5. Left: Clean Solid Obsidian Dark Movie Info Card */}
        <View style={styles.infoCardWrap} pointerEvents="box-none">
          <View style={styles.obsidianInfoCard}>
            {/* Title & Year + Star Rating */}
            <View style={styles.infoTitleRow}>
              <Text style={styles.infoMovieTitle} numberOfLines={1}>
                {item.title}{' '}
                <Text style={styles.infoMovieYear}>({item.year})</Text>
              </Text>
              <View style={styles.ratingBadge}>
                <Ionicons name="star" size={12} color="#F59E0B" />
                <Text style={styles.ratingBadgeText}>{item.rating}</Text>
              </View>
            </View>

            {/* Compact Genre Text */}
            <Text style={styles.infoGenresText} numberOfLines={1}>
              {item.genres}
            </Text>

            {/* 2-Line Clean Synopsis */}
            <Text style={styles.infoSynopsisText} numberOfLines={2}>
              {item.logline}
            </Text>

            {/* Verified Channel Badge (KinoMedia Tv • Rasmiy O'zbekcha) */}
            <View style={styles.verifiedChannelBadge}>
              <Ionicons name="film-outline" size={13} color={colors.cyan} />
              <Text style={styles.channelBadgeText} numberOfLines={1}>
                KinoMedia Tv • Rasmiy O‘zbekcha
              </Text>
              <Ionicons name="checkmark-circle" size={14} color={colors.cyan} />
            </View>

            {/* Full-width Solid Electric Cyan CTA Button */}
            <Pressable
              onPress={() => onWatch(item.movieId)}
              style={({ pressed }) => [
                styles.ctaWatchButton,
                pressed && styles.ctaButtonPressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel="To‘liq filmni ko‘rish"
            >
              <Ionicons name="play" size={18} color="#240B11" />
              <Text style={styles.ctaWatchText}>To‘liq filmni ko‘rish</Text>
            </Pressable>
          </View>
        </View>

        {/* Right Vertical Action Stack */}
        <View style={styles.socialDropletsColumn} pointerEvents="box-none">
          {/* 1. Like */}
          <View style={styles.dropletActionItem}>
            <Pressable
              onPress={() => onToggleLike(item.id)}
              style={({ pressed }) => [
                styles.sphericalDropletBtn,
                isLiked && styles.sphericalDropletBtnActive,
                pressed && styles.dropletPressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel="Yoqtirish"
            >
              <Ionicons
                name={isLiked ? 'heart' : 'heart-outline'}
                size={22}
                color={isLiked ? colors.cyan : '#ffffff'}
              />
            </Pressable>
            <Text style={[styles.dropletLabel, isLiked && styles.dropletLabelActive]}>
              {isLiked ? '42.9k' : item.likes}
            </Text>
          </View>

          {/* 2. Comments */}
          <View style={styles.dropletActionItem}>
            <Pressable
              onPress={() => onOpenComments(item)}
              style={({ pressed }) => [
                styles.sphericalDropletBtn,
                pressed && styles.dropletPressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel="Fikrlar"
            >
              <Ionicons name="chatbubble" size={21} color="#ffffff" />
            </Pressable>
            <Text style={styles.dropletLabel}>{item.comments}</Text>
          </View>

          {/* 3. Sevimlilar (Renamed from Ro'yxat, synced with Sevimlilar store!) */}
          <View style={styles.dropletActionItem}>
            <Pressable
              onPress={() => onToggleBookmark(item.movieId)}
              style={({ pressed }) => [
                styles.sphericalDropletBtn,
                isSaved && styles.sphericalDropletBtnActive,
                pressed && styles.dropletPressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel="Sevimlilarga saqlash"
            >
              <Ionicons
                name={isSaved ? 'bookmark' : 'bookmark-outline'}
                size={21}
                color={isSaved ? colors.cyan : '#ffffff'}
              />
            </Pressable>
            <Text style={[styles.dropletSubtext, isSaved && styles.dropletSubtextActive]}>
              Sevimlilar
            </Text>
          </View>

          {/* 4. Ulashish (Share) */}
          <View style={styles.dropletActionItem}>
            <Pressable
              onPress={() => onShare(item)}
              style={({ pressed }) => [
                styles.sphericalDropletBtn,
                pressed && styles.dropletPressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel="Do‘stlarga ulashish"
            >
              <Ionicons name="share-social" size={21} color="#ffffff" />
            </Pressable>
            <Text style={styles.dropletSubtext}>Ulashish</Text>
          </View>

          {/* 5. Sound Vinyl Disc */}
          <View style={styles.vinylDropletWrap}>
            <View style={styles.vinylGlassDroplet}>
              <Animated.View style={{ transform: [{ rotate: spinInterpolate }] }}>
                <View style={styles.vinylDiscOuter}>
                  <View style={styles.vinylGrooveRing}>
                    <View style={styles.vinylCenterLabel}>
                      <View style={styles.vinylCenterHole} />
                    </View>
                  </View>
                </View>
              </Animated.View>
            </View>
          </View>
        </View>
      </View>

      {/* Bottom Progress Scrubber Rail */}
      <View style={[styles.scrubberRail, { bottom: bottomOffset - 8 }]} pointerEvents="none">
        <LinearGradient
          colors={[colors.aqua, '#A6DFE2']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[styles.scrubberFill, { width: '88%' }]}
        />
      </View>
    </View>
  );
});

export default function TrailersScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();

  // App Store & Favorites
  const favorites = useAppStore(s => s.favorites);
  const toggleFavorite = useAppStore(s => s.toggleFavorite);
  const activeProfile = useAppStore(s => s.activeProfile);

  // Dynamic layout height for exact snapping
  const [containerHeight, setContainerHeight] = useState(windowHeight);

  // States
  const [isScreenFocused, setIsScreenFocused] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [likedIds, setLikedIds] = useState<string[]>([]);
  const [pausedIds, setPausedIds] = useState<string[]>([]);
  const [activeCommentsTrailer, setActiveCommentsTrailer] = useState<TrailerItem | null>(null);

  // Immediately pause all trailer audio/video when navigating away from Trailer tab
  useFocusEffect(
    useCallback(() => {
      setIsScreenFocused(true);
      return () => {
        setIsScreenFocused(false);
      };
    }, [])
  );

  // Android Hardware BackHandler: close Fikrlar comments sheet cleanly before navigating back
  useEffect(() => {
    if (Platform.OS === 'web' || !activeCommentsTrailer) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      setActiveCommentsTrailer(null);
      return true;
    });
    return () => sub.remove();
  }, [activeCommentsTrailer]);

  // Toast notification state
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastIcon, setToastIcon] = useState<keyof typeof Ionicons.glyphMap>('bookmark');
  const toastAnim = useRef(new Animated.Value(0)).current;
  const toastTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((message: string, icon: keyof typeof Ionicons.glyphMap) => {
    setToastMessage(message);
    setToastIcon(icon);
    if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);

    const useNative = Platform.OS !== 'web';
    Animated.timing(toastAnim, {
      toValue: 1,
      duration: 250,
      useNativeDriver: useNative,
    }).start();

    toastTimeoutRef.current = setTimeout(() => {
      Animated.timing(toastAnim, {
        toValue: 0,
        duration: 250,
        useNativeDriver: useNative,
      }).start(() => setToastMessage(null));
    }, 2200);
  }, [toastAnim]);

  // Continuous spinning vinyl disc animation (runs ONLY while Trailer tab is focused)
  const spinAnim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!isScreenFocused) return;
    const loop = Animated.loop(
      Animated.timing(spinAnim, {
        toValue: 1,
        duration: 6000,
        easing: Easing.linear,
        useNativeDriver: Platform.OS !== 'web',
      })
    );
    loop.start();
    return () => loop.stop();
  }, [spinAnim, isScreenFocused]);

  const spinInterpolate = spinAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  // Pulsing dot & audio visualizer equalizer bars (100% Native Driver on mobile)
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const bar1Anim = useRef(new Animated.Value(0.55)).current;
  const bar2Anim = useRef(new Animated.Value(1)).current;
  const bar3Anim = useRef(new Animated.Value(0.42)).current;

  useEffect(() => {
    if (!isScreenFocused) return;
    const useNative = Platform.OS !== 'web';
    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 0.35, duration: 800, useNativeDriver: useNative }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 800, useNativeDriver: useNative }),
      ])
    );
    pulseLoop.start();

    const barLoop = Animated.loop(
      Animated.sequence([
        Animated.parallel([
          Animated.timing(bar1Anim, { toValue: 1, duration: 350, useNativeDriver: useNative }),
          Animated.timing(bar2Anim, { toValue: 0.42, duration: 350, useNativeDriver: useNative }),
          Animated.timing(bar3Anim, { toValue: 0.85, duration: 350, useNativeDriver: useNative }),
        ]),
        Animated.parallel([
          Animated.timing(bar1Anim, { toValue: 0.42, duration: 350, useNativeDriver: useNative }),
          Animated.timing(bar2Anim, { toValue: 1, duration: 350, useNativeDriver: useNative }),
          Animated.timing(bar3Anim, { toValue: 0.55, duration: 350, useNativeDriver: useNative }),
        ]),
      ])
    );
    barLoop.start();

    return () => {
      pulseLoop.stop();
      barLoop.stop();
    };
  }, [pulseAnim, bar1Anim, bar2Anim, bar3Anim, isScreenFocused]);

  // 1. Top-Right Mute / Unmute handler
  const toggleMute = useCallback(() => {
    setIsMuted(prev => {
      const next = !prev;
      showToast(next ? 'Ovoz o‘chirildi' : 'Ovoz yoqildi', next ? 'volume-mute' : 'volume-high');
      return next;
    });
  }, [showToast]);

  const toggleLike = useCallback((id: string) => {
    setLikedIds(prev => {
      const alreadyLiked = prev.includes(id);
      if (!alreadyLiked) {
        showToast('Yoqtirildi', 'heart');
      }
      return alreadyLiked ? prev.filter(x => x !== id) : [...prev, id];
    });
  }, [showToast]);

  // 5. Sevimlilar Toggle Handler (Directly synced with Sevimlilar store)
  const toggleBookmark = useCallback((movieId: string) => {
    const alreadySaved = favorites.includes(movieId);
    toggleFavorite(movieId);
    showToast(
      alreadySaved ? 'Sevimlilardan o‘chirildi' : 'Sevimlilar ro‘yxatiga qo‘shildi',
      'bookmark'
    );
  }, [favorites, toggleFavorite, showToast]);

  // 4. Tap-to-Pause interaction
  const togglePlayPause = useCallback((id: string) => {
    setPausedIds(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  }, []);

  const handleShare = useCallback(async (item: TrailerItem) => {
    try {
      showToast('Havola nusxalandi!', 'link');
      await Share.share({
        title: item.title,
        message: `KinoMedia Tv ilovasida "${item.title}" treylerini tomosha qiling!`,
      });
    } catch {
      // dismiss
    }
  }, [showToast]);

  const handleWatch = useCallback((movieId: string) => {
    if (!canNavigate(`movie:${movieId}`, 500)) return;
    setIsScreenFocused(false);
    router.push({
      pathname: '/movie/[id]',
      params: { id: movieId },
    });
  }, [router]);

  const handleOpenComments = useCallback((item: TrailerItem) => {
    setActiveCommentsTrailer(item);
  }, []);

  const handleCloseComments = useCallback(() => {
    setActiveCommentsTrailer(null);
  }, []);

  // Strict 1-video-per-swipe viewability tracker
  const onViewableItemsChanged = useRef(({ viewableItems }: { viewableItems: Array<{ index?: number | null }> }) => {
    const first = viewableItems[0];
    if (first && first.index != null) {
      setActiveIndex(first.index);
    }
  }).current;

  const viewabilityConfig = useRef({
    itemVisiblePercentThreshold: 60,
  }).current;

  const bottomOffset = insets.bottom + 92;

  const renderTrailerItem = useCallback(
    ({ item, index }: { item: TrailerItem; index: number }) => (
      <TrailerSlide
        item={item}
        isActive={isScreenFocused && index === activeIndex}
        shouldMountVideo={
          isScreenFocused && (index === activeIndex || index === activeIndex + 1)
        }
        isMuted={isMuted}
        isPaused={pausedIds.includes(item.id)}
        containerHeight={containerHeight}
        windowWidth={windowWidth}
        bottomOffset={bottomOffset}
        isLiked={likedIds.includes(item.id)}
        isSaved={favorites.includes(item.movieId)}
        spinInterpolate={spinInterpolate}
        pulseAnim={pulseAnim}
        bar1Anim={bar1Anim}
        bar2Anim={bar2Anim}
        bar3Anim={bar3Anim}
        onTogglePlayPause={togglePlayPause}
        onToggleLike={toggleLike}
        onToggleBookmark={toggleBookmark}
        onOpenComments={handleOpenComments}
        onShare={handleShare}
        onWatch={handleWatch}
      />
    ),
    [
      isScreenFocused,
      activeIndex,
      isMuted,
      pausedIds,
      containerHeight,
      windowWidth,
      bottomOffset,
      likedIds,
      favorites,
      spinInterpolate,
      pulseAnim,
      bar1Anim,
      bar2Anim,
      bar3Anim,
      togglePlayPause,
      toggleLike,
      toggleBookmark,
      handleOpenComments,
      handleShare,
      handleWatch,
    ]
  );

  return (
    <AppGradientBackground
      style={styles.container}
      onLayout={e => {
        const h = e.nativeEvent.layout.height;
        if (h > 0 && Math.abs(h - containerHeight) > 2) {
          setContainerHeight(h);
        }
      }}
    >
      {/* 1. Fixed Top Bar: Single Clean KinoMedia Logo (Left) + Circular Mute Speaker Button (Right) */}
      <View style={[styles.topHeader, { paddingTop: Math.max(insets.top, 14) }]} pointerEvents="box-none">
        <LinearGradient
          colors={['rgba(0, 0, 0, 0.75)', 'rgba(0, 0, 0, 0.25)', 'transparent']}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />

        <View style={styles.headerInnerRow} pointerEvents="box-none">
          {/* Clean KinoMedia Tv Brand (Light over video) */}
          <KinoMediaLogo size={30} variant="light" />

          {/* Top-Right Circular Mute / Unmute Speaker Button (HD 60FPS badge deleted!) */}
          <Pressable
            onPress={toggleMute}
            style={({ pressed }) => [
              styles.topSoundDroplet,
              pressed && styles.dropletPressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel={isMuted ? 'Ovozni yoqish' : 'Ovozni o‘chirish'}
          >
            <Ionicons
              name={isMuted ? 'volume-mute' : 'volume-high'}
              size={20}
              color="#ffffff"
            />
          </Pressable>
        </View>
      </View>

      {/* Floating Toast Feedback */}
      {toastMessage && (
        <Animated.View
          style={[
            styles.floatingToastPill,
            {
              top: Math.max(insets.top, 14) + 64,
              opacity: toastAnim,
              transform: [
                {
                  translateY: toastAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [-10, 0],
                  }),
                },
              ],
            },
          ]}
          pointerEvents="none"
        >
          <Ionicons name={toastIcon} size={17} color={colors.cyan} />
          <Text style={styles.floatingToastText}>{toastMessage}</Text>
        </Animated.View>
      )}

      {/* 2. Instagram Reels-Style Strict 1-Video-Per-Swipe Vertical Feed */}
      <FlatList
        data={TRAILER_FEED}
        keyExtractor={item => item.id}
        pagingEnabled={true}
        disableIntervalMomentum={true}
        decelerationRate="fast"
        snapToInterval={containerHeight}
        snapToAlignment="start"
        bounces={false}
        showsVerticalScrollIndicator={false}
        maxToRenderPerBatch={2}
        windowSize={3}
        initialNumToRender={1}
        removeClippedSubviews={Platform.OS === 'android'}
        getItemLayout={(_, index) => ({
          length: containerHeight,
          offset: containerHeight * index,
          index,
        })}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
        renderItem={renderTrailerItem}
      />

      {/* 6. Isolated Comments Modal Sheet — Solid Obsidian Dark (#0D131C) */}
      <TrailerCommentsModal
        trailer={activeCommentsTrailer}
        authorName={activeProfile?.name || 'Siz'}
        bottomInset={insets.bottom}
        onClose={handleCloseComments}
      />
    </AppGradientBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  page: {
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#000000',
  },

  /* 1. Fixed Top Bar */
  topHeader: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 40,
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  headerInnerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 52,
  },
  topSoundDroplet: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(133, 206, 209, 0.35)',
    backgroundColor: '#6B1F2E',
    shadowColor: '#240B11',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 4,
  },

  /* Floating Toast Notification */
  floatingToastPill: {
    position: 'absolute',
    alignSelf: 'center',
    zIndex: 60,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: radii.full,
    borderWidth: 1,
    borderColor: 'rgba(133, 206, 209, 0.42)',
    backgroundColor: '#6B1F2E',
    overflow: 'hidden',
    shadowColor: '#240B11',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
  },
  floatingToastText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#F6EFE4',
  },

  /* 4. Center Play/Pause Tap Feedback Overlay (Custom KinoMedia Tv Play Triangle) */
  centerPlayOverlay: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 25,
  },
  pauseBrandBadge: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(84, 22, 34, 0.88)',
    borderWidth: 1,
    borderColor: 'rgba(133, 206, 209, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#240B11',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.6,
    shadowRadius: 20,
    elevation: 12,
  },

  /* Top Meta Shelf: Premyera Treyleri Badge */
  topMetaShelf: {
    position: 'absolute',
    left: 14,
    right: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    zIndex: 30,
  },
  premyeraBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radii.full,
    borderWidth: 1,
    borderColor: 'rgba(133, 206, 209, 0.35)',
    backgroundColor: '#6B1F2E',
  },
  liveCyanDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: colors.cyan,
  },
  premyeraText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#F6EFE4',
    letterSpacing: 0.8,
  },
  equalizerRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 2,
    height: 14,
    marginLeft: 3,
  },
  equalizerBar: {
    width: 2,
    borderRadius: 1,
  },

  /* Bottom Deck: Left Card + Right Action Column */
  bottomDeckRow: {
    position: 'absolute',
    left: 12,
    right: 12,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 10,
    zIndex: 30,
  },

  /* 5. Left: Editorial Deep Burgundy Movie Info Card */
  infoCardWrap: {
    flex: 1,
    minWidth: 0,
  },
  obsidianInfoCard: {
    backgroundColor: 'rgba(107, 31, 46, 0.94)',
    borderWidth: 1,
    borderColor: 'rgba(133, 206, 209, 0.35)',
    borderRadius: 20,
    padding: 14,
    shadowColor: '#240B11',
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.55,
    shadowRadius: 36,
    elevation: 12,
  },
  infoTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 3,
  },
  infoMovieTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: '800',
    color: '#F6EFE4',
    letterSpacing: -0.3,
  },
  infoMovieYear: {
    fontSize: 14,
    fontWeight: '500',
    color: '#E6DCCB',
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 7,
    paddingVertical: 2.5,
    borderRadius: 8,
    backgroundColor: '#541622',
    borderWidth: 1,
    borderColor: 'rgba(133, 206, 209, 0.25)',
  },
  ratingBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#F59E0B',
  },
  infoGenresText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#E6DCCB',
    marginBottom: 6,
  },
  infoSynopsisText: {
    fontSize: 12,
    lineHeight: 16.5,
    color: '#F6EFE4',
    marginBottom: 10,
  },
  verifiedChannelBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 9,
    paddingVertical: 4.5,
    borderRadius: 10,
    backgroundColor: '#541622',
    borderWidth: 1,
    borderColor: 'rgba(133, 206, 209, 0.25)',
    alignSelf: 'flex-start',
    marginBottom: 10,
  },
  channelBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#F6EFE4',
  },
  ctaWatchButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.cyan,
    height: 44,
    borderRadius: 12,
    shadowColor: '#240B11',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 18,
    elevation: 8,
  },
  ctaWatchText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#240B11',
    letterSpacing: -0.2,
  },
  ctaButtonPressed: {
    transform: [{ scale: 0.98 }],
    opacity: 0.9,
  },

  /* Right Vertical Social Column */
  socialDropletsColumn: {
    alignItems: 'center',
    gap: 12,
  },
  dropletActionItem: {
    alignItems: 'center',
    gap: 3,
  },
  sphericalDropletBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(133, 206, 209, 0.30)',
    backgroundColor: '#6B1F2E',
    overflow: 'hidden',
    shadowColor: '#240B11',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
  },
  sphericalDropletBtnActive: {
    backgroundColor: '#541622',
    borderColor: '#85CED1',
  },
  dropletPressed: {
    transform: [{ scale: 0.92 }],
    opacity: 0.9,
  },
  dropletLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#F6EFE4',
    textShadowColor: 'rgba(36, 11, 17, 0.9)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  dropletLabelActive: {
    color: colors.cyan,
  },
  dropletSubtext: {
    fontSize: 10,
    fontWeight: '600',
    color: '#E6DCCB',
    textShadowColor: 'rgba(36, 11, 17, 0.9)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  dropletSubtextActive: {
    color: colors.cyan,
  },

  /* Spinning Vinyl Record Droplet */
  vinylDropletWrap: {
    alignItems: 'center',
    marginTop: 2,
  },
  vinylGlassDroplet: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(133, 206, 209, 0.30)',
    backgroundColor: '#6B1F2E',
    overflow: 'hidden',
    shadowColor: '#240B11',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
  },
  vinylDiscOuter: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#541622',
    borderWidth: 1,
    borderColor: 'rgba(246, 239, 228, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  vinylGrooveRing: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: 'rgba(246, 239, 228, 0.20)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  vinylCenterLabel: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#85CED1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  vinylCenterHole: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#240B11',
  },

  /* Bottom Progress Scrubber Rail */
  scrubberRail: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.20)',
    zIndex: 35,
  },
  scrubberFill: {
    height: '100%',
  },
});
