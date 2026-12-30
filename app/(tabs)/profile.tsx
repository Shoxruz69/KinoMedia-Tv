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
import { AppGradientBackground } from '../../src/ui/AppGradientBackground';
import { localArt } from '../../assets/art';
import { getCatalogMovie } from '../../src/data/kadrCatalog';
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
  { id: 'avatar:cinema', label: 'Kino', icon: 'film', colors: ['#85CED1', '#3B8E93'] },
  { id: 'avatar:star', label: 'Yulduz', icon: 'sparkles', colors: ['#F5B041', '#B45309'] },
  { id: 'avatar:rocket', label: 'Kosmos', icon: 'rocket', colors: ['#6B1F2E', '#3D1019'] },
  { id: 'avatar:flame', label: 'Olov', icon: 'flame', colors: ['#FB7185', '#9F1239'] },
  { id: 'avatar:planet', label: 'Sayyora', icon: 'planet', colors: ['#2DD4BF', '#0F766E'] },
  { id: 'avatar:crown', label: 'VIP', icon: 'ribbon', colors: ['#F5B041', '#92400E'] },
  { id: 'avatar:heart', label: 'Sevimli', icon: 'heart', colors: ['#E11D48', '#881337'] },
  { id: 'avatar:game', label: 'Geymer', icon: 'game-controller', colors: ['#85CED1', '#541622'] },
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

  // Persisted settings
  const videoQuality: VideoQualitySetting =
    settings.videoQuality || (settings.dataSaver ? '720p' : '1080p');
  const audioFormat: AudioFormatSetting = settings.audioFormat || 'Dolby Atmos';
  const frameRate: FrameRateSetting = settings.frameRate || '60 fps';
  const subtitleSize: SubtitleSizeSetting = settings.subtitleSize || "O'rta";
  const currentLang = settings.language || 'uz';
  const currentSubLang = settings.defaultSubtitleLang || 'uz';

  // Real identity
  const isLoggedIn = Boolean(user);
  const displayName =
    activeProfile?.name?.trim() ||
    user?.telegramUsername ||
    (isLoggedIn ? 'Foydalanuvchi' : 'Mehmon');

  const accountSubtitle = isLoggedIn
    ? user?.phone || (user?.telegramUsername ? `@${user.telegramUsername}` : 'KinoMedia hisobi')
    : 'Mehmon rejimi • Hisobga kirilmagan';

  const avatarUri =
    activeProfile?.avatar && activeProfile.avatar.startsWith('http')
      ? activeProfile.avatar
      : null;
  const activePreset = getAvatarPreset(activeProfile?.avatar);

  // Real user stats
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
    <AppGradientBackground style={[styles.container, { paddingTop: insets.top }]}>
      {/* 1. Minimal Centered Editorial Header */}
      <View style={styles.header}>
        <KinoMediaLogo size={32} />
      </View>

      {/* 2. Scrollable Content */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 114 },
        ]}
      >
        {/* A. Open Editorial Profile Identity Block */}
        <View style={styles.identityBlock}>
          <Pressable
            onPress={openEditProfile}
            style={styles.avatarWrap}
            accessibilityRole="button"
            accessibilityLabel="Avatarni tahrirlash"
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
                <Ionicons name={activePreset.icon} size={30} color="#F6EFE4" />
              </LinearGradient>
            )}
            <View style={styles.avatarEditBadge}>
              <Ionicons name="pencil" size={11} color="#240B11" />
            </View>
          </Pressable>

          <View style={styles.identityInfo}>
            <View style={styles.nameRow}>
              <Text style={styles.displayName} numberOfLines={1}>
                {displayName}
              </Text>
              {subscription.isPremium && (
                <Ionicons name="checkmark-circle" size={18} color="#85CED1" />
              )}
            </View>
            <Text style={styles.accountSub} numberOfLines={1}>
              {accountSubtitle}
            </Text>
            <View style={styles.rankChip}>
              <Ionicons name="ribbon-outline" size={12} color="#85CED1" />
              <Text style={styles.rankChipText}>{viewerRank.title}</Text>
            </View>
          </View>

          <Pressable
            onPress={openEditProfile}
            style={({ pressed }) => [styles.editPillBtn, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel="Profilni tahrirlash"
          >
            <Ionicons name="create-outline" size={15} color="#85CED1" />
            <Text style={styles.editPillText}>Tahrir</Text>
          </Pressable>
        </View>

        {/* Optional Guest Sign-in Prompt */}
        {!isLoggedIn && (
          <View style={styles.guestBanner}>
            <View style={styles.guestBannerLeft}>
              <View style={styles.guestIconWrap}>
                <Ionicons name="person-add-outline" size={17} color="#F6EFE4" />
              </View>
              <View style={styles.flexOne}>
                <Text style={styles.guestBannerTitle}>Hisobingizga kiring</Text>
                <Text style={styles.guestBannerSub}>
                  Sevimlilar va tomosha tarixini saqlab qoling
                </Text>
              </View>
            </View>
            <Pressable
              onPress={() => handleOpenRoute('route:welcome', '/(auth)/welcome')}
              style={({ pressed }) => [styles.guestSignBtn, pressed && styles.pressed]}
              accessibilityRole="button"
            >
              <Text style={styles.guestSignBtnText}>Kirish</Text>
            </Pressable>
          </View>
        )}

        {/* B. Unified Burgundy 3-Column Activity Dock */}
        <View style={styles.statsDock}>
          <Pressable
            onPress={() => {
              safeHapticSelection();
              setActiveSheet('history');
            }}
            style={({ pressed }) => [styles.statSegment, pressed && styles.pressedLight]}
            accessibilityRole="button"
            accessibilityLabel={`Tomosha vaqti: ${watchDurationFormatted}`}
          >
            <Ionicons name="time-outline" size={18} color="#85CED1" />
            <Text style={styles.statValue}>{watchDurationFormatted}</Text>
            <Text style={styles.statLabel}>Tomosha</Text>
          </Pressable>

          <View style={styles.statVerticalDivider} />

          <Pressable
            onPress={() => handleOpenRoute('tab:favorites', '/(tabs)/favorites')}
            style={({ pressed }) => [styles.statSegment, pressed && styles.pressedLight]}
            accessibilityRole="button"
            accessibilityLabel={`Sevimlilar: ${favoritesCount} ta`}
          >
            <Ionicons name="heart" size={18} color="#FF7597" />
            <Text style={styles.statValue}>{`${favoritesCount} ta`}</Text>
            <Text style={styles.statLabel}>Sevimlilar</Text>
          </Pressable>

          <View style={styles.statVerticalDivider} />

          <Pressable
            onPress={() => {
              safeHapticSelection();
              setActiveSheet('downloads');
            }}
            style={({ pressed }) => [styles.statSegment, pressed && styles.pressedLight]}
            accessibilityRole="button"
            accessibilityLabel={`Oflayn xotira: ${totalDownloadFormatted}`}
          >
            <Ionicons name="cloud-done-outline" size={18} color="#F5B041" />
            <Text style={styles.statValue}>{totalDownloadFormatted}</Text>
            <Text style={styles.statLabel}>Oflayn</Text>
          </Pressable>
        </View>

        {/* C. Sleek PRO Membership Pass */}
        <View style={styles.proPassCard}>
          <View style={styles.proPassLeft}>
            <View
              style={[
                styles.proPassIconOrb,
                subscription.isPremium && styles.proPassIconOrbGold,
              ]}
            >
              <Ionicons
                name={subscription.isPremium ? 'star' : 'sparkles'}
                size={18}
                color={subscription.isPremium ? '#F5B041' : '#85CED1'}
              />
            </View>
            <View style={styles.flexOne}>
              <View style={styles.proPassTitleRow}>
                <Text style={styles.proPassTitle}>{subscription.title}</Text>
                <View
                  style={[
                    styles.proStatusPill,
                    subscription.isPremium ? styles.proStatusGold : styles.proStatusMuted,
                  ]}
                >
                  <Text
                    style={[
                      styles.proStatusText,
                      subscription.isPremium
                        ? styles.proStatusTextGold
                        : styles.proStatusTextMuted,
                    ]}
                  >
                    {subscription.daysLeftLabel || subscription.badgeText}
                  </Text>
                </View>
              </View>
              <Text style={styles.proPassSub} numberOfLines={2}>
                {subscription.subtitle}
              </Text>
            </View>
          </View>

          <Pressable
            onPress={() => handleOpenRoute('route:plans', '/plans')}
            style={({ pressed }) => [styles.proPassCta, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel={
              subscription.isPremium ? "PRO'ni boshqarish" : "PRO'ga o'tish"
            }
          >
            <Text style={styles.proPassCtaText}>
              {subscription.isPremium ? 'Boshqarish' : "PRO'ga o'tish"}
            </Text>
            <Ionicons name="arrow-forward" size={14} color="#240B11" />
          </Pressable>
        </View>

        {/* Conditional Offline Downloads Bar (visible only when user has downloads) */}
        {downloadList.length > 0 && (
          <View style={styles.ivoryCard}>
            <View style={styles.storageHeaderRow}>
              <View style={styles.rowLeft}>
                <View style={styles.ivoryIconBadge}>
                  <Ionicons name="folder-outline" size={17} color="#85CED1" />
                </View>
                <View style={styles.flexOne}>
                  <Text style={styles.ivoryRowTitle}>Oflayn yuklanmalar</Text>
                  <Text style={styles.ivoryRowSub} numberOfLines={1}>
                    {`${downloadList.length} ta film • ${totalDownloadFormatted}`}
                  </Text>
                </View>
              </View>
              <Pressable
                onPress={() => {
                  safeHapticSelection();
                  setActiveSheet('downloads');
                }}
                style={styles.manageChip}
                accessibilityRole="button"
              >
                <Text style={styles.manageChipText}>Boshqarish</Text>
              </Pressable>
            </View>

            <View style={styles.storageTrack}>
              <View style={[styles.storageFill, { width: `${storagePercent}%` }]} />
            </View>
          </View>
        )}

        {/* D. Group 1: TOMOSHA VA SOZLAMALAR (Clean Warm Ivory Card) */}
        <View style={styles.sectionBlock}>
          <Text style={styles.sectionLabel}>TOMOSHA VA SOZLAMALAR</Text>
          <View style={styles.ivoryGroupCard}>
            {/* Watch History */}
            <Pressable
              onPress={() => {
                safeHapticSelection();
                setActiveSheet('history');
              }}
              style={({ pressed }) => [styles.ivoryMenuRow, pressed && styles.ivoryRowPressed]}
              accessibilityRole="button"
            >
              <View style={styles.rowLeft}>
                <View style={styles.ivoryIconBadge}>
                  <Ionicons name="play-circle-outline" size={18} color="#85CED1" />
                </View>
                <View style={styles.flexOne}>
                  <Text style={styles.ivoryRowTitle}>Ko'rish tarixi</Text>
                  <Text style={styles.ivoryRowSub} numberOfLines={1}>
                    {watchHistory.length > 0
                      ? `Oxirgi: ${watchHistory[0]?.title}`
                      : 'Hali tomosha qilinmagan'}
                  </Text>
                </View>
              </View>
              <Ionicons name="chevron-forward" size={16} color="rgba(216, 212, 204, 0.72)" />
            </Pressable>

            <View style={styles.ivoryDivider} />

            {/* Video & Audio Quality */}
            <Pressable
              onPress={() => {
                safeHapticSelection();
                setActiveSheet('quality');
              }}
              style={({ pressed }) => [styles.ivoryMenuRow, pressed && styles.ivoryRowPressed]}
              accessibilityRole="button"
            >
              <View style={styles.rowLeft}>
                <View style={styles.ivoryIconBadge}>
                  <Ionicons name="options-outline" size={18} color="#85CED1" />
                </View>
                <View style={styles.flexOne}>
                  <Text style={styles.ivoryRowTitle}>Video va audio sifati</Text>
                  <Text style={styles.ivoryRowSub} numberOfLines={1}>
                    {`${videoQuality} • ${audioFormat} • ${frameRate}`}
                  </Text>
                </View>
              </View>
              <Ionicons name="chevron-forward" size={16} color="rgba(216, 212, 204, 0.72)" />
            </Pressable>

            <View style={styles.ivoryDivider} />

            {/* Language & Subtitles */}
            <Pressable
              onPress={() => {
                safeHapticSelection();
                setActiveSheet('language');
              }}
              style={({ pressed }) => [styles.ivoryMenuRow, pressed && styles.ivoryRowPressed]}
              accessibilityRole="button"
            >
              <View style={styles.rowLeft}>
                <View style={styles.ivoryIconBadge}>
                  <Ionicons name="language-outline" size={18} color="#85CED1" />
                </View>
                <View style={styles.flexOne}>
                  <Text style={styles.ivoryRowTitle}>Til va subtitrlar</Text>
                  <Text style={styles.ivoryRowSub} numberOfLines={1}>
                    {`${LANG_LABELS[currentLang]} • Subtitr: ${SUB_LABELS[currentSubLang]} (${subtitleSize})`}
                  </Text>
                </View>
              </View>
              <Ionicons name="chevron-forward" size={16} color="rgba(216, 212, 204, 0.72)" />
            </Pressable>

            <View style={styles.ivoryDivider} />

            {/* Autoplay Next */}
            <View style={styles.ivoryMenuRow}>
              <View style={styles.rowLeft}>
                <View style={styles.ivoryIconBadge}>
                  <Ionicons name="play-skip-forward-outline" size={17} color="#85CED1" />
                </View>
                <View style={styles.flexOne}>
                  <Text style={styles.ivoryRowTitle}>Keyingi qismni avto-ijro</Text>
                  <Text style={styles.ivoryRowSub}>
                    Qism tugagach keyingisini boshlash
                  </Text>
                </View>
              </View>
              <Switch
                value={settings.autoplayNext}
                onValueChange={val => {
                  safeHapticSelection();
                  updateSettings({ autoplayNext: val });
                }}
                trackColor={{ false: '#541622', true: 'rgba(133, 206, 209, 0.55)' }}
                thumbColor={settings.autoplayNext ? '#85CED1' : '#D8D4CC'}
              />
            </View>

            <View style={styles.ivoryDivider} />

            {/* Notifications */}
            <View style={styles.ivoryMenuRow}>
              <View style={styles.rowLeft}>
                <View style={styles.ivoryIconBadge}>
                  <Ionicons name="notifications-outline" size={18} color="#85CED1" />
                </View>
                <View style={styles.flexOne}>
                  <Text style={styles.ivoryRowTitle}>Bildirishnomalar</Text>
                  <Text style={styles.ivoryRowSub}>Premyeralar va yangiliklar</Text>
                </View>
              </View>
              <Switch
                value={settings.notificationsEnabled}
                onValueChange={val => {
                  safeHapticSelection();
                  updateSettings({ notificationsEnabled: val });
                }}
                trackColor={{ false: '#541622', true: 'rgba(133, 206, 209, 0.55)' }}
                thumbColor={settings.notificationsEnabled ? '#85CED1' : '#D8D4CC'}
              />
            </View>
          </View>
        </View>

        {/* E. Group 2: ILOVA VA YORDAM */}
        <View style={styles.sectionBlock}>
          <Text style={styles.sectionLabel}>ILOVA VA YORDAM</Text>
          <View style={styles.ivoryGroupCard}>
            {/* Connected Devices */}
            <Pressable
              onPress={() => {
                safeHapticSelection();
                setActiveSheet('devices');
              }}
              style={({ pressed }) => [styles.ivoryMenuRow, pressed && styles.ivoryRowPressed]}
              accessibilityRole="button"
            >
              <View style={styles.rowLeft}>
                <View style={styles.ivoryIconBadge}>
                  <Ionicons name={currentDevice.icon} size={18} color="#85CED1" />
                </View>
                <View style={styles.flexOne}>
                  <Text style={styles.ivoryRowTitle}>Ulangan qurilmalar</Text>
                  <Text style={styles.ivoryRowSub} numberOfLines={1}>
                    {`Faol seans: ${currentDevice.name}`}
                  </Text>
                </View>
              </View>
              <Ionicons name="chevron-forward" size={16} color="rgba(216, 212, 204, 0.72)" />
            </Pressable>

            <View style={styles.ivoryDivider} />

            {/* Support */}
            <Pressable
              onPress={() => {
                safeHapticSelection();
                void handleSupportOpen();
              }}
              style={({ pressed }) => [styles.ivoryMenuRow, pressed && styles.ivoryRowPressed]}
              accessibilityRole="button"
            >
              <View style={styles.rowLeft}>
                <View style={styles.ivoryIconBadge}>
                  <Ionicons name="headset-outline" size={18} color="#85CED1" />
                </View>
                <View style={styles.flexOne}>
                  <View style={styles.inlineRow}>
                    <Text style={styles.ivoryRowTitle}>24/7 Qo'llab-quvvatlash</Text>
                    <View style={styles.onlineChip}>
                      <Text style={styles.onlineChipText}>ONLINE</Text>
                    </View>
                  </View>
                  <Text style={styles.ivoryRowSub}>Telegram: @kinomedia_support_bot</Text>
                </View>
              </View>
              <Ionicons name="open-outline" size={16} color="rgba(216, 212, 204, 0.72)" />
            </Pressable>

            <View style={styles.ivoryDivider} />

            {/* Version */}
            <View style={styles.ivoryMenuRow}>
              <View style={styles.rowLeft}>
                <View style={styles.ivoryIconBadge}>
                  <Ionicons name="information-circle-outline" size={18} color="#85CED1" />
                </View>
                <View style={styles.flexOne}>
                  <Text style={styles.ivoryRowTitle}>KinoMedia Tv versiyasi</Text>
                  <Text style={styles.ivoryRowSub}>v4.2.0 • Editorial Edition</Text>
                </View>
              </View>
              <View style={styles.versionBadge}>
                <Text style={styles.versionBadgeText}>Yangilangan</Text>
              </View>
            </View>
          </View>
        </View>

        {/* F. Clean Footer Action */}
        <View style={styles.footerBlock}>
          {isLoggedIn ? (
            <Pressable
              onPress={() => {
                safeHapticSelection();
                setActiveSheet('logout');
              }}
              style={({ pressed }) => [styles.logoutButton, pressed && styles.pressed]}
              accessibilityRole="button"
            >
              <Ionicons name="log-out-outline" size={18} color="#FDA4AF" />
              <Text style={styles.logoutButtonText}>Hisobdan xavfsiz chiqish</Text>
            </Pressable>
          ) : (
            <Pressable
              onPress={() => handleOpenRoute('route:welcome-footer', '/(auth)/welcome')}
              style={({ pressed }) => [styles.loginFooterButton, pressed && styles.pressed]}
              accessibilityRole="button"
            >
              <Ionicons name="log-in-outline" size={18} color="#F6EFE4" />
              <Text style={styles.loginFooterButtonText}>
                Hisobga kirish / Ro'yxatdan o'tish
              </Text>
            </Pressable>
          )}
          <Text style={styles.legalText}>
            KinoMedia Tv • Toshkent, O'zbekiston
          </Text>
        </View>
      </ScrollView>

      {/* =========================================================================
          BOTTOM SHEETS (Rich Editorial Burgundy with High-Contrast Ivory Text)
         ========================================================================= */}
      <Modal
        visible={activeSheet !== null && activeSheet !== 'logout'}
        transparent
        animationType="slide"
        onRequestClose={() => setActiveSheet(null)}
      >
        <View style={styles.modalBackdropBottom}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => setActiveSheet(null)}
            accessibilityLabel="Yopish"
          />
          <View
            style={[
              styles.sheetCard,
              { paddingBottom: Math.max(insets.bottom, 20) + 8 },
            ]}
          >
            <View style={styles.sheetHandle} />

            {/* EDIT PROFILE */}
            {activeSheet === 'edit' && (
              <View style={styles.sheetBody}>
                <View style={styles.sheetHeader}>
                  <View style={styles.flexOne}>
                    <Text style={styles.sheetTitle}>Profilni tahrirlash</Text>
                    <Text style={styles.sheetSubtitle}>
                      Ismingiz va avataringizni tanlang
                    </Text>
                  </View>
                  <Pressable
                    onPress={() => setActiveSheet(null)}
                    style={styles.sheetCloseBtn}
                    accessibilityRole="button"
                  >
                    <Ionicons name="close" size={20} color="#F6EFE4" />
                  </Pressable>
                </View>

                <ScrollView
                  showsVerticalScrollIndicator={false}
                  style={styles.sheetScroll}
                  contentContainerStyle={styles.sheetScrollContent}
                >
                  <Text style={styles.sheetSectionLabel}>ISMINGIZ</Text>
                  <TextInput
                    value={editName}
                    onChangeText={setEditName}
                    placeholder="Ismingizni kiriting"
                    placeholderTextColor="rgba(230, 220, 203, 0.55)"
                    maxLength={32}
                    style={styles.sheetInput}
                  />

                  <Text style={styles.sheetSectionLabel}>AVATAR TANLANG</Text>
                  <View style={styles.avatarGrid}>
                    {AVATAR_PRESETS.map(preset => {
                      const selected = editAvatar === preset.id;
                      return (
                        <Pressable
                          key={preset.id}
                          onPress={() => {
                            safeHapticSelection();
                            setEditAvatar(preset.id);
                          }}
                          style={[
                            styles.avatarChoiceCard,
                            selected && styles.avatarChoiceCardActive,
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
                            <Ionicons name={preset.icon} size={20} color="#F6EFE4" />
                          </LinearGradient>
                          <Text
                            style={[
                              styles.avatarChoiceLabel,
                              selected && styles.avatarChoiceLabelActive,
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
                  <Ionicons name="checkmark-done" size={17} color="#240B11" />
                  <Text style={styles.sheetPrimaryBtnText}>Saqlash</Text>
                </Pressable>
              </View>
            )}

            {/* WATCH HISTORY */}
            {activeSheet === 'history' && (
              <View style={styles.sheetBody}>
                <View style={styles.sheetHeader}>
                  <View style={styles.flexOne}>
                    <Text style={styles.sheetTitle}>Ko'rish tarixi</Text>
                    <Text style={styles.sheetSubtitle}>
                      {watchHistory.length > 0
                        ? `${watchHistory.length} ta film • ${watchDurationFormatted}`
                        : "Tomosha qilingan filmlar yo'q"}
                    </Text>
                  </View>
                  <Pressable
                    onPress={() => setActiveSheet(null)}
                    style={styles.sheetCloseBtn}
                    accessibilityRole="button"
                  >
                    <Ionicons name="close" size={20} color="#F6EFE4" />
                  </Pressable>
                </View>

                <ScrollView
                  showsVerticalScrollIndicator={false}
                  style={styles.sheetScroll}
                  contentContainerStyle={styles.sheetScrollContent}
                >
                  {watchHistory.length === 0 ? (
                    <View style={styles.emptyBox}>
                      <Ionicons name="time-outline" size={40} color="rgba(246, 239, 228, 0.45)" />
                      <Text style={styles.emptyTitle}>Ko'rish tarixi bo'sh</Text>
                      <Text style={styles.emptySub}>
                        Tomosha qilgan filmlaringiz va vaqtingiz shu yerda avtomatik saqlanadi.
                      </Text>
                    </View>
                  ) : (
                    watchHistory.map(item => (
                      <View key={item.id} style={styles.mediaCard}>
                        <Image source={item.image} style={styles.mediaThumb} contentFit="cover" />
                        <View style={styles.mediaInfo}>
                          <Text style={styles.mediaTitle} numberOfLines={1}>
                            {item.title}
                          </Text>
                          <Text style={styles.mediaSub}>{item.timeText}</Text>
                          <View style={styles.mediaTrack}>
                            <View
                              style={[styles.mediaFill, { width: `${item.progressPercent}%` }]}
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
                          style={styles.mediaPlayBtn}
                          accessibilityRole="button"
                          accessibilityLabel="Davom ettirish"
                        >
                          <Ionicons name="play" size={15} color="#240B11" />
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

            {/* OFFLINE DOWNLOADS */}
            {activeSheet === 'downloads' && (
              <View style={styles.sheetBody}>
                <View style={styles.sheetHeader}>
                  <View style={styles.flexOne}>
                    <Text style={styles.sheetTitle}>Oflayn yuklanmalar</Text>
                    <Text style={styles.sheetSubtitle}>
                      {downloadList.length > 0
                        ? `${downloadList.length} ta film • ${totalDownloadFormatted}`
                        : "Yuklab olingan filmlar yo'q"}
                    </Text>
                  </View>
                  <Pressable
                    onPress={() => setActiveSheet(null)}
                    style={styles.sheetCloseBtn}
                    accessibilityRole="button"
                  >
                    <Ionicons name="close" size={20} color="#F6EFE4" />
                  </Pressable>
                </View>

                <ScrollView
                  showsVerticalScrollIndicator={false}
                  style={styles.sheetScroll}
                  contentContainerStyle={styles.sheetScrollContent}
                >
                  {downloadList.length === 0 ? (
                    <View style={styles.emptyBox}>
                      <Ionicons
                        name="cloud-download-outline"
                        size={40}
                        color="rgba(246, 239, 228, 0.45)"
                      />
                      <Text style={styles.emptyTitle}>Yuklangan filmlar yo'q</Text>
                      <Text style={styles.emptySub}>
                        Film sahifasida yuklab olish tugmasini bosib, internetsiz tomosha qiling.
                      </Text>
                    </View>
                  ) : (
                    downloadList.map(item => (
                      <View key={item.id} style={styles.mediaCard}>
                        <Image source={item.image} style={styles.mediaThumb} contentFit="cover" />
                        <View style={styles.mediaInfo}>
                          <Text style={styles.mediaTitle} numberOfLines={1}>
                            {item.title}
                          </Text>
                          <View style={styles.mediaBadgeRow}>
                            <View style={styles.mediaPill}>
                              <Text style={styles.mediaPillText}>{item.quality}</Text>
                            </View>
                            <Text style={styles.mediaSub}>
                              {`${item.size} • ${item.duration}`}
                            </Text>
                          </View>
                        </View>
                        <View style={styles.mediaActions}>
                          <Pressable
                            onPress={() => {
                              if (!canNavigate(`movie:${item.movieId}`, 500)) return;
                              safeHapticSelection();
                              setActiveSheet(null);
                              router.push(`/movie/${item.movieId}`);
                            }}
                            style={styles.mediaPlayBtn}
                            accessibilityRole="button"
                          >
                            <Ionicons name="play" size={15} color="#240B11" />
                          </Pressable>
                          <Pressable
                            onPress={() => handleRemoveDownload(item.id)}
                            style={styles.mediaDeleteBtn}
                            accessibilityRole="button"
                          >
                            <Ionicons name="trash-outline" size={15} color="#FFB4AB" />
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
                    <Text style={styles.sheetDangerBtnText}>Barchasini o'chirish</Text>
                  </Pressable>
                )}
              </View>
            )}

            {/* VIDEO & AUDIO QUALITY */}
            {activeSheet === 'quality' && (
              <View style={styles.sheetBody}>
                <View style={styles.sheetHeader}>
                  <View style={styles.flexOne}>
                    <Text style={styles.sheetTitle}>Video va audio sifati</Text>
                    <Text style={styles.sheetSubtitle}>
                      Sozlamalar darhol saqlanadi
                    </Text>
                  </View>
                  <Pressable
                    onPress={() => setActiveSheet(null)}
                    style={styles.sheetCloseBtn}
                    accessibilityRole="button"
                  >
                    <Ionicons name="close" size={20} color="#F6EFE4" />
                  </Pressable>
                </View>

                <ScrollView
                  showsVerticalScrollIndicator={false}
                  style={styles.sheetScroll}
                  contentContainerStyle={styles.sheetScrollContent}
                >
                  <Text style={styles.sheetSectionLabel}>VIDEO SIFATI</Text>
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
                      <View style={styles.flexOne}>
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
                        <View style={styles.optionCheck}>
                          <Ionicons name="checkmark" size={14} color="#240B11" />
                        </View>
                      ) : (
                        <View style={styles.optionRadio} />
                      )}
                    </Pressable>
                  ))}

                  <Text style={styles.sheetSectionLabel}>AUDIO FORMATI</Text>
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
                      <View style={styles.flexOne}>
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
                        <View style={styles.optionCheck}>
                          <Ionicons name="checkmark" size={14} color="#240B11" />
                        </View>
                      ) : (
                        <View style={styles.optionRadio} />
                      )}
                    </Pressable>
                  ))}

                  <Text style={styles.sheetSectionLabel}>KADR TEZLIGI</Text>
                  {(
                    [
                      { val: '60 fps', label: '60 fps (Silliq harakat)', desc: 'Dinamik sahnalar uchun' },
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
                      <View style={styles.flexOne}>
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
                        <View style={styles.optionCheck}>
                          <Ionicons name="checkmark" size={14} color="#240B11" />
                        </View>
                      ) : (
                        <View style={styles.optionRadio} />
                      )}
                    </Pressable>
                  ))}
                </ScrollView>

                <Pressable
                  onPress={() => {
                    safeHapticNotification(NotificationFeedbackType.Success);
                    setActiveSheet(null);
                  }}
                  style={styles.sheetPrimaryBtn}
                  accessibilityRole="button"
                >
                  <Ionicons name="checkmark-done" size={17} color="#240B11" />
                  <Text style={styles.sheetPrimaryBtnText}>Tayyor</Text>
                </Pressable>
              </View>
            )}

            {/* LANGUAGE & SUBTITLES */}
            {activeSheet === 'language' && (
              <View style={styles.sheetBody}>
                <View style={styles.sheetHeader}>
                  <View style={styles.flexOne}>
                    <Text style={styles.sheetTitle}>Til va subtitrlar</Text>
                    <Text style={styles.sheetSubtitle}>
                      Ilova tili va standart subtitrlar darhol saqlanadi
                    </Text>
                  </View>
                  <Pressable
                    onPress={() => setActiveSheet(null)}
                    style={styles.sheetCloseBtn}
                    accessibilityRole="button"
                  >
                    <Ionicons name="close" size={20} color="#F6EFE4" />
                  </Pressable>
                </View>

                <ScrollView
                  showsVerticalScrollIndicator={false}
                  style={styles.sheetScroll}
                  contentContainerStyle={styles.sheetScrollContent}
                >
                  <Text style={styles.sheetSectionLabel}>ILOVA TILI</Text>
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
                      <View style={styles.flexOne}>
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
                        <View style={styles.optionCheck}>
                          <Ionicons name="checkmark" size={14} color="#240B11" />
                        </View>
                      ) : (
                        <View style={styles.optionRadio} />
                      )}
                    </Pressable>
                  ))}

                  <Text style={styles.sheetSectionLabel}>STANDART SUBTITR</Text>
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
                      <View style={styles.flexOne}>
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
                        <View style={styles.optionCheck}>
                          <Ionicons name="checkmark" size={14} color="#240B11" />
                        </View>
                      ) : (
                        <View style={styles.optionRadio} />
                      )}
                    </Pressable>
                  ))}

                  <Text style={styles.sheetSectionLabel}>SUBTITR O'LCHAMI</Text>
                  {(
                    [
                      { val: 'Kichik', desc: 'Ixcham shrift' },
                      { val: "O'rta", desc: 'Tavsiya etilgan standart' },
                      { val: 'Katta', desc: "Uzoqdan oson o'qiladi" },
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
                      <View style={styles.flexOne}>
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
                        <View style={styles.optionCheck}>
                          <Ionicons name="checkmark" size={14} color="#240B11" />
                        </View>
                      ) : (
                        <View style={styles.optionRadio} />
                      )}
                    </Pressable>
                  ))}
                </ScrollView>

                <Pressable
                  onPress={() => {
                    safeHapticNotification(NotificationFeedbackType.Success);
                    setActiveSheet(null);
                  }}
                  style={styles.sheetPrimaryBtn}
                  accessibilityRole="button"
                >
                  <Ionicons name="checkmark-done" size={17} color="#240B11" />
                  <Text style={styles.sheetPrimaryBtnText}>Tayyor</Text>
                </Pressable>
              </View>
            )}

            {/* CONNECTED DEVICES */}
            {activeSheet === 'devices' && (
              <View style={styles.sheetBody}>
                <View style={styles.sheetHeader}>
                  <View style={styles.flexOne}>
                    <Text style={styles.sheetTitle}>Ulangan qurilmalar</Text>
                    <Text style={styles.sheetSubtitle}>Faol seans ma'lumotlari</Text>
                  </View>
                  <Pressable
                    onPress={() => setActiveSheet(null)}
                    style={styles.sheetCloseBtn}
                    accessibilityRole="button"
                  >
                    <Ionicons name="close" size={20} color="#F6EFE4" />
                  </Pressable>
                </View>

                <View style={styles.deviceCard}>
                  <View style={styles.deviceIconOrb}>
                    <Ionicons name={currentDevice.icon} size={20} color="#85CED1" />
                  </View>
                  <View style={styles.flexOne}>
                    <View style={styles.inlineRow}>
                      <Text style={styles.deviceName}>{currentDevice.name}</Text>
                      <View style={styles.activeDevicePill}>
                        <Text style={styles.activeDevicePillText}>Joriy</Text>
                      </View>
                    </View>
                    <Text style={styles.deviceSub}>{currentDevice.subtitle}</Text>
                  </View>
                </View>

                <Text style={styles.deviceNote}>
                  Boshqa qurilmalardan kirganingizda ular ham shu yerda ko'rinadi.
                </Text>
              </View>
            )}
          </View>
        </View>
      </Modal>

      {/* LOGOUT CONFIRMATION */}
      <Modal
        visible={activeSheet === 'logout'}
        transparent
        animationType="fade"
        onRequestClose={() => setActiveSheet(null)}
      >
        <View style={styles.modalBackdropCenter}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => setActiveSheet(null)}
          />
          <View style={styles.logoutDialog}>
            <View style={styles.logoutDialogIcon}>
              <Ionicons name="log-out-outline" size={26} color="#FFB4AB" />
            </View>
            <Text style={styles.logoutDialogTitle}>Hisobdan chiqish</Text>
            <Text style={styles.logoutDialogSub}>
              Haqiqatan ham hisobingizdan chiqmoqchimisiz? Yuklab olingan filmlar va sozlamalar saqlanib qoladi.
            </Text>
            <View style={styles.logoutDialogActions}>
              <Pressable
                onPress={() => {
                  safeHapticSelection();
                  setActiveSheet(null);
                }}
                style={styles.dialogCancelBtn}
                accessibilityRole="button"
              >
                <Text style={styles.dialogCancelText}>Bekor qilish</Text>
              </Pressable>
              <Pressable
                onPress={handlePerformLogout}
                style={styles.dialogConfirmBtn}
                accessibilityRole="button"
              >
                <Text style={styles.dialogConfirmText}>Chiqish</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </AppGradientBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  flexOne: {
    flex: 1,
  },
  pressed: {
    opacity: 0.88,
    transform: [{ scale: 0.98 }],
  },
  pressedLight: {
    opacity: 0.82,
  },

  // Minimal Editorial Header
  header: {
    height: 54,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(26, 31, 38, 0.14)',
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 18,
    gap: 14,
  },

  // Open Identity Block (Directly on Slate Gradient Canvas)
  identityBlock: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 2,
  },
  avatarWrap: {
    position: 'relative',
    width: 68,
    height: 68,
  },
  avatarImage: {
    width: 68,
    height: 68,
    borderRadius: 34,
    borderWidth: 2.5,
    borderColor: '#6B1F2E',
  },
  avatarPresetOrb: {
    width: 68,
    height: 68,
    borderRadius: 34,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2.5,
    borderColor: '#6B1F2E',
  },
  avatarEditBadge: {
    position: 'absolute',
    right: -1,
    bottom: -1,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#85CED1',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#2B323C',
  },
  identityInfo: {
    flex: 1,
    gap: 3,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  displayName: {
    color: '#F1EFEA',
    fontSize: 21,
    fontWeight: '800',
    letterSpacing: -0.3,
    flexShrink: 1,
    textShadowColor: 'rgba(26, 31, 38, 0.45)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  accountSub: {
    color: '#F1EFEA',
    fontSize: 12.5,
    fontWeight: '500',
    opacity: 0.88,
    textShadowColor: 'rgba(26, 31, 38, 0.35)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  rankChip: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 3,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
    backgroundColor: '#6B1F2E',
    borderWidth: 1,
    borderColor: 'rgba(133, 206, 209, 0.35)',
  },
  rankChipText: {
    color: '#F6EFE4',
    fontSize: 11,
    fontWeight: '700',
  },
  editPillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: '#6B1F2E',
    borderWidth: 1,
    borderColor: 'rgba(133, 206, 209, 0.38)',
  },
  editPillText: {
    color: '#F6EFE4',
    fontSize: 12,
    fontWeight: '700',
  },

  // Guest Banner
  guestBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    padding: 12,
    borderRadius: 18,
    backgroundColor: '#6B1F2E',
    borderWidth: 1,
    borderColor: 'rgba(133, 206, 209, 0.24)',
  },
  guestBannerLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  guestIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: '#541622',
    borderWidth: 1,
    borderColor: 'rgba(133, 206, 209, 0.28)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  guestBannerTitle: {
    color: '#F6EFE4',
    fontSize: 13.5,
    fontWeight: '800',
  },
  guestBannerSub: {
    color: '#D8D4CC',
    fontSize: 11.5,
  },
  guestSignBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: '#85CED1',
  },
  guestSignBtnText: {
    color: '#240B11',
    fontSize: 12.5,
    fontWeight: '800',
  },

  // Unified Burgundy 3-Column Stats Dock
  statsDock: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#6B1F2E',
    borderRadius: 22,
    paddingVertical: 14,
    paddingHorizontal: 6,
  },
  statSegment: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
    paddingVertical: 2,
  },
  statVerticalDivider: {
    width: 1,
    height: 38,
    backgroundColor: 'rgba(246, 239, 228, 0.16)',
  },
  statValue: {
    color: '#F6EFE4',
    fontSize: 16.5,
    fontWeight: '800',
    marginTop: 2,
  },
  statLabel: {
    color: '#E6DCCB',
    fontSize: 11,
    fontWeight: '600',
    opacity: 0.9,
  },

  // Sleek PRO Membership Pass
  proPassCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    padding: 14,
    borderRadius: 20,
    backgroundColor: '#541622',
    borderWidth: 1,
    borderColor: 'rgba(245, 176, 65, 0.38)',
  },
  proPassLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  proPassIconOrb: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: 'rgba(133, 206, 209, 0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  proPassIconOrbGold: {
    backgroundColor: 'rgba(245, 176, 65, 0.18)',
  },
  proPassTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    flexWrap: 'wrap',
  },
  proPassTitle: {
    color: '#F6EFE4',
    fontSize: 15,
    fontWeight: '800',
  },
  proStatusPill: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  proStatusGold: {
    backgroundColor: 'rgba(245, 176, 65, 0.22)',
  },
  proStatusMuted: {
    backgroundColor: 'rgba(246, 239, 228, 0.14)',
  },
  proStatusText: {
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  proStatusTextGold: {
    color: '#F5B041',
  },
  proStatusTextMuted: {
    color: '#E6DCCB',
  },
  proPassSub: {
    color: '#E6DCCB',
    fontSize: 11.5,
    marginTop: 2,
    lineHeight: 16,
  },
  proPassCta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 13,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: '#85CED1',
  },
  proPassCtaText: {
    color: '#240B11',
    fontSize: 12.5,
    fontWeight: '800',
  },

  // Conditional Offline Storage Card (Deep Burgundy)
  ivoryCard: {
    padding: 14,
    borderRadius: 20,
    backgroundColor: '#6B1F2E',
    borderWidth: 1,
    borderColor: 'rgba(133, 206, 209, 0.22)',
    gap: 10,
  },
  storageHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  manageChip: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 9,
    backgroundColor: '#85CED1',
  },
  manageChipText: {
    color: '#240B11',
    fontSize: 11.5,
    fontWeight: '800',
  },
  storageTrack: {
    height: 6,
    borderRadius: 999,
    backgroundColor: '#541622',
    overflow: 'hidden',
  },
  storageFill: {
    height: '100%',
    borderRadius: 999,
    backgroundColor: '#85CED1',
  },

  // Deep Burgundy Settings Sections
  sectionBlock: {
    gap: 8,
    marginTop: 2,
  },
  sectionLabel: {
    color: '#D8D4CC',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
    paddingHorizontal: 4,
  },
  ivoryGroupCard: {
    borderRadius: 20,
    backgroundColor: '#6B1F2E',
    borderWidth: 1,
    borderColor: 'rgba(133, 206, 209, 0.22)',
    overflow: 'hidden',
  },
  ivoryMenuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 13,
    gap: 12,
  },
  ivoryRowPressed: {
    backgroundColor: 'rgba(246, 239, 228, 0.08)',
  },
  rowLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  ivoryIconBadge: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: '#541622',
    borderWidth: 1,
    borderColor: 'rgba(133, 206, 209, 0.24)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ivoryRowTitle: {
    color: '#F6EFE4',
    fontSize: 14.5,
    fontWeight: '700',
  },
  ivoryRowSub: {
    color: '#D8D4CC',
    fontSize: 12,
    marginTop: 1,
  },
  ivoryDivider: {
    height: 1,
    marginLeft: 62,
    backgroundColor: 'rgba(246, 239, 228, 0.12)',
  },
  inlineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  onlineChip: {
    paddingHorizontal: 6,
    paddingVertical: 1.5,
    borderRadius: 5,
    backgroundColor: 'rgba(61, 220, 132, 0.18)',
  },
  onlineChipText: {
    color: '#3DDC84',
    fontSize: 9.5,
    fontWeight: '800',
  },
  versionBadge: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: 'rgba(133, 206, 209, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(133, 206, 209, 0.35)',
  },
  versionBadgeText: {
    color: '#85CED1',
    fontSize: 11,
    fontWeight: '800',
  },

  // Footer Action
  footerBlock: {
    gap: 12,
    marginTop: 4,
  },
  logoutButton: {
    height: 48,
    borderRadius: 16,
    backgroundColor: 'rgba(159, 18, 57, 0.24)',
    borderWidth: 1,
    borderColor: 'rgba(253, 164, 175, 0.35)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  logoutButtonText: {
    color: '#FDA4AF',
    fontSize: 14,
    fontWeight: '700',
  },
  loginFooterButton: {
    height: 48,
    borderRadius: 16,
    backgroundColor: '#6B1F2E',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  loginFooterButtonText: {
    color: '#F6EFE4',
    fontSize: 14,
    fontWeight: '700',
  },
  legalText: {
    color: '#D8D4CC',
    fontSize: 11.5,
    textAlign: 'center',
    opacity: 0.72,
  },

  // Bottom Sheets (Deep Burgundy with Crisp Ivory Text)
  modalBackdropBottom: {
    flex: 1,
    backgroundColor: 'rgba(36, 11, 17, 0.65)',
    justifyContent: 'flex-end',
  },
  sheetCard: {
    width: '100%',
    maxHeight: '84%',
    backgroundColor: '#6B1F2E',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderWidth: 1,
    borderBottomWidth: 0,
    borderColor: 'rgba(133, 206, 209, 0.28)',
    paddingHorizontal: 18,
    paddingTop: 10,
  },
  sheetHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(246, 239, 228, 0.30)',
    alignSelf: 'center',
    marginBottom: 14,
  },
  sheetBody: {
    gap: 14,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  sheetTitle: {
    color: '#F6EFE4',
    fontSize: 18,
    fontWeight: '800',
  },
  sheetSubtitle: {
    color: '#E6DCCB',
    fontSize: 12.5,
    marginTop: 2,
  },
  sheetCloseBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#541622',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetScroll: {
    maxHeight: 380,
  },
  sheetScrollContent: {
    gap: 8,
    paddingBottom: 6,
  },
  sheetSectionLabel: {
    color: '#85CED1',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
    marginTop: 6,
    marginBottom: 2,
  },
  sheetInput: {
    height: 46,
    borderRadius: 12,
    paddingHorizontal: 14,
    backgroundColor: '#541622',
    borderWidth: 1,
    borderColor: 'rgba(133, 206, 209, 0.32)',
    color: '#F6EFE4',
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
    backgroundColor: '#541622',
    borderWidth: 1,
    borderColor: 'rgba(246, 239, 228, 0.12)',
    alignItems: 'center',
    gap: 6,
  },
  avatarChoiceCardActive: {
    borderColor: '#85CED1',
    backgroundColor: 'rgba(133, 206, 209, 0.18)',
  },
  avatarChoiceOrb: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarChoiceLabel: {
    color: '#E6DCCB',
    fontSize: 11,
    fontWeight: '600',
  },
  avatarChoiceLabelActive: {
    color: '#85CED1',
    fontWeight: '800',
  },

  // Sheet Options
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 13,
    borderRadius: 14,
    backgroundColor: '#541622',
    borderWidth: 1,
    borderColor: 'rgba(246, 239, 228, 0.10)',
    gap: 10,
  },
  optionRowActive: {
    borderColor: '#85CED1',
    backgroundColor: 'rgba(133, 206, 209, 0.16)',
  },
  optionTitle: {
    color: '#F6EFE4',
    fontSize: 14,
    fontWeight: '700',
  },
  optionTitleActive: {
    color: '#85CED1',
  },
  optionDesc: {
    color: '#E6DCCB',
    fontSize: 12,
    opacity: 0.85,
    marginTop: 1,
  },
  optionCheck: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#85CED1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionRadio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: 'rgba(246, 239, 228, 0.35)',
  },

  // Media Lists
  emptyBox: {
    alignItems: 'center',
    paddingVertical: 30,
    paddingHorizontal: 16,
    gap: 8,
  },
  emptyTitle: {
    color: '#F6EFE4',
    fontSize: 16,
    fontWeight: '700',
  },
  emptySub: {
    color: '#E6DCCB',
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 19,
  },
  mediaCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 10,
    borderRadius: 14,
    backgroundColor: '#541622',
    borderWidth: 1,
    borderColor: 'rgba(246, 239, 228, 0.10)',
  },
  mediaThumb: {
    width: 50,
    height: 68,
    borderRadius: 10,
    backgroundColor: '#3D1019',
  },
  mediaInfo: {
    flex: 1,
    gap: 5,
  },
  mediaTitle: {
    color: '#F6EFE4',
    fontSize: 14,
    fontWeight: '700',
  },
  mediaSub: {
    color: '#E6DCCB',
    fontSize: 12,
  },
  mediaTrack: {
    height: 4,
    borderRadius: 999,
    backgroundColor: 'rgba(246, 239, 228, 0.18)',
    overflow: 'hidden',
  },
  mediaFill: {
    height: '100%',
    backgroundColor: '#85CED1',
  },
  mediaBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  mediaPill: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 5,
    backgroundColor: 'rgba(133, 206, 209, 0.20)',
  },
  mediaPillText: {
    color: '#85CED1',
    fontSize: 10,
    fontWeight: '800',
  },
  mediaActions: {
    flexDirection: 'row',
    gap: 8,
  },
  mediaPlayBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#85CED1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  mediaDeleteBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(255, 180, 171, 0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Devices
  deviceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 14,
    backgroundColor: '#541622',
    borderWidth: 1,
    borderColor: 'rgba(133, 206, 209, 0.30)',
  },
  deviceIconOrb: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(133, 206, 209, 0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  deviceName: {
    color: '#F6EFE4',
    fontSize: 14.5,
    fontWeight: '700',
  },
  activeDevicePill: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 999,
    backgroundColor: 'rgba(61, 220, 132, 0.20)',
  },
  activeDevicePillText: {
    color: '#3DDC84',
    fontSize: 10,
    fontWeight: '800',
  },
  deviceSub: {
    color: '#E6DCCB',
    fontSize: 12,
    marginTop: 2,
  },
  deviceNote: {
    color: '#E6DCCB',
    fontSize: 12,
    opacity: 0.8,
    lineHeight: 18,
  },

  // Sheet Action Buttons
  sheetPrimaryBtn: {
    height: 46,
    borderRadius: 14,
    backgroundColor: '#85CED1',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  sheetPrimaryBtnText: {
    color: '#240B11',
    fontSize: 14.5,
    fontWeight: '800',
  },
  sheetDangerBtn: {
    height: 44,
    borderRadius: 13,
    backgroundColor: 'rgba(255, 180, 171, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(255, 180, 171, 0.32)',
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

  // Logout Center Dialog
  modalBackdropCenter: {
    flex: 1,
    backgroundColor: 'rgba(36, 11, 17, 0.72)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  logoutDialog: {
    width: '100%',
    maxWidth: 350,
    padding: 22,
    borderRadius: 24,
    backgroundColor: '#6B1F2E',
    borderWidth: 1,
    borderColor: 'rgba(133, 206, 209, 0.25)',
    alignItems: 'center',
    gap: 12,
  },
  logoutDialogIcon: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: 'rgba(255, 180, 171, 0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoutDialogTitle: {
    color: '#F6EFE4',
    fontSize: 17,
    fontWeight: '800',
  },
  logoutDialogSub: {
    color: '#E6DCCB',
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
  },
  logoutDialogActions: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
    marginTop: 4,
  },
  dialogCancelBtn: {
    flex: 1,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#541622',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dialogCancelText: {
    color: '#F6EFE4',
    fontSize: 13.5,
    fontWeight: '700',
  },
  dialogConfirmBtn: {
    flex: 1,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#D94350',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dialogConfirmText: {
    color: '#F6EFE4',
    fontSize: 13.5,
    fontWeight: '800',
  },
});
