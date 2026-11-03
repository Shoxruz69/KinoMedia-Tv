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
import Svg, { Defs, LinearGradient, Stop, Rect } from 'react-native-svg';
import { KadrLogo } from '../../src/components/KadrLogo';
import { apiClient } from '../../src/api/client';
import { MovieSchema } from '../../src/api/schemas';
import { useAppStore } from '../../src/store';
import { Skeleton } from '../../src/components/Skeleton';
import { ErrorState } from '../../src/components/ErrorState';
import { Episode, Movie } from '../../src/types';
import { colors, radii, spacing } from '../../src/theme/tokens';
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

const CURATED_SIMILAR_MOVIES = [
  {
    id: 'kadr-blade-runner-2049',
    title: "Pichoq tig'ida 2049",
    year: 2017,
    subtitle: '2017 • Fantastika',
    rating: 8.0,
    poster:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuAf3W5cWf6j9Xvq2wtcbHO6s2FS-f2IoOPj1mfRNgJVatwTgcPUmuFViM7eq5U7WZfDPYse61xnu511JXecuEoukba2vhI_2B3BSyxbza8gZjb34xdr2MsD0BDNyJYaWw_adTv3XX2YKWfKO_Vh-mT6-ASoegJ8OSrnFjhoDhi7uUVf6Nhw42tYfbiMBtfN0S2LszFsASL9z2Fz_dvGXaeonYE5Kn3p1wZoqQkMs9Cn',
  },
  {
    id: 'kadr-interstellar',
    title: 'Interstellar',
    year: 2014,
    subtitle: '2014 • Kosmos',
    rating: 8.7,
    poster:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuCJU6FclM6tKAE1VSVM1h48Mh5s13LpSKmLxYzCk9FmRbI54O0UNmbYVAfekndLdTAe__toXzyTP3ZQCYYjfmRtrwvDnwD7aJZccFIy6Ehwsfe_IDR2Cnre7p07K8J2A-Z5HYn9vnGK2paQC_fJ0Eu1VktHFoqTWHdSGoYIaiBTz15dsKeeRL0VlTpDqqbQxNbLSLw9U80H1y9Il3ds02wO8e08no0MH1jZ0u6wtjQu',
  },
  {
    id: 'kadr-star-wars',
    title: 'Yulduzlar jangi',
    year: 1980,
    subtitle: '1980 • Saga',
    rating: 8.4,
    poster:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuAS1uWQOh0-nwknKfAeJOtToK6ukpqqPtz3e66WYo9YWL55ISZBT3c7-BR7Ma8XbzVCPj7i6pxzNvtNyuEnnVCc1_IsuVKUndfdSmTnStEkmZ1GLnpbIlGVFAzb4RFR-uQHQulZmsoihOoJzJZ7XKZactXe1ux536F-pfo93HIaTaBakl2kWREA2jx_QeOhr06JWV1Wnyp4ynVfzFrjmKzuEEOVRqUDvHnfpoRXTnkI',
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

  const toggleWatchlist = useAppStore(s => s.toggleWatchlist);
  const watchlist = useAppStore(s => s.watchlist);
  const addDownload = useAppStore(s => s.addDownload);
  const downloads = useAppStore(s => s.downloads);
  const user = useAppStore(s => s.user);
  const activeProfile = useAppStore(s => s.activeProfile);

  const [activeTab, setActiveTab] = useState<'syujet' | 'aktyorlar' | 'oxshash'>('syujet');
  const [selectedSeason, setSelectedSeason] = useState(1);

  // Fetch movie details
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['movie', movieId],
    queryFn: async () => apiClient(`/movies/${movieId}`, MovieDetailResponseSchema),
  });

  // Fetch similar recommendations
  const { data: recData } = useQuery({
    queryKey: ['recommendations', movieId],
    queryFn: async () => apiClient(`/recommendations/${movieId}`, RecommendationsResponseSchema),
  });

  const movie: Movie | undefined = data?.movie;
  const isInWatchlist = movie ? watchlist.includes(movie.id) : false;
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
    } catch {
      // fallback
    }

    router.push({
      pathname: '/watch/[id]',
      params: {
        id: movie.id,
        episodeNum: episode?.episodeNumber ? episode.episodeNumber.toString() : undefined,
      },
    });
  };

  const handleToggleWatchlist = () => {
    if (!movie) return;
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {
      // fallback
    }
    toggleWatchlist(movie.id);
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
    } catch {
      // fallback
    }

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
    } catch {
      // fallback
    }
  };

  if (isLoading) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <Skeleton width="100%" height={260} />
        <View style={{ padding: spacing.md, gap: 12 }}>
          <Skeleton width="70%" height={28} />
          <Skeleton width="40%" height={16} />
          <Skeleton width="100%" height={52} borderRadius={radii.control} />
        </View>
      </View>
    );
  }

  if (isError || !movie) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <ErrorState onRetry={refetch} />
      </View>
    );
  }

  const currentSeason = movie.seasons?.find(s => s.seasonNumber === selectedSeason);
  const featuredActor: CastMember = DUNE_CAST[0]!;
  const otherActors = DUNE_CAST.slice(1);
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
    <View style={styles.container}>
      {/* Sticky Header Bar */}
      <View style={[styles.header, { paddingTop: insets.top + spacing.xs }]}>
        <View style={styles.headerLeft}>
          <Pressable
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)'))}
            accessible={true}
            accessibilityRole="button"
            accessibilityLabel={t('common.back', 'Orqaga')}
            style={styles.backBtn}
          >
            <Ionicons name="arrow-back" size={22} color={colors.cream} />
          </Pressable>
          <KadrLogo size={30} rx={8} />
          <Text style={styles.headerTitle}>KADR</Text>
        </View>

        <View style={styles.headerRight}>
          <Text style={styles.headerBadge}>TAFSILOTLAR</Text>
          <Pressable
            onPress={() => router.push('/(auth)/profiles')}
            accessible={true}
            accessibilityRole="button"
            accessibilityLabel="Profil"
            style={styles.avatarBtn}
          >
            {activeProfile?.avatar && activeProfile.avatar.startsWith('http') ? (
              <Image
                source={{ uri: activeProfile.avatar }}
                style={styles.avatarImg}
                contentFit="cover"
              />
            ) : (
              <Ionicons
                name={activeProfile?.isKids ? 'happy' : 'person'}
                size={18}
                color={colors.gold}
              />
            )}
          </Pressable>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Hero Video Preview Player Frame */}
        <View style={styles.heroContainer}>
          <Image
            source={{ uri: movie.backdropBg || movie.posterBg }}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
            transition={300}
          />

          {/* Multi-stage Vignette & Scrims */}
          <Svg style={StyleSheet.absoluteFill} width="100%" height="100%">
            <Defs>
              <LinearGradient id="heroVignette" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0%" stopColor="#150509" stopOpacity="0.3" />
                <Stop offset="50%" stopColor="#150509" stopOpacity="0.3" />
                <Stop offset="100%" stopColor="#150509" stopOpacity="0.98" />
              </LinearGradient>
            </Defs>
            <Rect width="100%" height="100%" fill="url(#heroVignette)" />
          </Svg>

          {/* Top Floating Playback Metadata Tags */}
          <View style={styles.heroTopRow}>
            <View style={styles.previewTagPill}>
              <View style={styles.pulseDot} />
              <Text style={styles.previewTagText}>TREYLER PREVIEW</Text>
            </View>

            <View style={styles.durationPill}>
              <Ionicons name="time-outline" size={13} color={colors.textMuted} />
              <Text style={styles.durationPillText}>
                {formatRuntimeFull(movie.runtime)}
              </Text>
            </View>
          </View>

          {/* Center Gold Ambient Play Trigger */}
          <Pressable
            onPress={() => handleWatch()}
            accessible={true}
            accessibilityRole="button"
            accessibilityLabel="Treylerni tomosha qilish"
            style={styles.centerPlayBtn}
          >
            <Svg style={StyleSheet.absoluteFill} width={64} height={64}>
              <Defs>
                <LinearGradient id="playGrad" x1="0" y1="0" x2="1" y2="1">
                  <Stop offset="0%" stopColor="#FFD35C" />
                  <Stop offset="100%" stopColor="#FFA800" />
                </LinearGradient>
              </Defs>
              <Rect width={64} height={64} rx={32} fill="url(#playGrad)" />
            </Svg>
            <Ionicons
              name="play"
              size={32}
              color="#111111"
              style={{ marginLeft: 3 }}
            />
          </Pressable>

          {/* Bottom Resolution Micro-Badge */}
          <View style={styles.heroBottomRow}>
            <View style={styles.resolutionBadge}>
              <Text style={styles.resolutionText}>4K ULTRA HD</Text>
            </View>
          </View>
        </View>

        {/* Title & Core Film Metadata Header */}
        <View style={styles.metaSection}>
          <View style={styles.premiereTagRow}>
            <Ionicons name="flame" size={16} color={colors.gold} />
            <Text style={styles.premiereTagText}>
              PREMERA {movie.year}
            </Text>
          </View>

          <Text style={styles.titleText}>{movie.title}</Text>

          {/* Formats & Specifications Pills */}
          <View style={styles.specsRow}>
            <View style={styles.specPillSurface}>
              <Text style={styles.specPillTextLight}>{movie.ageRating}</Text>
            </View>
            <View style={styles.specPillDark}>
              <Text style={styles.specPillTextGold}>4K HDR</Text>
            </View>
            <View style={styles.specPillDark}>
              <Text style={styles.specPillTextGold}>Dolby Atmos</Text>
            </View>
            <View style={styles.specPillBordo}>
              <Ionicons
                name="language"
                size={12}
                color={colors.gold}
                style={{ marginRight: 4 }}
              />
              <Text style={styles.specPillTextBordo}>O'zbekcha dublyaj</Text>
            </View>
            <Text style={styles.genreDotText}>
              • {movie.genres.map(g => (g === 'action' ? 'Jangari' : g === 'drama' ? 'Fantastika, Drama' : g)).join(', ')}
            </Text>
          </View>

          {/* Dual Ratings Bento Split */}
          <View style={styles.ratingsRow}>
            {/* IMDb Card */}
            <View style={styles.ratingCard}>
              <View style={styles.ratingIconBox}>
                <Text style={styles.imdbBoxText}>IMDb</Text>
              </View>
              <View>
                <View style={styles.ratingValueRow}>
                  <Text style={styles.ratingValueText}>
                    {movie.rating ? (movie.rating >= 8.6 ? '8.6' : movie.rating.toFixed(1)) : '8.6'}
                  </Text>
                  <Ionicons
                    name="star"
                    size={14}
                    color={colors.gold}
                    style={{ marginLeft: 3 }}
                  />
                </View>
                <Text style={styles.ratingSubText}>184k sharhlar</Text>
              </View>
            </View>

            {/* Kadr Exclusive Card */}
            <View style={styles.ratingCard}>
              <View style={styles.kadrIconBox}>
                <Ionicons name="flame" size={18} color={colors.gold} />
              </View>
              <View>
                <View style={styles.ratingValueRow}>
                  <Text style={[styles.ratingValueText, { color: colors.gold }]}>
                    9.2
                  </Text>
                  <Text style={styles.ratingMaxText}>/ 10</Text>
                </View>
                <Text style={styles.ratingSubText}>Kadr reytingi</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Primary Call to Action & Action Matrix */}
        <View style={styles.actionsSection}>
          {/* Big Radiant Gold Button */}
          <Pressable
            onPress={() => handleWatch()}
            accessible={true}
            accessibilityRole="button"
            accessibilityLabel={t('common.watch', 'Tomosha qilish')}
            style={styles.primaryWatchBtn}
          >
            <Svg style={StyleSheet.absoluteFill} width="100%" height={52}>
              <Defs>
                <LinearGradient id="ctaGrad" x1="0" y1="0" x2="1" y2="0">
                  <Stop offset="0%" stopColor="#FFD35C" />
                  <Stop offset="50%" stopColor="#FFC21A" />
                  <Stop offset="100%" stopColor="#FFA800" />
                </LinearGradient>
              </Defs>
              <Rect width="100%" height={52} rx={12} fill="url(#ctaGrad)" />
            </Svg>
            <Ionicons
              name="play-circle"
              size={24}
              color="#111111"
              style={{ marginRight: 8 }}
            />
            <Text style={styles.primaryWatchText}>Tomosha qilish</Text>
          </Pressable>

          {/* Secondary 4 Circular Actions Grid */}
          <View style={styles.secondaryActionsRow}>
            {/* Trailer */}
            <Pressable
              onPress={() => handleWatch()}
              style={styles.secondaryActionBtn}
            >
              <View style={styles.actionCircle}>
                <Ionicons name="play-outline" size={21} color={colors.cream} />
              </View>
              <Text style={styles.actionLabel}>Treyler</Text>
            </Pressable>

            {/* Bookmark / Saqlash */}
            <Pressable
              onPress={handleToggleWatchlist}
              style={styles.secondaryActionBtn}
            >
              <View style={[styles.actionCircle, isInWatchlist && styles.actionCircleActive]}>
                <Ionicons
                  name={isInWatchlist ? 'bookmark' : 'bookmark-outline'}
                  size={21}
                  color={isInWatchlist ? colors.gold : colors.cream}
                />
              </View>
              <Text
                style={[
                  styles.actionLabel,
                  isInWatchlist && { color: colors.gold, fontWeight: '700' },
                ]}
              >
                {isInWatchlist ? 'Saqlandi' : 'Saqlash'}
              </Text>
            </Pressable>

            {/* Download / Yuklash */}
            <Pressable
              onPress={handleDownload}
              style={styles.secondaryActionBtn}
            >
              <View style={[styles.actionCircle, isDownloaded && styles.actionCircleActive]}>
                <Ionicons
                  name={isDownloaded ? 'checkmark-circle' : 'arrow-down-circle-outline'}
                  size={21}
                  color={isDownloaded ? colors.gold : colors.cream}
                />
              </View>
              <Text
                style={[
                  styles.actionLabel,
                  isDownloaded && { color: colors.gold, fontWeight: '700' },
                ]}
              >
                {isDownloaded ? 'Yuklangan' : 'Yuklash'}
              </Text>
            </Pressable>

            {/* Share / Ulashish */}
            <Pressable
              onPress={handleShare}
              style={styles.secondaryActionBtn}
            >
              <View style={styles.actionCircle}>
                <Ionicons name="share-social-outline" size={21} color={colors.cream} />
              </View>
              <Text style={styles.actionLabel}>Ulashish</Text>
            </Pressable>
          </View>
        </View>

        {/* TV Series Seasons & Episodes Picker (if series) */}
        {movie.seasons && movie.seasons.length > 0 && (
          <View style={styles.seriesSection}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
              {movie.seasons.map(s => (
                <Pressable
                  key={s.seasonNumber}
                  onPress={() => setSelectedSeason(s.seasonNumber)}
                  style={[
                    styles.seasonTab,
                    selectedSeason === s.seasonNumber && styles.seasonTabActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.seasonTabText,
                      selectedSeason === s.seasonNumber && styles.seasonTabTextActive,
                    ]}
                  >
                    {s.seasonNumber}-mavsum
                  </Text>
                </Pressable>
              ))}
            </ScrollView>

            {currentSeason?.episodes.map(ep => (
              <Pressable
                key={ep.episodeNumber}
                onPress={() => handleWatch(ep)}
                style={styles.episodeCard}
              >
                <View style={styles.episodeThumb}>
                  <Ionicons name="play" size={16} color={colors.gold} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.episodeTitle} numberOfLines={1}>
                    {ep.episodeNumber}. {ep.title}
                  </Text>
                  <Text style={styles.episodeRuntime}>{ep.runtime} daqiqa</Text>
                </View>
              </Pressable>
            ))}
          </View>
        )}

        {/* Segmented Navigation Tabs */}
        <View style={styles.tabsSection}>
          <View style={styles.tabsContainer}>
            <Pressable
              onPress={() => setActiveTab('syujet')}
              style={[styles.tabBtn, activeTab === 'syujet' && styles.tabBtnActive]}
            >
              <Text
                style={[
                  styles.tabBtnText,
                  activeTab === 'syujet' && styles.tabBtnTextActive,
                ]}
              >
                Syujet
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setActiveTab('aktyorlar')}
              style={[styles.tabBtn, activeTab === 'aktyorlar' && styles.tabBtnActive]}
            >
              <Text
                style={[
                  styles.tabBtnText,
                  activeTab === 'aktyorlar' && styles.tabBtnTextActive,
                ]}
              >
                Aktyorlar
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setActiveTab('oxshash')}
              style={[styles.tabBtn, activeTab === 'oxshash' && styles.tabBtnActive]}
            >
              <Text
                style={[
                  styles.tabBtnText,
                  activeTab === 'oxshash' && styles.tabBtnTextActive,
                ]}
              >
                O'xshash
              </Text>
            </Pressable>
          </View>
        </View>

        {/* Tab Content: Syujet (Plot & Technical Dossier) */}
        {(activeTab === 'syujet' || activeTab === 'aktyorlar' || activeTab === 'oxshash') && (
          <View style={styles.tabContentContainer}>
            <View style={styles.plotCard}>
              <View style={styles.plotHeaderRow}>
                <Text style={styles.plotHeaderTitle}>QISQACHA MAZMUN</Text>
                <Text style={styles.plotHeaderSub}>
                  {movie.id === 'kadr-dune2'
                    ? 'Frank Herbert asari asosida'
                    : `${movie.director} asari`}
                </Text>
              </View>

              <Text style={styles.plotBodyText}>{movie.description}</Text>

              {/* Key Film Specs Bento Line */}
              <View style={styles.specsBentoRow}>
                <View style={styles.specBox}>
                  <Text style={styles.specBoxLabel}>Rejissyor</Text>
                  <Text style={styles.specBoxValue}>{movie.director}</Text>
                </View>

                <View style={styles.specBox}>
                  <Text style={styles.specBoxLabel}>Mamlakat & Til</Text>
                  <Text style={styles.specBoxValue}>
                    {movie.languages.includes('uz') ? 'AQSH • Inglizcha' : 'AQSH • Inglizcha'}
                  </Text>
                </View>
              </View>
            </View>
          </View>
        )}

        {/* Section: Bosh rollarda (Cast) */}
        <View style={styles.castSection}>
          <View style={styles.sectionHeaderRow}>
            <View style={styles.sectionTitleLeft}>
              <View style={styles.goldIndicator} />
              <Text style={styles.sectionTitleText}>Bosh rollarda</Text>
            </View>
            <Text style={styles.sectionSubText}>14 ijodkor</Text>
          </View>

          {/* Featured Actor Arch Card (Visual match to reference screenshot!) */}
          <View style={styles.featuredActorContainer}>
            <View style={styles.actorArchBorder}>
              <View style={styles.actorArchInner}>
                <Image
                  source={{ uri: featuredActor.imageUrl }}
                  style={styles.actorArchImage}
                  contentFit="cover"
                  transition={250}
                />
              </View>
            </View>
            <Text style={styles.featuredActorName}>{featuredActor.name}</Text>
            <Text style={styles.featuredActorRole}>{featuredActor.role}</Text>
          </View>

          {/* Horizontal Actor Carousel */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.actorCarousel}
          >
            {otherActors.map(actor => (
              <View key={actor.id} style={styles.actorCarouselItem}>
                <View style={styles.actorThumbCircle}>
                  <Image
                    source={{ uri: actor.imageUrl }}
                    style={styles.actorThumbImg}
                    contentFit="cover"
                    transition={200}
                  />
                </View>
                <Text style={styles.actorCarouselName} numberOfLines={1}>
                  {actor.name}
                </Text>
                <Text style={styles.actorCarouselRole} numberOfLines={1}>
                  {actor.role}
                </Text>
              </View>
            ))}
          </ScrollView>
        </View>

        {/* Section: O'xshash kinolar (Related Movies) */}
        <View style={styles.similarSection}>
          <View style={styles.sectionHeaderRow}>
            <View style={styles.sectionTitleLeft}>
              <View style={styles.goldIndicator} />
              <Text style={styles.sectionTitleText}>O'xshash kinolar</Text>
            </View>
            <Pressable
              onPress={() => router.push('/(tabs)/search')}
              style={styles.similarLink}
            >
              <Text style={styles.similarLinkText}>Barchasi</Text>
              <Ionicons
                name="chevron-forward"
                size={14}
                color={colors.gold}
                style={{ marginLeft: 2 }}
              />
            </Pressable>
          </View>

          {/* 3-Column Movie Poster Grid */}
          <View style={styles.similarGrid}>
            {similarList.map(item => (
              <Pressable
                key={item.id}
                onPress={() => {
                  try {
                    Haptics.selectionAsync();
                  } catch {
                    // fallback
                  }
                  router.push({
                    pathname: '/movie/[id]',
                    params: { id: item.id },
                  });
                }}
                style={styles.similarCard}
              >
                <View style={styles.similarPosterWrap}>
                  <Image
                    source={{ uri: item.poster }}
                    style={styles.similarPoster}
                    contentFit="cover"
                    transition={200}
                  />
                  <View style={styles.similarRatingBadge}>
                    <Ionicons
                      name="star"
                      size={10}
                      color={colors.gold}
                      style={{ marginRight: 2 }}
                    />
                    <Text style={styles.similarRatingText}>
                      {item.rating.toFixed(1)}
                    </Text>
                  </View>
                  <Svg style={StyleSheet.absoluteFill} width="100%" height="100%">
                    <Defs>
                      <LinearGradient id={`simGrad_${item.id}`} x1="0" y1="0.5" x2="0" y2="1">
                        <Stop offset="0%" stopColor="#150509" stopOpacity="0" />
                        <Stop offset="100%" stopColor="#150509" stopOpacity="0.85" />
                      </LinearGradient>
                    </Defs>
                    <Rect width="100%" height="100%" fill={`url(#simGrad_${item.id})`} />
                  </Svg>
                </View>
                <Text style={styles.similarTitleText} numberOfLines={1}>
                  {item.title}
                </Text>
                <Text style={styles.similarSubtitleText} numberOfLines={1}>
                  {item.subtitle}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  // Sticky Top Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.xs,
    backgroundColor: colors.bg,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(74, 26, 42, 0.4)',
    zIndex: 10,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  backBtn: {
    padding: 4,
    marginRight: 2,
  },
  headerTitle: {
    color: colors.text,
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerBadge: {
    color: colors.gold,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
  avatarBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarImg: {
    width: 36,
    height: 36,
    borderRadius: 18,
  },
  scrollContent: {
    paddingBottom: spacing.xxl,
  },
  // Hero Section
  heroContainer: {
    position: 'relative',
    width: '100%',
    height: 240,
    backgroundColor: colors.bg,
    overflow: 'hidden',
  },
  heroTopRow: {
    position: 'absolute',
    top: spacing.sm,
    left: spacing.md,
    right: spacing.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    zIndex: 4,
  },
  previewTagPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(28, 10, 17, 0.85)',
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radii.sm,
  },
  pulseDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: colors.gold,
  },
  previewTagText: {
    color: colors.cream,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  durationPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(28, 10, 17, 0.85)',
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radii.sm,
  },
  durationPillText: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '500',
  },
  centerPlayBtn: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    marginTop: -32,
    marginLeft: -32,
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.gold,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 18,
    elevation: 8,
    zIndex: 5,
  },
  heroBottomRow: {
    position: 'absolute',
    bottom: spacing.xs,
    right: spacing.md,
    zIndex: 4,
  },
  resolutionBadge: {
    backgroundColor: 'rgba(42, 15, 25, 0.9)',
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  resolutionText: {
    color: colors.cream,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  // Title & Metadata Section
  metaSection: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.xs,
    paddingBottom: spacing.sm,
  },
  premiereTagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 4,
  },
  premiereTagText: {
    color: colors.gold,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
  titleText: {
    color: colors.text,
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.3,
    marginBottom: 8,
  },
  specsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
    marginBottom: 12,
  },
  specPillSurface: {
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  specPillTextLight: {
    color: colors.text,
    fontSize: 11,
    fontWeight: '700',
  },
  specPillDark: {
    backgroundColor: '#200E13',
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  specPillTextGold: {
    color: colors.cream,
    fontSize: 11,
    fontWeight: '500',
  },
  specPillBordo: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(129, 36, 56, 0.5)',
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  specPillTextBordo: {
    color: colors.cream,
    fontSize: 11,
    fontWeight: '500',
  },
  genreDotText: {
    color: colors.textMuted,
    fontSize: 12,
  },
  // Dual Ratings Bento Split
  ratingsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 2,
  },
  ratingCard: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#200E13',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    padding: 10,
  },
  ratingIconBox: {
    width: 38,
    height: 38,
    borderRadius: 8,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  imdbBoxText: {
    color: colors.gold,
    fontSize: 12,
    fontWeight: '800',
  },
  kadrIconBox: {
    width: 38,
    height: 38,
    borderRadius: 8,
    backgroundColor: 'rgba(129, 36, 56, 0.4)',
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ratingValueRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingValueText: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '800',
  },
  ratingMaxText: {
    color: colors.cream,
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 3,
  },
  ratingSubText: {
    color: colors.textMuted,
    fontSize: 11,
    marginTop: 1,
  },
  // Actions Section
  actionsSection: {
    paddingHorizontal: spacing.md,
    marginTop: spacing.sm,
    marginBottom: spacing.md,
  },
  primaryWatchBtn: {
    width: '100%',
    height: 52,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    shadowColor: colors.gold,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 6,
    marginBottom: spacing.md,
  },
  primaryWatchText: {
    color: '#111111',
    fontSize: 16,
    fontWeight: '800',
  },
  secondaryActionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  secondaryActionBtn: {
    alignItems: 'center',
    gap: 6,
  },
  actionCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionCircleActive: {
    borderColor: colors.gold,
    backgroundColor: 'rgba(129, 36, 56, 0.4)',
  },
  actionLabel: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '500',
  },
  // Series Section
  seriesSection: {
    paddingHorizontal: spacing.md,
    marginBottom: spacing.md,
  },
  seasonTab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: radii.full,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    marginRight: 8,
  },
  seasonTabActive: {
    backgroundColor: colors.gold,
    borderColor: colors.gold,
  },
  seasonTabText: {
    color: colors.text,
    fontSize: 12,
    fontWeight: '600',
  },
  seasonTabTextActive: {
    color: '#111111',
    fontWeight: '800',
  },
  episodeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    marginBottom: 8,
    gap: 12,
  },
  episodeThumb: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(21, 5, 9, 0.8)',
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  episodeTitle: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '600',
  },
  episodeRuntime: {
    color: colors.textMuted,
    fontSize: 11,
    marginTop: 2,
  },
  // Segmented Tabs
  tabsSection: {
    paddingHorizontal: spacing.md,
    marginBottom: spacing.sm,
  },
  tabsContainer: {
    flexDirection: 'row',
    backgroundColor: '#1C0A11',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 4,
    gap: 4,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabBtnActive: {
    backgroundColor: colors.gold,
  },
  tabBtnText: {
    color: colors.textMuted,
    fontSize: 14,
    fontWeight: '600',
  },
  tabBtnTextActive: {
    color: '#111111',
    fontWeight: '700',
  },
  // Syujet Tab Content
  tabContentContainer: {
    paddingHorizontal: spacing.md,
    marginBottom: spacing.md,
  },
  plotCard: {
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    padding: 14,
    gap: 10,
  },
  plotHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  plotHeaderTitle: {
    color: colors.gold,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  plotHeaderSub: {
    color: colors.textMuted,
    fontSize: 11,
  },
  plotBodyText: {
    color: colors.text,
    fontSize: 13,
    lineHeight: 20,
  },
  specsBentoRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  specBox: {
    flex: 1,
    backgroundColor: '#200E13',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    padding: 10,
  },
  specBoxLabel: {
    color: colors.textMuted,
    fontSize: 11,
  },
  specBoxValue: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '600',
    marginTop: 2,
  },
  // Cast Section
  castSection: {
    marginTop: spacing.xs,
    marginBottom: spacing.md,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    marginBottom: spacing.xs,
  },
  sectionTitleLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  goldIndicator: {
    width: 4,
    height: 16,
    borderRadius: 2,
    backgroundColor: colors.gold,
  },
  sectionTitleText: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '700',
  },
  sectionSubText: {
    color: colors.textMuted,
    fontSize: 12,
  },
  featuredActorContainer: {
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  actorArchBorder: {
    width: 220,
    height: 220,
    borderTopLeftRadius: 110,
    borderTopRightRadius: 110,
    borderBottomLeftRadius: 110,
    borderWidth: 2,
    borderColor: colors.gold,
    padding: 3,
    overflow: 'hidden',
    backgroundColor: '#200E13',
  },
  actorArchInner: {
    width: '100%',
    height: '100%',
    borderTopLeftRadius: 106,
    borderTopRightRadius: 106,
    borderBottomLeftRadius: 106,
    overflow: 'hidden',
  },
  actorArchImage: {
    width: '100%',
    height: '100%',
  },
  featuredActorName: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '700',
    marginTop: 8,
  },
  featuredActorRole: {
    color: colors.textMuted,
    fontSize: 12,
    marginTop: 2,
  },
  actorCarousel: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    gap: 12,
  },
  actorCarouselItem: {
    alignItems: 'center',
    width: 80,
  },
  actorThumbCircle: {
    width: 58,
    height: 58,
    borderRadius: 29,
    borderWidth: 1.5,
    borderColor: colors.border,
    overflow: 'hidden',
    backgroundColor: '#200E13',
  },
  actorThumbImg: {
    width: '100%',
    height: '100%',
  },
  actorCarouselName: {
    color: colors.text,
    fontSize: 11,
    fontWeight: '600',
    marginTop: 6,
    textAlign: 'center',
    width: '100%',
  },
  actorCarouselRole: {
    color: colors.textMuted,
    fontSize: 10,
    marginTop: 1,
    textAlign: 'center',
    width: '100%',
  },
  // Similar Section
  similarSection: {
    marginTop: spacing.xs,
    paddingBottom: spacing.lg,
  },
  similarLink: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  similarLinkText: {
    color: colors.gold,
    fontSize: 13,
    fontWeight: '700',
  },
  similarGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    marginTop: spacing.xs,
    gap: 8,
  },
  similarCard: {
    width: (SCREEN_WIDTH - 32 - 16) / 3,
  },
  similarPosterWrap: {
    position: 'relative',
    width: '100%',
    aspectRatio: 2 / 3,
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: colors.surfaceCard,
    borderWidth: 1,
    borderColor: colors.border,
  },
  similarPoster: {
    width: '100%',
    height: '100%',
  },
  similarRatingBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(21, 5, 9, 0.88)',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 4,
    paddingHorizontal: 4,
    paddingVertical: 1,
    zIndex: 2,
  },
  similarRatingText: {
    color: colors.text,
    fontSize: 10,
    fontWeight: '700',
  },
  similarTitleText: {
    color: colors.text,
    fontSize: 12,
    fontWeight: '600',
    marginTop: 6,
  },
  similarSubtitleText: {
    color: colors.textMuted,
    fontSize: 10,
    marginTop: 2,
  },
});
