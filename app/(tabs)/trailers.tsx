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
  useWindowDimensions,
} from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { GlassSurface } from '../../src/ui/GlassSurface';
import { KadrBrand } from '../../src/components/KadrLogo';
import { localArt } from '../../assets/art';
import { colors, radii } from '../../src/theme/tokens';
import { useAppStore } from '../../src/store';

interface TrailerItem {
  id: string;
  movieId: string;
  title: string;
  year: number;
  genre: string;
  quality: string;
  tag: string;
  description: string;
  artKey: keyof typeof localArt;
  likes: string;
  likesCount: number;
  comments: string;
  commentsCount: number;
  dubbing: string;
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
    year: 2024,
    genre: 'Tarixiy, Jangari',
    quality: '4K UHD',
    tag: 'TREYLER PREVIEW',
    description: 'Rim jang maydonida qonli janglar, hokimiyat uchun kurash va qasos tarixi...',
    artKey: 'poster-gladiator2',
    likes: '4.8K',
    likesCount: 4800,
    comments: '324',
    commentsCount: 324,
    dubbing: "O'zbek tilida - Professional dublyaj",
  },
  {
    id: 't-dune2',
    movieId: 'kadr-dune2',
    title: 'Dune: 2-Qism',
    year: 2024,
    genre: 'Fantastika, Sarguzasht',
    quality: 'IMAX 70mm',
    tag: 'TREYLER PREVIEW',
    description: 'Pol Atreydes va Fremenlar imperiyaga qarshi misli ko‘rilmagan muqaddas qasos jangini boshlaydilar.',
    artKey: 'poster-dune2',
    likes: '9.2K',
    likesCount: 9200,
    comments: '512',
    commentsCount: 512,
    dubbing: "O'zbek tilida - Professional dublyaj",
  },
  {
    id: 't-bladerunner2049',
    movieId: 'kadr-bladerunner2049',
    title: 'Blade Runner 2049',
    year: 2017,
    genre: 'Kiberpank, Drama',
    quality: 'Dolby Atmos',
    tag: 'TREYLER PREVIEW',
    description: 'Yashirin sirlar jamiyatning so‘nggi qoldiqlarini ham butunlay yo‘q qilib yuborishi mumkin bo‘lgan haqiqat.',
    artKey: 'poster-bladerunner2049',
    likes: '6.4K',
    likesCount: 6400,
    comments: '189',
    commentsCount: 189,
    dubbing: "O'zbek tilida - Professional dublyaj",
  },
  {
    id: 't-interstellar',
    movieId: 'kadr-interstellar',
    title: 'Interstellar',
    year: 2014,
    genre: 'Kosmos, Drama',
    quality: 'IMAX 70mm',
    tag: 'TREYLER PREVIEW',
    description: 'Insoniyat kelajagi uchun yulduzlararo sayohatga chiqqan tadqiqotchilar jamoasining buyuk qahramonlik missiyasi.',
    artKey: 'genre-scifi',
    likes: '12.8K',
    likesCount: 12800,
    comments: '840',
    commentsCount: 840,
    dubbing: "O'zbek tilida - Professional dublyaj",
  },
  {
    id: 't-darkknight',
    movieId: 'kadr-darkknight',
    title: 'Qora Ritsar',
    year: 2008,
    genre: 'Jangari, Triller',
    quality: '4K UHD',
    tag: 'TREYLER PREVIEW',
    description: 'Betmen va leytenant Jim Gordon Gotem shahrida betartiblik urug‘ini sepayotgan Jokerga qarshi kurashadi.',
    artKey: 'genre-thriller',
    likes: '15.4K',
    likesCount: 15400,
    comments: '970',
    commentsCount: 970,
    dubbing: "O'zbek tilida - Professional dublyaj",
  },
];

const DEFAULT_COMMENTS: CommentEntry[] = [
  { user: 'Kadr Foydalanuvchisi', text: 'Ajoyib treyler, sifatiga gap bo\u2018lishi mumkin emas!', time: '1d avval' },
  { user: 'CinemaLover', text: 'O\u2018zbek tilida professional ovoz berilgani judayam yoqdi.', time: '3d avval' },
];

