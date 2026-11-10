import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  FlatList,
  Modal,
  TextInput,
  Share,
  Platform,
  Animated,
  Easing,
  useWindowDimensions,
} from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { KadrBrand } from '../../src/components/KadrLogo';
import { localArt } from '../../assets/art';
import { colors, radii } from '../../src/theme/tokens';
import { useAppStore } from '../../src/store';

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
  likes: string;
  comments: string;
}

interface CommentEntry {
  user: string;
  text: string;
  time: string;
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
    dubbing: 'Kadr PRO Dublyaj \u2022 Rasmiy O\u2018zbekcha',
    artKey: 'trailer-gladiator2',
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
    logline: 'Pol Atreydes va Fremenlar imperiyaga qarshi misli ko\u2018rilmagan muqaddas qasos jangini boshlaydilar.',
    dubbing: 'Kadr PRO Dublyaj \u2022 Rasmiy O\u2018zbekcha',
    artKey: 'poster-dune2',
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
    logline: 'Yashirin sirlar jamiyatning so\u2018nggi qoldiqlarini ham butunlay yo\u2018q qilib yuborishi mumkin bo\u2018lgan dahshatli haqiqat.',
    dubbing: 'Kadr PRO Dublyaj \u2022 Rasmiy O\u2018zbekcha',
    artKey: 'poster-bladerunner2049',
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
    dubbing: 'Kadr PRO Dublyaj \u2022 Rasmiy O\u2018zbekcha',
    artKey: 'genre-scifi',
    likes: '71.5k',
    comments: '3.4k',
  },
];

const DEFAULT_COMMENTS: CommentEntry[] = [
  { user: 'Jasur B.', text: 'Dahshatli film bo\u2018libdi, dublyajga gap yo\u2018q! 10/10', time: '5d avval' },
  { user: 'Madina K.', text: 'Kinozalda ko\u2018rgan edim, yana qayta ko\u2018rishga tayyorman!', time: '12d avval' },
  { user: 'Sardor', text: 'O\u2018zbek tilida professional dublyaj qilingani juda ajoyib!', time: '20d avval' },
  { user: 'Ulug\u2018bek M.', text: 'Ridli Skott yana bir haqiqiy epik durdona yaratibdi.', time: '1s avval' },
];

