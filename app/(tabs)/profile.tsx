import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Linking,
  BackHandler,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAppStore } from '../../src/store';
import { KinoMediaLogo } from '../../src/components/KinoMediaLogo';
import {
  ProfileHeroCard,
  ProfileSheetType,
  DownloadItemData,
  HistoryItemData,
  ConnectedDeviceData,
} from '../../src/components/profile/ProfileHeroCard';
import { ProfileSettingsGroups } from '../../src/components/profile/ProfileSettingsGroups';
import { ProfileSheetsModal } from '../../src/components/profile/ProfileSheetsModal';
import { localArt } from '../../assets/art';
import { canNavigate } from '../../src/utils/safeNavigation';

const INITIAL_DOWNLOADS: DownloadItemData[] = [
  {
    id: 'dl-1',
    movieId: 'kadr-dune2',
    title: 'Dune: 2-Qism',
    size: '2.6 GB',
    quality: '4K HDR',
    image: localArt['poster-dune2'],
    duration: '2s 46d',
  },
  {
    id: 'dl-2',
    movieId: 'kadr-interstellar',
    title: 'Interstellar',
    size: '2.2 GB',
    quality: '1080p',
    image: localArt['wallpaper-interstellar'],
    duration: '2s 49d',
  },
];

const INITIAL_HISTORY: HistoryItemData[] = [
  {
    id: 'hist-1',
    movieId: 'kadr-oppenheimer',
    title: 'Oppenheimer',
    timeText: '48-daqiqa • 1h 32m qoldi',
    progressPercent: 35,
    image: localArt['wallpaper-oppenheimer'],
  },
  {
    id: 'hist-2',
    movieId: 'kadr-dune2',
    title: 'Dune: 2-Qism',
    timeText: "1h 14m qoldi • 68% ko'rildi",
    progressPercent: 68,
    image: localArt['poster-dune2'],
  },
  {
    id: 'hist-3',
    movieId: 'kadr-interstellar',
    title: 'Interstellar',
    timeText: "45 daqiqa qoldi • 82% ko'rildi",
    progressPercent: 82,
    image: localArt['wallpaper-interstellar'],
  },
];

const INITIAL_DEVICES: ConnectedDeviceData[] = [
  {
    id: 'dev-1',
    name: 'Samsung QLED TV 4K',
    type: 'tv',
    subtitle: 'Smart TV • Faol • Toshkent',
    icon: 'tv-outline',
  },
  {
    id: 'dev-2',
    name: 'iPhone 15 Pro',
    type: 'phone',
    subtitle: 'Mobil ilova • Joriy qurilma',
    isCurrent: true,
    icon: 'phone-portrait-outline',
  },
  {
    id: 'dev-3',
    name: 'iPad Pro M4',
    type: 'tablet',
    subtitle: 'Planshet • 2 soat avval',
    icon: 'tablet-portrait-outline',
  },
];

const DEFAULT_AVATAR =
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=256&auto=format&fit=crop&q=80';

