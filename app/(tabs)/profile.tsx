import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Modal,
  Linking,
  BackHandler,
  Platform,
  TextInput,
  Switch,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';

import {
  useAppStore,
  VideoQualitySetting,
  AudioFormatSetting,
  FrameRateSetting,
  SubtitleSizeSetting,
} from '../../src/store';
import { SupportedLanguage } from '../../src/i18n';
import { KinoMediaLogo } from '../../src/components/KinoMediaLogo';
import { GlassSurface } from '../../src/ui/GlassSurface';
import { LiquidWallpaper } from '../../src/ui/LiquidWallpaper';
import { localArt } from '../../assets/art';
import { getCatalogMovie } from '../../src/data/kadrCatalog';
import { radii } from '../../src/theme/tokens';
import { canNavigate } from '../../src/utils/safeNavigation';
import {
  ImpactFeedbackStyle,
  NotificationFeedbackType,
  safeHapticImpact,
  safeHapticNotification,
  safeHapticSelection,
} from '../../src/utils/haptics';
import {
  formatOfflineStorage,
  formatRemainingTime,
  formatWatchDuration,
  formatWatchedPosition,
  getCurrentDeviceSummary,
  getSubscriptionSummary,
  getTotalDownloadBytes,
  getTotalWatchedSeconds,
  getViewerRank,
} from '../../src/utils/userStats';

type ProfileSheetType =
  | null
  | 'edit'
  | 'downloads'
  | 'history'
  | 'quality'
  | 'language'
  | 'devices'
  | 'logout';

interface DownloadItemData {
  id: string;
  movieId: string;
  title: string;
  size: string;
  quality: string;
  image: any;
  duration: string;
}

interface HistoryItemData {
  id: string;
  movieId: string;
  title: string;
  timeText: string;
  progressPercent: number;
  image: any;
}

interface AvatarPreset {
  id: string;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  colors: [string, string];
}

const AVATAR_PRESETS: AvatarPreset[] = [
  { id: 'avatar:cinema', label: 'Kino', icon: 'film', colors: ['#1AD2F3', '#0B6B8A'] },
  { id: 'avatar:star', label: 'Yulduz', icon: 'sparkles', colors: ['#FFB95F', '#D97706'] },
  { id: 'avatar:rocket', label: 'Kosmos', icon: 'rocket', colors: ['#6366F1', '#312E81'] },
  { id: 'avatar:flame', label: 'Olov', icon: 'flame', colors: ['#FB7185', '#BE123C'] },
  { id: 'avatar:planet', label: 'Sayyora', icon: 'planet', colors: ['#2DD4BF', '#0F766E'] },
  { id: 'avatar:crown', label: 'VIP', icon: 'ribbon', colors: ['#FBBF24', '#92400E'] },
  { id: 'avatar:heart', label: 'Sevimli', icon: 'heart', colors: ['#F43F5E', '#881337'] },
  { id: 'avatar:game', label: 'Geymer', icon: 'game-controller', colors: ['#38BDF8', '#1D4ED8'] },
];

const LANG_LABELS: Record<SupportedLanguage, string> = {
  uz: "O'zbekcha",
  ru: 'Русский',
  en: 'English',
};

const SUB_LABELS: Record<'uz' | 'ru' | 'en' | 'off', string> = {
  uz: "O'zbekcha",
  ru: 'Русский',
  en: 'English',
  off: "O'chirilgan",
};

function resolveMovieArtwork(movieId: string, posterBg?: string) {
  if (posterBg && posterBg.startsWith('http')) {
    return { uri: posterBg };
  }
  if (movieId === 'kadr-gladiator2') return localArt['poster-gladiator2'];
  if (movieId === 'kadr-bladerunner2049') return localArt['poster-bladerunner2049'];
  if (movieId === 'kadr-dune2') return localArt['poster-dune2'];
  if (movieId === 'kadr-interstellar') return localArt['wallpaper-interstellar'];
  if (movieId === 'kadr-oppenheimer') return localArt['wallpaper-oppenheimer'];
  return localArt['genre-scifi'];
}

function getAvatarPreset(avatarValue?: string): AvatarPreset {
  return AVATAR_PRESETS.find(p => p.id === avatarValue) || AVATAR_PRESETS[0]!;
}

