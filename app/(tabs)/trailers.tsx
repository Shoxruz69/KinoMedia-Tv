import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  FlatList,
  Pressable,
} from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { GlassSurface } from '../../src/ui/GlassSurface';
import { localArt } from '../../assets/art';
import { colors, radii } from '../../src/theme/tokens';
import { useAppStore } from '../../src/store';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface TrailerItem {
  id: string;
  movieId: string;
  title: string;
  year: number;
  genre: string;
  tag: string;
  description: string;
  artKey: keyof typeof localArt;
  likes: string;
}

const TRAILER_FEED: TrailerItem[] = [
  {
    id: 't1',
    movieId: 'kadr-gladiator2',
    title: 'Gladiator II',
    year: 2024,
    genre: 'Tarixiy, Jangari',
    tag: 'PREMYERA',
    description: 'Rim imperiyasining shafqatsiz hukmdorlari ostida Lucius o‘z sha’ni va xalqi uchun Kolizeyda jangga kiradi.',
    artKey: 'poster-gladiator2',
    likes: '14.2k',
  },
  {
    id: 't2',
    movieId: 'kadr-dune2',
    title: 'Dune: 2-Qism',
    year: 2024,
    genre: 'Fantastika, Sarguzasht',
    tag: 'IMAX 70MM',
    description: 'Pol Atreydes va Fremenlar imperiyaga qarshi misli ko‘rilmagan muqaddas jangni boshlaydilar.',
    artKey: 'poster-dune2',
    likes: '28.9k',
  },
  {
    id: 't3',
    movieId: 'kadr-bladerunner2049',
    title: 'Blade Runner 2049',
    year: 2017,
    genre: 'Kiberpank, Neo-noir',
    tag: 'NEO-NOIR',
    description: 'Yashirin sirlar jamiyatning so‘nggi qoldiqlarini ham yo‘q qilib yuborishi mumkin bo‘lgan haqiqat.',
    artKey: 'poster-bladerunner2049',
    likes: '19.5k',
  },
  {
    id: 't4',
    movieId: 'kadr-interstellar',
    title: 'Interstellar',
    year: 2014,
    genre: 'Kosmos, Drama',
    tag: 'KLASSIKA',
    description: 'Insoniyat kelajagi uchun yulduzlararo sayohatga chiqqan tadqiqotchilar jamoasining buyuk missiyasi.',
    artKey: 'genre-scifi',
    likes: '45.1k',
  },
];