const MOCK_COMMENTS: Record<string, CommentEntry[]> = {
  't-gladiator2': [
    { user: 'Jasur B.', text: 'Dahshatli film bo\u2018libdi, dublyajga gap yo\u2018q! 10/10', time: '5d avval' },
    { user: 'Madina K.', text: 'Kinozalda ko\u2018rgan edim, yana qayta ko\u2018rishga tayyorman!', time: '12d avval' },
    { user: 'Sardor', text: 'O\u2018zbek tilida professional dublyaj qilingani juda ajoyib!', time: '20d avval' },
    { user: 'Ulug\u2018bek M.', text: 'Ridli Skott yana bir haqiqiy epik durdona yaratibdi.', time: '1s avval' },
  ],
  't-dune2': [
    { user: 'Aziz R.', text: 'IMAX formati va musiqasi shunchaki fantastika!', time: '2d avval' },
    { user: 'Nodira', text: 'Zendaya va Timoti ajoyib ijro qilishgan.', time: '10d avval' },
  ],
};

export default function TrailersScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();

  // Watchlist & Store
  const watchlist = useAppStore(s => s.watchlist);
  const toggleWatchlist = useAppStore(s => s.toggleWatchlist);
  const activeProfile = useAppStore(s => s.activeProfile);

  // Layout height tracking for exact snapping
  const [containerHeight, setContainerHeight] = useState(windowHeight);

  // Reel states
  const [isMuted, setIsMuted] = useState(false);
  const [likedIds, setLikedIds] = useState<string[]>([]);
  const [pausedIds, setPausedIds] = useState<string[]>([]);
  const [activeCommentsTrailer, setActiveCommentsTrailer] = useState<TrailerItem | null>(null);
  const [newCommentText, setNewCommentText] = useState('');
  const [customComments, setCustomComments] = useState<Record<string, CommentEntry[]>>({});

  // Pulse animation for cyan dubbing badge dot
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 0.35,
          duration: 900,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 900,
          useNativeDriver: true,
        }),
      ])
    );
    pulseLoop.start();
    return () => pulseLoop.stop();
  }, [pulseAnim]);

  const toggleMute = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {
      // fallback
    }
    setIsMuted(prev => !prev);
  };

  const toggleLike = (id: string) => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch {
      // fallback
    }
    setLikedIds(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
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
      await Share.share({
        title: item.title,
        message: `Kadr ilovasida "${item.title}" treylerini tomosha qiling!`,
      });
    } catch {
      // dismiss or fallback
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

  const getTrailerComments = (trailer: TrailerItem | null): CommentEntry[] => {
    if (!trailer) return [];
    const custom = customComments[trailer.id] || [];
    const mock = MOCK_COMMENTS[trailer.id] || DEFAULT_COMMENTS;
    return [...custom, ...mock];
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
              {/* 1. Orqa fondagi to'liq ekran kadr / Poster */}
              <Image
                source={localArt[item.artKey]}
                style={StyleSheet.absoluteFill}
                contentFit="cover"
              />

              {/* Cinematic Vignette Gradient Overlay */}
              <LinearGradient
                colors={[
                  'rgba(10, 14, 26, 0.72)',
                  'transparent',
                  'rgba(10, 14, 26, 0.45)',
                  '#0a0e1a',
                ]}
                locations={[0, 0.22, 0.68, 1]}
                style={StyleSheet.absoluteFill}
                pointerEvents="none"
              />

              {/* Tap anywhere on backdrop to toggle Play/Pause */}
              <Pressable
                style={StyleSheet.absoluteFill}
                onPress={() => togglePlayPause(item.id)}
              />

              {/* Center Play Icon when paused */}
              {isPaused && (
                <Pressable
                  style={styles.centerPlayOrb}
                  onPress={() => togglePlayPause(item.id)}
                >
                  <GlassSurface
                    variant="active"
                    radius={36}
                    blur={true}
                    style={styles.playOrbGlass}
                    contentStyle={styles.playOrbInner}
                  >
                    <Ionicons name="play" size={32} color={colors.cyan} style={{ marginLeft: 4 }} />
                  </GlassSurface>
                </Pressable>
              )}

              {/* 2. Yuqori qism (Kadr Brand, Mute/Sound tugmasi va taglar) */}
              <View
                style={[
                  styles.topHeaderWrap,
                  { top: Math.max(insets.top, 16) + 4 },
                ]}
                pointerEvents="box-none"
              >
                {/* Brand Row */}
                <View style={styles.topBrandRow} pointerEvents="box-none">
                  <KadrBrand size={30} />
                  <GlassSurface
                    variant="pill"
                    radius={radii.full}
                    blur={true}
                    style={styles.brandVipGlass}
                    contentStyle={styles.brandVipInner}
                  >
                    <View style={styles.liveCyanDot} />
                    <Text style={styles.brandVipText}>PREMYERA</Text>
                  </GlassSurface>
                </View>

                {/* Tag & Sound Controls Row */}
                <View style={styles.topControlRow} pointerEvents="box-none">
                  <GlassSurface
                    variant="pill"
                    radius={radii.full}
                    blur={true}
                    style={styles.treylerTagGlass}
                    contentStyle={styles.treylerTagInner}
                  >
                    <Ionicons name="videocam" size={13} color={colors.cyan} />
                    <Text style={styles.treylerTagText}>TREYLER</Text>
                  </GlassSurface>

                  <Pressable
                    onPress={toggleMute}
                    accessibilityRole="button"
                    accessibilityLabel={isMuted ? 'Ovozni yoqish' : 'Ovozni o‘chirish'}
                    style={({ pressed }) => [
                      styles.soundButton,
                      pressed && styles.soundButtonPressed,
                    ]}
                  >
                    <GlassSurface
                      variant="pill"
                      radius={19}
                      blur={true}
                      style={styles.soundGlass}
                      contentStyle={styles.soundGlassInner}
                    >
                      <Ionicons
                        name={isMuted ? 'volume-mute' : 'volume-high'}
                        size={18}
                        color="#ffffff"
                      />
                    </GlassSurface>
                  </Pressable>
                </View>
              </View>

              {/* 3. O'ng tomondagi vertikal ijtimoiy panel (Social Stack) */}
              <View
                style={[
                  styles.socialStack,
                  { bottom: insets.bottom + 84 },
                ]}
                pointerEvents="box-none"
              >
                {/* Like Button */}
                <Pressable
                  onPress={() => toggleLike(item.id)}
                  style={styles.socialItem}
                  accessibilityRole="button"
                  accessibilityLabel="Yoqtirish"
                >
                  <GlassSurface
                    variant={isLiked ? 'active' : 'pill'}
                    radius={22}
                    blur={true}
                    style={styles.socialGlassBtn}
                    contentStyle={styles.socialGlassInner}
                  >
                    <Ionicons
                      name={isLiked ? 'heart' : 'heart-outline'}
                      size={20}
                      color={isLiked ? colors.error : '#ffffff'}
                    />
                  </GlassSurface>
                  <Text style={styles.socialCounter}>
                    {isLiked ? '4.9K' : item.likes}
                  </Text>
                </Pressable>

                {/* Comment Button */}
                <Pressable
                  onPress={() => {
                    try {
                      Haptics.selectionAsync();
                    } catch {
                      // fallback
                    }
                    setActiveCommentsTrailer(item);
                  }}
                  style={styles.socialItem}
                  accessibilityRole="button"
                  accessibilityLabel="Fikrlar"
                >
                  <GlassSurface
                    variant="pill"
                    radius={22}
                    blur={true}
                    style={styles.socialGlassBtn}
                    contentStyle={styles.socialGlassInner}
                  >
                    <Ionicons name="chatbubble-ellipses" size={19} color="#ffffff" />
                  </GlassSurface>
                  <Text style={styles.socialCounter}>{item.comments}</Text>
                </Pressable>

                {/* Share Button */}
                <Pressable
                  onPress={() => handleShare(item)}
                  style={styles.socialItem}
                  accessibilityRole="button"
                  accessibilityLabel="Ulashish"
                >
                  <GlassSurface
                    variant="pill"
                    radius={22}
                    blur={true}
                    style={styles.socialGlassBtn}
                    contentStyle={styles.socialGlassInner}
                  >
                    <Ionicons name="share-social" size={19} color="#ffffff" />
                  </GlassSurface>
                  <Text style={styles.socialLabel}>Ulashish</Text>
                </Pressable>

                {/* Watchlist / Save Button */}
                <Pressable
                  onPress={() => {
                    try {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    } catch {
                      // fallback
                    }
                    toggleWatchlist(item.movieId);
                  }}
                  style={styles.socialItem}
                  accessibilityRole="button"
                  accessibilityLabel="Saqlash"
                >
                  <GlassSurface
                    variant={isSaved ? 'active' : 'pill'}
                    radius={22}
                    blur={true}
                    style={styles.socialGlassBtn}
                    contentStyle={styles.socialGlassInner}
                  >
                    <Ionicons
                      name={isSaved ? 'bookmark' : 'bookmark-outline'}
                      size={19}
                      color={isSaved ? colors.amber : '#ffffff'}
                    />
                  </GlassSurface>
                  <Text style={styles.socialLabel}>Saqlash</Text>
                </Pressable>

                {/* Info / Details Button */}
                <Pressable
                  onPress={() => handleWatch(item.movieId)}
                  style={styles.socialItem}
                  accessibilityRole="button"
                  accessibilityLabel="Film haqida"
                >
                  <GlassSurface
                    variant="pill"
                    radius={22}
                    blur={true}
                    style={styles.socialGlassBtn}
                    contentStyle={styles.socialGlassInner}
                  >
                    <Ionicons name="information-circle-outline" size={20} color="#ffffff" />
                  </GlassSurface>
                  <Text style={styles.socialLabel}>Tafsilot</Text>
                </Pressable>
              </View>

              {/* 4. Pastki qismdagi Liquid Glass Ma'lumot kartasi */}
              <View
                style={[
                  styles.bottomCardWrap,
                  { bottom: insets.bottom + 84 },
                ]}
                pointerEvents="box-none"
              >
                <GlassSurface
                  variant="card"
                  radius={18}
                  blur={true}
                  style={styles.bottomCardGlass}
                  contentStyle={styles.bottomCardInner}
                >
                  {/* Title & Quality Badge Row */}
                  <View style={styles.cardHeaderRow}>
                    <Text style={styles.cardTitle} numberOfLines={1}>
                      {item.title}
                    </Text>
                    <View style={styles.qualityBadge}>
                      <Text style={styles.qualityBadgeText}>{item.quality}</Text>
                    </View>
                  </View>

                  {/* Synopsis (2 lines clamp) */}
                  <Text style={styles.cardSynopsis} numberOfLines={2}>
                    {item.description}
                  </Text>

                  {/* Dublyaj ma'lumot hoshiyasi */}
                  <View style={styles.dubbingBadge}>
                    <Animated.View
                      style={[
                        styles.pulsingDot,
                        { opacity: pulseAnim },
                      ]}
                    />
                    <Text style={styles.dubbingBadgeText}>
                      {item.dubbing}
                    </Text>
                  </View>

                  {/* To'liq filmni ko'rish tugmasi (Radiant Liquid Glow Pill) */}
                  <Pressable
                    onPress={() => handleWatch(item.movieId)}
                    style={({ pressed }) => [
                      styles.ctaButton,
                      pressed && styles.ctaButtonPressed,
                    ]}
                    accessibilityRole="button"
                    accessibilityLabel="To'liq filmni ko'rish"
                  >
                    <LinearGradient
                      colors={['#4cd7f6', '#06b6d4', '#ffb95f']}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={styles.ctaGradient}
                    >
                      <Ionicons name="play" size={18} color="#003640" />
                      <Text style={styles.ctaButtonText}>
                        To'liq filmni ko'rish
                      </Text>
                    </LinearGradient>
                  </Pressable>
                </GlassSurface>
              </View>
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
            <GlassSurface
              variant="card"
              radius={24}
              blur={true}
              style={styles.modalGlass}
              contentStyle={styles.modalGlassInner}
            >
              {/* Modal Top Handle & Header */}
              <View style={styles.modalHandleBar} />
              <View style={styles.modalHeaderRow}>
                <View>
                  <Text style={styles.modalTitle}>
                    Fikrlar ({activeCommentsTrailer?.commentsCount || 0})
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
                {getTrailerComments(activeCommentsTrailer).map((c, idx) => (
                  <View key={`c-${idx}`} style={styles.commentItem}>
                    <View style={styles.commentAvatar}>
                      <Ionicons name="person" size={14} color={colors.cyan} />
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
                  <Ionicons name="arrow-up" size={18} color="#003640" />
                </Pressable>
              </View>
            </GlassSurface>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0e1a',
  },
  page: {
    position: 'relative',
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },

  /* Center Play/Pause Indicator */
  centerPlayOrb: {
    position: 'absolute',
    zIndex: 15,
  },
  playOrbGlass: {
    width: 72,
    height: 72,
    borderRadius: 36,
  },
  playOrbInner: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  /* 2. Top Header */
  topHeaderWrap: {
    position: 'absolute',
    left: 16,
    right: 16,
    zIndex: 30,
    gap: 12,
  },
  topBrandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brandVipGlass: {
    borderRadius: radii.full,
  },
  brandVipInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  liveCyanDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.cyan,
  },
  brandVipText: {
    fontSize: 10,
    fontWeight: '800',
    color: colors.cyan,
    letterSpacing: 0.8,
  },
  topControlRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  treylerTagGlass: {
    borderRadius: radii.full,
  },
  treylerTagInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  treylerTagText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#ffffff',
    letterSpacing: 0.8,
  },
  soundButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
  },
  soundButtonPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.95 }],
  },
  soundGlass: {
    width: 38,
    height: 38,
    borderRadius: 19,
  },
  soundGlassInner: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  /* 3. Right Vertical Social Stack */
  socialStack: {
    position: 'absolute',
    right: 12,
    alignItems: 'center',
    gap: 14,
    zIndex: 30,
  },
  socialItem: {
    alignItems: 'center',
    gap: 4,
  },
  socialGlassBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
  },
  socialGlassInner: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  socialCounter: {
    fontSize: 10,
    fontWeight: '700',
    color: '#ffffff',
    textShadowColor: 'rgba(0, 0, 0, 0.9)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  socialLabel: {
    fontSize: 9,
    fontWeight: '600',
    color: colors.onSurfaceVariant,
    textShadowColor: 'rgba(0, 0, 0, 0.9)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },

  /* 4. Pastki qismdagi Liquid Glass Ma'lumot kartasi */
  bottomCardWrap: {
    position: 'absolute',
    left: 14,
    right: 74,
    zIndex: 30,
  },
  bottomCardGlass: {
    borderRadius: 18,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.8,
    shadowRadius: 36,
    elevation: 12,
  },
  bottomCardInner: {
    padding: 14,
    gap: 9,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#ffffff',
    letterSpacing: -0.3,
    flex: 1,
  },
  qualityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    backgroundColor: 'rgba(76, 215, 246, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(76, 215, 246, 0.40)',
  },
  qualityBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: colors.cyan,
    letterSpacing: 0.6,
  },
  cardSynopsis: {
    fontSize: 12,
    lineHeight: 16,
    color: colors.onSurfaceVariant,
  },

  /* Dublyaj ma'lumot hoshiyasi */
  dubbingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 9999,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
    alignSelf: 'flex-start',
  },
  pulsingDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: colors.cyan,
    shadowColor: colors.cyan,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 5,
  },
  dubbingBadgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#ffffff',
  },

  /* To'liq filmni ko'rish tugmasi (Liquid Glow Pill) */
  ctaButton: {
    width: '100%',
    borderRadius: 9999,
    overflow: 'hidden',
    shadowColor: colors.cyan,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.45,
    shadowRadius: 12,
    elevation: 8,
    marginTop: 2,
  },
  ctaButtonPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.985 }],
  },
  ctaGradient: {
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 9999,
  },
  ctaButtonText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#003640',
    letterSpacing: 0.2,
  },

  /* Comments Modal Sheet */
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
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
  modalGlass: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
  },
  modalGlassInner: {
    padding: 18,
    gap: 14,
  },
  modalHandleBar: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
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
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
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
    borderRadius: 9999,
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