export default function TrailersScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();

  // Watchlist & Store
  const watchlist = useAppStore(s => s.watchlist);
  const toggleWatchlist = useAppStore(s => s.toggleWatchlist);
  const activeProfile = useAppStore(s => s.activeProfile);

  // Dynamic layout height for exact snapping
  const [containerHeight, setContainerHeight] = useState(windowHeight);

  // States
  const [isMuted, setIsMuted] = useState(false);
  const [likedIds, setLikedIds] = useState<string[]>([]);
  const [pausedIds, setPausedIds] = useState<string[]>([]);
  const [activeCommentsTrailer, setActiveCommentsTrailer] = useState<TrailerItem | null>(null);
  const [newCommentText, setNewCommentText] = useState('');
  const [customComments, setCustomComments] = useState<Record<string, CommentEntry[]>>({});

  // Toast notification state
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastIcon, setToastIcon] = useState<keyof typeof Ionicons.glyphMap>('heart');
  const toastAnim = useRef(new Animated.Value(0)).current;
  const toastTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const showToast = (message: string, icon: keyof typeof Ionicons.glyphMap) => {
    setToastMessage(message);
    setToastIcon(icon);
    if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);

    Animated.timing(toastAnim, {
      toValue: 1,
      duration: 250,
      useNativeDriver: true,
    }).start();

    toastTimeoutRef.current = setTimeout(() => {
      Animated.timing(toastAnim, {
        toValue: 0,
        duration: 250,
        useNativeDriver: true,
      }).start(() => setToastMessage(null));
    }, 2200);
  };

  // Continuous spinning vinyl disc animation (6s loop)
  const spinAnim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(spinAnim, {
        toValue: 1,
        duration: 6000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );
    loop.start();
    return () => loop.stop();
  }, [spinAnim]);

  const spinInterpolate = spinAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  // Pulsing dot & bouncing 'Keyingisi' indicator
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const bounceAnim = useRef(new Animated.Value(0)).current;
  const bar1Anim = useRef(new Animated.Value(8)).current;
  const bar2Anim = useRef(new Animated.Value(14)).current;
  const bar3Anim = useRef(new Animated.Value(6)).current;

  useEffect(() => {
    // Pulse loop
    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 0.35, duration: 800, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
      ])
    );
    pulseLoop.start();

    // Bounce loop
    const bounceLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(bounceAnim, { toValue: -4, duration: 600, useNativeDriver: true }),
        Animated.timing(bounceAnim, { toValue: 0, duration: 600, useNativeDriver: true }),
      ])
    );
    bounceLoop.start();

    // Audio equalizer bars
    const barLoop = Animated.loop(
      Animated.sequence([
        Animated.parallel([
          Animated.timing(bar1Anim, { toValue: 14, duration: 350, useNativeDriver: false }),
          Animated.timing(bar2Anim, { toValue: 6, duration: 350, useNativeDriver: false }),
          Animated.timing(bar3Anim, { toValue: 12, duration: 350, useNativeDriver: false }),
        ]),
        Animated.parallel([
          Animated.timing(bar1Anim, { toValue: 6, duration: 350, useNativeDriver: false }),
          Animated.timing(bar2Anim, { toValue: 14, duration: 350, useNativeDriver: false }),
          Animated.timing(bar3Anim, { toValue: 8, duration: 350, useNativeDriver: false }),
        ]),
      ])
    );
    barLoop.start();

    return () => {
      pulseLoop.stop();
      bounceLoop.stop();
      barLoop.stop();
    };
  }, [pulseAnim, bounceAnim, bar1Anim, bar2Anim, bar3Anim]);

  // Handlers
  const toggleMute = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {
      // fallback
    }
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    showToast(nextMuted ? 'Ovoz o‘chirildi' : 'Ovoz yoqildi', nextMuted ? 'volume-mute' : 'volume-high');
  };

  const toggleLike = (id: string) => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch {
      // fallback
    }
    const alreadyLiked = likedIds.includes(id);
    setLikedIds(prev =>
      alreadyLiked ? prev.filter(x => x !== id) : [...prev, id]
    );
    if (!alreadyLiked) {
      showToast('Sevimlilar ro‘yxatiga qo‘shildi', 'heart');
    }
  };

  const toggleBookmark = (movieId: string) => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {
      // fallback
    }
    const alreadySaved = watchlist.includes(movieId);
    toggleWatchlist(movieId);
    if (!alreadySaved) {
      showToast('Mening ro‘yxatimga saqlandi', 'bookmark');
    }
  };

  const togglePlayPause = (id: string) => {
    try {
      Haptics.selectionAsync();
    } catch {
      // fallback
    }
    setPausedIds(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const handleShare = async (item: TrailerItem) => {
    try {
      Haptics.selectionAsync();
      showToast('Havola nusxalandi!', 'link');
      await Share.share({
        title: item.title,
        message: `Kadr ilovasida "${item.title}" treylerini tomosha qiling!`,
      });
    } catch {
      // dismiss
    }
  };

  const handleWatch = (movieId: string) => {
    try {
      Haptics.selectionAsync();
    } catch {
      // fallback
    }
    router.push({
      pathname: '/movie/[id]',
      params: { id: movieId },
    });
  };

  const handleAddComment = () => {
    if (!newCommentText.trim() || !activeCommentsTrailer) return;
    try {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch {
      // fallback
    }
    const trailerId = activeCommentsTrailer.id;
    const commentObj: CommentEntry = {
      user: activeProfile?.name || 'Siz',
      text: newCommentText.trim(),
      time: 'Hozirgina',
    };
    setCustomComments(prev => ({
      ...prev,
      [trailerId]: [commentObj, ...(prev[trailerId] || [])],
    }));
    setNewCommentText('');
  };

  return (
    <View
      style={styles.container}
      onLayout={e => {
        const h = e.nativeEvent.layout.height;
        if (h > 0 && Math.abs(h - containerHeight) > 2) {
          setContainerHeight(h);
        }
      }}
    >
      {/* 1. Fixed Top Glass Header */}
      <View style={[styles.topHeader, { paddingTop: Math.max(insets.top, 14) }]} pointerEvents="box-none">
        <LinearGradient
          colors={['rgba(0, 0, 0, 0.70)', 'rgba(0, 0, 0, 0.25)', 'transparent']}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />

        <View style={styles.headerInnerRow} pointerEvents="box-none">
          {/* Logo & Title */}
          <View style={styles.brandTitleRow}>
            <KadrBrand size={36} />
            <View style={styles.brandTextCol}>
              <Text style={styles.brandTitleText}>
                Kadr<Text style={styles.brandCyanDot}>•</Text>
              </Text>
              <Text style={styles.brandSubtitleText}>KINO BIR ZUMDA</Text>
            </View>
          </View>

          {/* Top Right Quick Status Pill (Pure Glass Droplet) */}
          <View style={styles.pureGlassDropletPill}>
            <BlurView intensity={45} tint="dark" style={StyleSheet.absoluteFill} />
            <LinearGradient
              colors={['rgba(255, 255, 255, 0.25)', 'rgba(255, 255, 255, 0.05)']}
              style={StyleSheet.absoluteFill}
            />
            <View style={styles.specularTopEdge} />
            <Animated.View style={[styles.statusCyanDot, { opacity: pulseAnim }]} />
            <Text style={styles.statusPillText}>HD 60FPS</Text>
          </View>
        </View>
      </View>

      {/* 2. Floating Liquid Toast Feedback */}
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
          <BlurView intensity={65} tint="dark" style={StyleSheet.absoluteFill} />
          <LinearGradient
            colors={['rgba(255, 255, 255, 0.28)', 'rgba(255, 255, 255, 0.08)']}
            style={StyleSheet.absoluteFill}
          />
          <View style={styles.specularTopEdge} />
          <Ionicons name={toastIcon} size={17} color={colors.cyan} />
          <Text style={styles.floatingToastText}>{toastMessage}</Text>
        </Animated.View>
      )}

      {/* 3. Full-Screen Vertical Short-Video Reel Pager */}
      <FlatList
        data={TRAILER_FEED}
        keyExtractor={item => item.id}
        pagingEnabled={Platform.OS === 'ios'}
        showsVerticalScrollIndicator={false}
        snapToInterval={containerHeight}
        snapToAlignment="start"
        decelerationRate="fast"
        getItemLayout={(_, index) => ({
          length: containerHeight,
          offset: containerHeight * index,
          index,
        })}
        renderItem={({ item }) => {
          const isLiked = likedIds.includes(item.id);
          const isSaved = watchlist.includes(item.movieId);
          const isPaused = pausedIds.includes(item.id);

          return (
            <View style={[styles.page, { height: containerHeight, width: windowWidth }]}>
              {/* Cinematic Full-Bleed Video Still / Backdrop */}
              <Image
                source={localArt[item.artKey]}
                style={StyleSheet.absoluteFill}
                contentFit="cover"
              />

              {/* Subtle Cinematic Dark Fades Top & Bottom (Zero heavy blue washes) */}
              <LinearGradient
                colors={['rgba(0, 0, 0, 0.45)', 'transparent', 'rgba(0, 0, 0, 0.78)']}
                locations={[0, 0.35, 1]}
                style={StyleSheet.absoluteFill}
                pointerEvents="none"
              />

              {/* Tap to Toggle Play / Pause */}
              <Pressable
                style={StyleSheet.absoluteFill}
                onPress={() => togglePlayPause(item.id)}
              />

              {/* Center Play Tap Feedback Overlay (Liquid Amber-Gold Orb) */}
              {isPaused && (
                <Pressable
                  style={styles.centerPlayOverlay}
                  onPress={() => togglePlayPause(item.id)}
                >
                  <View style={styles.centerPlayGoldOrb}>
                    <LinearGradient
                      colors={['#FFEBA0', '#FFB428', '#EB7D0A']}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={StyleSheet.absoluteFill}
                    />
                    <View style={styles.goldCrestSpecular} />
                    <Ionicons name="play" size={36} color="#0a0e1a" style={{ marginLeft: 4 }} />
                  </View>
                </Pressable>
              )}

              {/* Top Floating Meta Shelf: Sound Toggle & Premyera Treyleri */}
              <View
                style={[
                  styles.topMetaShelf,
                  { top: Math.max(insets.top, 14) + 60 },
                ]}
                pointerEvents="box-none"
              >
                {/* Live Badge in Pure Crystal Glass Capsule */}
                <View style={styles.premyeraBadge}>
                  <BlurView intensity={50} tint="dark" style={StyleSheet.absoluteFill} />
                  <LinearGradient
                    colors={['rgba(255, 255, 255, 0.25)', 'rgba(255, 255, 255, 0.05)']}
                    style={StyleSheet.absoluteFill}
                  />
                  <View style={styles.specularTopEdge} />
                  <Animated.View style={[styles.liveCyanDot, { opacity: pulseAnim }]} />
                  <Text style={styles.premyeraText}>PREMYERA TREYLERI</Text>

                  {/* Equalizer Audio Visualizer Bars */}
                  <View style={styles.equalizerRow}>
                    <Animated.View style={[styles.equalizerBar, { height: bar1Anim, backgroundColor: '#ffffff' }]} />
                    <Animated.View style={[styles.equalizerBar, { height: bar2Anim, backgroundColor: colors.cyan }]} />
                    <Animated.View style={[styles.equalizerBar, { height: bar3Anim, backgroundColor: '#ffffff' }]} />
                  </View>
                </View>

                {/* Spherical Audio Toggle Glass Droplet */}
                <Pressable
                  onPress={toggleMute}
                  style={({ pressed }) => [
                    styles.soundToggleDroplet,
                    pressed && styles.dropletPressed,
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel={isMuted ? 'Ovozni yoqish' : 'Ovozni o‘chirish'}
                >
                  <BlurView intensity={50} tint="dark" style={StyleSheet.absoluteFill} />
                  <LinearGradient
                    colors={['rgba(255, 255, 255, 0.28)', 'rgba(255, 255, 255, 0.06)']}
                    style={StyleSheet.absoluteFill}
                  />
                  <View style={styles.specularTopEdge} />
                  <Ionicons
                    name={isMuted ? 'volume-mute' : 'volume-high'}
                    size={20}
                    color="#ffffff"
                  />
                </Pressable>
              </View>

              {/* Bottom Interactive Area */}
              <View
                style={[
                  styles.bottomDeckRow,
                  { bottom: insets.bottom + 82 },
                ]}
                pointerEvents="box-none"
              >
                {/* Bottom Left: Film Narrative in Crystal Clear Glass Capsule */}
                <View style={styles.capsuleCardWrap} pointerEvents="box-none">
                  <View style={styles.pureGlassCapsule}>
                    <BlurView intensity={75} tint="dark" style={StyleSheet.absoluteFill} />
                    <LinearGradient
                      colors={[
                        'rgba(255, 255, 255, 0.16)',
                        'rgba(255, 255, 255, 0.06)',
                        'rgba(255, 255, 255, 0.02)',
                      ]}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={StyleSheet.absoluteFill}
                    />
                    <View style={styles.specularTopEdge} />

                    <View style={styles.capsuleInner}>
                      {/* Refractive Glass Tags */}
                      <View style={styles.glassTagsRow}>
                        {/* Rating Tag */}
                        <View style={styles.glassTagPill}>
                          <Ionicons name="star" size={13} color="#FDE047" />
                          <Text style={styles.glassTagRatingText}>{item.rating}</Text>
                        </View>

                        {/* Genre Tag */}
                        <View style={styles.glassTagPill}>
                          <Text style={styles.glassTagText}>{item.genres}</Text>
                        </View>

                        {/* Format Tag */}
                        <View style={styles.glassTagPill}>
                          <Text style={styles.glassTagFormatText}>{item.quality}</Text>
                        </View>
                      </View>

                      {/* Film Title */}
                      <Text style={styles.capsuleTitle} numberOfLines={1}>
                        {item.title}{' '}
                        <Text style={styles.capsuleYear}>({item.year})</Text>
                      </Text>

                      {/* Engaging Logline */}
                      <Text style={styles.capsuleLogline} numberOfLines={2}>
                        {item.logline}
                      </Text>

                      {/* Dubbing Transparent Glass Capsule */}
                      <View style={styles.dubbingDroplet}>
                        <View style={styles.dubbingIconOrb}>
                          <Ionicons name="mic-outline" size={12} color="#ffffff" />
                        </View>
                        <Text style={styles.dubbingText} numberOfLines={1}>
                          {item.dubbing}
                        </Text>
                        <Ionicons name="checkmark-circle" size={14} color={colors.cyan} />
                      </View>

                      {/* Convex Glowing Liquid Gold CTA Button */}
                      <Pressable
                        onPress={() => handleWatch(item.movieId)}
                        style={({ pressed }) => [
                          styles.liquidAmberGoldBtn,
                          pressed && styles.amberGoldPressed,
                        ]}
                        accessibilityRole="button"
                        accessibilityLabel="To‘liq filmni ko‘rish"
                      >
                        <LinearGradient
                          colors={['#FFEBA0', '#FFB428', '#EB7D0A']}
                          start={{ x: 0, y: 0 }}
                          end={{ x: 1, y: 1 }}
                          style={StyleSheet.absoluteFill}
                        />
                        {/* Top Half Specular Gloss Highlight */}
                        <LinearGradient
                          colors={['rgba(255, 255, 255, 0.70)', 'transparent']}
                          style={styles.goldTopGloss}
                          pointerEvents="none"
                        />
                        <Ionicons name="play" size={20} color="#0a0e1a" />
                        <Text style={styles.liquidAmberGoldText}>
                          To‘liq filmni ko‘rish
                        </Text>
                      </Pressable>
                    </View>
                  </View>
                </View>

                {/* Right Vertical Action Column: Spherical Liquid Glass Droplets */}
                <View style={styles.socialDropletsColumn} pointerEvents="box-none">
                  {/* 1. Like Button */}
                  <View style={styles.dropletActionItem}>
                    <Pressable
                      onPress={() => toggleLike(item.id)}
                      style={({ pressed }) => [
                        styles.sphericalDropletBtn,
                        pressed && styles.dropletPressed,
                      ]}
                      accessibilityRole="button"
                      accessibilityLabel="Yoqtirish"
                    >
                      <BlurView intensity={55} tint="dark" style={StyleSheet.absoluteFill} />
                      <LinearGradient
                        colors={
                          isLiked
                            ? ['rgba(76, 215, 246, 0.35)', 'rgba(6, 182, 212, 0.15)']
                            : ['rgba(255, 255, 255, 0.28)', 'rgba(255, 255, 255, 0.05)']
                        }
                        style={StyleSheet.absoluteFill}
                      />
                      <View style={styles.specularTopEdge} />
                      <Ionicons
                        name={isLiked ? 'heart' : 'heart-outline'}
                        size={22}
                        color={isLiked ? colors.cyan : '#ffffff'}
                      />
                    </Pressable>
                    <Text
                      style={[
                        styles.dropletLabel,
                        isLiked && styles.dropletLabelActive,
                      ]}
                    >
                      {isLiked ? '42.9k' : item.likes}
                    </Text>
                  </View>

                  {/* 2. Comment Button */}
                  <View style={styles.dropletActionItem}>
                    <Pressable
                      onPress={() => {
                        try {
                          Haptics.selectionAsync();
                        } catch {
                          // fallback
                        }
                        setActiveCommentsTrailer(item);
                      }}
                      style={({ pressed }) => [
                        styles.sphericalDropletBtn,
                        pressed && styles.dropletPressed,
                      ]}
                      accessibilityRole="button"
                      accessibilityLabel="Sharhlar"
                    >
                      <BlurView intensity={55} tint="dark" style={StyleSheet.absoluteFill} />
                      <LinearGradient
                        colors={['rgba(255, 255, 255, 0.28)', 'rgba(255, 255, 255, 0.05)']}
                        style={StyleSheet.absoluteFill}
                      />
                      <View style={styles.specularTopEdge} />
                      <Ionicons name="chatbubble" size={21} color="#ffffff" />
                    </Pressable>
                    <Text style={styles.dropletLabel}>{item.comments}</Text>
                  </View>

                  {/* 3. Bookmark Button */}
                  <View style={styles.dropletActionItem}>
                    <Pressable
                      onPress={() => toggleBookmark(item.movieId)}
                      style={({ pressed }) => [
                        styles.sphericalDropletBtn,
                        pressed && styles.dropletPressed,
                      ]}
                      accessibilityRole="button"
                      accessibilityLabel="Ro‘yxatga saqlash"
                    >
                      <BlurView intensity={55} tint="dark" style={StyleSheet.absoluteFill} />
                      <LinearGradient
                        colors={
                          isSaved
                            ? ['rgba(76, 215, 246, 0.35)', 'rgba(6, 182, 212, 0.15)']
                            : ['rgba(255, 255, 255, 0.28)', 'rgba(255, 255, 255, 0.05)']
                        }
                        style={StyleSheet.absoluteFill}
                      />
                      <View style={styles.specularTopEdge} />
                      <Ionicons
                        name={isSaved ? 'bookmark' : 'bookmark-outline'}
                        size={21}
                        color={isSaved ? colors.cyan : '#ffffff'}
                      />
                    </Pressable>
                    <Text style={styles.dropletSubtext}>Ro‘yxat</Text>
                  </View>

                  {/* 4. Share Button */}
                  <View style={styles.dropletActionItem}>
                    <Pressable
                      onPress={() => handleShare(item)}
                      style={({ pressed }) => [
                        styles.sphericalDropletBtn,
                        pressed && styles.dropletPressed,
                      ]}
                      accessibilityRole="button"
                      accessibilityLabel="Do‘stlarga ulashish"
                    >
                      <BlurView intensity={55} tint="dark" style={StyleSheet.absoluteFill} />
                      <LinearGradient
                        colors={['rgba(255, 255, 255, 0.28)', 'rgba(255, 255, 255, 0.05)']}
                        style={StyleSheet.absoluteFill}
                      />
                      <View style={styles.specularTopEdge} />
                      <Ionicons name="share-social" size={21} color="#ffffff" />
                    </Pressable>
                    <Text style={styles.dropletSubtext}>Ulashish</Text>
                  </View>

                  {/* 5. Sound Vinyl Disc in Liquid Glass Droplet */}
                  <View style={styles.vinylDropletWrap}>
                    <View style={styles.vinylGlassDroplet}>
                      <BlurView intensity={50} tint="dark" style={StyleSheet.absoluteFill} />
                      <LinearGradient
                        colors={['rgba(255, 255, 255, 0.25)', 'rgba(255, 255, 255, 0.05)']}
                        style={StyleSheet.absoluteFill}
                      />
                      <View style={styles.specularTopEdge} />

                      {/* Spinning Vinyl Record */}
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
              <View
                style={[
                  styles.scrubberRail,
                  { bottom: insets.bottom + 76 },
                ]}
                pointerEvents="none"
              >
                <LinearGradient
                  colors={[colors.cyan, '#38BDF8']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={[styles.scrubberFill, { width: '88%' }]}
                />
              </View>

              {/* Floating 'Swipe Up for Next' Indicator */}
              <Animated.View
                style={[
                  styles.swipeUpWrap,
                  {
                    bottom: insets.bottom + 74,
                    transform: [{ translateY: bounceAnim }],
                  },
                ]}
                pointerEvents="none"
              >
                <Ionicons name="chevron-up" size={16} color="rgba(255, 255, 255, 0.85)" />
                <Text style={styles.swipeUpText}>KEYINGISI</Text>
              </Animated.View>
            </View>
          );
        }}
      />

      {/* Interactive Comments Modal Sheet */}
      <Modal
        visible={!!activeCommentsTrailer}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setActiveCommentsTrailer(null)}
      >
        <View style={styles.modalOverlay}>
          <Pressable
            style={styles.modalBackdrop}
            onPress={() => setActiveCommentsTrailer(null)}
          />

          <View style={[styles.modalSheetWrap, { paddingBottom: insets.bottom + 16 }]}>
            <View style={styles.modalGlassCard}>
              <BlurView intensity={85} tint="dark" style={StyleSheet.absoluteFill} />
              <LinearGradient
                colors={['rgba(255, 255, 255, 0.16)', 'rgba(255, 255, 255, 0.04)']}
                style={StyleSheet.absoluteFill}
              />
              <View style={styles.specularTopEdge} />

              <View style={styles.modalInner}>
                <View style={styles.modalHandleBar} />
                <View style={styles.modalHeaderRow}>
                  <View>
                    <Text style={styles.modalTitle}>
                      Fikrlar ({activeCommentsTrailer?.comments || '0'})
                    </Text>
                    <Text style={styles.modalSubtitle}>
                      {activeCommentsTrailer?.title}
                    </Text>
                  </View>
                  <Pressable
                    onPress={() => setActiveCommentsTrailer(null)}
                    style={styles.modalCloseBtn}
                  >
                    <Ionicons name="close" size={20} color="#ffffff" />
                  </Pressable>
                </View>

                {/* Comments List */}
                <View style={styles.commentsList}>
                  {[
                    ...(activeCommentsTrailer
                      ? customComments[activeCommentsTrailer.id] || []
                      : []),
                    ...DEFAULT_COMMENTS,
                  ].map((c, idx) => (
                    <View key={`c-${idx}`} style={styles.commentItem}>
                      <View style={styles.commentAvatar}>
                        <Ionicons name="person" size={13} color={colors.cyan} />
                      </View>
                      <View style={styles.commentBody}>
                        <View style={styles.commentUserRow}>
                          <Text style={styles.commentUserName}>{c.user}</Text>
                          <Text style={styles.commentTime}>{c.time}</Text>
                        </View>
                        <Text style={styles.commentText}>{c.text}</Text>
                      </View>
                    </View>
                  ))}
                </View>

                {/* Add Comment Input Bar */}
                <View style={styles.commentInputRow}>
                  <TextInput
                    value={newCommentText}
                    onChangeText={setNewCommentText}
                    placeholder="Fikr qoldiring..."
                    placeholderTextColor={colors.onSurfaceVariant}
                    style={styles.commentTextInput}
                    returnKeyType="send"
                    onSubmitEditing={handleAddComment}
                  />
                  <Pressable
                    onPress={handleAddComment}
                    style={styles.commentSendBtn}
                  >
                    <Ionicons name="arrow-up" size={17} color="#003640" />
                  </Pressable>
                </View>
              </View>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  page: {
    position: 'relative',
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000000',
  },

  /* 1. Fixed Top Glass Header */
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
  brandTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  brandTextCol: {
    justifyContent: 'center',
  },
  brandTitleText: {
    fontSize: 19,
    fontWeight: '800',
    color: '#ffffff',
    letterSpacing: -0.4,
  },
  brandCyanDot: {
    color: colors.cyan,
    fontWeight: '900',
  },
  brandSubtitleText: {
    fontSize: 9,
    fontWeight: '800',
    color: 'rgba(255, 255, 255, 0.75)',
    letterSpacing: 0.6,
    marginTop: -2,
  },

  /* Pure Glass Droplet Pill (Header & Badges) */
  pureGlassDropletPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: radii.full,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.38)',
    overflow: 'hidden',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
  },
  specularTopEdge: {
    position: 'absolute',
    top: 0,
    left: 8,
    right: 8,
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.70)',
    borderRadius: 1,
  },
  statusCyanDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.cyan,
    shadowColor: colors.cyan,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 6,
  },
  statusPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#ffffff',
    letterSpacing: 0.4,
  },

  /* 2. Floating Liquid Toast */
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
    borderColor: 'rgba(255, 255, 255, 0.4)',
    overflow: 'hidden',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
  },
  floatingToastText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#ffffff',
  },

  /* Center Play Feedback Overlay */
  centerPlayOverlay: {
    position: 'absolute',
    zIndex: 25,
  },
  centerPlayGoldOrb: {
    width: 76,
    height: 76,
    borderRadius: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.9)',
    overflow: 'hidden',
    shadowColor: '#F59E0B',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.5,
    shadowRadius: 28,
    elevation: 12,
  },
  goldCrestSpecular: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 38,
    backgroundColor: 'rgba(255, 255, 255, 0.35)',
    borderTopLeftRadius: 38,
    borderTopRightRadius: 38,
  },

  /* Top Meta Shelf: Live Badge & Audio Toggle */
  topMetaShelf: {
    position: 'absolute',
    left: 14,
    right: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
    borderColor: 'rgba(255, 255, 255, 0.38)',
    overflow: 'hidden',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 14,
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
    color: '#ffffff',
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
  soundToggleDroplet: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.40)',
    overflow: 'hidden',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.45,
    shadowRadius: 16,
  },
  dropletPressed: {
    transform: [{ scale: 0.92 }],
    opacity: 0.9,
  },

  /* Bottom Deck: Capsule Card + Vertical Droplets */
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

  /* Pure Glass Capsule (Bottom Left Film Card) */
  capsuleCardWrap: {
    flex: 1,
    minWidth: 0,
  },
  pureGlassCapsule: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.32)',
    overflow: 'hidden',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.55,
    shadowRadius: 36,
    elevation: 12,
  },
  capsuleInner: {
    padding: 14,
    gap: 8,
  },
  glassTagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
  },
  glassTagPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radii.full,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.28)',
  },
  glassTagRatingText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#ffffff',
  },
  glassTagText: {
    fontSize: 11,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.92)',
  },
  glassTagFormatText: {
    fontSize: 10,
    fontWeight: '800',
    color: colors.cyan,
    letterSpacing: 0.4,
  },
  capsuleTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#ffffff',
    letterSpacing: -0.3,
  },
  capsuleYear: {
    fontSize: 15,
    fontWeight: '500',
    color: 'rgba(255, 255, 255, 0.75)',
  },
  capsuleLogline: {
    fontSize: 12,
    lineHeight: 16,
    color: 'rgba(255, 255, 255, 0.88)',
  },

  /* Dubbing Droplet Tag */
  dubbingDroplet: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.09)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.22)',
    alignSelf: 'flex-start',
  },
  dubbingIconOrb: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: 'rgba(255, 255, 255, 0.20)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dubbingText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#ffffff',
  },

  /* Liquid Amber-Gold CTA Button */
  liquidAmberGoldBtn: {
    width: '100%',
    height: 44,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.90)',
    overflow: 'hidden',
    shadowColor: '#F59E0B',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.5,
    shadowRadius: 24,
    elevation: 8,
    marginTop: 2,
  },
  amberGoldPressed: {
    transform: [{ scale: 0.97 }],
  },
  goldTopGloss: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 22,
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
  },
  liquidAmberGoldText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0a0e1a',
    letterSpacing: -0.2,
  },

  /* Right Vertical Social Droplets */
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
    borderColor: 'rgba(255, 255, 255, 0.40)',
    overflow: 'hidden',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.45,
    shadowRadius: 20,
  },
  dropletLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#ffffff',
    textShadowColor: 'rgba(0, 0, 0, 0.9)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  dropletLabelActive: {
    color: colors.cyan,
  },
  dropletSubtext: {
    fontSize: 10,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.85)',
    textShadowColor: 'rgba(0, 0, 0, 0.9)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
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
    borderColor: 'rgba(255, 255, 255, 0.38)',
    overflow: 'hidden',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.45,
    shadowRadius: 18,
  },
  vinylDiscOuter: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#111622',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  vinylGrooveRing: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  vinylCenterLabel: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  vinylCenterHole: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#0a0e1a',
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

  /* Floating 'Swipe Up' Indicator */
  swipeUpWrap: {
    position: 'absolute',
    alignSelf: 'center',
    alignItems: 'center',
    zIndex: 35,
  },
  swipeUpText: {
    fontSize: 9,
    fontWeight: '700',
    color: 'rgba(255, 255, 255, 0.85)',
    letterSpacing: 0.8,
    marginTop: -3,
  },

  /* Comments Modal Sheet */
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
  },
  modalBackdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  modalSheetWrap: {
    width: '100%',
    maxHeight: '65%',
  },
  modalGlassCard: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.32)',
    overflow: 'hidden',
  },
  modalInner: {
    padding: 18,
    gap: 14,
  },
  modalHandleBar: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.35)',
    alignSelf: 'center',
  },
  modalHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#ffffff',
  },
  modalSubtitle: {
    fontSize: 12,
    color: colors.onSurfaceVariant,
    marginTop: 2,
  },
  modalCloseBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  commentsList: {
    gap: 12,
  },
  commentItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  commentAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(76, 215, 246, 0.18)',
    borderWidth: 1,
    borderColor: 'rgba(76, 215, 246, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  commentBody: {
    flex: 1,
    gap: 2,
  },
  commentUserRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  commentUserName: {
    fontSize: 12,
    fontWeight: '700',
    color: '#ffffff',
  },
  commentTime: {
    fontSize: 10,
    color: colors.onSurfaceVariant,
  },
  commentText: {
    fontSize: 12,
    color: '#dbe2e6',
    lineHeight: 16,
  },
  commentInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radii.full,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
    marginTop: 6,
  },
  commentTextInput: {
    flex: 1,
    color: '#ffffff',
    fontSize: 13,
    paddingVertical: 4,
  },
  commentSendBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.cyan,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