export default function TrailersScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const watchlist = useAppStore(s => s.watchlist);
  const toggleWatchlist = useAppStore(s => s.toggleWatchlist);

  const [likedIds, setLikedIds] = useState<string[]>([]);

  const toggleLike = (id: string) => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {
      // fallback
    }
    setLikedIds(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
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

  return (
    <View style={styles.container}>
      <FlatList
        data={TRAILER_FEED}
        keyExtractor={item => item.id}
        pagingEnabled
        showsVerticalScrollIndicator={false}
        snapToInterval={SCREEN_HEIGHT}
        snapToAlignment="start"
        decelerationRate="fast"
        renderItem={({ item }) => {
          const isLiked = likedIds.includes(item.id);
          const isSaved = watchlist.includes(item.movieId);

          return (
            <View style={[styles.page, { height: SCREEN_HEIGHT }]}>
              {/* Full-bleed Backdrop Image */}
              <Image
                source={localArt[item.artKey]}
                style={StyleSheet.absoluteFill}
                contentFit="cover"
              />

              {/* Cinematic Vignette Overlays */}
              <LinearGradient
                colors={['rgba(10, 14, 26, 0.65)', 'transparent', 'rgba(10, 14, 26, 0.90)']}
                style={StyleSheet.absoluteFill}
              />

              {/* Center Play Button Orb */}
              <Pressable
                onPress={() => handleWatch(item.movieId)}
                style={styles.centerPlayOrb}
              >
                <GlassSurface
                  variant="active"
                  radius={40}
                  style={styles.playOrbGlass}
                  contentStyle={styles.playOrbInner}
                >
                  <Ionicons name="play" size={32} color={colors.cyan} style={{ marginLeft: 4 }} />
                </GlassSurface>
              </Pressable>

              {/* Right Vertical Glass Action Stack */}
              <View
                style={[
                  styles.actionStack,
                  { bottom: insets.bottom + 90 },
                ]}
              >
                {/* Like Button */}
                <Pressable
                  onPress={() => toggleLike(item.id)}
                  style={styles.actionItem}
                >
                  <GlassSurface
                    variant={isLiked ? 'active' : 'pill'}
                    radius={22}
                    style={styles.actionOrb}
                    contentStyle={styles.actionOrbInner}
                  >
                    <Ionicons
                      name={isLiked ? 'heart' : 'heart-outline'}
                      size={20}
                      color={isLiked ? colors.error : '#ffffff'}
                    />
                  </GlassSurface>
                  <Text style={styles.actionLabel}>{item.likes}</Text>
                </Pressable>

                {/* Bookmark Button */}
                <Pressable
                  onPress={() => {
                    try {
                      Haptics.selectionAsync();
                    } catch {
                      // fallback
                    }
                    toggleWatchlist(item.movieId);
                  }}
                  style={styles.actionItem}
                >
                  <GlassSurface
                    variant={isSaved ? 'active' : 'pill'}
                    radius={22}
                    style={styles.actionOrb}
                    contentStyle={styles.actionOrbInner}
                  >
                    <Ionicons
                      name={isSaved ? 'bookmark' : 'bookmark-outline'}
                      size={19}
                      color={isSaved ? colors.amber : '#ffffff'}
                    />
                  </GlassSurface>
                  <Text style={styles.actionLabel}>Saqlash</Text>
                </Pressable>

                {/* Share Button */}
                <Pressable
                  onPress={() => {
                    try {
                      Haptics.selectionAsync();
                    } catch {
                      // fallback
                    }
                  }}
                  style={styles.actionItem}
                >
                  <GlassSurface
                    variant="pill"
                    radius={22}
                    style={styles.actionOrb}
                    contentStyle={styles.actionOrbInner}
                  >
                    <Ionicons name="share-social-outline" size={19} color="#ffffff" />
                  </GlassSurface>
                  <Text style={styles.actionLabel}>Ulashish</Text>
                </Pressable>

                {/* Info Button */}
                <Pressable
                  onPress={() => handleWatch(item.movieId)}
                  style={styles.actionItem}
                >
                  <GlassSurface
                    variant="pill"
                    radius={22}
                    style={styles.actionOrb}
                    contentStyle={styles.actionOrbInner}
                  >
                    <Ionicons name="information-circle-outline" size={21} color="#ffffff" />
                  </GlassSurface>
                  <Text style={styles.actionLabel}>Tafsilot</Text>
                </Pressable>
              </View>

              {/* Bottom Trailer Metadata & Glass Ko'rish Pill */}
              <View
                style={[
                  styles.bottomMetaWrap,
                  { bottom: insets.bottom + 85 },
                ]}
              >
                <View style={styles.tagRow}>
                  <View style={styles.tagPill}>
                    <Text style={styles.tagText}>{item.tag}</Text>
                  </View>
                  <Text style={styles.metaYearGenre}>
                    {`${item.year} \u2022 ${item.genre}`}
                  </Text>
                </View>

                <Text style={styles.trailerTitle}>{item.title}</Text>
                <Text style={styles.trailerDescription} numberOfLines={2}>
                  {item.description}
                </Text>

                {/* Glass Ko'rish Pill CTA */}
                <Pressable
                  onPress={() => handleWatch(item.movieId)}
                  style={styles.watchCtaBtn}
                >
                  <GlassSurface
                    variant="active"
                    radius={radii.full}
                    style={styles.watchCtaGlass}
                    contentStyle={styles.watchCtaInner}
                  >
                    <Ionicons name="play" size={18} color={colors.cyan} />
                    <Text style={styles.watchCtaText}>Tomosha qilish</Text>
                  </GlassSurface>
                </Pressable>
              </View>
            </View>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0e1a',
  },
  page: {
    width: SCREEN_WIDTH,
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  centerPlayOrb: {
    zIndex: 10,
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
  actionStack: {
    position: 'absolute',
    right: 14,
    gap: 16,
    alignItems: 'center',
    zIndex: 20,
  },
  actionItem: {
    alignItems: 'center',
    gap: 4,
  },
  actionOrb: {
    width: 44,
    height: 44,
    borderRadius: 22,
  },
  actionOrbInner: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: '#ffffff',
    textShadowColor: 'rgba(0, 0, 0, 0.8)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  bottomMetaWrap: {
    position: 'absolute',
    left: 16,
    right: 80,
    zIndex: 20,
  },
  tagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  tagPill: {
    backgroundColor: 'rgba(76, 215, 246, 0.22)',
    borderWidth: 1,
    borderColor: 'rgba(76, 215, 246, 0.45)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 9999,
  },
  tagText: {
    fontSize: 9,
    fontWeight: '800',
    color: colors.cyan,
    letterSpacing: 0.8,
  },
  metaYearGenre: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.onSurfaceVariant,
  },
  trailerTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#ffffff',
    letterSpacing: -0.3,
    marginBottom: 6,
    textShadowColor: 'rgba(0, 0, 0, 0.8)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  trailerDescription: {
    fontSize: 12,
    lineHeight: 16,
    color: colors.onSurfaceVariant,
    marginBottom: 12,
  },
  watchCtaBtn: {
    alignSelf: 'flex-start',
  },
  watchCtaGlass: {
    borderRadius: radii.full,
  },
  watchCtaInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 18,
    paddingVertical: 9,
  },
  watchCtaText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#ffffff',
  },
});
