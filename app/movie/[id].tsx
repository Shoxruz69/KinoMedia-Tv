import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Share,
  Dimensions,
  Alert,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';

import { GlassSurface } from '../../src/ui/GlassSurface';
import { LiquidWallpaper } from '../../src/ui/LiquidWallpaper';
import { apiClient } from '../../src/api/client';
import { MovieSchema } from '../../src/api/schemas';
import { useAppStore } from '../../src/store';
import { Skeleton } from '../../src/components/Skeleton';
import { ErrorState } from '../../src/components/ErrorState';
import { Episode, Movie } from '../../src/types';
import { colors, radii, spacing } from '../../src/theme/tokens';
import { localArt } from '../../assets/art';
import { z } from 'zod';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const MovieDetailResponseSchema = z.object({
  movie: MovieSchema,
});

const RecommendationsResponseSchema = z.object({
  recommendations: z.array(MovieSchema),
});

interface CastMember {
  id: string;
  name: string;
  role: string;
  imageUrl: string;
}

const DUNE_CAST: CastMember[] = [
  {
    id: 'c1',
    name: 'Timothée Chalamet',
    role: 'Pol Atreydes',
    imageUrl:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuBaLa0BIKPCkugqxrfbhKV7SHVtbTEQ0A98iN91xKCK4j_602CZ1OtciR98qhgscK00TS7QZUz6MOruLjypbQgWHDP0Om0TbbeHp5DYwimnzqkHlPNPggBeN8GZoQ4rA66pJu-J24trBI0SmLQntSVLkx2-8v3P63o2BBAuVlOWBczscsyGHqR9YyC2DyBf1t6Nej4ph9CBT8tQAWZzN-DUnJic1g9_9mSGhhjWrenh',
  },
  {
    id: 'c2',
    name: 'Zendaya',
    role: 'Chani',
    imageUrl:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuCZ80biEU1CN0gmGRt6fbHpR7S5w5wrJqHeZ241zTIAc-b_LqiwMZlKrruAp_S4KN8Qwh1Kjvi-_4skiFprgIPcm7finafMZD_vyFDqZpzbrHhadsgC64Uzk7lSh1GRLWWj6paHhfbWvSErlaqv7xyyOW2nO6FibX64wLOKArh9mENRu3kFlYUJv8b52SpYHoDgagIBTcSvj5PEEIGiaubMpKE8Mkf5MPuG8h4TOdul',
  },
  {
    id: 'c3',
    name: 'Rebecca Ferguson',
    role: 'Ledi Jessica',
    imageUrl:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuBedg01xOS4jKT6YKwlxFhUqYM2s1KowFtnGBLSBz88fY-6r0_EJzSZaUS712Zbz7j1m2ls8mf5eKben5wQSt8NyAlNN666npG_6NfuFR75zz4_iSnx2DNd1UlfiIbIX8keXUEiWwPxWNUSrEabXc_h31ODc8PMEH2qH0LfF9nxT-yVgf1Qy6flMab0RsSlvsTykM2fXOQRBg2aCYkpG5VhwuKVuTeUe66w-8670mVc',
  },
  {
    id: 'c4',
    name: 'Javier Bardem',
    role: 'Stilgar',
    imageUrl:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuBafsqCsJOCp2gA_7e99lT3baDz7GnS3xE8dSfjb9MgOSbjI85zJuupFFRcIfFyYtsHXZgOwbEcJwTEVsv--KZ3znloNj5Nc1aKAqASpmLq5ZUxPrrE8_l1e6oKvwTOcYqhQdH-H2pHXM1zdQjyzFZUrYQrL4vJiQu8nf_BdoE9jR3H_AfemodJLqoGk1XG4nVF-gmQ5b9RHOcbWbsE53Erauh1XNGwGJuyNkwEFksU',
  },
  {
    id: 'c5',
    name: 'Austin Butler',
    role: 'Feyd-Rauta',
    imageUrl:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuDhSEaTaePrUk2_o0i7S_ZTMeZvpc3KhRXErmenS-K9wAoTKJXdbnPNcy6SPBxCEJAtI37VzGrBhh7Y3rEyvStyulkBf0_9VDowSeee0feN2XH8Y4R-Ez0MlAeMkcKYzne_NU1hJlV0_Qk68DhhDKDrqV9PHEc7ZR0T8GoUPgQ9wkiRRv7QjJdhdDsmPu24gV_5H-c17Xwg6N9pmb5x8ULP8IcOeDT1xz92bunCwxgg',
  },
];

const DUNE_EPISODES = [
  {
    number: 1,
    title: '1-Qism (Boshlanish)',
    runtime: '42:15',
    sub: 'BEPUL • 1080p',
    isCurrent: true,
    isLocked: false,
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuA4GCRMW80d-YY_Oya7TscW9z8snRKpurgjplGPzJaQ50G7j2ng1ZdxpE4T7j-JA7_8_u0ucUyOuP06hNniYBXpK1CjcwOxQMr1sdaGqVY1aBMLt0RSgBr6BjdmTonhdSOjwAWTnyzVunOduipJZrQrbsefIq1PSGZzKhCzjhUbm1rtI6nHDZSPrvzJVPy8DXrqbAzziYzrjDEAG3M9ak9P9Qy5e_VISwxmfxjQAIwH',
  },
  {
    number: 2,
    title: '2-Qism (Jang maydoni)',
    runtime: '48:00',
    sub: 'BEPUL • 1080p',
    isCurrent: false,
    isLocked: false,
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuDLeAHVVM-h1sbCXdKTKHzl0s1s2zYDL8sJ5NoJQaWKFy4elndXbNin5t85rVNMeUM0FZnML2A2Cvg4TFUlUbh8BHHiDvrwj4gA9aYLHmXlUpSR91OotJFVWe11NqyEgZQdJltvmYDm0KCGZx3yJ2RfQGgLU-xuB4_hwGLscB09t76UZ0JLxueEY8sg3_KM_DrHifLwcQEmYrZOYWF2V95yjeA1x83Rk0QpLoIb78jV',
  },
  {
    number: 3,
    title: '3-Qism (Qum qurtlari)',
    runtime: '51:30',
    sub: 'BEPUL • 1080p',
    isCurrent: false,
    isLocked: false,
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuD6pV21rbQ8VhYMXRAxOP2y3Bd-s-5dNSFKxA2yvsaGsZs4nSS-l0aCUhX0npMkuXrML1EBR26Xo2-fhnEqJhvScNQRLKzGyOYWxuatMdIyjk0oqR2sNt5RK5RQ2KAvDQXgR5Ygtm7P40afQ2Z0KImb6IigiD3e3yzfzvuX4CCk_HnlJjlR_cCJYZYQpf9MpKPVCpyWs19O58KIG72B-Iz6Oiqi_IjIt5gDuTj6WmSp',
  },
  {
    number: 4,
    title: '4-Qism (Hukmdor)',
    runtime: '55:10',
    sub: 'Kadr Premium',
    isCurrent: false,
    isLocked: true,
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuA4GCRMW80d-YY_Oya7TscW9z8snRKpurgjplGPzJaQ50G7j2ng1ZdxpE4T7j-JA7_8_u0ucUyOuP06hNniYBXpK1CjcwOxQMr1sdaGqVY1aBMLt0RSgBr6BjdmTonhdSOjwAWTnyzVunOduipJZrQrbsefIq1PSGZzKhCzjhUbm1rtI6nHDZSPrvzJVPy8DXrqbAzziYzrjDEAG3M9ak9P9Qy5e_VISwxmfxjQAIwH',
  },
];