export default function ProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const user = useAppStore(s => s.user);
  const activeProfile = useAppStore(s => s.activeProfile);
  const logout = useAppStore(s => s.logout);
  const favoritesCount = useAppStore(s => s.favorites.length);

  const [activeSheet, setActiveSheet] = useState<ProfileSheetType>(null);
  const [videoQuality, setVideoQuality] = useState('4K HDR');
  const [audioFormat, setAudioFormat] = useState('Dolby Atmos');
  const [frameRate, setFrameRate] = useState('60 fps');
  const [appLang, setAppLang] = useState("O'zbekcha (PRO dublyaj)");
  const [subLang, setSubLang] = useState("O'zbekcha");
  const [subSize, setSubSize] = useState("O'rta");

  const [downloadList, setDownloadList] = useState<DownloadItemData[]>(INITIAL_DOWNLOADS);
  const [watchHistory, setWatchHistory] = useState<HistoryItemData[]>(INITIAL_HISTORY);
  const [devicesList, setDevicesList] = useState<ConnectedDeviceData[]>(INITIAL_DEVICES);
  const [cacheSize, setCacheSize] = useState('340 MB');
  const [isClearingCache, setIsClearingCache] = useState(false);
  const [isCacheCleaned, setIsCacheCleaned] = useState(false);

  // Android Hardware BackHandler: close open modal/sheet before leaving tab
  useEffect(() => {
    if (!activeSheet) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      setActiveSheet(null);
      return true;
    });
    return () => sub.remove();
  }, [activeSheet]);

  const totalDownloadGbFormatted = useMemo(() => {
    const sum = downloadList.reduce((acc, item) => acc + parseFloat(item.size), 0);
    return downloadList.length > 0 ? `${sum.toFixed(1)} GB` : '0 GB';
  }, [downloadList]);

  const handleOpenSheet = useCallback((sheet: ProfileSheetType) => {
    setActiveSheet(sheet);
  }, []);

  const handleCloseSheet = useCallback(() => {
    setActiveSheet(null);
  }, []);

  const handleOpenFavorites = useCallback(() => {
    if (!canNavigate('tab:favorites', 500)) return;
    router.push('/(tabs)/favorites');
  }, [router]);

  const handleOpenMovie = useCallback(
    (movieId: string) => {
      if (!canNavigate(`movie:${movieId}`, 500)) return;
      setActiveSheet(null);
      router.push({ pathname: '/movie/[id]', params: { id: movieId } });
    },
    [router]
  );

  const handleClearCache = useCallback(() => {
    if (isCacheCleaned || isClearingCache) return;
    setIsClearingCache(true);
    setTimeout(() => {
      setIsClearingCache(false);
      setIsCacheCleaned(true);
      setCacheSize('0 KB');
    }, 550);
  }, [isCacheCleaned, isClearingCache]);

  const handleOpenSupport = useCallback(async () => {
    const url = 'https://t.me/kinomedia_support_bot';
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) await Linking.openURL(url);
    } catch {
      // ignore
    }
  }, []);

  const handleClearHistory = useCallback(() => {
    setWatchHistory([]);
  }, []);

  const handleRemoveDownload = useCallback((id: string) => {
    setDownloadList(prev => prev.filter(d => d.id !== id));
  }, []);

  const handleClearAllDownloads = useCallback(() => {
    setDownloadList([]);
  }, []);

  const handleRemoveDevice = useCallback((id: string) => {
    setDevicesList(prev => prev.filter(d => d.id !== id));
  }, []);

  const handleLogoutOtherDevices = useCallback(() => {
    setDevicesList(prev => prev.filter(d => d.isCurrent));
  }, []);

  const handleConfirmLogout = useCallback(async () => {
    setActiveSheet(null);
    await logout();
    router.replace('/(auth)/welcome');
  }, [logout, router]);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <KinoMediaLogo size={34} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 108 },
        ]}
      >
        <ProfileHeroCard
          userName={activeProfile?.name || 'Shoxruz'}
          userPhone={user?.phone || '+998 90 123 45 67'}
          avatarUri={activeProfile?.avatar?.startsWith('http') ? activeProfile.avatar : DEFAULT_AVATAR}
          favoritesCount={favoritesCount}
          downloadList={downloadList}
          totalDownloadGbFormatted={totalDownloadGbFormatted}
          onOpenSheet={handleOpenSheet}
          onOpenFavorites={handleOpenFavorites}
        />

        <ProfileSettingsGroups
          watchHistory={watchHistory}
          videoQuality={videoQuality}
          audioFormat={audioFormat}
          frameRate={frameRate}
          appLang={appLang}
          subSize={subSize}
          devicesList={devicesList}
          cacheSize={cacheSize}
          isClearingCache={isClearingCache}
          isCacheCleaned={isCacheCleaned}
          onOpenSheet={handleOpenSheet}
          onClearCache={handleClearCache}
          onOpenSupport={handleOpenSupport}
        />
      </ScrollView>

      <ProfileSheetsModal
        activeSheet={activeSheet}
        bottomInset={insets.bottom}
        watchHistory={watchHistory}
        downloadList={downloadList}
        totalDownloadGbFormatted={totalDownloadGbFormatted}
        devicesList={devicesList}
        videoQuality={videoQuality}
        audioFormat={audioFormat}
        frameRate={frameRate}
        appLang={appLang}
        subLang={subLang}
        subSize={subSize}
        onClose={handleCloseSheet}
        onOpenMovie={handleOpenMovie}
        onClearHistory={handleClearHistory}
        onRemoveDownload={handleRemoveDownload}
        onClearAllDownloads={handleClearAllDownloads}
        onSetVideoQuality={setVideoQuality}
        onSetAudioFormat={setAudioFormat}
        onSetFrameRate={setFrameRate}
        onSetAppLang={setAppLang}
        onSetSubLang={setSubLang}
        onSetSubSize={setSubSize}
        onRemoveDevice={handleRemoveDevice}
        onLogoutOtherDevices={handleLogoutOtherDevices}
        onConfirmLogout={handleConfirmLogout}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#080C12',
  },
  header: {
    width: '100%',
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#080C12',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.08)',
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 14,
    gap: 16,
  },
});