export default function ProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const user = useAppStore(s => s.user);
  const activeProfile = useAppStore(s => s.activeProfile);
  const profiles = useAppStore(s => s.profiles);
  const favorites = useAppStore(s => s.favorites);
  const watchlist = useAppStore(s => s.watchlist);
  const downloads = useAppStore(s => s.downloads);
  const watchProgress = useAppStore(s => s.watchProgress);
  const settings = useAppStore(s => s.settings);

  const updateActiveProfile = useAppStore(s => s.updateActiveProfile);
  const updateSettings = useAppStore(s => s.updateSettings);
  const removeDownload = useAppStore(s => s.removeDownload);
  const clearDownloads = useAppStore(s => s.clearDownloads);
  const clearWatchHistory = useAppStore(s => s.clearWatchHistory);
  const logout = useAppStore(s => s.logout);

  const [activeSheet, setActiveSheet] = useState<ProfileSheetType>(null);
  const [editName, setEditName] = useState('');
  const [editAvatar, setEditAvatar] = useState('avatar:cinema');

  // Android hardware back handler (native only)
  useEffect(() => {
    if (Platform.OS === 'web' || !activeSheet) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      setActiveSheet(null);
      return true;
    });
    return () => sub.remove();
  }, [activeSheet]);

  // Derived real settings (persisted in Zustand)
  const videoQuality: VideoQualitySetting = settings.videoQuality || (settings.dataSaver ? '720p' : '1080p');
  const audioFormat: AudioFormatSetting = settings.audioFormat || 'Dolby Atmos';
  const frameRate: FrameRateSetting = settings.frameRate || '60 fps';
  const subtitleSize: SubtitleSizeSetting = settings.subtitleSize || "O'rta";
  const currentLang = settings.language || 'uz';
  const currentSubLang = settings.defaultSubtitleLang || 'uz';

  // Derived real profile identity
  const isLoggedIn = Boolean(user);
  const displayName =
    activeProfile?.name?.trim() ||
    user?.telegramUsername ||
    (isLoggedIn ? 'Foydalanuvchi' : 'Mehmon');

  const accountSubtitle = isLoggedIn
    ? user?.phone || (user?.telegramUsername ? `@${user.telegramUsername}` : 'KinoMedia hisobi')
    : "Hisobga kirib ma'lumotlarni sinxronlang";

  const avatarUri =
    activeProfile?.avatar && activeProfile.avatar.startsWith('http')
      ? activeProfile.avatar
      : null;
  const activePreset = getAvatarPreset(activeProfile?.avatar);

  // Derived real user metrics
  const favoritesCount = useMemo(
    () => new Set([...favorites, ...watchlist]).size,
    [favorites, watchlist]
  );

  const totalWatchedSeconds = useMemo(
    () => getTotalWatchedSeconds(watchProgress),
    [watchProgress]
  );
  const watchDurationFormatted = useMemo(
    () => formatWatchDuration(totalWatchedSeconds),
    [totalWatchedSeconds]
  );
  const viewerRank = useMemo(
    () => getViewerRank(totalWatchedSeconds),
    [totalWatchedSeconds]
  );
  const subscription = useMemo(() => getSubscriptionSummary(user), [user]);
  const currentDevice = useMemo(() => getCurrentDeviceSummary(Platform.OS), []);

  const downloadList: DownloadItemData[] = useMemo(
    () =>
      downloads.map(item => {
        const catalogMovie = getCatalogMovie(item.movieId);
        const runtime = catalogMovie?.runtime;
        const durationLabel = runtime
          ? `${Math.floor(runtime / 60)}s ${runtime % 60}d`
          : 'Oflayn';
        return {
          id: item.id,
          movieId: item.movieId,
          title: item.movieTitle || catalogMovie?.title || item.movieId,
          size: item.formattedSize || formatOfflineStorage(item.sizeBytes),
          quality: videoQuality,
          image: resolveMovieArtwork(item.movieId, item.posterBg || catalogMovie?.posterBg),
          duration: durationLabel,
        };
      }),
    [downloads, videoQuality]
  );

  const watchHistory: HistoryItemData[] = useMemo(
    () =>
      Object.entries(watchProgress)
        .filter(([, entry]) => entry && entry.positionSeconds > 0)
        .sort((a, b) => (b[1].updatedAt || 0) - (a[1].updatedAt || 0))
        .map(([movieId, entry]) => {
          const catalogMovie = getCatalogMovie(movieId);
          const effectiveDuration =
            entry.durationSeconds > 0
              ? entry.durationSeconds
              : (catalogMovie?.runtime || 0) * 60;
          const progressPercent =
            effectiveDuration > 0
              ? Math.min(100, Math.round((entry.positionSeconds / effectiveDuration) * 100))
              : entry.isCompleted
              ? 100
              : 5;
          const watchedLabel = formatWatchedPosition(entry.positionSeconds);
          const remainingLabel = formatRemainingTime(
            entry.positionSeconds,
            effectiveDuration,
            entry.isCompleted
          );
          return {
            id: `hist-${movieId}`,
            movieId,
            title: catalogMovie?.title || movieId,
            timeText: `${watchedLabel} • ${remainingLabel}`,
            progressPercent,
            image: resolveMovieArtwork(movieId, catalogMovie?.posterBg),
          };
        }),
    [watchProgress]
  );

  const totalDownloadBytes = useMemo(
    () => getTotalDownloadBytes(downloads),
    [downloads]
  );
  const totalDownloadFormatted = useMemo(
    () => formatOfflineStorage(totalDownloadBytes),
    [totalDownloadBytes]
  );
  const storagePercent = useMemo(() => {
    const quotaBytes = 4 * 1024 * 1024 * 1024;
    if (totalDownloadBytes <= 0) return 0;
    return Math.min(100, Math.max(4, Math.round((totalDownloadBytes / quotaBytes) * 100)));
  }, [totalDownloadBytes]);

  // Handlers
  const openEditProfile = () => {
    safeHapticSelection();
    setEditName(activeProfile?.name || (isLoggedIn ? displayName : ''));
    setEditAvatar(activeProfile?.avatar || 'avatar:cinema');
    setActiveSheet('edit');
  };

  const handleSaveProfile = () => {
    const cleanedName = editName.trim() || (isLoggedIn ? 'Foydalanuvchi' : 'Mehmon');
    safeHapticNotification(NotificationFeedbackType.Success);
    updateActiveProfile({
      name: cleanedName,
      avatar: editAvatar,
    });
    setActiveSheet(null);
  };

  const handleOpenRoute = (routeKey: string, pathname: string) => {
    if (!canNavigate(routeKey, 500)) return;
    safeHapticSelection();
    router.push(pathname as any);
  };

  const handleSupportOpen = async () => {
    const url = 'https://t.me/kinomedia_support_bot';
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      }
    } catch {}
  };

  const handleRemoveDownload = (id: string) => {
    safeHapticImpact(ImpactFeedbackStyle.Medium);
    removeDownload(id);
  };

  const handleClearAllDownloads = () => {
    safeHapticNotification(NotificationFeedbackType.Warning);
    clearDownloads();
  };

  const handleClearHistory = () => {
    safeHapticNotification(NotificationFeedbackType.Warning);
    clearWatchHistory();
  };

  const handlePerformLogout = async () => {
    safeHapticNotification(NotificationFeedbackType.Warning);
    setActiveSheet(null);
    await logout();
    router.replace('/(auth)/welcome');
  };

  return (
    <LiquidWallpaper>
      <View style={styles.container}>
        {/* 1. Compact Header with Profile Switcher */}
        <View style={[styles.header, { paddingTop: insets.top }]}>
          <View style={styles.headerInner}>
            <KinoMediaLogo size={34} />
            <Pressable
              onPress={() => handleOpenRoute('route:profiles', '/(auth)/profiles')}
              style={styles.headerSwitchBtn}
              accessibilityRole="button"
              accessibilityLabel="Profillarni almashtirish"
            >
              <Ionicons name="people-outline" size={16} color="#1AD2F3" />
              <Text style={styles.headerSwitchText}>
                {activeProfile?.isKids ? 'Bolalar' : 'Profillar'}
              </Text>
              {profiles.length > 1 && (
                <View style={styles.headerCountBadge}>
                  <Text style={styles.headerCountText}>{profiles.length}</Text>
                </View>
              )}
            </Pressable>
          </View>
        </View>

        {/* 2. Scrollable Body */}
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: insets.bottom + 110 },
          ]}
        >
          {/* A. Hero Profile Card */}
          <GlassSurface
            variant="card"
            radius={radii.card}
            style={styles.heroGlassCard}
            contentStyle={styles.heroCardContent}
          >
            <View style={styles.heroProfileRow}>
              {/* Avatar */}
              <Pressable
                onPress={openEditProfile}
                style={styles.avatarWrap}
                accessibilityRole="button"
                accessibilityLabel="Avatarni o'zgartirish"
              >
                {avatarUri ? (
                  <Image
                    source={{ uri: avatarUri }}
                    style={styles.avatarImage}
                    contentFit="cover"
                  />
                ) : (
                  <LinearGradient
                    colors={activePreset.colors}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.avatarPresetOrb}
                  >
                    <Ionicons name={activePreset.icon} size={28} color="#FFFFFF" />
                  </LinearGradient>
                )}
                <View style={styles.avatarEditBadge}>
                  <Ionicons name="pencil" size={11} color="#080C12" />
                </View>
              </Pressable>

              {/* Identity Info */}
              <View style={styles.heroInfoCol}>
                <View style={styles.userNameRow}>
                  <Text style={styles.userNameText} numberOfLines={1}>
                    {displayName}
                  </Text>
                  {subscription.isPremium && (
                    <Ionicons name="checkmark-circle" size={17} color="#1AD2F3" />
                  )}
                </View>
                <Text style={styles.userHandleText} numberOfLines={1}>
                  {accountSubtitle}
                </Text>
                <View style={styles.rankRow}>
                  <View style={styles.rankPill}>
                    <Ionicons name="ribbon-outline" size={12} color="#1AD2F3" />
                    <Text style={styles.rankPillText}>{viewerRank.title}</Text>
                  </View>
                  {activeProfile?.isKids && (
                    <View style={styles.kidsPill}>
                      <Text style={styles.kidsPillText}>{`${activeProfile.maxAge}+`}</Text>
                    </View>
                  )}
                </View>
              </View>

              {/* Edit Button */}
              <Pressable
                onPress={openEditProfile}
                style={styles.editIconBtn}
                accessibilityRole="button"
                accessibilityLabel="Profilni tahrirlash"
              >
                <Ionicons name="create-outline" size={18} color="#CBD5E1" />
              </Pressable>
            </View>

            {/* Guest Login Prompt (only when not logged in) */}
            {!isLoggedIn && (
              <Pressable
                onPress={() => handleOpenRoute('route:welcome', '/(auth)/welcome')}
                style={styles.guestLoginRow}
                accessibilityRole="button"
                accessibilityLabel="Hisobga kirish"
              >
                <View style={styles.guestLoginLeft}>
                  <Ionicons name="log-in-outline" size={18} color="#1AD2F3" />
                  <Text style={styles.guestLoginText}>
                    Hisobga kirish yoki ro'yxatdan o'tish
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={16} color="#1AD2F3" />
              </Pressable>
            )}

            {/* Subscription Sub-Card (Real User State) */}
            <View
              style={[
                styles.proSubCard,
                subscription.isPremium && styles.proSubCardActive,
              ]}
            >
              <View style={styles.proSubCardTopRow}>
                <View style={styles.proInfoLeft}>
                  <View
                    style={[
                      styles.proStarOrb,
                      subscription.isPremium && styles.proStarOrbActive,
                    ]}
                  >
                    <Ionicons
                      name={subscription.isPremium ? 'star' : 'sparkles-outline'}
                      size={16}
                      color={subscription.isPremium ? '#FFB95F' : '#1AD2F3'}
                    />
                  </View>
                  <View style={styles.proTextCol}>
                    <View style={styles.proBadgeRow}>
                      <Text style={styles.proTitleText}>{subscription.title}</Text>
                      <View
                        style={[
                          styles.proTag,
                          subscription.isPremium ? styles.proTagActive : styles.proTagFree,
                        ]}
                      >
                        <Text
                          style={[
                            styles.proTagText,
                            subscription.isPremium
                              ? styles.proTagTextActive
                              : styles.proTagTextFree,
                          ]}
                        >
                          {subscription.badgeText}
                        </Text>
                      </View>
                    </View>
                    <Text style={styles.proExpiryText} numberOfLines={2}>
                      {subscription.subtitle}
                    </Text>
                  </View>
                </View>

                {subscription.daysLeftLabel && (
                  <View style={styles.daysLeftPill}>
                    <Text style={styles.daysLeftText}>{subscription.daysLeftLabel}</Text>
                  </View>
                )}
              </View>

              {/* High-Contrast Cyan CTA -> Real /plans Route */}
              <Pressable
                onPress={() => handleOpenRoute('route:plans', '/plans')}
                style={({ pressed }) => [
                  styles.proCtaBtn,
                  pressed && styles.pressedScale,
                ]}
                accessibilityRole="button"
                accessibilityLabel={
                  subscription.isPremium
                    ? "PRO'ni boshqarish"
                    : "KinoMedia PRO'ga o'tish"
                }
              >
                <Ionicons name="card-outline" size={16} color="#080C12" />
                <Text style={styles.proCtaText}>
                  {subscription.isPremium
                    ? "PRO tarifini boshqarish / uzaytirish"
                    : "KinoMedia PRO'ga o'tish"}
                </Text>
              </Pressable>
            </View>
          </GlassSurface>

          {/* B. 3 Real Activity Stat Cards */}
          <View style={styles.statsTripletRow}>
            {/* 1. Watch time */}
            <Pressable
              onPress={() => {
                safeHapticSelection();
                setActiveSheet('history');
              }}
              style={styles.statColCardTouch}
              accessibilityRole="button"
              accessibilityLabel={`Tomosha vaqti: ${watchDurationFormatted}`}
            >
              <GlassSurface
                variant="card"
                radius={16}
                style={styles.statColCard}
                contentStyle={styles.statColInner}
              >
                <View style={styles.statIconOrb}>
                  <Ionicons name="time-outline" size={18} color="#1AD2F3" />
                </View>
                <Text style={styles.statNumberText}>{watchDurationFormatted}</Text>
                <Text style={styles.statLabelText}>Tomosha vaqti</Text>
              </GlassSurface>
            </Pressable>

            {/* 2. Favorites */}
            <Pressable
              onPress={() => handleOpenRoute('tab:favorites', '/(tabs)/favorites')}
              style={styles.statColCardTouch}
              accessibilityRole="button"
              accessibilityLabel={`Sevimlilar: ${favoritesCount} ta`}
            >
              <GlassSurface
                variant="card"
                radius={16}
                style={styles.statColCard}
                contentStyle={styles.statColInner}
              >
                <View style={styles.statIconOrb}>
                  <Ionicons name="heart" size={18} color="#FF4D6D" />
                </View>
                <Text style={styles.statNumberText}>{`${favoritesCount} ta`}</Text>
                <Text style={styles.statLabelText}>Sevimlilar</Text>
              </GlassSurface>
            </Pressable>

            {/* 3. Offline storage */}
            <Pressable
              onPress={() => {
                safeHapticSelection();
                setActiveSheet('downloads');
              }}
              style={styles.statColCardTouch}
              accessibilityRole="button"
              accessibilityLabel={`Oflayn xotira: ${totalDownloadFormatted}`}
            >
              <GlassSurface
                variant="card"
                radius={16}
                style={styles.statColCard}
                contentStyle={styles.statColInner}
              >
                <View style={styles.statIconOrb}>
                  <Ionicons name="cloud-done-outline" size={18} color="#FFFFFF" />
                </View>
                <Text style={styles.statNumberText}>{totalDownloadFormatted}</Text>
                <Text style={styles.statLabelText}>Oflayn xotira</Text>
              </GlassSurface>
            </Pressable>
          </View>

          {/* C. Quick Feature Actions (Menga kino tanla & Birga tomosha) */}
          <View style={styles.sectionBlock}>
            <Text style={styles.sectionHeaderTitle}>TEZKOR IMKONIYATLAR</Text>
            <View style={styles.quickGridRow}>
              <Pressable
                onPress={() => handleOpenRoute('route:pick', '/pick')}
                style={({ pressed }) => [
                  styles.quickCardTouch,
                  pressed && styles.pressedScale,
                ]}
                accessibilityRole="button"
                accessibilityLabel="Menga kino tanla"
              >
                <GlassSurface
                  variant="card"
                  radius={16}
                  style={styles.quickCard}
                  contentStyle={styles.quickCardInner}
                >
                  <View style={[styles.quickIconOrb, styles.quickIconCyan]}>
                    <Ionicons name="sparkles" size={19} color="#1AD2F3" />
                  </View>
                  <Text style={styles.quickCardTitle}>Menga kino tanla</Text>
                  <Text style={styles.quickCardSub}>
                    Kayfiyatga mos aqlli tavsiya
                  </Text>
                </GlassSurface>
              </Pressable>

              <Pressable
                onPress={() => handleOpenRoute('route:party', '/(tabs)/party')}
                style={({ pressed }) => [
                  styles.quickCardTouch,
                  pressed && styles.pressedScale,
                ]}
                accessibilityRole="button"
                accessibilityLabel="Birga tomosha"
              >
                <GlassSurface
                  variant="card"
                  radius={16}
                  style={styles.quickCard}
                  contentStyle={styles.quickCardInner}
                >
                  <View style={[styles.quickIconOrb, styles.quickIconGold]}>
                    <Ionicons name="people" size={19} color="#FFB95F" />
                  </View>
                  <Text style={styles.quickCardTitle}>Birga tomosha</Text>
                  <Text style={styles.quickCardSub}>
                    Watch Party va Kino kechasi
                  </Text>
                </GlassSurface>
              </Pressable>
            </View>
          </View>

          {/* D. Compact Offline Storage Bar (shown ONLY when downloads exist — zero duplication!) */}
          {downloadList.length > 0 && (
            <GlassSurface
              variant="card"
              radius={radii.card}
              style={styles.storageGlassCard}
              contentStyle={styles.storageCardContent}
            >
              <View style={styles.storageTopRow}>
                <View style={styles.storageInfoLeft}>
                  <View style={styles.storageIconOrb}>
                    <Ionicons name="folder-outline" size={18} color="#1AD2F3" />
                  </View>
                  <View style={styles.rowTextCol}>
                    <Text style={styles.storageTitleText}>Oflayn yuklanmalar</Text>
                    <Text style={styles.storageSubtitleText} numberOfLines={1}>
                      {`${downloadList.length} ta film • ${downloadList.map(d => d.title.split(':')[0]).join(', ')}`}
                    </Text>
                  </View>
                </View>

                <Pressable
                  onPress={() => {
                    safeHapticSelection();
                    setActiveSheet('downloads');
                  }}
                  style={styles.manageBtnTouch}
                  accessibilityRole="button"
                >
                  <Text style={styles.manageBtnText}>Boshqarish</Text>
                </Pressable>
              </View>

              <View style={styles.storageBarWrap}>
                <View style={styles.storageBarTrack}>
                  <LinearGradient
                    colors={['#1AD2F3', '#38BDF8']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={[styles.storageBarSegment, { width: `${storagePercent}%` }]}
                  />
                </View>
                <View style={styles.storageLegendRow}>
                  <Text style={styles.storageLegendLabel}>
                    KinoMedia filmlari ({totalDownloadFormatted})
                  </Text>
                  <Text style={styles.storageLegendTotal}>
                    4 GB oflayn limit
                  </Text>
                </View>
              </View>
            </GlassSurface>
          )}

          {/* E. Group 1: Kino Tajribasi (Persisted Settings) */}
          <View style={styles.sectionBlock}>
            <Text style={styles.sectionHeaderTitle}>KINO TAJRIBASI</Text>
            <GlassSurface
              variant="card"
              radius={radii.card}
              style={styles.groupGlassCard}
              contentStyle={styles.groupCardInner}
            >
              {/* Row 1: Watch History */}
              <Pressable
                onPress={() => {
                  safeHapticSelection();
                  setActiveSheet('history');
                }}
                style={styles.menuRowItem}
                accessibilityRole="button"
              >
                <View style={styles.menuRowLeft}>
                  <View style={styles.rowIconOrb}>
                    <Ionicons name="play-circle-outline" size={19} color="#FFFFFF" />
                  </View>
                  <View style={styles.rowTextCol}>
                    <Text style={styles.rowTitleText}>
                      Ko'rish tarixi va davom ettirish
                    </Text>
                    <Text style={styles.rowSubText} numberOfLines={1}>
                      {watchHistory.length > 0
                        ? `Oxirgi: "${watchHistory[0]?.title}" (${watchHistory[0]?.timeText.split(' • ')[0]})`
                        : "Hali tomosha qilinmagan"}
                    </Text>
                  </View>
                </View>
                <Ionicons name="chevron-forward" size={16} color="rgba(255, 255, 255, 0.45)" />
              </Pressable>

              <View style={styles.rowDivider} />

              {/* Row 2: Video & Audio Quality */}
              <Pressable
                onPress={() => {
                  safeHapticSelection();
                  setActiveSheet('quality');
                }}
                style={styles.menuRowItem}
                accessibilityRole="button"
              >
                <View style={styles.menuRowLeft}>
                  <View style={styles.rowIconOrb}>
                    <Ionicons name="options-outline" size={19} color="#FFFFFF" />
                  </View>
                  <View style={styles.rowTextCol}>
                    <Text style={styles.rowTitleText}>Video va audio sifati</Text>
                    <Text style={styles.rowSubText} numberOfLines={1}>
                      {`${videoQuality} • ${audioFormat} • ${frameRate}`}
                    </Text>
                  </View>
                </View>
                <Ionicons name="chevron-forward" size={16} color="rgba(255, 255, 255, 0.45)" />
              </Pressable>

              <View style={styles.rowDivider} />

              {/* Row 3: Language & Subtitles */}
              <Pressable
                onPress={() => {
                  safeHapticSelection();
                  setActiveSheet('language');
                }}
                style={styles.menuRowItem}
                accessibilityRole="button"
              >
                <View style={styles.menuRowLeft}>
                  <View style={styles.rowIconOrb}>
                    <Ionicons name="language-outline" size={19} color="#FFFFFF" />
                  </View>
                  <View style={styles.rowTextCol}>
                    <Text style={styles.rowTitleText}>Til va subtitr sozlamalari</Text>
                    <Text style={styles.rowSubText} numberOfLines={1}>
                      {`${LANG_LABELS[currentLang]} • Subtitr: ${SUB_LABELS[currentSubLang]} (${subtitleSize})`}
                    </Text>
                  </View>
                </View>
                <Ionicons name="chevron-forward" size={16} color="rgba(255, 255, 255, 0.45)" />
              </Pressable>

              <View style={styles.rowDivider} />

              {/* Row 4: Profiles & Kids Mode */}
              <Pressable
                onPress={() => handleOpenRoute('route:profiles-row', '/(auth)/profiles')}
                style={styles.menuRowItem}
                accessibilityRole="button"
              >
                <View style={styles.menuRowLeft}>
                  <View style={styles.rowIconOrb}>
                    <Ionicons name="happy-outline" size={19} color="#FFFFFF" />
                  </View>
                  <View style={styles.rowTextCol}>
                    <Text style={styles.rowTitleText}>Profillar va Bolalar rejimi</Text>
                    <Text style={styles.rowSubText} numberOfLines={1}>
                      {activeProfile?.isKids
                        ? `Bolalar rejimi faol (${activeProfile.maxAge}+)`
                        : `Faol profil: ${displayName}`}
                    </Text>
                  </View>
                </View>
                <Ionicons name="chevron-forward" size={16} color="rgba(255, 255, 255, 0.45)" />
              </Pressable>
            </GlassSurface>
          </View>

          {/* F. Group 2: Qurilma va Tizim */}
          <View style={styles.sectionBlock}>
            <Text style={styles.sectionHeaderTitle}>QURILMA VA TIZIM</Text>
            <GlassSurface
              variant="card"
              radius={radii.card}
              style={styles.groupGlassCard}
              contentStyle={styles.groupCardInner}
            >
              {/* Autoplay Next Switch */}
              <View style={styles.menuRowItem}>
                <View style={styles.menuRowLeft}>
                  <View style={styles.rowIconOrb}>
                    <Ionicons name="play-skip-forward-outline" size={18} color="#FFFFFF" />
                  </View>
                  <View style={styles.rowTextCol}>
                    <Text style={styles.rowTitleText}>Keyingi qismni avto-ijro</Text>
                    <Text style={styles.rowSubText}>
                      Qism tugagach keyingisini avtomatik boshlash
                    </Text>
                  </View>
                </View>
                <Switch
                  value={settings.autoplayNext}
                  onValueChange={val => {
                    safeHapticSelection();
                    updateSettings({ autoplayNext: val });
                  }}
                  trackColor={{ false: '#263244', true: '#1AD2F3' }}
                  thumbColor="#FFFFFF"
                />
              </View>

              <View style={styles.rowDivider} />

              {/* Notifications Switch */}
              <View style={styles.menuRowItem}>
                <View style={styles.menuRowLeft}>
                  <View style={styles.rowIconOrb}>
                    <Ionicons name="notifications-outline" size={19} color="#FFFFFF" />
                  </View>
                  <View style={styles.rowTextCol}>
                    <Text style={styles.rowTitleText}>Bildirishnomalar</Text>
                    <Text style={styles.rowSubText}>
                      Yangi premyeralar va eslatmalar
                    </Text>
                  </View>
                </View>
                <Switch
                  value={settings.notificationsEnabled}
                  onValueChange={val => {
                    safeHapticSelection();
                    updateSettings({ notificationsEnabled: val });
                  }}
                  trackColor={{ false: '#263244', true: '#1AD2F3' }}
                  thumbColor="#FFFFFF"
                />
              </View>

              <View style={styles.rowDivider} />

              {/* Current Device */}
              <Pressable
                onPress={() => {
                  safeHapticSelection();
                  setActiveSheet('devices');
                }}
                style={styles.menuRowItem}
                accessibilityRole="button"
              >
                <View style={styles.menuRowLeft}>
                  <View style={styles.rowIconOrb}>
                    <Ionicons name={currentDevice.icon} size={19} color="#FFFFFF" />
                  </View>
                  <View style={styles.rowTextCol}>
                    <Text style={styles.rowTitleText}>Ulangan qurilmalar</Text>
                    <Text style={styles.rowSubText} numberOfLines={1}>
                      {`1 ta faol seans (${currentDevice.name})`}
                    </Text>
                  </View>
                </View>
                <Ionicons name="chevron-forward" size={16} color="rgba(255, 255, 255, 0.45)" />
              </Pressable>

              <View style={styles.rowDivider} />

              {/* 24/7 Support */}
              <Pressable
                onPress={() => {
                  safeHapticSelection();
                  void handleSupportOpen();
                }}
                style={styles.menuRowItem}
                accessibilityRole="button"
              >
                <View style={styles.menuRowLeft}>
                  <View style={styles.rowIconOrb}>
                    <Ionicons name="headset-outline" size={19} color="#FFFFFF" />
                  </View>
                  <View style={styles.rowTextCol}>
                    <View style={styles.titleBadgeInline}>
                      <Text style={styles.rowTitleText}>24/7 Qo'llab-quvvatlash</Text>
                      <View style={styles.onlineBadge}>
                        <Text style={styles.onlineBadgeText}>ONLINE</Text>
                      </View>
                    </View>
                    <Text style={styles.rowSubText}>
                      Telegram aloqa: @kinomedia_support_bot
                    </Text>
                  </View>
                </View>
                <Ionicons name="open-outline" size={16} color="rgba(255, 255, 255, 0.45)" />
              </Pressable>

              <View style={styles.rowDivider} />

              {/* Version */}
              <View style={styles.menuRowItem}>
                <View style={styles.menuRowLeft}>
                  <View style={styles.rowIconOrb}>
                    <Ionicons name="information-circle-outline" size={19} color="#FFFFFF" />
                  </View>
                  <View style={styles.rowTextCol}>
                    <Text style={styles.rowTitleText}>KinoMedia Tv ilova versiyasi</Text>
                    <Text style={styles.rowSubText}>v4.2.0 • Obsidian Dark</Text>
                  </View>
                </View>
                <View style={styles.updatedPill}>
                  <Text style={styles.updatedPillText}>Yangilangan</Text>
                </View>
              </View>
            </GlassSurface>
          </View>

          {/* G. Account Action Footer */}
          <View style={styles.logoutWrapper}>
            {isLoggedIn ? (
              <Pressable
                onPress={() => {
                  safeHapticSelection();
                  setActiveSheet('logout');
                }}
                style={styles.logoutBtnTouch}
                accessibilityRole="button"
              >
                <View style={styles.logoutGlassCard}>
                  <Ionicons name="log-out-outline" size={19} color="#FFB4AB" />
                  <Text style={styles.logoutBtnText}>Akkauntdan xavfsiz chiqish</Text>
                </View>
              </Pressable>
            ) : (
              <Pressable
                onPress={() => handleOpenRoute('route:welcome-footer', '/(auth)/welcome')}
                style={styles.logoutBtnTouch}
                accessibilityRole="button"
              >
                <View style={styles.loginFooterCard}>
                  <Ionicons name="log-in-outline" size={19} color="#1AD2F3" />
                  <Text style={styles.loginFooterText}>Hisobga kirish / Ro'yxatdan o'tish</Text>
                </View>
              </Pressable>
            )}

            <Text style={styles.legalFooterText}>
              KinoMedia Tv • Toshkent, O'zbekiston • Maxfiylik kelishuvi
            </Text>
          </View>
        </ScrollView>

        {/* =========================================================================
            BOTTOM SHEETS
           ========================================================================= */}
        <Modal
          visible={activeSheet !== null && activeSheet !== 'logout'}
          transparent={true}
          animationType="slide"
          onRequestClose={() => setActiveSheet(null)}
        >
          <View style={styles.modalBackdropBottom}>
            <Pressable
              style={StyleSheet.absoluteFill}
              onPress={() => setActiveSheet(null)}
              accessibilityLabel="Yopish"
            />
            <GlassSurface
              variant="sheet"
              radius={radii.sheet}
              style={styles.sheetContainerGlass}
              contentStyle={styles.sheetInnerPadding}
            >
              <View style={styles.sheetHandle} />

              {/* 0. EDIT PROFILE SHEET */}
              {activeSheet === 'edit' && (
                <View style={styles.sheetContentWrap}>
                  <View style={styles.sheetHeaderRow}>
                    <View style={styles.sheetHeaderTitles}>
                      <Text style={styles.sheetTitleText}>Profilni tahrirlash</Text>
                      <Text style={styles.sheetSubText}>
                        Ismingiz va avataringizni o'zgartiring
                      </Text>
                    </View>
                    <Pressable
                      onPress={() => setActiveSheet(null)}
                      style={styles.sheetCloseBtn}
                      accessibilityRole="button"
                    >
                      <Ionicons name="close" size={20} color="#FFFFFF" />
                    </Pressable>
                  </View>

                  <ScrollView
                    showsVerticalScrollIndicator={false}
                    style={styles.sheetScrollList}
                    contentContainerStyle={styles.sheetScrollListContent}
                  >
                    <Text style={styles.sheetSectionTitle}>ISMINGIZ</Text>
                    <TextInput
                      value={editName}
                      onChangeText={setEditName}
                      placeholder="Ismingizni kiriting"
                      placeholderTextColor="#64748B"
                      maxLength={32}
                      style={styles.editInput}
                    />

                    <Text style={styles.sheetSectionTitle}>AVATAR TANLANG</Text>
                    <View style={styles.avatarGrid}>
                      {AVATAR_PRESETS.map(preset => {
                        const isSelected = editAvatar === preset.id;
                        return (
                          <Pressable
                            key={preset.id}
                            onPress={() => {
                              safeHapticSelection();
                              setEditAvatar(preset.id);
                            }}
                            style={[
                              styles.avatarChoiceCard,
                              isSelected && styles.avatarChoiceCardActive,
                            ]}
                            accessibilityRole="button"
                            accessibilityLabel={preset.label}
                          >
                            <LinearGradient
                              colors={preset.colors}
                              start={{ x: 0, y: 0 }}
                              end={{ x: 1, y: 1 }}
                              style={styles.avatarChoiceOrb}
                            >
                              <Ionicons name={preset.icon} size={22} color="#FFFFFF" />
                            </LinearGradient>
                            <Text
                              style={[
                                styles.avatarChoiceLabel,
                                isSelected && styles.avatarChoiceLabelActive,
                              ]}
                            >
                              {preset.label}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </View>
                  </ScrollView>

                  <Pressable
                    onPress={handleSaveProfile}
                    style={styles.sheetPrimaryBtn}
                    accessibilityRole="button"
                  >
                    <Ionicons name="checkmark-done" size={17} color="#080C12" />
                    <Text style={styles.sheetPrimaryBtnText}>O'zgarishlarni saqlash</Text>
                  </Pressable>
                </View>
              )}

              {/* 1. WATCH HISTORY SHEET */}
              {activeSheet === 'history' && (
                <View style={styles.sheetContentWrap}>
                  <View style={styles.sheetHeaderRow}>
                    <View style={styles.sheetHeaderTitles}>
                      <Text style={styles.sheetTitleText}>Ko'rish tarixi</Text>
                      <Text style={styles.sheetSubText}>
                        {watchHistory.length > 0
                          ? `${watchHistory.length} ta film • ${watchDurationFormatted} tomosha`
                          : "Tomosha qilingan filmlar yo'q"}
                      </Text>
                    </View>
                    <Pressable
                      onPress={() => setActiveSheet(null)}
                      style={styles.sheetCloseBtn}
                      accessibilityRole="button"
                    >
                      <Ionicons name="close" size={20} color="#FFFFFF" />
                    </Pressable>
                  </View>

                  <ScrollView
                    showsVerticalScrollIndicator={false}
                    style={styles.sheetScrollList}
                    contentContainerStyle={styles.sheetScrollListContent}
                  >
                    {watchHistory.length === 0 ? (
                      <View style={styles.emptySheetBox}>
                        <Ionicons name="time-outline" size={42} color="rgba(255, 255, 255, 0.35)" />
                        <Text style={styles.emptySheetTitle}>Ko'rish tarixi bo'sh</Text>
                        <Text style={styles.emptySheetSub}>
                          Siz tomosha qilgan barcha filmlar va ko'rish vaqtingiz shu yerda avtomatik saqlanadi.
                        </Text>
                      </View>
                    ) : (
                      watchHistory.map(item => (
                        <View key={item.id} style={styles.mediaItemCard}>
                          <Image
                            source={item.image}
                            style={styles.mediaItemThumb}
                            contentFit="cover"
                          />
                          <View style={styles.mediaItemInfo}>
                            <Text style={styles.mediaItemTitle} numberOfLines={1}>
                              {item.title}
                            </Text>
                            <Text style={styles.mediaItemSub}>{item.timeText}</Text>
                            <View style={styles.mediaProgressBarTrack}>
                              <View
                                style={[
                                  styles.mediaProgressBarFill,
                                  { width: `${item.progressPercent}%` },
                                ]}
                              />
                            </View>
                          </View>
                          <Pressable
                            onPress={() => {
                              if (!canNavigate(`movie:${item.movieId}`, 500)) return;
                              safeHapticSelection();
                              setActiveSheet(null);
                              router.push(`/movie/${item.movieId}`);
                            }}
                            style={styles.mediaItemActionBtn}
                            accessibilityRole="button"
                            accessibilityLabel="Davom ettirish"
                          >
                            <Ionicons name="play" size={16} color="#080C12" />
                          </Pressable>
                        </View>
                      ))
                    )}
                  </ScrollView>

                  {watchHistory.length > 0 && (
                    <Pressable
                      onPress={handleClearHistory}
                      style={styles.sheetDangerBtn}
                      accessibilityRole="button"
                    >
                      <Ionicons name="trash-outline" size={16} color="#FFB4AB" />
                      <Text style={styles.sheetDangerBtnText}>Tarixni tozalash</Text>
                    </Pressable>
                  )}
                </View>
              )}

              {/* 2. OFFLINE DOWNLOADS SHEET */}
              {activeSheet === 'downloads' && (
                <View style={styles.sheetContentWrap}>
                  <View style={styles.sheetHeaderRow}>
                    <View style={styles.sheetHeaderTitles}>
                      <Text style={styles.sheetTitleText}>Oflayn yuklanmalar</Text>
                      <Text style={styles.sheetSubText}>
                        {downloadList.length > 0
                          ? `${downloadList.length} ta film • ${totalDownloadFormatted} band`
                          : "Oflayn yuklab olingan filmlar yo'q"}
                      </Text>
                    </View>
                    <Pressable
                      onPress={() => setActiveSheet(null)}
                      style={styles.sheetCloseBtn}
                      accessibilityRole="button"
                    >
                      <Ionicons name="close" size={20} color="#FFFFFF" />
                    </Pressable>
                  </View>

                  <ScrollView
                    showsVerticalScrollIndicator={false}
                    style={styles.sheetScrollList}
                    contentContainerStyle={styles.sheetScrollListContent}
                  >
                    {downloadList.length === 0 ? (
                      <View style={styles.emptySheetBox}>
                        <Ionicons
                          name="cloud-download-outline"
                          size={42}
                          color="rgba(255, 255, 255, 0.35)"
                        />
                        <Text style={styles.emptySheetTitle}>Yuklangan filmlar yo'q</Text>
                        <Text style={styles.emptySheetSub}>
                          Film sahifasida yuklab olish tugmasini bosib, filmlarni internetsiz tomosha qiling.
                        </Text>
                      </View>
                    ) : (
                      downloadList.map(item => (
                        <View key={item.id} style={styles.mediaItemCard}>
                          <Image
                            source={item.image}
                            style={styles.mediaItemThumb}
                            contentFit="cover"
                          />
                          <View style={styles.mediaItemInfo}>
                            <Text style={styles.mediaItemTitle} numberOfLines={1}>
                              {item.title}
                            </Text>
                            <View style={styles.mediaItemBadgesRow}>
                              <View style={styles.mediaItemPill}>
                                <Text style={styles.mediaItemPillText}>{item.quality}</Text>
                              </View>
                              <Text style={styles.mediaItemMetaText}>
                                {`${item.size} • ${item.duration}`}
                              </Text>
                            </View>
                          </View>
                          <View style={styles.mediaItemActionsRow}>
                            <Pressable
                              onPress={() => {
                                if (!canNavigate(`movie:${item.movieId}`, 500)) return;
                                safeHapticSelection();
                                setActiveSheet(null);
                                router.push(`/movie/${item.movieId}`);
                              }}
                              style={styles.mediaItemActionBtn}
                              accessibilityRole="button"
                              accessibilityLabel="Oflayn tomosha qilish"
                            >
                              <Ionicons name="play" size={16} color="#080C12" />
                            </Pressable>
                            <Pressable
                              onPress={() => handleRemoveDownload(item.id)}
                              style={styles.mediaItemDeleteBtn}
                              accessibilityRole="button"
                              accessibilityLabel="O'chirish"
                            >
                              <Ionicons name="trash-outline" size={16} color="#FFB4AB" />
                            </Pressable>
                          </View>
                        </View>
                      ))
                    )}
                  </ScrollView>

                  {downloadList.length > 0 && (
                    <Pressable
                      onPress={handleClearAllDownloads}
                      style={styles.sheetDangerBtn}
                      accessibilityRole="button"
                    >
                      <Ionicons name="trash-outline" size={16} color="#FFB4AB" />
                      <Text style={styles.sheetDangerBtnText}>
                        Barcha yuklanmalarni tozalash
                      </Text>
                    </Pressable>
                  )}
                </View>
              )}

              {/* 3. QUALITY SETTINGS SHEET (Persisted in Zustand) */}
              {activeSheet === 'quality' && (
                <View style={styles.sheetContentWrap}>
                  <View style={styles.sheetHeaderRow}>
                    <View style={styles.sheetHeaderTitles}>
                      <Text style={styles.sheetTitleText}>Video va audio sifati</Text>
                      <Text style={styles.sheetSubText}>
                        Tanlovlar avtomatik saqlanadi va pleyerda qo'llanadi
                      </Text>
                    </View>
                    <Pressable
                      onPress={() => setActiveSheet(null)}
                      style={styles.sheetCloseBtn}
                      accessibilityRole="button"
                    >
                      <Ionicons name="close" size={20} color="#FFFFFF" />
                    </Pressable>
                  </View>

                  <ScrollView
                    showsVerticalScrollIndicator={false}
                    style={styles.sheetScrollList}
                    contentContainerStyle={styles.sheetScrollListContent}
                  >
                    <Text style={styles.sheetSectionTitle}>VIDEO SIFATI</Text>
                    <View style={styles.optionsGroup}>
                      {(
                        [
                          { val: '4K HDR', label: '4K HDR (Ultra HD)', desc: 'Eng tiniq tasvir' },
                          { val: '1080p', label: '1080p Full HD', desc: 'Standart va yuqori tezlik' },
                          { val: '720p', label: '720p HD (Trafik tejash)', desc: 'Mobil internetni tejaydi' },
                          { val: 'Avtomatik', label: 'Avtomatik', desc: 'Tarmoq tezligiga moslashadi' },
                        ] as const
                      ).map(opt => (
                        <Pressable
                          key={opt.val}
                          onPress={() => {
                            safeHapticSelection();
                            updateSettings({
                              videoQuality: opt.val,
                              dataSaver: opt.val === '720p',
                            });
                          }}
                          style={[
                            styles.optionRow,
                            videoQuality === opt.val && styles.optionRowActive,
                          ]}
                          accessibilityRole="button"
                        >
                          <View style={styles.optionRowLeft}>
                            <Text
                              style={[
                                styles.optionTitle,
                                videoQuality === opt.val && styles.optionTitleActive,
                              ]}
                            >
                              {opt.label}
                            </Text>
                            <Text style={styles.optionDesc}>{opt.desc}</Text>
                          </View>
                          {videoQuality === opt.val ? (
                            <View style={styles.optionCheckCircle}>
                              <Ionicons name="checkmark" size={14} color="#080C12" />
                            </View>
                          ) : (
                            <View style={styles.optionRadioEmpty} />
                          )}
                        </Pressable>
                      ))}
                    </View>

                    <Text style={styles.sheetSectionTitle}>AUDIO FORMATI</Text>
                    <View style={styles.optionsGroup}>
                      {(
                        [
                          { val: 'Dolby Atmos', desc: '3D fazoviy kinoteatr tovushi' },
                          { val: '5.1 Surround', desc: "Ko'p kanalli toza akustika" },
                          { val: 'Stereo', desc: 'Oddiy quloqchinlar uchun' },
                        ] as const
                      ).map(opt => (
                        <Pressable
                          key={opt.val}
                          onPress={() => {
                            safeHapticSelection();
                            updateSettings({ audioFormat: opt.val });
                          }}
                          style={[
                            styles.optionRow,
                            audioFormat === opt.val && styles.optionRowActive,
                          ]}
                          accessibilityRole="button"
                        >
                          <View style={styles.optionRowLeft}>
                            <Text
                              style={[
                                styles.optionTitle,
                                audioFormat === opt.val && styles.optionTitleActive,
                              ]}
                            >
                              {opt.val}
                            </Text>
                            <Text style={styles.optionDesc}>{opt.desc}</Text>
                          </View>
                          {audioFormat === opt.val ? (
                            <View style={styles.optionCheckCircle}>
                              <Ionicons name="checkmark" size={14} color="#080C12" />
                            </View>
                          ) : (
                            <View style={styles.optionRadioEmpty} />
                          )}
                        </Pressable>
                      ))}
                    </View>

                    <Text style={styles.sheetSectionTitle}>KADR TEZLIGI (FPS)</Text>
                    <View style={styles.optionsGroup}>
                      {(
                        [
                          { val: '60 fps', label: '60 fps (Silliq harakat)', desc: 'Harakatli sahnalar uchun' },
                          { val: '24 fps', label: '24 fps (Klassik kino)', desc: 'Standart kino kadri' },
                        ] as const
                      ).map(opt => (
                        <Pressable
                          key={opt.val}
                          onPress={() => {
                            safeHapticSelection();
                            updateSettings({ frameRate: opt.val });
                          }}
                          style={[
                            styles.optionRow,
                            frameRate === opt.val && styles.optionRowActive,
                          ]}
                          accessibilityRole="button"
                        >
                          <View style={styles.optionRowLeft}>
                            <Text
                              style={[
                                styles.optionTitle,
                                frameRate === opt.val && styles.optionTitleActive,
                              ]}
                            >
                              {opt.label}
                            </Text>
                            <Text style={styles.optionDesc}>{opt.desc}</Text>
                          </View>
                          {frameRate === opt.val ? (
                            <View style={styles.optionCheckCircle}>
                              <Ionicons name="checkmark" size={14} color="#080C12" />
                            </View>
                          ) : (
                            <View style={styles.optionRadioEmpty} />
                          )}
                        </Pressable>
                      ))}
                    </View>
                  </ScrollView>

                  <Pressable
                    onPress={() => {
                      safeHapticNotification(NotificationFeedbackType.Success);
                      setActiveSheet(null);
                    }}
                    style={styles.sheetPrimaryBtn}
                    accessibilityRole="button"
                  >
                    <Ionicons name="checkmark-done" size={17} color="#080C12" />
                    <Text style={styles.sheetPrimaryBtnText}>Tayyor</Text>
                  </Pressable>
                </View>
              )}

              {/* 4. LANGUAGE & SUBTITLES SHEET (Persisted in Zustand + i18n) */}
              {activeSheet === 'language' && (
                <View style={styles.sheetContentWrap}>
                  <View style={styles.sheetHeaderRow}>
                    <View style={styles.sheetHeaderTitles}>
                      <Text style={styles.sheetTitleText}>Til va subtitr sozlamalari</Text>
                      <Text style={styles.sheetSubText}>
                        Ilova tili va standart subtitrlar darhol saqlanadi
                      </Text>
                    </View>
                    <Pressable
                      onPress={() => setActiveSheet(null)}
                      style={styles.sheetCloseBtn}
                      accessibilityRole="button"
                    >
                      <Ionicons name="close" size={20} color="#FFFFFF" />
                    </Pressable>
                  </View>

                  <ScrollView
                    showsVerticalScrollIndicator={false}
                    style={styles.sheetScrollList}
                    contentContainerStyle={styles.sheetScrollListContent}
                  >
                    <Text style={styles.sheetSectionTitle}>ILOVA TILI</Text>
                    <View style={styles.optionsGroup}>
                      {(
                        [
                          { val: 'uz', label: "O'zbekcha", desc: 'Asosiy interfeys va PRO dublyaj' },
                          { val: 'ru', label: 'Русский', desc: 'Русскоязычный интерфейс' },
                          { val: 'en', label: 'English', desc: 'Original English UI' },
                        ] as const
                      ).map(opt => (
                        <Pressable
                          key={opt.val}
                          onPress={() => {
                            safeHapticSelection();
                            updateSettings({ language: opt.val });
                          }}
                          style={[
                            styles.optionRow,
                            currentLang === opt.val && styles.optionRowActive,
                          ]}
                          accessibilityRole="button"
                        >
                          <View style={styles.optionRowLeft}>
                            <Text
                              style={[
                                styles.optionTitle,
                                currentLang === opt.val && styles.optionTitleActive,
                              ]}
                            >
                              {opt.label}
                            </Text>
                            <Text style={styles.optionDesc}>{opt.desc}</Text>
                          </View>
                          {currentLang === opt.val ? (
                            <View style={styles.optionCheckCircle}>
                              <Ionicons name="checkmark" size={14} color="#080C12" />
                            </View>
                          ) : (
                            <View style={styles.optionRadioEmpty} />
                          )}
                        </Pressable>
                      ))}
                    </View>

                    <Text style={styles.sheetSectionTitle}>STANDART SUBTITR</Text>
                    <View style={styles.optionsGroup}>
                      {(
                        [
                          { val: 'uz', label: "O'zbekcha", desc: "O'zbekcha matnli tarjima" },
                          { val: 'ru', label: 'Русский', desc: 'Русские субтитры' },
                          { val: 'en', label: 'English', desc: 'English subtitles' },
                          { val: 'off', label: "O'chirilgan", desc: 'Subtitrlarsiz tomosha' },
                        ] as const
                      ).map(opt => (
                        <Pressable
                          key={opt.val}
                          onPress={() => {
                            safeHapticSelection();
                            updateSettings({ defaultSubtitleLang: opt.val });
                          }}
                          style={[
                            styles.optionRow,
                            currentSubLang === opt.val && styles.optionRowActive,
                          ]}
                          accessibilityRole="button"
                        >
                          <View style={styles.optionRowLeft}>
                            <Text
                              style={[
                                styles.optionTitle,
                                currentSubLang === opt.val && styles.optionTitleActive,
                              ]}
                            >
                              {opt.label}
                            </Text>
                            <Text style={styles.optionDesc}>{opt.desc}</Text>
                          </View>
                          {currentSubLang === opt.val ? (
                            <View style={styles.optionCheckCircle}>
                              <Ionicons name="checkmark" size={14} color="#080C12" />
                            </View>
                          ) : (
                            <View style={styles.optionRadioEmpty} />
                          )}
                        </Pressable>
                      ))}
                    </View>

                    <Text style={styles.sheetSectionTitle}>SUBTITR O'LCHAMI</Text>
                    <View style={styles.optionsGroup}>
                      {(
                        [
                          { val: 'Kichik', desc: 'Ixcham va yengil shrift' },
                          { val: "O'rta", desc: 'Tavsiya etilgan standart' },
                          { val: 'Katta', desc: 'Uzoqdan oson o‘qiladigan' },
                        ] as const
                      ).map(opt => (
                        <Pressable
                          key={opt.val}
                          onPress={() => {
                            safeHapticSelection();
                            updateSettings({ subtitleSize: opt.val });
                          }}
                          style={[
                            styles.optionRow,
                            subtitleSize === opt.val && styles.optionRowActive,
                          ]}
                          accessibilityRole="button"
                        >
                          <View style={styles.optionRowLeft}>
                            <Text
                              style={[
                                styles.optionTitle,
                                subtitleSize === opt.val && styles.optionTitleActive,
                              ]}
                            >
                              {opt.val}
                            </Text>
                            <Text style={styles.optionDesc}>{opt.desc}</Text>
                          </View>
                          {subtitleSize === opt.val ? (
                            <View style={styles.optionCheckCircle}>
                              <Ionicons name="checkmark" size={14} color="#080C12" />
                            </View>
                          ) : (
                            <View style={styles.optionRadioEmpty} />
                          )}
                        </Pressable>
                      ))}
                    </View>
                  </ScrollView>

                  <Pressable
                    onPress={() => {
                      safeHapticNotification(NotificationFeedbackType.Success);
                      setActiveSheet(null);
                    }}
                    style={styles.sheetPrimaryBtn}
                    accessibilityRole="button"
                  >
                    <Ionicons name="checkmark-done" size={17} color="#080C12" />
                    <Text style={styles.sheetPrimaryBtnText}>Tayyor</Text>
                  </Pressable>
                </View>
              )}

              {/* 5. CONNECTED DEVICES SHEET (Real current device only) */}
              {activeSheet === 'devices' && (
                <View style={styles.sheetContentWrap}>
                  <View style={styles.sheetHeaderRow}>
                    <View style={styles.sheetHeaderTitles}>
                      <Text style={styles.sheetTitleText}>Ulangan qurilmalar</Text>
                      <Text style={styles.sheetSubText}>
                        Hozirgi faol seans ma'lumotlari
                      </Text>
                    </View>
                    <Pressable
                      onPress={() => setActiveSheet(null)}
                      style={styles.sheetCloseBtn}
                      accessibilityRole="button"
                    >
                      <Ionicons name="close" size={20} color="#FFFFFF" />
                    </Pressable>
                  </View>

                  <View style={styles.deviceItemCard}>
                    <View style={styles.deviceIconOrb}>
                      <Ionicons name={currentDevice.icon} size={20} color="#1AD2F3" />
                    </View>
                    <View style={styles.deviceInfoCol}>
                      <View style={styles.deviceNameRow}>
                        <Text style={styles.deviceNameText}>{currentDevice.name}</Text>
                        <View style={styles.currentDeviceBadge}>
                          <Text style={styles.currentDeviceBadgeText}>Joriy qurilma</Text>
                        </View>
                      </View>
                      <Text style={styles.deviceSubText}>{currentDevice.subtitle}</Text>
                    </View>
                  </View>

                  <Text style={styles.deviceFootnote}>
                    Boshqa qurilmalardan hisobingizga kirganingizda ular ham shu ro'yxatda ko'rinadi.
                  </Text>
                </View>
              )}
            </GlassSurface>
          </View>
        </Modal>

        {/* LOGOUT CONFIRMATION MODAL */}
        <Modal
          visible={activeSheet === 'logout'}
          transparent={true}
          animationType="fade"
          onRequestClose={() => setActiveSheet(null)}
        >
          <View style={styles.modalBackdropCenter}>
            <Pressable
              style={StyleSheet.absoluteFill}
              onPress={() => setActiveSheet(null)}
            />
            <GlassSurface
              variant="sheet"
              radius={radii.card}
              style={styles.logoutModalCard}
              contentStyle={styles.logoutModalInner}
            >
              <View style={styles.logoutModalIconOrb}>
                <Ionicons name="log-out-outline" size={28} color="#FFB4AB" />
              </View>
              <Text style={styles.logoutModalTitle}>Akkauntdan xavfsiz chiqish</Text>
              <Text style={styles.logoutModalDesc}>
                Haqiqatan ham hisobingizdan chiqmoqchimisiz? Oflayn yuklanmalar va sozlamalar qurilmada saqlanib qoladi.
              </Text>
              <View style={styles.logoutModalActionsRow}>
                <Pressable
                  onPress={() => {
                    safeHapticSelection();
                    setActiveSheet(null);
                  }}
                  style={styles.logoutCancelBtn}
                  accessibilityRole="button"
                >
                  <Text style={styles.logoutCancelBtnText}>Bekor qilish</Text>
                </Pressable>
                <Pressable
                  onPress={handlePerformLogout}
                  style={styles.logoutConfirmBtn}
                  accessibilityRole="button"
                >
                  <Ionicons name="log-out" size={16} color="#FFFFFF" />
                  <Text style={styles.logoutConfirmBtnText}>Chiqish</Text>
                </Pressable>
              </View>
            </GlassSurface>
          </View>
        </Modal>
      </View>
    </LiquidWallpaper>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    width: '100%',
    zIndex: 40,
    backgroundColor: '#080C12',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.08)',
  },
  headerInner: {
    height: 56,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerSwitchBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: 'rgba(26, 210, 243, 0.10)',
    borderWidth: 1,
    borderColor: 'rgba(26, 210, 243, 0.28)',
  },
  headerSwitchText: {
    color: '#E2E8F0',
    fontSize: 12,
    fontWeight: '700',
  },
  headerCountBadge: {
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#1AD2F3',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  headerCountText: {
    color: '#080C12',
    fontSize: 10,
    fontWeight: '800',
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    gap: 16,
  },
  pressedScale: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },

  // Hero Profile Card
  heroGlassCard: {
    width: '100%',
  },
  heroCardContent: {
    padding: 16,
    gap: 14,
  },
  heroProfileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  avatarWrap: {
    position: 'relative',
    width: 64,
    height: 64,
  },
  avatarImage: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 2,
    borderColor: 'rgba(26, 210, 243, 0.55)',
  },
  avatarPresetOrb: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.20)',
  },
  avatarEditBadge: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#1AD2F3',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#131922',
  },
  heroInfoCol: {
    flex: 1,
    gap: 3,
  },
  userNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  userNameText: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: '800',
    letterSpacing: -0.2,
    flexShrink: 1,
  },
  userHandleText: {
    color: '#94A3B8',
    fontSize: 12.5,
    fontWeight: '500',
  },
  rankRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  rankPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 3.5,
    borderRadius: 999,
    backgroundColor: 'rgba(26, 210, 243, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(26, 210, 243, 0.25)',
  },
  rankPillText: {
    color: '#E2E8F0',
    fontSize: 11,
    fontWeight: '700',
  },
  kidsPill: {
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 185, 95, 0.18)',
    borderWidth: 1,
    borderColor: 'rgba(255, 185, 95, 0.40)',
  },
  kidsPillText: {
    color: '#FFB95F',
    fontSize: 10,
    fontWeight: '800',
  },
  editIconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.10)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Guest Login Strip
  guestLoginRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: 'rgba(26, 210, 243, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(26, 210, 243, 0.22)',
  },
  guestLoginLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  guestLoginText: {
    color: '#E2E8F0',
    fontSize: 13,
    fontWeight: '700',
  },

  // PRO Subscription Sub-Card
  proSubCard: {
    borderRadius: 14,
    padding: 13,
    backgroundColor: '#0E141D',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    gap: 12,
  },
  proSubCardActive: {
    borderColor: 'rgba(255, 185, 95, 0.28)',
  },
  proSubCardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  proInfoLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  proStarOrb: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: 'rgba(26, 210, 243, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  proStarOrbActive: {
    backgroundColor: 'rgba(255, 185, 95, 0.14)',
  },
  proTextCol: {
    flex: 1,
    gap: 2,
  },
  proBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  proTitleText: {
    color: '#FFFFFF',
    fontSize: 14.5,
    fontWeight: '800',
  },
  proTag: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 5,
  },
  proTagActive: {
    backgroundColor: 'rgba(255, 185, 95, 0.18)',
  },
  proTagFree: {
    backgroundColor: 'rgba(148, 163, 184, 0.18)',
  },
  proTagText: {
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  proTagTextActive: {
    color: '#FFB95F',
  },
  proTagTextFree: {
    color: '#94A3B8',
  },
  proExpiryText: {
    color: '#94A3B8',
    fontSize: 12,
  },
  daysLeftPill: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 185, 95, 0.14)',
  },
  daysLeftText: {
    color: '#FFB95F',
    fontSize: 11.5,
    fontWeight: '800',
  },
  proCtaBtn: {
    height: 42,
    borderRadius: 12,
    backgroundColor: '#1AD2F3',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  proCtaText: {
    color: '#080C12',
    fontSize: 13.5,
    fontWeight: '800',
  },

  // Stats Triplet
  statsTripletRow: {
    flexDirection: 'row',
    gap: 10,
  },
  statColCardTouch: {
    flex: 1,
  },
  statColCard: {
    width: '100%',
  },
  statColInner: {
    paddingVertical: 14,
    paddingHorizontal: 8,
    alignItems: 'center',
    gap: 5,
  },
  statIconOrb: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  statNumberText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
  },
  statLabelText: {
    color: '#94A3B8',
    fontSize: 11.5,
    fontWeight: '600',
    textAlign: 'center',
  },

  // Quick Feature Cards
  sectionBlock: {
    gap: 10,
  },
  sectionHeaderTitle: {
    color: '#64748B',
    fontSize: 11.5,
    fontWeight: '800',
    letterSpacing: 1.1,
    paddingHorizontal: 4,
  },
  quickGridRow: {
    flexDirection: 'row',
    gap: 10,
  },
  quickCardTouch: {
    flex: 1,
  },
  quickCard: {
    width: '100%',
  },
  quickCardInner: {
    padding: 14,
    gap: 6,
  },
  quickIconOrb: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  quickIconCyan: {
    backgroundColor: 'rgba(26, 210, 243, 0.14)',
  },
  quickIconGold: {
    backgroundColor: 'rgba(255, 185, 95, 0.14)',
  },
  quickCardTitle: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  quickCardSub: {
    color: '#94A3B8',
    fontSize: 11.5,
    lineHeight: 16,
  },

  // Offline Storage Card (conditional)
  storageGlassCard: {
    width: '100%',
  },
  storageCardContent: {
    padding: 14,
    gap: 12,
  },
  storageTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  storageInfoLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  storageIconOrb: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: 'rgba(26, 210, 243, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  storageTitleText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  storageSubtitleText: {
    color: '#94A3B8',
    fontSize: 12,
  },
  manageBtnTouch: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: 'rgba(26, 210, 243, 0.12)',
  },
  manageBtnText: {
    color: '#1AD2F3',
    fontSize: 12,
    fontWeight: '700',
  },
  storageBarWrap: {
    gap: 6,
  },
  storageBarTrack: {
    height: 7,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    overflow: 'hidden',
  },
  storageBarSegment: {
    height: '100%',
    borderRadius: 999,
  },
  storageLegendRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  storageLegendLabel: {
    color: '#CBD5E1',
    fontSize: 11.5,
    fontWeight: '600',
  },
  storageLegendTotal: {
    color: '#64748B',
    fontSize: 11.5,
  },

  // Settings Groups
  groupGlassCard: {
    width: '100%',
  },
  groupCardInner: {
    paddingVertical: 4,
  },
  menuRowItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 13,
    gap: 12,
  },
  menuRowLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  rowIconOrb: {
    width: 36,
    height: 36,
    borderRadius: 11,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowTextCol: {
    flex: 1,
    gap: 2,
  },
  rowTitleText: {
    color: '#FFFFFF',
    fontSize: 14.5,
    fontWeight: '700',
  },
  rowSubText: {
    color: '#94A3B8',
    fontSize: 12,
  },
  rowDivider: {
    height: 1,
    marginLeft: 62,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
  },
  titleBadgeInline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  onlineBadge: {
    paddingHorizontal: 6,
    paddingVertical: 1.5,
    borderRadius: 5,
    backgroundColor: 'rgba(34, 197, 94, 0.16)',
  },
  onlineBadgeText: {
    color: '#4ADE80',
    fontSize: 9.5,
    fontWeight: '800',
  },
  updatedPill: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: 'rgba(26, 210, 243, 0.12)',
  },
  updatedPillText: {
    color: '#1AD2F3',
    fontSize: 11,
    fontWeight: '700',
  },

  // Footer
  logoutWrapper: {
    gap: 14,
    marginTop: 4,
  },
  logoutBtnTouch: {
    width: '100%',
  },
  logoutGlassCard: {
    height: 48,
    borderRadius: 14,
    backgroundColor: 'rgba(239, 68, 68, 0.10)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.25)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  logoutBtnText: {
    color: '#FFB4AB',
    fontSize: 14,
    fontWeight: '700',
  },
  loginFooterCard: {
    height: 48,
    borderRadius: 14,
    backgroundColor: 'rgba(26, 210, 243, 0.10)',
    borderWidth: 1,
    borderColor: 'rgba(26, 210, 243, 0.28)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  loginFooterText: {
    color: '#1AD2F3',
    fontSize: 14,
    fontWeight: '700',
  },
  legalFooterText: {
    color: '#475569',
    fontSize: 11.5,
    textAlign: 'center',
  },

  // Modals & Bottom Sheets
  modalBackdropBottom: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.72)',
    justifyContent: 'flex-end',
  },
  sheetContainerGlass: {
    width: '100%',
    maxHeight: '84%',
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
  },
  sheetInnerPadding: {
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 24,
  },
  sheetHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    alignSelf: 'center',
    marginBottom: 14,
  },
  sheetContentWrap: {
    gap: 14,
  },
  sheetHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  sheetHeaderTitles: {
    flex: 1,
    gap: 3,
  },
  sheetTitleText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
  },
  sheetSubText: {
    color: '#94A3B8',
    fontSize: 12.5,
  },
  sheetCloseBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetScrollList: {
    maxHeight: 380,
  },
  sheetScrollListContent: {
    gap: 10,
    paddingBottom: 8,
  },
  sheetSectionTitle: {
    color: '#64748B',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
    marginTop: 6,
  },

  // Edit Profile Controls
  editInput: {
    height: 46,
    borderRadius: 12,
    paddingHorizontal: 14,
    backgroundColor: '#0E141D',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
  avatarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  avatarChoiceCard: {
    width: '22.5%',
    minWidth: 70,
    paddingVertical: 10,
    borderRadius: 14,
    backgroundColor: '#0E141D',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    alignItems: 'center',
    gap: 6,
  },
  avatarChoiceCardActive: {
    borderColor: '#1AD2F3',
    backgroundColor: 'rgba(26, 210, 243, 0.12)',
  },
  avatarChoiceOrb: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarChoiceLabel: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '600',
  },
  avatarChoiceLabelActive: {
    color: '#1AD2F3',
    fontWeight: '700',
  },

  // Sheet Options
  optionsGroup: {
    gap: 8,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 13,
    borderRadius: 13,
    backgroundColor: '#0E141D',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.07)',
  },
  optionRowActive: {
    borderColor: 'rgba(26, 210, 243, 0.50)',
    backgroundColor: 'rgba(26, 210, 243, 0.09)',
  },
  optionRowLeft: {
    flex: 1,
    gap: 2,
    paddingRight: 10,
  },
  optionTitle: {
    color: '#E2E8F0',
    fontSize: 14,
    fontWeight: '700',
  },
  optionTitleActive: {
    color: '#1AD2F3',
  },
  optionDesc: {
    color: '#64748B',
    fontSize: 12,
  },
  optionCheckCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#1AD2F3',
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionRadioEmpty: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.22)',
  },

  // Media Lists (History / Downloads)
  emptySheetBox: {
    alignItems: 'center',
    paddingVertical: 32,
    paddingHorizontal: 16,
    gap: 8,
  },
  emptySheetTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  emptySheetSub: {
    color: '#94A3B8',
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 19,
  },
  mediaItemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 10,
    borderRadius: 14,
    backgroundColor: '#0E141D',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.07)',
  },
  mediaItemThumb: {
    width: 52,
    height: 70,
    borderRadius: 10,
    backgroundColor: '#131922',
  },
  mediaItemInfo: {
    flex: 1,
    gap: 5,
  },
  mediaItemTitle: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  mediaItemSub: {
    color: '#94A3B8',
    fontSize: 12,
  },
  mediaProgressBarTrack: {
    height: 4,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    overflow: 'hidden',
  },
  mediaProgressBarFill: {
    height: '100%',
    backgroundColor: '#1AD2F3',
  },
  mediaItemBadgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  mediaItemPill: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 5,
    backgroundColor: 'rgba(26, 210, 243, 0.14)',
  },
  mediaItemPillText: {
    color: '#1AD2F3',
    fontSize: 10,
    fontWeight: '800',
  },
  mediaItemMetaText: {
    color: '#94A3B8',
    fontSize: 12,
  },
  mediaItemActionsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  mediaItemActionBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#1AD2F3',
    alignItems: 'center',
    justifyContent: 'center',
  },
  mediaItemDeleteBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(239, 68, 68, 0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Devices
  deviceItemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 13,
    borderRadius: 14,
    backgroundColor: '#0E141D',
    borderWidth: 1,
    borderColor: 'rgba(26, 210, 243, 0.25)',
  },
  deviceIconOrb: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(26, 210, 243, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  deviceInfoCol: {
    flex: 1,
    gap: 3,
  },
  deviceNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  deviceNameText: {
    color: '#FFFFFF',
    fontSize: 14.5,
    fontWeight: '700',
  },
  currentDeviceBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 999,
    backgroundColor: 'rgba(34, 197, 94, 0.16)',
  },
  currentDeviceBadgeText: {
    color: '#4ADE80',
    fontSize: 10,
    fontWeight: '800',
  },
  deviceSubText: {
    color: '#94A3B8',
    fontSize: 12,
  },
  deviceFootnote: {
    color: '#64748B',
    fontSize: 12,
    lineHeight: 18,
  },

  // Sheet Action Buttons
  sheetPrimaryBtn: {
    height: 46,
    borderRadius: 13,
    backgroundColor: '#1AD2F3',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  sheetPrimaryBtnText: {
    color: '#080C12',
    fontSize: 14.5,
    fontWeight: '800',
  },
  sheetDangerBtn: {
    height: 44,
    borderRadius: 12,
    backgroundColor: 'rgba(239, 68, 68, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.25)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  sheetDangerBtnText: {
    color: '#FFB4AB',
    fontSize: 13.5,
    fontWeight: '700',
  },

  // Logout Center Modal
  modalBackdropCenter: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.74)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  logoutModalCard: {
    width: '100%',
    maxWidth: 360,
  },
  logoutModalInner: {
    padding: 22,
    alignItems: 'center',
    gap: 12,
  },
  logoutModalIconOrb: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(239, 68, 68, 0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoutModalTitle: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '800',
    textAlign: 'center',
  },
  logoutModalDesc: {
    color: '#94A3B8',
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
  },
  logoutModalActionsRow: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
    marginTop: 6,
  },
  logoutCancelBtn: {
    flex: 1,
    height: 44,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoutCancelBtnText: {
    color: '#E2E8F0',
    fontSize: 13.5,
    fontWeight: '700',
  },
  logoutConfirmBtn: {
    flex: 1,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#DC2626',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  logoutConfirmBtnText: {
    color: '#FFFFFF',
    fontSize: 13.5,
    fontWeight: '800',
  },
});