const DUNE_TRAILERS = [
  {
    id: 't1',
    badge: 'Rasmiy Treyler 4K',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuA4GCRMW80d-YY_Oya7TscW9z8snRKpurgjplGPzJaQ50G7j2ng1ZdxpE4T7j-JA7_8_u0ucUyOuP06hNniYBXpK1CjcwOxQMr1sdaGqVY1aBMLt0RSgBr6BjdmTonhdSOjwAWTnyzVunOduipJZrQrbsefIq1PSGZzKhCzjhUbm1rtI6nHDZSPrvzJVPy8DXrqbAzziYzrjDEAG3M9ak9P9Qy5e_VISwxmfxjQAIwH',
    hasPlay: true,
  },
  {
    id: 't2',
    badge: 'Kadr 1',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuDLeAHVVM-h1sbCXdKTKHzl0s1s2zYDL8sJ5NoJQaWKFy4elndXbNin5t85rVNMeUM0FZnML2A2Cvg4TFUlUbh8BHHiDvrwj4gA9aYLHmXlUpSR91OotJFVWe11NqyEgZQdJltvmYDm0KCGZx3yJ2RfQGgLU-xuB4_hwGLscB09t76UZ0JLxueEY8sg3_KM_DrHifLwcQEmYrZOYWF2V95yjeA1x83Rk0QpLoIb78jV',
    hasPlay: false,
  },
  {
    id: 't3',
    badge: 'Kadr 2',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuD6pV21rbQ8VhYMXRAxOP2y3Bd-s-5dNSFKxA2yvsaGsZs4nSS-l0aCUhX0npMkuXrML1EBR26Xo2-fhnEqJhvScNQRLKzGyOYWxuatMdIyjk0oqR2sNt5RK5RQ2KAvDQXgR5Ygtm7P40afQ2Z0KImb6IigiD3e3yzfzvuX4CCk_HnlJjlR_cCJYZYQpf9MpKPVCpyWs19O58KIG72B-Iz6Oiqi_IjIt5gDuTj6WmSp',
    hasPlay: false,
  },
];

const CURATED_SIMILAR_MOVIES = [
  {
    id: 'kadr-blade-runner-2049',
    title: "Blade Runner 2049",
    year: 2017,
    subtitle: '2017 • Fantastika',
    rating: 8.8,
    poster:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuAf3W5cWf6j9Xvq2wtcbHO6s2FS-f2IoOPj1mfRNgJVatwTgcPUmuFViM7eq5U7WZfDPYse61xnu511JXecuEoukba2vhI_2B3BSyxbza8gZjb34xdr2MsD0BDNyJYaWw_adTv3XX2YKWfKO_Vh-mT6-ASoegJ8OSrnFjhoDhi7uUVf6Nhw42tYfbiMBtfN0S2LszFsASL9z2Fz_dvGXaeonYE5Kn3p1wZoqQkMs9Cn',
  },
  {
    id: 'kadr-interstellar',
    title: 'Interstellar',
    year: 2014,
    subtitle: '2014 • Kosmos',
    rating: 8.9,
    poster:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuCJU6FclM6tKAE1VSVM1h48Mh5s13LpSKmLxYzCk9FmRbI54O0UNmbYVAfekndLdTAe__toXzyTP3ZQCYYjfmRtrwvDnwD7aJZccFIy6Ehwsfe_IDR2Cnre7p07K8J2A-Z5HYn9vnGK2paQC_fJ0Eu1VktHFoqTWHdSGoYIaiBTz15dsKeeRL0VlTpDqqbQxNbLSLw9U80H1y9Il3ds02wO8e08no0MH1jZ0u6wtjQu',
  },
  {
    id: 'kadr-gladiator2',
    title: 'Gladiator II',
    year: 2024,
    subtitle: '2024 • Jangari',
    rating: 8.6,
    poster:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuDLeAHVVM-h1sbCXdKTKHzl0s1s2zYDL8sJ5NoJQaWKFy4elndXbNin5t85rVNMeUM0FZnML2A2Cvg4TFUlUbh8BHHiDvrwj4gA9aYLHmXlUpSR91OotJFVWe11NqyEgZQdJltvmYDm0KCGZx3yJ2RfQGgLU-xuB4_hwGLscB09t76UZ0JLxueEY8sg3_KM_DrHifLwcQEmYrZOYWF2V95yjeA1x83Rk0QpLoIb78jV',
  },
];

