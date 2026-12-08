import React, { useState, useMemo, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Share,
  Dimensions,
  Alert,
  Modal,
  BackHandler,
  useWindowDimensions,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';

import { apiClient } from '../../src/api/client';
import { MovieSchema } from '../../src/api/schemas';
import { useAppStore } from '../../src/store';
import { Skeleton } from '../../src/components/Skeleton';
import { ErrorState } from '../../src/components/ErrorState';
import { MovieCard } from '../../src/components/MovieCard';
import { Episode, Movie } from '../../src/types';
import { radii, spacing } from '../../src/theme/tokens';
import { localArt } from '../../assets/art';
import {
  getCatalogMovie,
  getBilingualSubtitle,
  getMoviesByGenre,
  getDirectorAvatar,
  CastMember,
} from '../../src/data/kadrCatalog';
import { canNavigate, safeBack } from '../../src/utils/safeNavigation';
import { z } from 'zod';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const MovieDetailResponseSchema = z.object({
  movie: MovieSchema,
});

const RecommendationsResponseSchema = z.object({
  recommendations: z.array(MovieSchema),
});

const FALLBACK_CAST: CastMember[] = [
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
  {
    id: 'c6',
    name: 'Josh Brolin',
    role: 'Gurni Xallik',
    imageUrl:
      'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400&auto=format&fit=crop&q=80',
  },
  {
    id: 'c7',
    name: 'Florence Pugh',
    role: 'Malika Irulan',
    imageUrl:
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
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
    sub: 'OBUNA • 4K HDR',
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
    id: 'kadr-bladerunner2049',
    title: 'Blade Runner 2049',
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

/**
 * Movie Detail Screen (Solid Obsidian Dark #080C12 + Electric Cyan #1AD2F3)
 * Inspired by video_1.mp4 and image_c4bf9d.jpg.
 * CRITICAL RULE: ZERO LIQUID GLASS! No backdrop-filter blur, no translucent glass rims.
 */
export default function MovieDetailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width: screenWidth } = useWindowDimensions();
  const cardWidth3Col = Math.floor((screenWidth - 12 * 2 - 8 * 2) / 3);
  const cardHeight3Col = Math.round(cardWidth3Col * 1.52);
  const { t } = useTranslation();
  const params = useLocalSearchParams<{ id?: string }>();
  const movieId = params.id || 'kadr-dune2';

  const toggleFavorite = useAppStore(s => s.toggleFavorite);
  const favorites = useAppStore(s => s.favorites);
  const addDownload = useAppStore(s => s.addDownload);
  const downloads = useAppStore(s => s.downloads);
  const user = useAppStore(s => s.user);

  // Dedicated Genre Movies View / Modal State & Seasons/Episodes Modal State
  const [selectedGenreModal, setSelectedGenreModal] = useState<string | null>(null);
  const [seasonsModalVisible, setSeasonsModalVisible] = useState(false);
  const [activeSeasonNumber, setActiveSeasonNumber] = useState(1);

  // Android Hardware BackHandler: close open Genre or Seasons modal before navigating back
  useEffect(() => {
    if (!selectedGenreModal && !seasonsModalVisible) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (seasonsModalVisible) {
        setSeasonsModalVisible(false);
        return true;
      }
      if (selectedGenreModal !== null) {
        setSelectedGenreModal(null);
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, [selectedGenreModal, seasonsModalVisible]);

  // Fetch movie details from API
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['movie', movieId],
    queryFn: async () => apiClient(`/movies/${movieId}`, MovieDetailResponseSchema),
  });

  // Fetch recommendations
  const { data: recData } = useQuery({
    queryKey: ['recommendations', movieId],
    queryFn: async () => apiClient(`/recommendations/${movieId}`, RecommendationsResponseSchema),
  });

  // Resolve movie from API or catalog fallback
  const catalogMovie = useMemo(() => getCatalogMovie(movieId), [movieId]);
  const movie: Movie | undefined = data?.movie;

  const title = movie?.title || catalogMovie?.title || 'Dune: 2-Qism';
  const originalTitle = movie?.originalTitle || catalogMovie?.originalTitle || title;
  const bilingualSubtitle = useMemo(() => {
    return getBilingualSubtitle(catalogMovie || { title, originalTitle });
  }, [catalogMovie, title, originalTitle]);

  const year = movie?.year || catalogMovie?.year || 2024;
  const runtime = movie?.runtime || catalogMovie?.runtime || 166;
  const director = movie?.director || catalogMovie?.director || 'Denis Villeneuve';
  const description =
    movie?.description ||
    catalogMovie?.description ||
    'Pol Atreydes Chani va Fremenlar bilan birlashib, uning oilasini yoʻq qilgan fitnachilarga qarshi qasos yoʻliga chiqadi. U oʻz hayotidagi muhabbat va koinot taqdiri oʻrtasida tanlov qilishi shart.';

  const genres: string[] = useMemo(() => {
    if (movie?.genres && Array.isArray(movie.genres) && movie.genres.length > 0) {
      return movie.genres.map(g => (typeof g === 'string' ? g : (g as any).name || 'Kino'));
    }
    if (catalogMovie?.genres && catalogMovie.genres.length > 0) {
      return catalogMovie.genres;
    }
    return ['Fantastika', 'Sarguzasht', 'Drama'];
  }, [movie, catalogMovie]);

  const backdropUri =
    movie?.backdropBg ||
    catalogMovie?.backdropBg ||
    'https://lh3.googleusercontent.com/aida-public/AB6AXuB_Low_rw3-O10WrQtmkWv1cHveWq6xmBG_Nva8vUZsuWe3rDH1GBkkb0Ddd3dyWbgWDAe14nGe_-ncw75d4pmFuURJ2flU94Q49tsz2t76YgEa0HeZAOjSVPazb146N3Dr5RG_ZLVUrfh_WXtl6FFfHvdH70V8aYQ16Gk_rjfuF_fb0ysHA1Bh8wKXsSiEs_ISPRIEVRzgt38Wi6dQ4QrLyXlIw_eaffXJu1Mu2nju';

  // Resolved Cast members: lead actor is always index 0
  const resolvedCast: CastMember[] = useMemo(() => {
    if (catalogMovie?.cast && catalogMovie.cast.length > 0) {
      return catalogMovie.cast;
    }
    return FALLBACK_CAST;
  }, [catalogMovie]);

  // Lead actor remains permanently fixed in the large teardrop frame
  const leadActor: CastMember = resolvedCast[0] || FALLBACK_CAST[0]!;

  // Supporting actors row: strictly excluding the lead actor (index 0) so they do NOT appear twice!
  const supportingActors = useMemo(() => {
    return resolvedCast.slice(1);
  }, [resolvedCast]);

  const directorAvatar = useMemo(() => {
    return getDirectorAvatar(director);
  }, [director]);

  // Movies for the selected genre modal
  const genreMovies = useMemo(() => {
    if (!selectedGenreModal) return [];
    return getMoviesByGenre(selectedGenreModal);
  }, [selectedGenreModal]);

  const isFavorite = movie ? favorites.includes(movie.id) : favorites.includes(movieId);
  const isDownloaded = downloads.some(
    d => d.movieId === (movie?.id || movieId) && d.status === 'completed'
  );

  const handleWatch = (episode?: Episode | (typeof DUNE_EPISODES)[0]) => {
    const targetMovieId = movie?.id || movieId;
    const access = movie?.access || catalogMovie?.access || 'free';

    if (access === 'premium' && !user?.isPremium) {
      Alert.alert(
        t('billing.premiumRequiredTitle', 'Obuna talab qilinadi'),
        t(
          'billing.premiumRequiredDesc',
          'Ushbu kontentni tomosha qilish uchun premium obunaga ega bo‘lishingiz kerak.'
        ),
        [
          { text: t('common.cancel', 'Bekor qilish'), style: 'cancel' },
          {
            text: 'Tariflarni ko‘rish',
            onPress: () => {
              if (!canNavigate('plans', 500)) return;
              router.push('/plans');
            },
          },
        ]
      );
      return;
    }

    if (!canNavigate(`watch:${targetMovieId}`)) return;
    try {
      void Haptics.selectionAsync();
    } catch {}

    const epNum = (episode as any)?.number || (episode as any)?.episodeNumber;
    router.push({
      pathname: '/watch/[id]',
      params: {
        id: targetMovieId,
        episodeNum: epNum ? epNum.toString() : undefined,
      },
    });
  };

  const handleToggleFav = () => {
    const targetId = movie?.id || movieId;
    try {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {}
    toggleFavorite(targetId);
  };

  const handleDownload = () => {
    const targetId = movie?.id || movieId;
    const access = movie?.access || catalogMovie?.access || 'free';

    if (access === 'premium' && !user?.isPremium) {
      Alert.alert(
        t('billing.premiumRequiredTitle', 'Obuna talab qilinadi'),
        'Faqat Premium obunachilar kinolarni internetsiz ko‘rish uchun yuklab olishi mumkin.',
        [
          { text: t('common.cancel', 'Bekor qilish'), style: 'cancel' },
          {
            text: 'Obuna bo‘lish',
            onPress: () => {
              if (!canNavigate('plans', 500)) return;
              router.push('/plans');
            },
          },
        ]
      );
      return;
    }

    try {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch {}

    addDownload({
      id: `dl-${targetId}`,
      movieId: targetId,
      movieTitle: title,
      posterBg: movie?.posterBg || catalogMovie?.posterBg || '',
      localUri:
        movie?.downloadUrl ||
        'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
      remoteUrl:
        movie?.downloadUrl ||
        'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
      sizeBytes: 157286400,
      formattedSize: '150 MB',
      downloadedAt: Date.now(),
      progress: 100,
      status: 'completed',
    });

    Alert.alert(
      'Yuklab olindi',
      `"${title}" muvaffaqiyatli yuklab olindi. Internetsiz tomosha qilishingiz mumkin!`
    );
  };

  const handleShare = async () => {
    const targetId = movie?.id || movieId;
    try {
      await Share.share({
        message: `KinoMedia Tv ilovasida "${title}" filmini 4K sifatda tomosha qiling! https://kinomedia.uz/movie/${targetId}`,
      });
    } catch {}
  };

  const handleOpenActor = (actor: CastMember) => {
    if (!canNavigate(`actor:${actor.name}`)) return;
    try {
      void Haptics.selectionAsync();
    } catch {}
    router.push({
      pathname: '/actor/[name]',
      params: {
        name: encodeURIComponent(actor.name),
        avatar: actor.imageUrl,
        role: actor.role,
      },
    });
  };

  const handleOpenDirector = () => {
    if (!canNavigate(`actor:${director}`)) return;
    try {
      void Haptics.selectionAsync();
    } catch {}
    router.push({
      pathname: '/actor/[name]',
      params: {
        name: encodeURIComponent(director),
        avatar: directorAvatar,
        role: 'Rejissyor',
      },
    });
  };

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

  if (isLoading && !catalogMovie) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <Skeleton width="100%" height={320} />
        <View style={{ padding: spacing.md, gap: 12 }}>
          <Skeleton width="70%" height={28} />
          <Skeleton width="40%" height={16} />
          <Skeleton width="100%" height={52} borderRadius={radii.control} />
        </View>
      </View>
    );
  }

  if (isError && !catalogMovie) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <ErrorState onRetry={refetch} />
      </View>
    );
  }

  return (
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
              backdropUri
                ? { uri: backdropUri }
                : localArt['trailer-gladiator2'] || localArt['poster-dune2']
            }
            style={StyleSheet.absoluteFill}
            contentFit="cover"
            transition={300}
          />

          {/* Cinematic Vignette Fading into Solid #080C12 Canvas */}
          <LinearGradient
            colors={[
              'rgba(8, 12, 18, 0.70)',
              'transparent',
              'rgba(8, 12, 18, 0.75)',
              '#080C12',
            ]}
            locations={[0, 0.35, 0.75, 1]}
            style={StyleSheet.absoluteFill}
          />

          {/* Top Navigation Row: Back Button + Centered Title + Prominent Share Button Alone */}
          <View style={[styles.heroNavRow, { paddingTop: insets.top + 8 }]}>
            <Pressable
              onPress={() => safeBack(router)}
              accessibilityRole="button"
              accessibilityLabel="Orqaga"
              style={styles.backBtn}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Ionicons name="arrow-back" size={20} color="#FFFFFF" />
            </Pressable>

            <Text style={styles.topNavTitle} numberOfLines={1}>
              {title}
            </Text>

            {/* Slightly Larger Share Button Alone in Top-Right Corner */}
            <Pressable
              onPress={handleShare}
              accessibilityRole="button"
              accessibilityLabel="Ulashish"
              style={styles.shareBtnLarge}
            >
              <Ionicons name="share-social-outline" size={22} color="#FFFFFF" />
            </Pressable>
          </View>

          {/* Center Play Button Trigger */}
          <Pressable
            onPress={() => handleWatch()}
            accessibilityRole="button"
            accessibilityLabel="Ijro etish"
            style={styles.centerPlayBtnWrap}
          >
            <View style={styles.centerPlayOuterRing}>
              <LinearGradient
                colors={['#00C4E8', '#26DCFA']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.centerPlayGradientCircle}
              >
                <Ionicons
                  name="play"
                  size={26}
                  color="#04131A"
                  style={{ marginLeft: 3 }}
                />
              </LinearGradient>
            </View>
          </Pressable>
        </View>

        {/* 2. CENTERED CINEMATIC TITLE & BILINGUAL SUBTITLE (NO BADGES) */}
        <View style={styles.movieHeaderCentered}>
          <Text style={styles.movieCenteredTitle}>{title.toUpperCase()}</Text>
          {bilingualSubtitle ? (
            <Text style={styles.movieBilingualSubtitle}>{bilingualSubtitle}</Text>
          ) : null}
          <Text style={styles.movieCenteredMeta}>
            {`${year}  •  ${genres.join(', ').toLowerCase()}  •  ${formatRuntimeFull(runtime)}`}
          </Text>
        </View>

        {/* 3. BALANCED 3-BUTTON CTA ROW: [ Download (Left) ] + [ ▶ Tomosha qilish (Center) ] + [ Like Heart (Right) ] */}
        <View style={styles.ctaRow}>
          {/* 1. Left: Download / Yuklanmalar */}
          <Pressable
            onPress={handleDownload}
            accessibilityRole="button"
            accessibilityLabel="Yuklab olish"
            style={({ pressed }) => [
              styles.sideActionBtn,
              pressed && { opacity: 0.85 },
            ]}
          >
            <Ionicons
              name={isDownloaded ? 'checkmark-circle' : 'download-outline'}
              size={22}
              color={isDownloaded ? '#1AD2F3' : '#FFFFFF'}
            />
          </Pressable>

          {/* 2. Center: Primary Cyan Watch Button */}
          <Pressable
            onPress={() => handleWatch()}
            accessibilityRole="button"
            accessibilityLabel="Tomosha qilish"
            style={({ pressed }) => [
              styles.watchPrimaryBtn,
              pressed && { opacity: 0.9, transform: [{ scale: 0.985 }] },
            ]}
          >
            <Ionicons name="play" size={18} color="#04131A" />
            <Text style={styles.watchPrimaryText}>Tomosha qilish</Text>
          </Pressable>

          {/* 3. Right: Like / Favorite Heart Button */}
          <Pressable
            onPress={handleToggleFav}
            accessibilityRole="button"
            accessibilityLabel="Sevimlilar"
            style={({ pressed }) => [
              styles.sideActionBtn,
              isFavorite && styles.sideActionBtnLiked,
              pressed && { opacity: 0.85 },
            ]}
          >
            <Ionicons
              name={isFavorite ? 'heart' : 'heart-outline'}
              size={22}
              color={isFavorite ? '#FF4D6D' : '#FFFFFF'}
            />
          </Pressable>
        </View>

        {/* 4. INTERACTIVE GENRE CHIPS (Janri: opens dedicated modal) */}
        <View style={styles.genreChipsSection}>
          <Text style={styles.sectionSubHeading}>Janri:</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.genreChipsRail}
          >
            {genres.map(genre => (
              <Pressable
                key={genre}
                onPress={() => {
                  try {
                    void Haptics.selectionAsync();
                  } catch {}
                  setSelectedGenreModal(genre);
                }}
                style={styles.genreChip}
                accessibilityRole="button"
                accessibilityLabel={`Janr: ${genre}`}
              >
                <Text style={styles.genreChipText}>{genre}</Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>

        {/* 5. FASLLAR VA QISMLAR (2-COLUMN COMPACT EPISODES GRID) */}
        <View style={styles.episodesSection}>
          <View style={styles.sectionHeaderRow}>
            <View style={styles.sectionHeaderLeft}>
              <View style={styles.verticalCyanBar} />
              <Text style={styles.sectionTitle}>Fasllar va Qismlar</Text>
              <Pressable
                onPress={() => {
                  Promise.resolve(Haptics.selectionAsync()).catch(() => {});
                  setSeasonsModalVisible(true);
                }}
                style={styles.activeSeasonPill}
                accessibilityRole="button"
                accessibilityLabel="Faslni tanlash"
              >
                <Text style={styles.activeSeasonText}>
                  {`${activeSeasonNumber}-Fasl faol ▾`}
                </Text>
              </Pressable>
            </View>
            <Text style={styles.sectionCountText}>4 qism</Text>
          </View>

          {/* 2-Column Grid */}
          <View style={styles.episodesGrid}>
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
                    handleWatch(ep);
                  }
                }}
                style={styles.episodeCardCol}
                accessibilityRole="button"
                accessibilityLabel={ep.title}
              >
                <View style={styles.episodeThumbWrap}>
                  <Image
                    source={{ uri: ep.image }}
                    style={styles.episodeThumbImage}
                    contentFit="cover"
                  />
                  <LinearGradient
                    colors={['transparent', 'rgba(8, 12, 18, 0.90)']}
                    style={StyleSheet.absoluteFill}
                  />

                  {/* Tier Badge Top-Left */}
                  <View
                    style={[
                      styles.episodeTierBadge,
                      ep.isLocked ? styles.badgeObuna : styles.badgeBepul,
                    ]}
                  >
                    <Text
                      style={[
                        styles.episodeTierText,
                        ep.isLocked ? styles.textObuna : styles.textBepul,
                      ]}
                    >
                      {ep.isLocked ? 'OBUNA' : 'BEPUL'}
                    </Text>
                  </View>

                  {/* Center Play or Lock Icon */}
                  <View style={styles.episodeCenterOrb}>
                    <Ionicons
                      name={ep.isLocked ? 'lock-closed' : 'play'}
                      size={14}
                      color={ep.isLocked ? '#F5B041' : '#FFFFFF'}
                      style={!ep.isLocked ? { marginLeft: 2 } : undefined}
                    />
                  </View>

                  {/* Duration Bottom-Right */}
                  <View style={styles.episodeDurationBadge}>
                    <Text style={styles.episodeDurationText}>{ep.runtime}</Text>
                  </View>
                </View>

                <Text style={styles.episodeTitleText} numberOfLines={1}>
                  {ep.title}
                </Text>
                <Text
                  style={[
                    styles.episodeSubText,
                    ep.isLocked && styles.episodeSubLocked,
                  ]}
                  numberOfLines={1}
                >
                  {ep.sub}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* 6. COMPACT SYNOPSIS & STRUCTURED METADATA */}
        <View style={styles.synopsisSection}>
          <Text style={styles.sectionTitle}>Film haqida qisqacha:</Text>
          <Text style={styles.synopsisBodyText}>{description}</Text>

          {/* Solid Metadata Card (#131922 - Zero Liquid Glass) */}
          <View style={styles.solidMetaCard}>
            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>Davlat</Text>
              <Text style={styles.metaValue}>AQSH, Kanada</Text>
            </View>
            <View style={styles.metaDivider} />
            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>Til</Text>
              <Text style={styles.metaValue}>O'zbekcha, Inglizcha (sub)</Text>
            </View>
            <View style={styles.metaDivider} />
            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>Yosh cheklovi</Text>
              <Text style={styles.metaValue}>16+</Text>
            </View>
          </View>
        </View>

        {/* 7. BOSH ROLLARDA (Two-Tier: Top Lead Spotlight + Bottom Pinned Director & Scrollable Cast) */}
        <View style={styles.castSection}>
          {/* Header: Vertical Cyan Bar + "Bosh rollarda" + "14 ijodkor" */}
          <View style={styles.sectionHeaderRow}>
            <View style={styles.sectionHeaderLeft}>
              <View style={styles.verticalCyanBar} />
              <Text style={styles.sectionTitle}>Bosh rollarda</Text>
            </View>
            <Text style={styles.sectionCountText}>14 ijodkor</Text>
          </View>

          {/* 1. Top Tier: Main Lead Actor Spotlight (Teardrop Portrait — Excluded from bottom list) */}
          <View style={styles.featuredActorSpotlight}>
            <Pressable
              onPress={() => handleOpenActor(leadActor)}
              style={({ pressed }) => [
                styles.leadTeardropFrame,
                pressed && styles.leadTeardropPressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel={`${leadActor.name} filmlari`}
            >
              <Image
                source={{ uri: leadActor.imageUrl }}
                style={styles.leadTeardropImage}
                contentFit="cover"
                priority="high"
                transition={200}
              />
            </Pressable>

            {/* Lead Actor Name & Role */}
            <Text style={styles.leadActorNameText}>{leadActor.name}</Text>
            <Text style={styles.leadActorRoleText}>{leadActor.role}</Text>
          </View>

          {/* 2. Bottom Tier: Pinned "Rejissyor:" Column (Left) + Horizontally Scrollable "Rollarda:" Track (Right) */}
          <View style={styles.castTwoTierRow}>
            {/* Left Pinned Director Column (Stays fixed while cast scrolls behind its border) */}
            <View style={styles.directorFixedCol}>
              <Text style={styles.subTierLabel}>Rejissyor:</Text>
              <Pressable
                onPress={handleOpenDirector}
                style={({ pressed }) => [
                  styles.personPressable,
                  pressed && styles.personPressed,
                ]}
                accessibilityRole="button"
                accessibilityLabel={`${director} filmlari`}
              >
                <View style={styles.circleAvatarRing}>
                  <Image
                    source={{ uri: directorAvatar }}
                    style={styles.circleAvatarImage}
                    contentFit="cover"
                    transition={200}
                  />
                </View>
                <Text style={styles.directorNameText} numberOfLines={1}>
                  {director}
                </Text>
                <Text style={styles.directorRoleText} numberOfLines={1}>
                  Rejissyor
                </Text>
              </Pressable>
            </View>

            {/* Right Horizontally Scrollable Cast Track (Clips cleanly behind pinned Director) */}
            <View style={styles.castScrollContainer}>
              <Text style={styles.subTierLabel}>Rollarda:</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                nestedScrollEnabled={true}
                contentContainerStyle={styles.castScrollRail}
              >
                {supportingActors.map(actor => (
                  <Pressable
                    key={actor.id}
                    onPress={() => handleOpenActor(actor)}
                    style={({ pressed }) => [
                      styles.personPressable,
                      pressed && styles.personPressed,
                    ]}
                    accessibilityRole="button"
                    accessibilityLabel={`${actor.name} filmlari`}
                  >
                    <View style={styles.circleAvatarRing}>
                      <Image
                        source={{ uri: actor.imageUrl }}
                        style={styles.circleAvatarImage}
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
                  </Pressable>
                ))}
              </ScrollView>
            </View>
          </View>
        </View>

        {/* 8. LAVHALAR VA TREYLERLAR (TRAILERS & STILLS) */}
        <View style={styles.trailersSection}>
          <View style={styles.sectionHeaderRow}>
            <View style={styles.sectionHeaderLeft}>
              <Ionicons name="film-outline" size={17} color="#FFB95F" />
              <Text style={styles.sectionTitle}>Lavhalar va Treylerlar</Text>
            </View>
            <Text style={styles.sectionCountText}>4 ta</Text>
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
                accessibilityRole="button"
                accessibilityLabel={item.badge}
              >
                <Image
                  source={{ uri: item.image }}
                  style={styles.trailerCardImage}
                  contentFit="cover"
                />
                <LinearGradient
                  colors={['transparent', 'rgba(8, 12, 18, 0.85)']}
                  style={StyleSheet.absoluteFill}
                />

                {item.hasPlay && (
                  <View style={styles.trailerPlayOrb}>
                    <Ionicons
                      name="play"
                      size={16}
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
        </View>

        {/* 9. O'XSHASH KINOLAR (SIMILAR MOVIES - 3-COLUMN UNIFIED MovieCard) */}
        <View style={styles.similarSection}>
          <View style={styles.sectionHeaderRow}>
            <View style={styles.sectionHeaderLeft}>
              <View style={[styles.verticalCyanBar, { backgroundColor: '#FFB95F' }]} />
              <Text style={styles.sectionTitle}>O'xshash kinolar</Text>
            </View>
            <Pressable
              onPress={() => {
                const targetId = movie?.id || movieId;
                if (!canNavigate('category:similar')) return;
                try {
                  void Haptics.selectionAsync();
                } catch {}
                router.push({
                  pathname: '/category/[key]',
                  params: {
                    key: 'similar',
                    title: "O'xshash kinolar",
                    movieId: targetId,
                  },
                });
              }}
              style={styles.seeAllLink}
              accessibilityRole="button"
              accessibilityLabel="Barchasi"
            >
              <Text style={styles.seeAllLinkText}>Barchasi</Text>
              <Ionicons name="chevron-forward" size={13} color="#1AD2F3" />
            </Pressable>
          </View>

          <View style={styles.similarGrid}>
            {similarList.map(item => (
              <MovieCard
                key={item.id}
                movie={{
                  id: item.id,
                  title: item.title,
                  rating: item.rating,
                  posterBg: item.poster,
                  year: item.year,
                }}
                width={cardWidth3Col}
                height={cardHeight3Col}
                style={{ marginRight: 0 }}
                onPress={() => {
                  if (!canNavigate(`movie:${item.id}`)) return;
                  try {
                    void Haptics.selectionAsync();
                  } catch {}
                  router.push({
                    pathname: '/movie/[id]',
                    params: { id: item.id },
                  });
                }}
              />
            ))}
          </View>
        </View>
      </ScrollView>

      {/* DEDICATED GENRE MOVIES VIEW / MODAL */}
      <Modal
        visible={selectedGenreModal !== null}
        animationType="slide"
        transparent={false}
        onRequestClose={() => setSelectedGenreModal(null)}
      >
        <View style={[styles.genreModalContainer, { paddingTop: insets.top }]}>
          {/* Header */}
          <View style={styles.genreModalHeader}>
            <Pressable
              onPress={() => setSelectedGenreModal(null)}
              style={styles.backBtn}
              accessibilityRole="button"
              accessibilityLabel="Yopish"
            >
              <Ionicons name="arrow-back" size={20} color="#FFFFFF" />
            </Pressable>

            <View style={styles.genreModalTitleCol}>
              <Text style={styles.genreModalTitle} numberOfLines={1}>
                {selectedGenreModal ? `${selectedGenreModal} filmlari` : 'Filmlar'}
              </Text>
              <Text style={styles.genreModalSubtitle}>
                {`${genreMovies.length} ta film mavjud`}
              </Text>
            </View>

            <View style={{ width: 40 }} />
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={[
              styles.genreModalScroll,
              { paddingBottom: insets.bottom + 32 },
            ]}
          >
            {genreMovies.length === 0 ? (
              <View style={styles.genreModalEmpty}>
                <Ionicons name="film-outline" size={44} color="#8492A6" />
                <Text style={styles.genreModalEmptyTitle}>
                  Ushbu janrda filmlar topilmadi
                </Text>
              </View>
            ) : (
              <View style={styles.genreModalGrid}>
                {genreMovies.map(item => (
                  <MovieCard
                    key={item.id}
                    movie={{
                      id: item.id,
                      title: item.title,
                      rating: item.rating,
                      posterBg: item.posterBg,
                      year: item.year,
                      tier: item.tier,
                      isFree: item.isFree,
                    }}
                    width={cardWidth3Col}
                    height={cardHeight3Col}
                    style={{ marginRight: 0 }}
                    onPress={() => {
                      if (!canNavigate(`movie:${item.id}`)) return;
                      setSelectedGenreModal(null);
                      router.push({
                        pathname: '/movie/[id]',
                        params: { id: item.id },
                      });
                    }}
                  />
                ))}
              </View>
            )}
          </ScrollView>
        </View>
      </Modal>

      {/* SOLID OBSIDIAN SEASONS / EPISODES MODAL (Android BackHandler Supported) */}
      <Modal
        visible={seasonsModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setSeasonsModalVisible(false)}
      >
        <View style={styles.seasonsModalBackdrop}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => setSeasonsModalVisible(false)}
          />
          <View
            style={[
              styles.seasonsModalSheet,
              { paddingBottom: Math.max(insets.bottom, 16) + 8 },
            ]}
          >
            <View style={styles.seasonsSheetHeader}>
              <Text style={styles.seasonsSheetTitle}>Faslni tanlang</Text>
              <Pressable
                onPress={() => setSeasonsModalVisible(false)}
                style={styles.backBtn}
                accessibilityRole="button"
                accessibilityLabel="Yopish"
              >
                <Ionicons name="close" size={20} color="#FFFFFF" />
              </Pressable>
            </View>
            {[1, 2].map(seasonNum => {
              const isSelected = activeSeasonNumber === seasonNum;
              return (
                <Pressable
                  key={seasonNum}
                  onPress={() => {
                    setActiveSeasonNumber(seasonNum);
                    setSeasonsModalVisible(false);
                  }}
                  style={[
                    styles.seasonOptionRow,
                    isSelected && styles.seasonOptionRowActive,
                  ]}
                  accessibilityRole="button"
                >
                  <View>
                    <Text
                      style={[
                        styles.seasonOptionTitle,
                        isSelected && { color: '#1AD2F3' },
                      ]}
                    >
                      {`${seasonNum}-Fasl`}
                    </Text>
                    <Text style={styles.seasonOptionSub}>
                      {seasonNum === 1 ? '4 ta qism • 1080p / 4K HDR' : 'Tez kunda • Premyera'}
                    </Text>
                  </View>
                  {isSelected && (
                    <Ionicons name="checkmark-circle" size={22} color="#1AD2F3" />
                  )}
                </Pressable>
              );
            })}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#080C12',
  },
  scrollContent: {
    paddingBottom: 40,
  },

  // 1. Hero Viewport
  heroViewport: {
    position: 'relative',
    width: '100%',
    height: 310,
    justifyContent: 'space-between',
    backgroundColor: '#080C12',
  },
  heroNavRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    zIndex: 10,
  },
  topNavTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: '800',
    color: '#FFFFFF',
    textAlign: 'center',
    paddingHorizontal: 12,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#131922',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.10)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  shareBtnLarge: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#131922',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerPlayBtnWrap: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    marginLeft: -33,
    marginTop: -33,
    zIndex: 5,
  },
  centerPlayOuterRing: {
    width: 66,
    height: 66,
    borderRadius: 33,
    backgroundColor: 'rgba(26, 210, 243, 0.20)',
    borderWidth: 1.5,
    borderColor: '#1AD2F3',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#1AD2F3',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.65,
    shadowRadius: 18,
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

  // 2. Centered Title & Bilingual Subtitle
  movieHeaderCentered: {
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 10,
  },
  movieCenteredTitle: {
    fontSize: 25,
    fontWeight: '900',
    color: '#FFFFFF',
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  movieBilingualSubtitle: {
    fontSize: 13.5,
    fontWeight: '500',
    color: '#8492A6',
    marginTop: 4,
    textAlign: 'center',
  },
  movieCenteredMeta: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 6,
    textAlign: 'center',
  },

  // 3. Balanced 3-Button Primary CTA Row: [ Download (Left) ] + [ ▶ Tomosha qilish (Center) ] + [ Like Heart (Right) ]
  ctaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    marginTop: 16,
  },
  sideActionBtn: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: '#131922',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.10)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sideActionBtnLiked: {
    borderColor: 'rgba(255, 77, 109, 0.45)',
    backgroundColor: 'rgba(255, 77, 109, 0.10)',
  },
  watchPrimaryBtn: {
    flex: 1,
    height: 52,
    borderRadius: 16,
    backgroundColor: '#1AD2F3',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowColor: '#1AD2F3',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 6,
  },
  watchPrimaryText: {
    color: '#04131A',
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: -0.2,
  },

  // 4. Interactive Genre Chips
  genreChipsSection: {
    marginTop: 20,
  },
  sectionSubHeading: {
    fontSize: 13,
    fontWeight: '700',
    color: '#8492A6',
    paddingHorizontal: 16,
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  genreChipsRail: {
    paddingHorizontal: 16,
    gap: 8,
  },
  genreChip: {
    backgroundColor: '#131922',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.10)',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  genreChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#E2E8F0',
  },

  // Common Section Headers
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    marginBottom: 14,
  },
  sectionHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  verticalCyanBar: {
    width: 3.5,
    height: 18,
    borderRadius: 2,
    backgroundColor: '#1AD2F3',
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  sectionCountText: {
    fontSize: 13,
    color: '#8492A6',
  },
  activeSeasonPill: {
    backgroundColor: '#1AD2F3',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  activeSeasonText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#04131A',
  },

  // 5. Episodes Section (2-Column Compact Grid)
  episodesSection: {
    marginTop: 24,
  },
  episodesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 16,
    gap: 10,
  },
  episodeCardCol: {
    width: (SCREEN_WIDTH - 32 - 10) / 2,
    marginBottom: 4,
  },
  episodeThumbWrap: {
    width: '100%',
    height: 94,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#131922',
    position: 'relative',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  episodeThumbImage: {
    width: '100%',
    height: '100%',
  },
  episodeTierBadge: {
    position: 'absolute',
    top: 6,
    left: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
  },
  badgeBepul: {
    backgroundColor: 'rgba(26, 210, 243, 0.20)',
    borderColor: '#1AD2F3',
  },
  badgeObuna: {
    backgroundColor: 'rgba(245, 176, 65, 0.20)',
    borderColor: '#F5B041',
  },
  episodeTierText: {
    fontSize: 9,
    fontWeight: '800',
  },
  textBepul: {
    color: '#1AD2F3',
  },
  textObuna: {
    color: '#F5B041',
  },
  episodeCenterOrb: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    marginLeft: -15,
    marginTop: -15,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(8, 12, 18, 0.75)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  episodeDurationBadge: {
    position: 'absolute',
    bottom: 6,
    right: 6,
    backgroundColor: 'rgba(0, 0, 0, 0.70)',
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 4,
  },
  episodeDurationText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  episodeTitleText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
    marginTop: 6,
  },
  episodeSubText: {
    fontSize: 11,
    color: '#8492A6',
    marginTop: 2,
  },
  episodeSubLocked: {
    color: '#F5B041',
  },

  // 6. Compact Synopsis & Structured Metadata
  synopsisSection: {
    marginTop: 24,
    paddingHorizontal: 16,
  },
  synopsisBodyText: {
    fontSize: 13,
    lineHeight: 21,
    color: '#CBD5E1',
    marginTop: 8,
  },
  solidMetaCard: {
    backgroundColor: '#131922',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 16,
    padding: 14,
    marginTop: 14,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  metaLabel: {
    fontSize: 13,
    color: '#8492A6',
  },
  metaValue: {
    fontSize: 13,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  metaDivider: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    marginVertical: 8,
  },

  // 7. Bosh Rollarda (Two-Tier: Top Lead Spotlight + Bottom Pinned Director & Scrollable Cast)
  castSection: {
    marginTop: 24,
    backgroundColor: '#080C12',
  },
  featuredActorSpotlight: {
    alignItems: 'center',
    marginTop: 4,
  },
  leadTeardropFrame: {
    width: 184,
    height: 184,
    borderTopLeftRadius: 92,
    borderTopRightRadius: 92,
    borderBottomLeftRadius: 92,
    borderBottomRightRadius: 8,
    borderWidth: 2,
    borderColor: '#1AD2F3',
    backgroundColor: '#131922',
    overflow: 'hidden',
    shadowColor: '#1AD2F3',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 8,
  },
  leadTeardropPressed: {
    transform: [{ scale: 0.96 }],
    opacity: 0.9,
  },
  leadTeardropImage: {
    width: '100%',
    height: '100%',
    borderTopLeftRadius: 90,
    borderTopRightRadius: 90,
    borderBottomLeftRadius: 90,
    borderBottomRightRadius: 6,
  },
  leadActorNameText: {
    fontSize: 18,
    fontWeight: '800',
    color: '#FFFFFF',
    marginTop: 12,
    textAlign: 'center',
  },
  leadActorRoleText: {
    fontSize: 13,
    color: '#8492A6',
    marginTop: 2,
    textAlign: 'center',
  },
  castTwoTierRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    width: '100%',
    marginTop: 24,
    paddingTop: 8,
    paddingHorizontal: 16,
  },
  directorFixedCol: {
    flexShrink: 0,
    paddingRight: 14,
    borderRightWidth: 1,
    borderRightColor: 'rgba(255, 255, 255, 0.10)',
    backgroundColor: '#080C12',
    zIndex: 10,
    alignItems: 'center',
  },
  subTierLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 10,
    alignSelf: 'flex-start',
  },
  castScrollContainer: {
    flex: 1,
    minWidth: 0,
    paddingLeft: 14,
    overflow: 'hidden',
  },
  castScrollRail: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    paddingBottom: 4,
    paddingRight: 16,
  },
  personPressable: {
    alignItems: 'center',
    width: 72,
  },
  personPressed: {
    transform: [{ scale: 0.95 }],
    opacity: 0.85,
  },
  circleAvatarRing: {
    width: 62,
    height: 62,
    borderRadius: 31,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
    overflow: 'hidden',
    backgroundColor: '#131922',
  },
  circleAvatarImage: {
    width: '100%',
    height: '100%',
  },
  directorNameText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#FFFFFF',
    textAlign: 'center',
    marginTop: 8,
    maxWidth: 72,
  },
  directorRoleText: {
    fontSize: 10,
    color: '#8492A6',
    textAlign: 'center',
    marginTop: 2,
    maxWidth: 72,
  },
  supportingActorName: {
    fontSize: 11,
    fontWeight: '600',
    color: '#FFFFFF',
    textAlign: 'center',
    marginTop: 8,
    maxWidth: 70,
  },
  supportingActorRole: {
    fontSize: 10,
    color: '#8492A6',
    textAlign: 'center',
    marginTop: 2,
    maxWidth: 70,
  },

  // 8. Trailers & Stills
  trailersSection: {
    marginTop: 24,
  },
  trailersRail: {
    paddingHorizontal: 16,
    gap: 10,
  },
  trailerCardItem: {
    height: 112,
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: '#131922',
    position: 'relative',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  trailerCardItemWide: {
    width: 200,
  },
  trailerCardItemNormal: {
    width: 170,
  },
  trailerCardImage: {
    width: '100%',
    height: '100%',
  },
  trailerPlayOrb: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    marginLeft: -17,
    marginTop: -17,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#1AD2F3',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#1AD2F3',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.6,
    shadowRadius: 8,
    elevation: 4,
  },
  trailerBadgeTag: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    backgroundColor: 'rgba(8, 12, 18, 0.85)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  trailerBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  // 9. Similar Movies
  similarSection: {
    marginTop: 24,
  },
  seeAllLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  seeAllLinkText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1AD2F3',
  },
  similarGrid: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 12,
    marginTop: 4,
  },

  // 10. Dedicated Genre Movies Modal
  genreModalContainer: {
    flex: 1,
    backgroundColor: '#080C12',
  },
  genreModalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.08)',
  },
  genreModalTitleCol: {
    alignItems: 'center',
    flex: 1,
  },
  genreModalTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  genreModalSubtitle: {
    fontSize: 12,
    color: '#8492A6',
    marginTop: 2,
  },
  genreModalScroll: {
    paddingHorizontal: 12,
    paddingTop: 14,
  },
  genreModalGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  seasonsModalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(4, 7, 11, 0.80)',
    justifyContent: 'flex-end',
  },
  seasonsModalSheet: {
    backgroundColor: '#111822',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.10)',
    paddingHorizontal: 18,
    paddingTop: 16,
    gap: 10,
  },
  seasonsSheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  seasonsSheetTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
  },
  seasonOptionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#131922',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  seasonOptionRowActive: {
    borderColor: '#1AD2F3',
    backgroundColor: '#10202C',
  },
  seasonOptionTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  seasonOptionSub: {
    color: '#8492A6',
    fontSize: 12,
    marginTop: 2,
  },
  genreModalEmpty: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
    gap: 12,
  },
  genreModalEmptyTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#8492A6',
  },
});