function formatRuntimeFull(mins: number): string {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${h} soat ${m} daqiqa`;
}

export default function MovieDetailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const params = useLocalSearchParams<{ id?: string }>();
  const movieId = params.id || 'kadr-dune2';

  const toggleFavorite = useAppStore(s => s.toggleFavorite);
  const favorites = useAppStore(s => s.favorites);
  const addDownload = useAppStore(s => s.addDownload);
  const downloads = useAppStore(s => s.downloads);
  const user = useAppStore(s => s.user);

  // Interactive local states
  const [likesCount, setLikesCount] = useState(128);
  const [dislikesCount, setDislikesCount] = useState(13);
  const [userVote, setUserVote] = useState<'up' | 'down' | null>(null);
  const [ecoMode, setEcoMode] = useState(true);

  // Fetch movie details
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['movie', movieId],
    queryFn: async () => apiClient(`/movies/${movieId}`, MovieDetailResponseSchema),
  });

  // Fetch recommendations
  const { data: recData } = useQuery({
    queryKey: ['recommendations', movieId],
    queryFn: async () => apiClient(`/recommendations/${movieId}`, RecommendationsResponseSchema),
  });

  const movie: Movie | undefined = data?.movie;
  const isFavorite = movie ? favorites.includes(movie.id) : false;
  const isDownloaded = movie
    ? downloads.some(d => d.movieId === movie.id && d.status === 'completed')
    : false;

  const handleWatch = (episode?: Episode) => {
    if (!movie) return;

    if (movie.access === 'premium' && !user?.isPremium) {
      Alert.alert(
        t('billing.premiumRequiredTitle', 'Obuna talab qilinadi'),
        t(
          'billing.premiumRequiredDesc',
          'Ushbu kontentni tomosha qilish uchun premium obunaga ega bo‘lishingiz kerak.'
        ),
        [
          { text: t('common.cancel', 'Bekor qilish'), style: 'cancel' },
          { text: 'Tariflarni ko‘rish', onPress: () => router.push('/plans') },
        ]
      );
      return;
    }

    try {
      Haptics.selectionAsync();
    } catch {}

    router.push({
      pathname: '/watch/[id]',
      params: {
        id: movie.id,
        episodeNum: episode?.episodeNumber ? episode.episodeNumber.toString() : undefined,
      },
    });
  };

  const handleToggleFav = () => {
    if (!movie) return;
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {}
    toggleFavorite(movie.id);
  };

  const handleVote = (type: 'up' | 'down') => {
    try {
      Haptics.selectionAsync();
    } catch {}

    if (type === 'up') {
      if (userVote === 'up') {
        setUserVote(null);
        setLikesCount(c => c - 1);
      } else {
        if (userVote === 'down') setDislikesCount(c => c - 1);
        setUserVote('up');
        setLikesCount(c => c + 1);
      }
    } else {
      if (userVote === 'down') {
        setUserVote(null);
        setDislikesCount(c => c - 1);
      } else {
        if (userVote === 'up') setLikesCount(c => c - 1);
        setUserVote('down');
        setDislikesCount(c => c + 1);
      }
    }
  };

  const handleDownload = () => {
    if (!movie) return;

    if (movie.access === 'premium' && !user?.isPremium) {
      Alert.alert(
        t('billing.premiumRequiredTitle', 'Obuna talab qilinadi'),
        'Faqat Premium obunachilar kinolarni internetsiz ko‘rish uchun yuklab olishi mumkin.',
        [
          { text: t('common.cancel', 'Bekor qilish'), style: 'cancel' },
          { text: 'Obuna bo‘lish', onPress: () => router.push('/plans') },
        ]
      );
      return;
    }

    try {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch {}

    addDownload({
      id: `dl-${movie.id}`,
      movieId: movie.id,
      movieTitle: movie.title,
      posterBg: movie.posterBg,
      localUri: movie.downloadUrl || 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
      remoteUrl: movie.downloadUrl || 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
      sizeBytes: 157286400,
      formattedSize: '150 MB',
      downloadedAt: Date.now(),
      progress: 100,
      status: 'completed',
    });

    Alert.alert(
      'Yuklab olindi',
      `"${movie.title}" muvaffaqiyatli yuklab olindi. Internetsiz tomosha qilishingiz mumkin!`
    );
  };

  const handleShare = async () => {
    if (!movie) return;
    try {
      await Share.share({
        message: `Kadr ilovasida "${movie.title}" filmini 4K sifatda tomosha qiling! https://kadr.uz/movie/${movie.id}`,
      });
    } catch {}
  };

  if (isLoading) {
    return (
      <LiquidWallpaper>
        <View style={[styles.container, { paddingTop: insets.top }]}>
          <Skeleton width="100%" height={380} />
          <View style={{ padding: spacing.md, gap: 12 }}>
            <Skeleton width="70%" height={28} />
            <Skeleton width="40%" height={16} />
            <Skeleton width="100%" height={52} borderRadius={radii.control} />
          </View>
        </View>
      </LiquidWallpaper>
    );
  }

  if (isError || !movie) {
    return (
      <LiquidWallpaper>
        <View style={[styles.container, { paddingTop: insets.top }]}>
          <ErrorState onRetry={refetch} />
        </View>
      </LiquidWallpaper>
    );
  }

  const featuredActor: CastMember = DUNE_CAST[0]!;
  const supportingActors: CastMember[] = DUNE_CAST.slice(1, 5);

  const similarList =
    recData?.recommendations && recData.recommendations.length > 0
      ? recData.recommendations.slice(0, 3).map(r => ({
          id: r.id,
          title: r.title,
          year: r.year,
          subtitle: `${r.year} • ${r.genres[0] || 'Kino'}`,
          rating: r.rating,
          poster: r.posterBg,
        }))
      : CURATED_SIMILAR_MOVIES;

  return (
    <LiquidWallpaper>
      <View style={styles.container}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: insets.bottom + 90 },
          ]}
        >
          {/* 1. HERO VIDEO VIEWPORT AREA */}
          <View style={styles.heroViewport}>
            <Image
              source={
                movie.backdropBg
                  ? { uri: movie.backdropBg }
                  : localArt['trailer-gladiator2'] || localArt['poster-dune2']
              }
              style={StyleSheet.absoluteFill}
              contentFit="cover"
              transition={300}
            />

            {/* Cinematic Gradient Vignettes */}
            <LinearGradient
              colors={[
                'rgba(0, 0, 0, 0.70)',
                'transparent',
                'rgba(5, 11, 22, 0.75)',
                '#050b16',
              ]}
              locations={[0, 0.35, 0.75, 1]}
              style={StyleSheet.absoluteFill}
            />

            {/* Top Navigation Row */}
            <View style={[styles.heroNavRow, { paddingTop: insets.top + 8 }]}>
              {/* Back Button */}
              <Pressable
                onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)'))}
                accessibilityRole="button"
                accessibilityLabel="Orqaga"
                style={styles.circleGlassBtn}
              >
                <Ionicons name="arrow-back" size={22} color="#ffffff" />
              </Pressable>

              {/* Favorite Button */}
              <Pressable
                onPress={handleToggleFav}
                accessibilityRole="button"
                accessibilityLabel="Sevimlilar"
                style={styles.circleGlassBtn}
              >
                <Ionicons
                  name={isFavorite ? 'heart' : 'heart-outline'}
                  size={20}
                  color={isFavorite ? '#FF7597' : '#ffffff'}
                />
              </Pressable>
            </View>

            {/* Center Radiant Glass Play Trigger */}
            <Pressable
              onPress={() => handleWatch()}
              accessibilityRole="button"
              accessibilityLabel="Ijro etish"
              style={styles.centerPlayBtnWrap}
            >
              <View style={styles.centerPlayGlassRing}>
                <LinearGradient
                  colors={['#4cd7f6', '#06b6d4']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.centerPlayGradientCircle}
                >
                  <Ionicons
                    name="play"
                    size={28}
                    color="#050811"
                    style={{ marginLeft: 3 }}
                  />
                </LinearGradient>
              </View>
            </Pressable>

            {/* Bottom Overlapping Poster & Narrative Metadata */}
            <View style={styles.heroBottomMetaRow}>
              {/* Poster Thumbnail (2:3 aspect) */}
              <View style={styles.posterCardWrap}>
                <Image
                  source={
                    movie.posterBg
                      ? { uri: movie.posterBg }
                      : localArt['poster-dune2'] || localArt['wallpaper-dune']
                  }
                  style={styles.posterCardImage}
                  contentFit="cover"
                  transition={250}
                />
                <View style={styles.badge4k}>
                  <Text style={styles.badge4kText}>4K</Text>
                </View>
                <View style={styles.badge1080p}>
                  <Text style={styles.badge1080pText}>1080p</Text>
                </View>
              </View>

              {/* Title & Technical Attributes Column */}
              <View style={styles.heroMetaCol}>
                <View style={styles.filmTagRow}>
                  <View style={styles.filmPill}>
                    <Text style={styles.filmPillText}>FILM</Text>
                  </View>
                  <Text style={styles.originalTitleText} numberOfLines={1}>
                    {movie.originalTitle || 'Dune: Part Two'}
                  </Text>
                </View>

                <Text style={styles.movieMainTitle} numberOfLines={1}>
                  {movie.title || 'Dune: 2-Qism'}
                </Text>

                <View style={styles.metaLinesStack}>
                  <View style={styles.metaLineItem}>
                    <Text style={styles.metaLabelText}>Tili:</Text>
                    <Text style={styles.metaValueCyanText} numberOfLines={1}>
                      O‘zbek tilida (Dublyaj PRO)
                    </Text>
                  </View>

                  <View style={styles.metaLineItem}>
                    <Text style={styles.metaLabelText}>Yili:</Text>
                    <Text style={styles.metaValueWhiteText}>{movie.year || 2024}</Text>
                    <Text style={styles.metaDotText}>•</Text>
                    <Text style={styles.metaLabelText}>Davlati:</Text>
                    <Text style={styles.metaValueWhiteText}>AQSH</Text>
                  </View>

                  <View style={styles.metaLineItem}>
                    <Text style={styles.metaLabelText}>Rejissyor:</Text>
                    <Text style={styles.metaValueWhiteText} numberOfLines={1}>
                      {movie.director || 'Deni Vilnyov (Denis Villeneuve)'}
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          </View>

          {/* 2. QUICK ACTION PILL CAROUSEL & STATS BAR */}
          <View style={styles.quickActionsStrip}>
            {/* Stats Row */}
            <View style={styles.quickStatsRow}>
              <View style={styles.quickStatsLeft}>
                {/* Like */}
                <Pressable
                  onPress={() => handleVote('up')}
                  style={styles.thumbStatItem}
                >
                  <Ionicons
                    name={userVote === 'up' ? 'thumbs-up' : 'thumbs-up-outline'}
                    size={17}
                    color={userVote === 'up' ? colors.cyan : '#ffffff'}
                  />
                  <Text style={styles.thumbStatText}>{likesCount}</Text>
                </Pressable>

                {/* Dislike */}
                <Pressable
                  onPress={() => handleVote('down')}
                  style={styles.thumbStatItem}
                >
                  <Ionicons
                    name={userVote === 'down' ? 'thumbs-down' : 'thumbs-down-outline'}
                    size={17}
                    color={userVote === 'down' ? colors.amber : 'rgba(255, 255, 255, 0.50)'}
                  />
                  <Text style={styles.thumbStatTextMuted}>{dislikesCount}</Text>
                </Pressable>

                <View style={styles.verticalStatsDivider} />

                {/* IMDb Rating */}
                <View style={styles.imdbStatItem}>
                  <Ionicons name="star" size={15} color="#FFB95F" />
                  <Text style={styles.imdbValueText}>
                    {movie.rating ? (movie.rating >= 8.8 ? '8.8' : movie.rating.toFixed(1)) : '8.8'}
                  </Text>
                  <Text style={styles.imdbMaxText}>/10 IMDb</Text>
                </View>
              </View>

              {/* Runtime */}
              <View style={styles.runtimeStatItem}>
                <Ionicons name="time-outline" size={15} color="rgba(255, 255, 255, 0.60)" />
                <Text style={styles.runtimeStatText}>
                  {formatRuntimeFull(movie.runtime || 166)}
                </Text>
              </View>
            </View>

            {/* Action Buttons Row */}
            <View style={styles.mainActionsButtonsRow}>
              {/* Primary Tomosha Qilish CTA */}
              <Pressable
                onPress={() => handleWatch()}
                style={styles.primaryCtaBtn}
              >
                <LinearGradient
                  colors={['#4cd7f6', '#ffb95f']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.primaryCtaGradient}
                >
                  <Ionicons name="play" size={19} color="#050811" />
                  <Text style={styles.primaryCtaText}>TOMOSHA QILISH</Text>
                </LinearGradient>
              </Pressable>

              {/* Download Button */}
              <Pressable
                onPress={handleDownload}
                style={styles.squareGlassActionBtn}
                accessibilityLabel="Yuklab olish"
              >
                <Ionicons
                  name={isDownloaded ? 'checkmark-circle' : 'download-outline'}
                  size={21}
                  color={colors.cyan}
                />
              </Pressable>

              {/* Share Button */}
              <Pressable
                onPress={handleShare}
                style={styles.squareGlassActionBtnNeutral}
                accessibilityLabel="Ulashish"
              >
                <Ionicons name="share-social-outline" size={20} color="#ffffff" />
              </Pressable>
            </View>
          </View>

          {/* 3. DETAILS INFO TAGS (GENRES & COUNTRY) */}
          <View style={styles.detailsInfoTagsWrap}>
            <Text style={styles.genrePrefixLabel}>Janri:</Text>
            <View style={styles.genreTagCyan}>
              <Text style={styles.genreTagCyanText}>Ilmiy-fantastik</Text>
            </View>
            <View style={styles.genreTagWhite}>
              <Text style={styles.genreTagWhiteText}>Jangari</Text>
            </View>
            <View style={styles.genreTagWhite}>
              <Text style={styles.genreTagWhiteText}>Sarguzasht</Text>
            </View>
            <Text style={styles.countryPrefixLabel}>Davlati:</Text>
            <Text style={styles.countryValueText}>AQSH</Text>
          </View>

          {/* 4. FASLLAR VA QISMLAR (SEASONS & EPISODES) */}
          <GlassSurface
            variant="card"
            radius={radii.card}
            style={styles.sectionGlassCard}
            contentStyle={styles.sectionCardPadding}
          >
            <View style={styles.sectionCardHeader}>
              <View style={styles.sectionCardHeaderLeft}>
                <Text style={styles.sectionCardTitle}>Fasllar va Qismlar</Text>
                <View style={styles.activeSeasonPill}>
                  <Text style={styles.activeSeasonText}>1-Fasl faol</Text>
                </View>
              </View>
              <Text style={styles.sectionCardSubCount}>4 qism</Text>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.episodesRail}
            >
              {DUNE_EPISODES.map(ep => (
                <Pressable
                  key={ep.number}
                  onPress={() => {
                    if (ep.isLocked) {
                      Alert.alert(
                        'Premium Obuna',
                        'Ushbu qismni tomosha qilish uchun Premium obunani faollashtiring.',
                        [
                          { text: 'Bekor qilish', style: 'cancel' },
                          { text: 'Tariflar', onPress: () => router.push('/plans') },
                        ]
                      );
                    } else {
                      handleWatch();
                    }
                  }}
                  style={styles.episodeCardItem}
                >
                  <View
                    style={[
                      styles.episodeThumbWrap,
                      ep.isCurrent && styles.episodeThumbActive,
                    ]}
                  >
                    <Image
                      source={{ uri: ep.image }}
                      style={styles.episodeThumbImage}
                      contentFit="cover"
                    />

                    {/* Dark gradient overlay */}
                    <View style={styles.episodeThumbOverlay} />

                    {/* Center Icon Orb */}
                    {ep.isLocked ? (
                      <View style={styles.episodeLockCenter}>
                        <Ionicons name="lock-closed" size={17} color="#FFB95F" />
                        <Text style={styles.episodeLockText}>OBUNA</Text>
                      </View>
                    ) : (
                      <View
                        style={[
                          styles.episodePlayOrb,
                          ep.isCurrent && styles.episodePlayOrbCurrent,
                        ]}
                      >
                        <Ionicons
                          name="play"
                          size={15}
                          color={ep.isCurrent ? '#050811' : '#ffffff'}
                          style={{ marginLeft: 2 }}
                        />
                      </View>
                    )}

                    {ep.isCurrent && (
                      <View style={styles.currentBadgeTop}>
                        <Text style={styles.currentBadgeText}>HOZIRGI</Text>
                      </View>
                    )}

                    <View style={styles.durationBadgeBottom}>
                      <Text style={styles.durationBadgeText}>{ep.runtime}</Text>
                    </View>
                  </View>

                  <Text
                    style={[
                      styles.episodeTitleText,
                      ep.isCurrent && styles.episodeTitleActive,
                    ]}
                    numberOfLines={1}
                  >
                    {ep.title}
                  </Text>
                  <Text
                    style={[
                      styles.episodeSubText,
                      ep.isLocked && styles.episodeSubLocked,
                    ]}
                  >
                    {ep.sub}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
          </GlassSurface>

          {/* 5. FILM HAQIDA QISQACHA (SYNOPSIS) */}
          <GlassSurface
            variant="card"
            radius={radii.card}
            style={styles.sectionGlassCard}
            contentStyle={styles.sectionCardPadding}
          >
            <Text style={styles.synopsisHeaderLabel}>FILM HAQIDA QISQACHA:</Text>
            <Text style={styles.synopsisBodyText}>
              {movie.description ||
                'Pol Atreydes Chani va Fremenlar bilan birlashib, oilasini yo‘q qilgan fitnachilardan qasos olish yo‘liga tushadi. Butun olam taqdirini qutqarish uchun u shaxsiy his-tuyg‘ulari va dahshatli kelajak bashorati o‘rtasida qiyin tanlov qilishiga to‘g‘ri keladi.'}
            </Text>
            <View style={styles.synopsisFooterRow}>
              <Text style={styles.synopsisFooterLabel}>Rejissyor:</Text>
              <Text style={styles.synopsisFooterValue}>
                {movie.director || 'Deni Vilnyov (Denis Villeneuve)'}
              </Text>
            </View>
          </GlassSurface>

          {/* 6. BOSH ROLLARDA (CAST SPOTLIGHT SECTION - EXACT BLUEPRINT MATCHING image_025826.jpg) */}
          <GlassSurface
            variant="card"
            radius={radii.card}
            style={styles.sectionGlassCard}
            contentStyle={styles.sectionCardPadding}
          >
            {/* Header: Vertical Cyan Bar + "Bosh rollarda" + "14 ijodkor" */}
            <View style={styles.castSectionHeader}>
              <View style={styles.castTitleWrap}>
                <View style={styles.verticalGlowingPill} />
                <Text style={styles.castSectionTitle}>Bosh rollarda</Text>
              </View>
              <Text style={styles.castCountLabel}>14 ijodkor</Text>
            </View>

            {/* Center Featured Lead Actor Arch Dome Spotlight */}
            <View style={styles.leadActorSpotlightWrap}>
              {/* Glowing Cathedral Arch Dome */}
              <View style={styles.leadArchGlowContainer}>
                <View style={styles.leadArchInnerFrame}>
                  <Image
                    source={{ uri: featuredActor.imageUrl }}
                    style={styles.leadArchImage}
                    contentFit="cover"
                    priority="high"
                    transition={250}
                  />
                </View>
              </View>

              {/* Centered Actor & Character Name */}
              <Text style={styles.leadActorNameText}>{featuredActor.name}</Text>
              <Text style={styles.leadActorRoleText}>{featuredActor.role}</Text>
            </View>

            {/* Bottom Row: 4 Supporting Actors in Equal Horizontal Columns */}
            <View style={styles.supportingCastRow}>
              {supportingActors.map(actor => (
                <View key={actor.id} style={styles.supportingCastCol}>
                  <View style={styles.supportingAvatarRing}>
                    <Image
                      source={{ uri: actor.imageUrl }}
                      style={styles.supportingAvatarImage}
                      contentFit="cover"
                      transition={200}
                    />
                  </View>
                  <Text style={styles.supportingActorName} numberOfLines={1}>
                    {actor.name}
                  </Text>
                  <Text style={styles.supportingActorRole} numberOfLines={1}>
                    {actor.role}
                  </Text>
                </View>
              ))}
            </View>
          </GlassSurface>

          {/* 7. LAVHALAR VA TREYLERLAR (TRAILERS & STILLS) */}
          <GlassSurface
            variant="card"
            radius={radii.card}
            style={styles.sectionGlassCard}
            contentStyle={styles.sectionCardPadding}
          >
            <View style={styles.sectionCardHeader}>
              <View style={styles.sectionCardHeaderLeft}>
                <Ionicons name="film-outline" size={17} color="#FFB95F" />
                <Text style={styles.sectionCardTitle}>Lavhalar va Treylerlar</Text>
              </View>
              <Text style={styles.sectionCardSubCount}>4 ta</Text>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.trailersRail}
            >
              {DUNE_TRAILERS.map(item => (
                <Pressable
                  key={item.id}
                  onPress={() => handleWatch()}
                  style={[
                    styles.trailerCardItem,
                    item.hasPlay ? styles.trailerCardItemWide : styles.trailerCardItemNormal,
                  ]}
                >
                  <Image
                    source={{ uri: item.image }}
                    style={styles.trailerCardImage}
                    contentFit="cover"
                  />
                  <View style={styles.trailerCardOverlay} />

                  {item.hasPlay && (
                    <View style={styles.trailerPlayOrb}>
                      <Ionicons
                        name="play"
                        size={17}
                        color="#050811"
                        style={{ marginLeft: 2 }}
                      />
                    </View>
                  )}

                  <View style={styles.trailerBadgeTag}>
                    <Text style={styles.trailerBadgeText}>{item.badge}</Text>
                  </View>
                </Pressable>
              ))}
            </ScrollView>
          </GlassSurface>

          {/* 8. SMART PLEYER SOZLAMALARI */}
          <GlassSurface
            variant="card"
            radius={radii.card}
            style={styles.sectionGlassCard}
            contentStyle={styles.sectionCardPadding}
          >
            <View style={styles.sectionCardHeader}>
              <View style={styles.sectionCardHeaderLeft}>
                <Ionicons name="options-outline" size={17} color={colors.cyan} />
                <Text style={styles.sectionCardTitle}>Smart Pleyer Sozlamalari</Text>
              </View>
              <Text style={styles.sectionCardSubCount}>v2.4 Pro</Text>
            </View>

            {/* Kadr Eco Toggle Row */}
            <View style={styles.smartRowItem}>
              <View style={styles.smartRowLeft}>
                <View style={styles.smartIconOrbCyan}>
                  <Ionicons name="leaf-outline" size={16} color={colors.cyan} />
                </View>
                <View>
                  <Text style={styles.smartRowTitle}>Kadr Eco Rejimi</Text>
                  <Text style={styles.smartRowSub}>Trafikni 45% tejamkor sarflash</Text>
                </View>
              </View>

              <Pressable
                onPress={() => {
                  try {
                    Haptics.selectionAsync();
                  } catch {}
                  setEcoMode(!ecoMode);
                }}
                style={styles.ecoToggleTrack}
              >
                <View
                  style={[
                    styles.ecoTogglePill,
                    ecoMode ? styles.ecoToggleOn : styles.ecoToggleOff,
                  ]}
                >
                  <View
                    style={[
                      styles.ecoToggleThumb,
                      ecoMode ? styles.ecoThumbOn : styles.ecoThumbOff,
                    ]}
                  />
                </View>
              </Pressable>
            </View>

            {/* 2 Bento Columns: Oflayn kesh & Birga ko'rish */}
            <View style={styles.smartBentoGrid}>
              {/* Oflayn kesh */}
              <View style={styles.smartBentoCol}>
                <View style={styles.smartIconOrbCyan}>
                  <Ionicons name="cloud-download-outline" size={16} color={colors.cyan} />
                </View>
                <View>
                  <Text style={styles.smartBentoTitle}>Oflayn kesh</Text>
                  <Text style={styles.smartBentoSubCyan}>68% tayyor</Text>
                </View>
              </View>

              {/* Birga ko'rish */}
              <Pressable
                onPress={() => router.push('/party')}
                style={styles.smartBentoCol}
              >
                <View style={styles.smartIconOrbAmber}>
                  <Ionicons name="people-outline" size={16} color="#FFB95F" />
                </View>
                <View>
                  <Text style={styles.smartBentoTitle}>Birga ko‘rish</Text>
                  <Text style={styles.smartBentoSubAmber}>Xona ochish</Text>
                </View>
              </Pressable>
            </View>
          </GlassSurface>

          {/* 9. O'XSHASH KINOLAR (SIMILAR MOVIES) */}
          <View style={styles.similarSectionWrap}>
            <View style={styles.similarSectionHeader}>
              <View style={styles.castTitleWrap}>
                <View style={[styles.verticalGlowingPill, { backgroundColor: '#FFB95F' }]} />
                <Text style={styles.castSectionTitle}>O'xshash kinolar</Text>
              </View>
              <Pressable
                onPress={() => router.push('/(tabs)/search')}
                style={styles.seeAllLink}
              >
                <Text style={styles.seeAllLinkText}>Barchasi</Text>
                <Ionicons name="chevron-forward" size={13} color={colors.cyan} />
              </Pressable>
            </View>

            <View style={styles.similarGrid}>
              {similarList.map(item => (
                <Pressable
                  key={item.id}
                  onPress={() => {
                    try {
                      Haptics.selectionAsync();
                    } catch {}
                    router.push({
                      pathname: '/movie/[id]',
                      params: { id: item.id },
                    });
                  }}
                  style={styles.similarCard}
                >
                  <GlassSurface
                    variant="card"
                    radius={radii.card}
                    style={styles.similarGlass}
                    contentStyle={styles.similarInner}
                  >
                    <View style={styles.similarPosterWrap}>
                      <Image
                        source={{ uri: item.poster }}
                        style={styles.similarPosterImage}
                        contentFit="cover"
                        transition={200}
                      />
                      <View style={styles.similarRatingBadge}>
                        <Ionicons name="star" size={10} color="#FFB95F" />
                        <Text style={styles.similarRatingText}>
                          {item.rating.toFixed(1)}
                        </Text>
                      </View>
                    </View>
                    <Text style={styles.similarTitleText} numberOfLines={1}>
                      {item.title}
                    </Text>
                    <Text style={styles.similarSubText} numberOfLines={1}>
                      {item.subtitle}
                    </Text>
                  </GlassSurface>
                </Pressable>
              ))}
            </View>
          </View>
        </ScrollView>
      </View>
    </LiquidWallpaper>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  // 1. Hero Viewport
  heroViewport: {
    position: 'relative',
    width: '100%',
    height: 388,
    justifyContent: 'space-between',
  },
  heroNavRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    zIndex: 10,
  },
  circleGlassBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.40)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerPlayBtnWrap: {
    position: 'absolute',
    top: '38%',
    left: '50%',
    marginLeft: -33,
    marginTop: -33,
    zIndex: 5,
  },
  centerPlayGlassRing: {
    width: 66,
    height: 66,
    borderRadius: 33,
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    borderWidth: 1.2,
    borderColor: 'rgba(255, 255, 255, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#4cd7f6',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.65,
    shadowRadius: 24,
    elevation: 8,
  },
  centerPlayGradientCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.35,
    shadowRadius: 4,
    elevation: 3,
  },
  heroBottomMetaRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 16,
    paddingBottom: 14,
    gap: 14,
    zIndex: 4,
  },
  posterCardWrap: {
    width: 96,
    height: 144,
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
    position: 'relative',
    backgroundColor: '#050b16',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.55,
    shadowRadius: 16,
    elevation: 8,
  },
  posterCardImage: {
    width: '100%',
    height: '100%',
  },
  badge4k: {
    position: 'absolute',
    top: 6,
    left: 6,
    backgroundColor: '#fbbf24',
    paddingHorizontal: 5,
    paddingVertical: 1.5,
    borderRadius: 4,
  },
  badge4kText: {
    fontSize: 8.5,
    fontWeight: '800',
    color: '#050b16',
  },
  badge1080p: {
    position: 'absolute',
    bottom: 6,
    right: 6,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    paddingHorizontal: 5,
    paddingVertical: 1.5,
    borderRadius: 4,
  },
  badge1080pText: {
    fontSize: 8.5,
    fontWeight: '700',
    color: '#ffffff',
  },
  heroMetaCol: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingBottom: 2,
  },
  filmTagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  filmPill: {
    paddingHorizontal: 7,
    paddingVertical: 1.5,
    borderRadius: 9999,
    backgroundColor: 'rgba(76, 215, 246, 0.20)',
    borderWidth: 1,
    borderColor: 'rgba(76, 215, 246, 0.40)',
  },
  filmPillText: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#4cd7f6',
    letterSpacing: 0.5,
  },
  originalTitleText: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.60)',
    fontWeight: '500',
  },
  movieMainTitle: {
    fontSize: 21,
    fontWeight: '800',
    color: '#ffffff',
    letterSpacing: -0.3,
    marginBottom: 6,
  },
  metaLinesStack: {
    gap: 2,
  },
  metaLineItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  metaLabelText: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.55)',
  },
  metaValueCyanText: {
    fontSize: 11,
    color: '#4cd7f6',
    fontWeight: '600',
    flex: 1,
  },
  metaValueWhiteText: {
    fontSize: 11,
    color: '#ffffff',
    fontWeight: '600',
  },
  metaDotText: {
    fontSize: 10,
    color: 'rgba(255, 255, 255, 0.40)',
  },
  // 2. Quick Action Strip & Stats
  quickActionsStrip: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
    borderBottomWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
  },
  quickStatsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 2,
  },
  quickStatsLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  thumbStatItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  thumbStatText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#ffffff',
  },
  thumbStatTextMuted: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.50)',
  },
  verticalStatsDivider: {
    width: 1,
    height: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.20)',
  },
  imdbStatItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  imdbValueText: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#ffffff',
  },
  imdbMaxText: {
    fontSize: 10,
    color: 'rgba(255, 255, 255, 0.50)',
  },
  runtimeStatItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  runtimeStatText: {
    fontSize: 11.5,
    color: 'rgba(255, 255, 255, 0.65)',
    fontWeight: '500',
  },
  mainActionsButtonsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  primaryCtaBtn: {
    flex: 1,
    height: 48,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#4cd7f6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.40,
    shadowRadius: 14,
    elevation: 6,
  },
  primaryCtaGradient: {
    width: '100%',
    height: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  primaryCtaText: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#050811',
    letterSpacing: 0.6,
  },
  squareGlassActionBtn: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: 'rgba(6, 182, 212, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(76, 215, 246, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  squareGlassActionBtnNeutral: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.20)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  // 3. Details Info Tags
  detailsInfoTagsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 4,
    gap: 7,
  },
  genrePrefixLabel: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.55)',
  },
  genreTagCyan: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 7,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(76, 215, 246, 0.35)',
  },
  genreTagCyanText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#4cd7f6',
  },
  genreTagWhite: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 7,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
  },
  genreTagWhiteText: {
    fontSize: 11,
    fontWeight: '500',
    color: '#ffffff',
  },
  countryPrefixLabel: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.55)',
    marginLeft: 4,
  },
  countryValueText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#ffffff',
  },
  // Reusable Section Glass Card
  sectionGlassCard: {
    marginHorizontal: 16,
    marginTop: 12,
  },
  sectionCardPadding: {
    padding: 14,
    gap: 12,
  },
  sectionCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionCardHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionCardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#ffffff',
  },
  activeSeasonPill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 9999,
    backgroundColor: 'rgba(76, 215, 246, 0.18)',
    borderWidth: 1,
    borderColor: 'rgba(76, 215, 246, 0.35)',
  },
  activeSeasonText: {
    fontSize: 9.5,
    fontWeight: '700',
    color: '#4cd7f6',
  },
  sectionCardSubCount: {
    fontSize: 11.5,
    color: 'rgba(255, 255, 255, 0.55)',
  },
  // 4. Episodes Rail
  episodesRail: {
    gap: 10,
    paddingBottom: 2,
  },
  episodeCardItem: {
    width: 144,
    gap: 4,
  },
  episodeThumbWrap: {
    width: 144,
    height: 82,
    borderRadius: 12,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#050b16',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.16)',
  },
  episodeThumbActive: {
    borderColor: 'rgba(76, 215, 246, 0.70)',
    shadowColor: '#4cd7f6',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.45,
    shadowRadius: 10,
    elevation: 4,
  },
  episodeThumbImage: {
    width: '100%',
    height: '100%',
  },
  episodeThumbOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.30)',
  },
  episodePlayOrb: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    marginLeft: -14,
    marginTop: -14,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.30)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  episodePlayOrbCurrent: {
    backgroundColor: '#4cd7f6',
  },
  episodeLockCenter: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  episodeLockText: {
    fontSize: 8.5,
    fontWeight: '800',
    color: '#FFB95F',
  },
  currentBadgeTop: {
    position: 'absolute',
    top: 4,
    left: 4,
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 3.5,
    backgroundColor: '#4cd7f6',
  },
  currentBadgeText: {
    fontSize: 8,
    fontWeight: '800',
    color: '#050811',
  },
  durationBadgeBottom: {
    position: 'absolute',
    bottom: 4,
    right: 4,
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 3.5,
    backgroundColor: 'rgba(0, 0, 0, 0.70)',
  },
  durationBadgeText: {
    fontSize: 8.5,
    fontWeight: '600',
    color: '#ffffff',
  },
  episodeTitleText: {
    fontSize: 11.5,
    fontWeight: '600',
    color: '#ffffff',
    marginTop: 2,
  },
  episodeTitleActive: {
    color: '#4cd7f6',
    fontWeight: '700',
  },
  episodeSubText: {
    fontSize: 10,
    color: 'rgba(255, 255, 255, 0.50)',
  },
  episodeSubLocked: {
    color: 'rgba(255, 185, 95, 0.85)',
  },
  // 5. Synopsis
  synopsisHeaderLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: '#4cd7f6',
    letterSpacing: 0.8,
  },
  synopsisBodyText: {
    fontSize: 12,
    lineHeight: 18,
    color: 'rgba(255, 255, 255, 0.80)',
  },
  synopsisFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingTop: 8,
    borderTopWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  synopsisFooterLabel: {
    fontSize: 11.5,
    color: 'rgba(255, 255, 255, 0.55)',
  },
  synopsisFooterValue: {
    fontSize: 11.5,
    fontWeight: '600',
    color: '#ffffff',
  },
  // 6. "Bosh rollarda" Redesigned Section (matching image_025826.jpg)
  castSectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  castTitleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  verticalGlowingPill: {
    width: 3.5,
    height: 18,
    borderRadius: 2,
    backgroundColor: '#4cd7f6',
    shadowColor: '#4cd7f6',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.75,
    shadowRadius: 8,
    elevation: 4,
  },
  castSectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#ffffff',
  },
  castCountLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: 'rgba(255, 255, 255, 0.65)',
  },
  leadActorSpotlightWrap: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  leadArchGlowContainer: {
    width: 194,
    height: 216,
    borderTopLeftRadius: 97,
    borderTopRightRadius: 97,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    borderWidth: 1.5,
    borderColor: 'rgba(76, 215, 246, 0.75)',
    padding: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    shadowColor: '#4cd7f6',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.55,
    shadowRadius: 18,
    elevation: 8,
  },
  leadArchInnerFrame: {
    width: '100%',
    height: '100%',
    borderTopLeftRadius: 94,
    borderTopRightRadius: 94,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
    overflow: 'hidden',
  },
  leadArchImage: {
    width: '100%',
    height: '100%',
  },
  leadActorNameText: {
    fontSize: 18,
    fontWeight: '800',
    color: '#ffffff',
    letterSpacing: -0.2,
    marginTop: 12,
    textAlign: 'center',
  },
  leadActorRoleText: {
    fontSize: 13,
    fontWeight: '500',
    color: 'rgba(213, 228, 247, 0.85)',
    marginTop: 3,
    textAlign: 'center',
  },
  supportingCastRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingTop: 8,
    gap: 6,
  },
  supportingCastCol: {
    flex: 1,
    alignItems: 'center',
  },
  supportingAvatarRing: {
    width: 58,
    height: 58,
    borderRadius: 29,
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.28)',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.35,
    shadowRadius: 4,
    elevation: 3,
  },
  supportingAvatarImage: {
    width: '100%',
    height: '100%',
  },
  supportingActorName: {
    fontSize: 11,
    fontWeight: '700',
    color: '#ffffff',
    marginTop: 6,
    textAlign: 'center',
    width: '100%',
  },
  supportingActorRole: {
    fontSize: 10,
    color: 'rgba(255, 255, 255, 0.60)',
    marginTop: 1,
    textAlign: 'center',
    width: '100%',
  },
  // 7. Trailers & Stills
  trailersRail: {
    gap: 10,
    paddingBottom: 2,
  },
  trailerCardItem: {
    height: 92,
    borderRadius: 12,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#050b16',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.16)',
  },
  trailerCardItemWide: {
    width: 172,
  },
  trailerCardItemNormal: {
    width: 140,
  },
  trailerCardImage: {
    width: '100%',
    height: '100%',
  },
  trailerCardOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.25)',
  },
  trailerPlayOrb: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    marginLeft: -16,
    marginTop: -16,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(76, 215, 246, 0.90)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 4,
    elevation: 4,
  },
  trailerBadgeTag: {
    position: 'absolute',
    bottom: 6,
    left: 6,
    backgroundColor: 'rgba(5, 11, 22, 0.80)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.20)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  trailerBadgeText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#ffffff',
  },
  // 8. Smart Player Settings
  smartRowItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 10,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.10)',
  },
  smartRowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  smartIconOrbCyan: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: 'rgba(76, 215, 246, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(76, 215, 246, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  smartIconOrbAmber: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 185, 95, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(255, 185, 95, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  smartRowTitle: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#ffffff',
  },
  smartRowSub: {
    fontSize: 10.5,
    color: 'rgba(255, 255, 255, 0.55)',
    marginTop: 1,
  },
  ecoToggleTrack: {
    padding: 2,
  },
  ecoTogglePill: {
    width: 44,
    height: 24,
    borderRadius: 12,
    borderWidth: 1,
    justifyContent: 'center',
    padding: 2,
  },
  ecoToggleOn: {
    backgroundColor: 'rgba(76, 215, 246, 0.85)',
    borderColor: '#4cd7f6',
  },
  ecoToggleOff: {
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    borderColor: 'rgba(255, 255, 255, 0.25)',
  },
  ecoToggleThumb: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#ffffff',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.3,
    shadowRadius: 2,
    elevation: 2,
  },
  ecoThumbOn: {
    alignSelf: 'flex-end',
  },
  ecoThumbOff: {
    alignSelf: 'flex-start',
  },
  smartBentoGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  smartBentoCol: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    padding: 10,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.10)',
  },
  smartBentoTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#ffffff',
  },
  smartBentoSubCyan: {
    fontSize: 10,
    fontWeight: '600',
    color: '#4cd7f6',
    marginTop: 1,
  },
  smartBentoSubAmber: {
    fontSize: 10,
    fontWeight: '600',
    color: '#FFB95F',
    marginTop: 1,
  },
  // 9. Similar Movies
  similarSectionWrap: {
    paddingHorizontal: 16,
    marginTop: 14,
    gap: 10,
  },
  similarSectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  seeAllLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  seeAllLinkText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#4cd7f6',
  },
  similarGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  similarCard: {
    width: (SCREEN_WIDTH - 32 - 16) / 3,
  },
  similarGlass: {
    width: '100%',
  },
  similarInner: {
    padding: 6,
    gap: 4,
  },
  similarPosterWrap: {
    position: 'relative',
    width: '100%',
    aspectRatio: 2 / 3,
    borderRadius: 10,
    overflow: 'hidden',
    backgroundColor: '#050b16',
  },
  similarPosterImage: {
    width: '100%',
    height: '100%',
  },
  similarRatingBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    backgroundColor: 'rgba(5, 11, 22, 0.85)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.18)',
    borderRadius: 4,
    paddingHorizontal: 4,
    paddingVertical: 1,
  },
  similarRatingText: {
    fontSize: 9.5,
    fontWeight: '700',
    color: '#ffffff',
  },
  similarTitleText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#ffffff',
  },
  similarSubText: {
    fontSize: 10,
    color: 'rgba(255, 255, 255, 0.55)',
  },
});
