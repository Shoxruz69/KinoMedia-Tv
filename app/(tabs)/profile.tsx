import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Modal,
  Linking,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';

import { useAppStore } from '../../src/store';
import { KadrBrand } from '../../src/components/KadrLogo';
import { GlassSurface } from '../../src/ui/GlassSurface';
import { LiquidWallpaper } from '../../src/ui/LiquidWallpaper';
import { localArt } from '../../assets/art';
import { radii, spacing } from '../../src/theme/tokens';

const WALLPAPER_TITLES: Record<string, string> = {
  'wallpaper-interstellar': 'Interstellar',
  'wallpaper-dune': 'Dune: 2-Qism',
  'wallpaper-bladerunner': 'Blade Runner 2049',
  'wallpaper-gladiator': 'Gladiator II',
  'wallpaper-oppenheimer': 'Oppenheimer',
  'wallpaper-matrix': 'Matrix Neo',
};

type ProfileSheetType =
  | null
  | 'downloads'
  | 'history'
  | 'quality'
  | 'language'
  | 'devices'
  | 'logout'
  | 'plans'
  | 'notifications';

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

interface ConnectedDeviceData {
  id: string;
  name: string;
  type: 'tv' | 'phone' | 'tablet';
  subtitle: string;
  isCurrent?: boolean;
  icon: keyof typeof Ionicons.glyphMap;
}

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
    timeText: "48-daqiqa • 1h 32m qoldi",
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
    subtitle: 'Mobil ilova • Shu qurilma • Hozir onlayn',
    isCurrent: true,
    icon: 'phone-portrait-outline',
  },
  {
    id: 'dev-3',
    name: 'iPad Air',
    type: 'tablet',
    subtitle: 'Planshet • Kecha faol edi • Toshkent',
    icon: 'tablet-portrait-outline',
  },
];

export default function ProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const user = useAppStore(s => s.user);
  const activeProfile = useAppStore(s => s.activeProfile);
  const logout = useAppStore(s => s.logout);
  const favorites = useAppStore(s => s.favorites);
  const selectedWallpaper = useAppStore(s => s.selectedWallpaper);

  // Active Bottom Sheet / Modal state
  const [activeSheet, setActiveSheet] = useState<ProfileSheetType>(null);

  // Settings & Lists State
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

  // Active wallpaper metadata
  const currentWallpaperKey =
    (selectedWallpaper as keyof typeof localArt) || 'wallpaper-interstellar';
  const currentWallpaperThumb =
    localArt[currentWallpaperKey] || localArt['wallpaper-interstellar'];
  const currentWallpaperTitle =
    WALLPAPER_TITLES[selectedWallpaper] || 'Interstellar';

  // Calculated storage size for downloads
  const totalDownloadBytes = downloadList.reduce((acc, item) => {
    return acc + parseFloat(item.size);
  }, 0);
  const totalDownloadGbFormatted =
    downloadList.length > 0 ? `${totalDownloadBytes.toFixed(1)} GB` : '0 GB';

  // Haptic trigger helper
  const triggerHaptic = (type: 'selection' | 'impact' | 'success' | 'warning' = 'selection') => {
    try {
      if (type === 'selection') Haptics.selectionAsync();
      else if (type === 'impact') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      else if (type === 'success') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      else if (type === 'warning') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    } catch {}
  };

  const handleClearCache = () => {
    if (isCacheCleaned || isClearingCache) return;
    setIsClearingCache(true);
    triggerHaptic('impact');

    setTimeout(() => {
      setIsClearingCache(false);
      setIsCacheCleaned(true);
      setCacheSize('0 KB');
      triggerHaptic('success');
    }, 600);
  };

  const handleSupportOpen = async () => {
    const url = 'https://t.me/kadr_support_bot';
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      }
    } catch {}
  };

  const handleRemoveDownload = (id: string) => {
    triggerHaptic('impact');
    setDownloadList(prev => prev.filter(d => d.id !== id));
  };

  const handleClearAllDownloads = () => {
    triggerHaptic('warning');
    setDownloadList([]);
  };

  const handleClearHistory = () => {
    triggerHaptic('warning');
    setWatchHistory([]);
  };

  const handleRemoveDevice = (id: string) => {
    triggerHaptic('impact');
    setDevicesList(prev => prev.filter(d => d.id !== id));
  };

  const handleLogoutAllOtherDevices = () => {
    triggerHaptic('warning');
    setDevicesList(prev => prev.filter(d => d.isCurrent));
  };

  const handlePerformLogout = async () => {
    triggerHaptic('warning');
    setActiveSheet(null);
    await logout();
    router.replace('/(auth)/welcome');
  };

  return (
    <LiquidWallpaper>
      <View style={styles.container}>
        {/* 1. Transparent Glass Header */}
        <View style={[styles.header, { paddingTop: insets.top }]}>
          <View style={styles.headerInner}>
            <KadrBrand size={36} />

            <View style={styles.headerRightActions}>
              {/* Notification Bell Orb */}
              <Pressable
                onPress={() => {
                  triggerHaptic('selection');
                  setActiveSheet('notifications');
                }}
                style={styles.headerOrbBtn}
                accessibilityLabel="Xabarlar"
              >
                <GlassSurface
                  variant="pill"
                  radius={radii.full}
                  style={styles.headerOrbGlass}
                  contentStyle={styles.headerOrbInner}
                >
                  <Ionicons name="notifications-outline" size={19} color="#ffffff" />
                  <View style={styles.unreadIndicatorDot} />
                </GlassSurface>
              </Pressable>

              {/* Profiles Switch Orb */}
              <Pressable
                onPress={() => {
                  triggerHaptic('selection');
                  router.push('/(auth)/profiles');
                }}
                style={styles.headerOrbBtn}
                accessibilityLabel="Profillarni almashtirish"
              >
                <GlassSurface
                  variant="pill"
                  radius={radii.full}
                  style={styles.headerOrbGlass}
                  contentStyle={styles.headerOrbInner}
                >
                  <Ionicons name="person-outline" size={18} color="#ffffff" />
                </GlassSurface>
              </Pressable>
            </View>
          </View>
        </View>

        {/* 2. Scrollable Body Content */}
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: insets.bottom + 110 },
          ]}
        >
          {/* A. Hero Profile Glass Card */}
          <GlassSurface
            variant="card"
            radius={radii.card}
            style={styles.heroGlassCard}
            contentStyle={styles.heroCardContent}
          >
            {/* Top Specular Sheen Line */}
            <View style={styles.specularSheenLine} />

            {/* Profile Avatar & Info Row */}
            <View style={styles.heroProfileRow}>
              <View style={styles.avatarWrap}>
                <LinearGradient
                  colors={['rgba(255, 255, 255, 0.90)', 'rgba(255, 255, 255, 0.25)']}
                  style={styles.avatarBorderRing}
                >
                  <Image
                    source={{
                      uri:
                        activeProfile?.avatar ||
                        'https://lh3.googleusercontent.com/aida-public/AB6AXuC4QWSoJ7C9WYgjgRNOScweY2IsZ6azcWO19ceT-Ap6M2STFBnCCUA_e2NjZkWm3BOKbGNEX833_yRFbPLMH5m3gdwuCkr7HvdjA4ie5VVcXCw1NRZbz_dvJL_xBN2IyFHnCW3oj2fgGRs8SV2B4EysZcjvWkWXBmOpeuGMDxhCS3C-X9mRZ_OJ2kARmg9fxa11YW7LEZRPlDR7xMue0FaycQBbbStlN9Vl2vhFpXdQ',
                    }}
                    style={styles.avatarImage}
                    contentFit="cover"
                    priority="high"
                  />
                </LinearGradient>
                {/* Gold VIP Star Badge */}
                <View style={styles.avatarBadge}>
                  <Ionicons name="sparkles" size={12} color="#ffffff" />
                </View>
              </View>

              <View style={styles.heroInfoCol}>
                <View style={styles.userNameRow}>
                  <Text style={styles.userNameText}>
                    {activeProfile?.name || 'Sardor Aliyev'}
                  </Text>
                  <Ionicons name="checkmark-circle" size={18} color="#ffffff" />
                </View>
                <Text style={styles.userHandleText}>
                  {user?.phone ? `@sardor_kadr • ${user.phone}` : '@sardor_kadr • +998 90 ••••• 77'}
                </Text>
                <View style={styles.rankPill}>
                  <Ionicons name="ribbon-outline" size={13} color="#ffffff" />
                  <Text style={styles.rankPillText}>Kinoman Darajasi IV</Text>
                </View>
              </View>
            </View>

            {/* PRO Obuna Sub-Banner inside Hero Card */}
            <View style={styles.proSubCard}>
              <View style={styles.proSubCardTopRow}>
                <View style={styles.proInfoLeft}>
                  <View style={styles.proStarOrb}>
                    <Ionicons name="star" size={16} color="#FFB95F" />
                  </View>
                  <View>
                    <View style={styles.proBadgeRow}>
                      <Text style={styles.proTitleText}>Kadr PRO</Text>
                      <View style={styles.proActiveTag}>
                        <Text style={styles.proActiveTagText}>FAOL</Text>
                      </View>
                    </View>
                    <Text style={styles.proExpiryText}>
                      2026-yil 12-noyabrgacha amal qiladi
                    </Text>
                  </View>
                </View>
                <View style={styles.daysLeftPill}>
                  <Text style={styles.daysLeftText}>348 kun</Text>
                </View>
              </View>

              {/* Pure Colorless Crystal CTA Button */}
              <Pressable
                onPress={() => {
                  triggerHaptic('selection');
                  setActiveSheet('plans');
                }}
                style={styles.proCtaTouch}
              >
                <GlassSurface
                  variant="glow"
                  radius={12}
                  style={styles.proCtaGlass}
                  contentStyle={styles.proCtaInner}
                >
                  <Ionicons name="card-outline" size={16} color="#ffffff" />
                  <Text style={styles.proCtaText}>
                    PRO'ni boshqarish / Tarifni uzaytirish
                  </Text>
                </GlassSurface>
              </Pressable>
            </View>
          </GlassSurface>

          {/* B. Ilova Foni & Atmosfera Section */}
          <View style={styles.sectionBlock}>
            <View style={styles.sectionHeaderRow}>
              <Text style={styles.sectionHeaderTitle}>ILOVA FONI & ATMOSFERA</Text>
              <View style={styles.activeWallpaperIndicatorPill}>
                <View style={styles.pulseDot} />
                <Text style={styles.activeWallpaperIndicatorText}>
                  {currentWallpaperTitle}
                </Text>
              </View>
            </View>

            <Pressable
              onPress={() => {
                triggerHaptic('selection');
                router.push('/(auth)/wallpaper');
              }}
              style={styles.wallpaperBannerTouch}
            >
              <GlassSurface
                variant="card"
                radius={radii.card}
                style={styles.wallpaperBannerGlass}
                contentStyle={styles.wallpaperBannerInner}
              >
                <View style={styles.wallpaperThumbWrap}>
                  <Image
                    source={currentWallpaperThumb}
                    style={styles.wallpaperThumbImage}
                    contentFit="cover"
                  />
                  <View style={styles.wallpaperThumbOverlay}>
                    <Ionicons name="color-palette-outline" size={18} color="#ffffff" />
                  </View>
                </View>

                <View style={styles.wallpaperBannerInfo}>
                  <View style={styles.wallpaperTitleRow}>
                    <Text style={styles.wallpaperBannerTitle}>
                      Kinematik Fonni Tanlash
                    </Text>
                    <View style={styles.countBadgePill}>
                      <Text style={styles.countBadgeText}>10 FON</Text>
                    </View>
                  </View>
                  <Text style={styles.wallpaperBannerSub}>
                    Interstellar, Dune 2, Matrix va boshqa afsonaviy fonlar
                  </Text>
                </View>

                <View style={styles.selectBtnGlass}>
                  <Text style={styles.selectBtnText}>Tanlash</Text>
                  <Ionicons name="sparkles" size={13} color="#ffffff" />
                </View>
              </GlassSurface>
            </Pressable>
          </View>

          {/* C. Tezkor Statistika Vidjeti (3 Column Glass Triplet) */}
          <View style={styles.statsTripletRow}>
            {/* Stat 1: Tomosha vaqti -> Opens History Sheet */}
            <Pressable
              onPress={() => {
                triggerHaptic('selection');
                setActiveSheet('history');
              }}
              style={styles.statColCardTouch}
            >
              <GlassSurface
                variant="card"
                radius={16}
                style={styles.statColCard}
                contentStyle={styles.statColInner}
              >
                <View style={styles.statIconOrb}>
                  <Ionicons name="time-outline" size={18} color="#ffffff" />
                </View>
                <Text style={styles.statNumberText}>148 s</Text>
                <Text style={styles.statLabelText}>Tomosha vaqti</Text>
              </GlassSurface>
            </Pressable>

            {/* Stat 2: Sevimlilar -> Navigates to Favorites Tab */}
            <Pressable
              onPress={() => {
                triggerHaptic('selection');
                router.push('/(tabs)/favorites');
              }}
              style={styles.statColCardTouch}
            >
              <GlassSurface
                variant="card"
                radius={16}
                style={styles.statColCard}
                contentStyle={styles.statColInner}
              >
                <View style={styles.statIconOrb}>
                  <Ionicons name="heart" size={18} color="#FF7597" />
                </View>
                <Text style={styles.statNumberText}>
                  {favorites.length > 0 ? `${favorites.length} ta` : '18 ta'}
                </Text>
                <Text style={styles.statLabelText}>Sevimlilar</Text>
              </GlassSurface>
            </Pressable>

            {/* Stat 3: Oflayn xotira -> Opens Downloads Sheet */}
            <Pressable
              onPress={() => {
                triggerHaptic('selection');
                setActiveSheet('downloads');
              }}
              style={styles.statColCardTouch}
            >
              <GlassSurface
                variant="card"
                radius={16}
                style={styles.statColCard}
                contentStyle={styles.statColInner}
              >
                <View style={styles.statIconOrb}>
                  <Ionicons name="cloud-done-outline" size={18} color="#ffffff" />
                </View>
                <Text style={styles.statNumberText}>{totalDownloadGbFormatted}</Text>
                <Text style={styles.statLabelText}>Oflayn xotira</Text>
              </GlassSurface>
            </Pressable>
          </View>

          {/* D. Oflayn Yuklanmalar & Device Storage Bar */}
          <GlassSurface
            variant="card"
            radius={radii.card}
            style={styles.storageGlassCard}
            contentStyle={styles.storageCardContent}
          >
            <View style={styles.storageTopRow}>
              <View style={styles.storageInfoLeft}>
                <View style={styles.storageIconOrb}>
                  <Ionicons name="folder-outline" size={18} color="#ffffff" />
                </View>
                <View>
                  <Text style={styles.storageTitleText}>Oflayn yuklanmalar</Text>
                  <Text style={styles.storageSubtitleText}>
                    {downloadList.length > 0
                      ? `${downloadList.length} ta film • ${downloadList.map(d => d.title.split(':')[0]).join(', ')}`
                      : "Oflayn filmlar yo'q"}
                  </Text>
                </View>
              </View>

              <Pressable
                onPress={() => {
                  triggerHaptic('selection');
                  setActiveSheet('downloads');
                }}
                style={styles.manageBtnTouch}
              >
                <Text style={styles.manageBtnText}>Boshqarish</Text>
              </Pressable>
            </View>

            {/* Storage Progress Dual-Bar */}
            <View style={styles.storageBarWrap}>
              <View style={styles.storageBarTrack}>
                <LinearGradient
                  colors={['rgba(255, 255, 255, 0.95)', 'rgba(255, 255, 255, 0.65)']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={[
                    styles.storageBarSegment,
                    { width: downloadList.length > 0 ? '28%' : '0%' },
                  ]}
                />
                <View
                  style={[
                    styles.storageBarSegment,
                    {
                      width: '14%',
                      backgroundColor: 'rgba(255, 255, 255, 0.30)',
                      marginLeft: 3,
                    },
                  ]}
                />
              </View>

              <View style={styles.storageLegendRow}>
                <View style={styles.storageLegendItem}>
                  <View style={styles.storageLegendDot} />
                  <Text style={styles.storageLegendLabel}>
                    Kadr filmlari ({totalDownloadGbFormatted})
                  </Text>
                </View>
                <Text style={styles.storageLegendTotal}>
                  64 GB xotiradan {downloadList.length > 0 ? '22.4 GB' : '17.6 GB'} band
                </Text>
              </View>
            </View>
          </GlassSurface>

          {/* E. 1-Guruh: Kino Tajribasi (Kadr Eco removed!) */}
          <View style={styles.sectionBlock}>
            <Text style={styles.sectionHeaderTitle}>KINO TAJRIBASI</Text>
            <GlassSurface
              variant="card"
              radius={radii.card}
              style={styles.groupGlassCard}
              contentStyle={styles.groupCardInner}
            >
              {/* Row 1: Ko'rish tarixi */}
              <Pressable
                onPress={() => {
                  triggerHaptic('selection');
                  setActiveSheet('history');
                }}
                style={styles.menuRowItem}
              >
                <View style={styles.menuRowLeft}>
                  <View style={styles.rowIconOrb}>
                    <Ionicons name="play-circle-outline" size={19} color="#ffffff" />
                  </View>
                  <View style={styles.rowTextCol}>
                    <Text style={styles.rowTitleText}>
                      Ko'rish tarixi va davom ettirish
                    </Text>
                    <Text style={styles.rowSubText}>
                      {watchHistory.length > 0
                        ? `Oxirgi tomosha: "${watchHistory[0]?.title}" (${watchHistory[0]?.timeText.split(' • ')[0]})`
                        : "Tomosha tarixi toza"}
                    </Text>
                  </View>
                </View>
                <Ionicons
                  name="chevron-forward"
                  size={16}
                  color="rgba(255, 255, 255, 0.50)"
                />
              </Pressable>

              <View style={styles.rowDivider} />

              {/* Row 2: Video va audio sifati */}
              <Pressable
                onPress={() => {
                  triggerHaptic('selection');
                  setActiveSheet('quality');
                }}
                style={styles.menuRowItem}
              >
                <View style={styles.menuRowLeft}>
                  <View style={styles.rowIconOrb}>
                    <Ionicons name="options-outline" size={19} color="#ffffff" />
                  </View>
                  <View style={styles.rowTextCol}>
                    <Text style={styles.rowTitleText}>Video va audio sifati</Text>
                    <Text style={styles.rowSubText}>
                      Standart: {videoQuality} • {audioFormat} • {frameRate}
                    </Text>
                  </View>
                </View>
                <Ionicons
                  name="chevron-forward"
                  size={16}
                  color="rgba(255, 255, 255, 0.50)"
                />
              </Pressable>

              <View style={styles.rowDivider} />

              {/* Row 3: Til va subtitr sozlamalari */}
              <Pressable
                onPress={() => {
                  triggerHaptic('selection');
                  setActiveSheet('language');
                }}
                style={styles.menuRowItem}
              >
                <View style={styles.menuRowLeft}>
                  <View style={styles.rowIconOrb}>
                    <Ionicons name="language-outline" size={19} color="#ffffff" />
                  </View>
                  <View style={styles.rowTextCol}>
                    <Text style={styles.rowTitleText}>
                      Til va subtitr sozlamalari
                    </Text>
                    <Text style={styles.rowSubText}>
                      {appLang} • Subtitr: {subSize}
                    </Text>
                  </View>
                </View>
                <Ionicons
                  name="chevron-forward"
                  size={16}
                  color="rgba(255, 255, 255, 0.50)"
                />
              </Pressable>
            </GlassSurface>
          </View>

          {/* F. 2-Guruh: Qurilmalar va Xavfsizlik (Bolalar rejimi removed!) */}
          <View style={styles.sectionBlock}>
            <Text style={styles.sectionHeaderTitle}>QURILMALAR VA XAVFSIZLIK</Text>
            <GlassSurface
              variant="card"
              radius={radii.card}
              style={styles.groupGlassCard}
              contentStyle={styles.groupCardInner}
            >
              {/* Row 1: Ulangan qurilmalar */}
              <Pressable
                onPress={() => {
                  triggerHaptic('selection');
                  setActiveSheet('devices');
                }}
                style={styles.menuRowItem}
              >
                <View style={styles.menuRowLeft}>
                  <View style={styles.rowIconOrb}>
                    <Ionicons name="tv-outline" size={19} color="#ffffff" />
                  </View>
                  <View style={styles.rowTextCol}>
                    <Text style={styles.rowTitleText}>Ulangan qurilmalar</Text>
                    <Text style={styles.rowSubText}>
                      {devicesList.length} ta qurilma faol ({devicesList.map(d => d.name.split(' ')[0]).join(', ')})
                    </Text>
                  </View>
                </View>
                <Ionicons
                  name="chevron-forward"
                  size={16}
                  color="rgba(255, 255, 255, 0.50)"
                />
              </Pressable>
            </GlassSurface>
          </View>

          {/* G. 3-Guruh: Tizim va Xizmat */}
          <View style={styles.sectionBlock}>
            <Text style={styles.sectionHeaderTitle}>TIZIM VA XIZMAT</Text>
            <GlassSurface
              variant="card"
              radius={radii.card}
              style={styles.groupGlassCard}
              contentStyle={styles.groupCardInner}
            >
              {/* Row 1: Ilova keshi va vaqtinchalik fayllar */}
              <View style={styles.menuRowItem}>
                <View style={styles.menuRowLeft}>
                  <View style={styles.rowIconOrb}>
                    <Ionicons name="trash-outline" size={19} color="#ffffff" />
                  </View>
                  <View style={styles.rowTextCol}>
                    <Text style={styles.rowTitleText}>
                      Ilova keshi va vaqtinchalik fayllar
                    </Text>
                    <Text style={styles.rowSubText}>
                      Hozirda band: {cacheSize}
                    </Text>
                  </View>
                </View>

                <Pressable
                  onPress={handleClearCache}
                  disabled={isClearingCache || isCacheCleaned}
                  style={styles.clearCacheBtnTouch}
                >
                  <View
                    style={[
                      styles.clearCacheBtnGlass,
                      isCacheCleaned && styles.clearCacheBtnCleaned,
                    ]}
                  >
                    <Text
                      style={[
                        styles.clearCacheBtnText,
                        isCacheCleaned && styles.clearCacheBtnCleanedText,
                      ]}
                    >
                      {isClearingCache
                        ? 'Tozalanmoqda...'
                        : isCacheCleaned
                        ? 'Toza ✓'
                        : 'Tozalash'}
                    </Text>
                  </View>
                </Pressable>
              </View>

              <View style={styles.rowDivider} />

              {/* Row 2: 24/7 Qo'llab-quvvatlash xizmati */}
              <Pressable
                onPress={() => {
                  triggerHaptic('selection');
                  handleSupportOpen();
                }}
                style={styles.menuRowItem}
              >
                <View style={styles.menuRowLeft}>
                  <View style={styles.rowIconOrb}>
                    <Ionicons name="headset-outline" size={19} color="#ffffff" />
                  </View>
                  <View style={styles.rowTextCol}>
                    <View style={styles.titleBadgeInline}>
                      <Text style={styles.rowTitleText}>
                        24/7 Qo'llab-quvvatlash xizmati
                      </Text>
                      <View style={styles.onlineBadge}>
                        <Text style={styles.onlineBadgeText}>ONLINE</Text>
                      </View>
                    </View>
                    <Text style={styles.rowSubText}>
                      Telegram orqali tezkor aloqa: @kadr_support_bot
                    </Text>
                  </View>
                </View>
                <Ionicons
                  name="open-outline"
                  size={16}
                  color="rgba(255, 255, 255, 0.50)"
                />
              </Pressable>

              <View style={styles.rowDivider} />

              {/* Row 3: Kadr ilova versiyasi */}
              <View style={styles.menuRowItem}>
                <View style={styles.menuRowLeft}>
                  <View style={styles.rowIconOrb}>
                    <Ionicons
                      name="information-circle-outline"
                      size={19}
                      color="#ffffff"
                    />
                  </View>
                  <View style={styles.rowTextCol}>
                    <Text style={styles.rowTitleText}>Kadr ilova versiyasi</Text>
                    <Text style={styles.rowSubText}>
                      v4.2.0-liquid (Sapphire Glass Edition)
                    </Text>
                  </View>
                </View>
                <View style={styles.updatedPill}>
                  <Text style={styles.updatedPillText}>Yangilangan</Text>
                </View>
              </View>
            </GlassSurface>
          </View>

          {/* H. Akkauntdan Xavfsiz Chiqish Tugmasi & Legal Footer */}
          <View style={styles.logoutWrapper}>
            <Pressable
              onPress={() => {
                triggerHaptic('selection');
                setActiveSheet('logout');
              }}
              style={styles.logoutBtnTouch}
            >
              <View style={styles.logoutGlassCard}>
                <Ionicons name="log-out-outline" size={19} color="#FFB4AB" />
                <Text style={styles.logoutBtnText}>
                  Akkauntdan xavfsiz chiqish
                </Text>
              </View>
            </Pressable>

            <Text style={styles.legalFooterText}>
              Kadr Inc. • Toshkent, O'zbekiston • Maxfiylik kelishuvi
            </Text>
          </View>
        </ScrollView>

        {/* =========================================================================
            BOTTOM SHEET MODALS (Colorless Optical Crystal Liquid Glass)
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

              {/* ----------------- 1. WATCH HISTORY SHEET ----------------- */}
              {activeSheet === 'history' && (
                <View style={styles.sheetContentWrap}>
                  <View style={styles.sheetHeaderRow}>
                    <View style={styles.sheetHeaderTitles}>
                      <Text style={styles.sheetTitleText}>Ko'rish tarixi</Text>
                      <Text style={styles.sheetSubText}>
                        {watchHistory.length > 0
                          ? `${watchHistory.length} ta film tomosha qilinmoqda`
                          : "Tomosha qilingan filmlar yo'q"}
                      </Text>
                    </View>
                    <Pressable
                      onPress={() => setActiveSheet(null)}
                      style={styles.sheetCloseBtn}
                    >
                      <Ionicons name="close" size={20} color="#ffffff" />
                    </Pressable>
                  </View>

                  <ScrollView
                    showsVerticalScrollIndicator={false}
                    style={styles.sheetScrollList}
                    contentContainerStyle={styles.sheetScrollListContent}
                  >
                    {watchHistory.length === 0 ? (
                      <View style={styles.emptySheetBox}>
                        <Ionicons
                          name="time-outline"
                          size={44}
                          color="rgba(255, 255, 255, 0.40)"
                        />
                        <Text style={styles.emptySheetTitle}>Tarix tozalangan</Text>
                        <Text style={styles.emptySheetSub}>
                          Siz tomosha qilgan barcha filmlar shu yerda avtomatik saqlanadi.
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
                            <Text style={styles.mediaItemSub}>
                              {item.timeText}
                            </Text>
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
                              triggerHaptic('selection');
                              setActiveSheet(null);
                              router.push(`/movie/${item.movieId}`);
                            }}
                            style={styles.mediaItemActionBtn}
                            accessibilityLabel="Davom ettirish"
                          >
                            <Ionicons name="play" size={17} color="#ffffff" />
                          </Pressable>
                        </View>
                      ))
                    )}
                  </ScrollView>

                  {watchHistory.length > 0 && (
                    <Pressable
                      onPress={handleClearHistory}
                      style={styles.sheetDangerBtn}
                    >
                      <Ionicons name="trash-outline" size={16} color="#FFB4AB" />
                      <Text style={styles.sheetDangerBtnText}>Tarixni tozalash</Text>
                    </Pressable>
                  )}
                </View>
              )}

              {/* ----------------- 2. OFFLINE DOWNLOADS SHEET ----------------- */}
              {activeSheet === 'downloads' && (
                <View style={styles.sheetContentWrap}>
                  <View style={styles.sheetHeaderRow}>
                    <View style={styles.sheetHeaderTitles}>
                      <Text style={styles.sheetTitleText}>Oflayn yuklanmalar</Text>
                      <Text style={styles.sheetSubText}>
                        {downloadList.length > 0
                          ? `${downloadList.length} ta film • ${totalDownloadGbFormatted} band`
                          : "Oflayn yuklab olingan videolar yo'q"}
                      </Text>
                    </View>
                    <Pressable
                      onPress={() => setActiveSheet(null)}
                      style={styles.sheetCloseBtn}
                    >
                      <Ionicons name="close" size={20} color="#ffffff" />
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
                          size={44}
                          color="rgba(255, 255, 255, 0.40)"
                        />
                        <Text style={styles.emptySheetTitle}>
                          Yuklangan filmlar yo'q
                        </Text>
                        <Text style={styles.emptySheetSub}>
                          Kino sahifasida yuklab olish tugmasini bosib, filmlarni internetsiz ko'ring.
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
                                <Text style={styles.mediaItemPillText}>
                                  {item.quality}
                                </Text>
                              </View>
                              <Text style={styles.mediaItemMetaText}>
                                {item.size} • {item.duration}
                              </Text>
                            </View>
                          </View>
                          <View style={styles.mediaItemActionsRow}>
                            <Pressable
                              onPress={() => {
                                triggerHaptic('selection');
                                setActiveSheet(null);
                                router.push(`/movie/${item.movieId}`);
                              }}
                              style={styles.mediaItemActionBtn}
                              accessibilityLabel="Oflayn tomosha qilish"
                            >
                              <Ionicons name="play" size={17} color="#ffffff" />
                            </Pressable>
                            <Pressable
                              onPress={() => handleRemoveDownload(item.id)}
                              style={styles.mediaItemDeleteBtn}
                              accessibilityLabel="O'chirish"
                            >
                              <Ionicons
                                name="trash-outline"
                                size={17}
                                color="#FFB4AB"
                              />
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
                    >
                      <Ionicons name="trash-outline" size={16} color="#FFB4AB" />
                      <Text style={styles.sheetDangerBtnText}>
                        Barcha yuklanmalarni tozalash
                      </Text>
                    </Pressable>
                  )}
                </View>
              )}

              {/* ----------------- 3. QUALITY SETTINGS SHEET ----------------- */}
              {activeSheet === 'quality' && (
                <View style={styles.sheetContentWrap}>
                  <View style={styles.sheetHeaderRow}>
                    <View style={styles.sheetHeaderTitles}>
                      <Text style={styles.sheetTitleText}>Video va audio sifati</Text>
                      <Text style={styles.sheetSubText}>
                        Maksimal tasvir va fazoviy tovush parametrlari
                      </Text>
                    </View>
                    <Pressable
                      onPress={() => setActiveSheet(null)}
                      style={styles.sheetCloseBtn}
                    >
                      <Ionicons name="close" size={20} color="#ffffff" />
                    </Pressable>
                  </View>

                  <ScrollView
                    showsVerticalScrollIndicator={false}
                    style={styles.sheetScrollList}
                    contentContainerStyle={styles.sheetScrollListContent}
                  >
                    {/* Section: Video */}
                    <Text style={styles.sheetSectionTitle}>VIDEO SIFATI</Text>
                    <View style={styles.optionsGroup}>
                      {[
                        { val: '4K HDR', label: '4K HDR (Ultra HD)', desc: 'Eng tiniq tasvir va Dolby Vision' },
                        { val: '1080p', label: '1080p Full HD', desc: 'Standart va yuqori tezlik' },
                        { val: '720p', label: '720p HD', desc: 'Trafikni tejash rejimi' },
                        { val: 'Avtomatik', label: 'Avtomatik', desc: 'Internet tezligiga moslashuvchi' },
                      ].map(opt => (
                        <Pressable
                          key={opt.val}
                          onPress={() => {
                            triggerHaptic('selection');
                            setVideoQuality(opt.val);
                          }}
                          style={[
                            styles.optionRow,
                            videoQuality === opt.val && styles.optionRowActive,
                          ]}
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
                              <Ionicons name="checkmark" size={14} color="#ffffff" />
                            </View>
                          ) : (
                            <View style={styles.optionRadioEmpty} />
                          )}
                        </Pressable>
                      ))}
                    </View>

                    {/* Section: Audio */}
                    <Text style={styles.sheetSectionTitle}>AUDIO FORMATI</Text>
                    <View style={styles.optionsGroup}>
                      {[
                        { val: 'Dolby Atmos', desc: '3D fazoviy kinoteatr tovushi' },
                        { val: '5.1 Surround', desc: 'Ko‘p kanalli toza akustika' },
                        { val: 'Stereo', desc: 'Oddiy quloqchinlar uchun' },
                      ].map(opt => (
                        <Pressable
                          key={opt.val}
                          onPress={() => {
                            triggerHaptic('selection');
                            setAudioFormat(opt.val);
                          }}
                          style={[
                            styles.optionRow,
                            audioFormat === opt.val && styles.optionRowActive,
                          ]}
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
                              <Ionicons name="checkmark" size={14} color="#ffffff" />
                            </View>
                          ) : (
                            <View style={styles.optionRadioEmpty} />
                          )}
                        </Pressable>
                      ))}
                    </View>

                    {/* Section: Frame Rate */}
                    <Text style={styles.sheetSectionTitle}>KADR TEZLIGI (FPS)</Text>
                    <View style={styles.optionsGroup}>
                      {[
                        { val: '60 fps', label: '60 fps (Silliq harakat)', desc: 'Harakatli sahnalar uchun eng qulay' },
                        { val: 'Standart (24 fps)', label: 'Standart (24 fps)', desc: 'Klassik kino kadrlari' },
                      ].map(opt => (
                        <Pressable
                          key={opt.val}
                          onPress={() => {
                            triggerHaptic('selection');
                            setFrameRate(opt.val);
                          }}
                          style={[
                            styles.optionRow,
                            frameRate === opt.val && styles.optionRowActive,
                          ]}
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
                              <Ionicons name="checkmark" size={14} color="#ffffff" />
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
                      triggerHaptic('success');
                      setActiveSheet(null);
                    }}
                    style={styles.sheetPrimaryBtn}
                  >
                    <Ionicons name="sparkles" size={16} color="#ffffff" />
                    <Text style={styles.sheetPrimaryBtnText}>Saqlash va Tayyor</Text>
                  </Pressable>
                </View>
              )}

              {/* ----------------- 4. LANGUAGE & SUBTITLES SHEET ----------------- */}
              {activeSheet === 'language' && (
                <View style={styles.sheetContentWrap}>
                  <View style={styles.sheetHeaderRow}>
                    <View style={styles.sheetHeaderTitles}>
                      <Text style={styles.sheetTitleText}>Til va subtitr sozlamalari</Text>
                      <Text style={styles.sheetSubText}>
                        Interfeys, ovozli tarjima va matn parametrlari
                      </Text>
                    </View>
                    <Pressable
                      onPress={() => setActiveSheet(null)}
                      style={styles.sheetCloseBtn}
                    >
                      <Ionicons name="close" size={20} color="#ffffff" />
                    </Pressable>
                  </View>

                  <ScrollView
                    showsVerticalScrollIndicator={false}
                    style={styles.sheetScrollList}
                    contentContainerStyle={styles.sheetScrollListContent}
                  >
                    {/* Section: Til */}
                    <Text style={styles.sheetSectionTitle}>ILOVA VA DUBLYAJ TILI</Text>
                    <View style={styles.optionsGroup}>
                      {[
                        { val: "O'zbekcha (PRO dublyaj)", desc: 'Professional aktyorlar ovozi' },
                        { val: 'Русский', desc: 'Дубляж и русскоязычный интерфейс' },
                        { val: 'English', desc: 'Original audio and UI' },
                      ].map(opt => (
                        <Pressable
                          key={opt.val}
                          onPress={() => {
                            triggerHaptic('selection');
                            setAppLang(opt.val);
                          }}
                          style={[
                            styles.optionRow,
                            appLang === opt.val && styles.optionRowActive,
                          ]}
                        >
                          <View style={styles.optionRowLeft}>
                            <Text
                              style={[
                                styles.optionTitle,
                                appLang === opt.val && styles.optionTitleActive,
                              ]}
                            >
                              {opt.val}
                            </Text>
                            <Text style={styles.optionDesc}>{opt.desc}</Text>
                          </View>
                          {appLang === opt.val ? (
                            <View style={styles.optionCheckCircle}>
                              <Ionicons name="checkmark" size={14} color="#ffffff" />
                            </View>
                          ) : (
                            <View style={styles.optionRadioEmpty} />
                          )}
                        </Pressable>
                      ))}
                    </View>

                    {/* Section: Subtitr tili */}
                    <Text style={styles.sheetSectionTitle}>STANDART SUBTITR</Text>
                    <View style={styles.optionsGroup}>
                      {[
                        { val: "O'zbekcha", desc: 'O‘zbekcha matnli tarjima' },
                        { val: 'Русский', desc: 'Русские субтитры' },
                        { val: "Yo'q (O'chiq)", desc: 'Subtitrlarsiz toza tomosha' },
                      ].map(opt => (
                        <Pressable
                          key={opt.val}
                          onPress={() => {
                            triggerHaptic('selection');
                            setSubLang(opt.val);
                          }}
                          style={[
                            styles.optionRow,
                            subLang === opt.val && styles.optionRowActive,
                          ]}
                        >
                          <View style={styles.optionRowLeft}>
                            <Text
                              style={[
                                styles.optionTitle,
                                subLang === opt.val && styles.optionTitleActive,
                              ]}
                            >
                              {opt.val}
                            </Text>
                            <Text style={styles.optionDesc}>{opt.desc}</Text>
                          </View>
                          {subLang === opt.val ? (
                            <View style={styles.optionCheckCircle}>
                              <Ionicons name="checkmark" size={14} color="#ffffff" />
                            </View>
                          ) : (
                            <View style={styles.optionRadioEmpty} />
                          )}
                        </Pressable>
                      ))}
                    </View>

                    {/* Section: Subtitr o'lchami */}
                    <Text style={styles.sheetSectionTitle}>SUBTITR MATN O'LCHAMI</Text>
                    <View style={styles.optionsGroup}>
                      {[
                        { val: 'Kichik', desc: 'Yengil va ixcham matn' },
                        { val: "O'rta", desc: 'Tavsiya etilgan standart o‘lcham' },
                        { val: 'Katta', desc: 'Katta va uzoqdan ko‘rinadigan shrift' },
                      ].map(opt => (
                        <Pressable
                          key={opt.val}
                          onPress={() => {
                            triggerHaptic('selection');
                            setSubSize(opt.val);
                          }}
                          style={[
                            styles.optionRow,
                            subSize === opt.val && styles.optionRowActive,
                          ]}
                        >
                          <View style={styles.optionRowLeft}>
                            <Text
                              style={[
                                styles.optionTitle,
                                subSize === opt.val && styles.optionTitleActive,
                              ]}
                            >
                              {opt.val}
                            </Text>
                            <Text style={styles.optionDesc}>{opt.desc}</Text>
                          </View>
                          {subSize === opt.val ? (
                            <View style={styles.optionCheckCircle}>
                              <Ionicons name="checkmark" size={14} color="#ffffff" />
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
                      triggerHaptic('success');
                      setActiveSheet(null);
                    }}
                    style={styles.sheetPrimaryBtn}
                  >
                    <Ionicons name="checkmark-done" size={17} color="#ffffff" />
                    <Text style={styles.sheetPrimaryBtnText}>Tayyor</Text>
                  </Pressable>
                </View>
              )}

              {/* ----------------- 5. CONNECTED DEVICES SHEET ----------------- */}
              {activeSheet === 'devices' && (
                <View style={styles.sheetContentWrap}>
                  <View style={styles.sheetHeaderRow}>
                    <View style={styles.sheetHeaderTitles}>
                      <Text style={styles.sheetTitleText}>Ulangan qurilmalar</Text>
                      <Text style={styles.sheetSubText}>
                        Hisobingizga ulangan faol qurilmalar va seanslar
                      </Text>
                    </View>
                    <Pressable
                      onPress={() => setActiveSheet(null)}
                      style={styles.sheetCloseBtn}
                    >
                      <Ionicons name="close" size={20} color="#ffffff" />
                    </Pressable>
                  </View>

                  <ScrollView
                    showsVerticalScrollIndicator={false}
                    style={styles.sheetScrollList}
                    contentContainerStyle={styles.sheetScrollListContent}
                  >
                    {devicesList.map(dev => (
                      <View key={dev.id} style={styles.deviceItemCard}>
                        <View style={styles.deviceIconOrb}>
                          <Ionicons name={dev.icon} size={20} color="#ffffff" />
                        </View>
                        <View style={styles.deviceInfoCol}>
                          <View style={styles.deviceNameRow}>
                            <Text style={styles.deviceNameText}>{dev.name}</Text>
                            {dev.isCurrent && (
                              <View style={styles.currentDeviceBadge}>
                                <Text style={styles.currentDeviceBadgeText}>
                                  Joriy qurilma
                                </Text>
                              </View>
                            )}
                          </View>
                          <Text style={styles.deviceSubText}>{dev.subtitle}</Text>
                        </View>
                        {!dev.isCurrent && (
                          <Pressable
                            onPress={() => handleRemoveDevice(dev.id)}
                            style={styles.removeDeviceBtn}
                          >
                            <Text style={styles.removeDeviceBtnText}>Chiqarish</Text>
                          </Pressable>
                        )}
                      </View>
                    ))}
                  </ScrollView>

                  {devicesList.length > 1 && (
                    <Pressable
                      onPress={handleLogoutAllOtherDevices}
                      style={styles.sheetDangerBtn}
                    >
                      <Ionicons name="log-out-outline" size={16} color="#FFB4AB" />
                      <Text style={styles.sheetDangerBtnText}>
                        Barcha boshqa qurilmalardan chiqish
                      </Text>
                    </Pressable>
                  )}
                </View>
              )}

              {/* ----------------- 6. PRO PLANS SHEET ----------------- */}
              {activeSheet === 'plans' && (
                <View style={styles.sheetContentWrap}>
                  <View style={styles.sheetHeaderRow}>
                    <View style={styles.sheetHeaderTitles}>
                      <Text style={styles.sheetTitleText}>Kadr PRO Obunasi</Text>
                      <Text style={styles.sheetSubText}>
                        4K Ultra HD, Dolby Atmos va barcha filmlar ochiq
                      </Text>
                    </View>
                    <Pressable
                      onPress={() => setActiveSheet(null)}
                      style={styles.sheetCloseBtn}
                    >
                      <Ionicons name="close" size={20} color="#ffffff" />
                    </Pressable>
                  </View>

                  <ScrollView
                    showsVerticalScrollIndicator={false}
                    style={styles.sheetScrollList}
                    contentContainerStyle={styles.sheetScrollListContent}
                  >
                    {/* Plan 1 */}
                    <GlassSurface
                      variant="card"
                      radius={16}
                      style={styles.planCard}
                      contentStyle={styles.planCardInner}
                    >
                      <View style={styles.planHeaderRow}>
                        <Text style={styles.planNameText}>1 Oylik Standart PRO</Text>
                        <Text style={styles.planPriceText}>39,000 so'm</Text>
                      </View>
                      <Text style={styles.planDescriptionText}>
                        • 4K Ultra HD & Dolby Atmos formatlar{'\n'}
                        • 4 ta qurilmada bir vaqtda tomosha{'\n'}
                        • Oflayn rejimda film yuklab olish
                      </Text>
                    </GlassSurface>

                    {/* Plan 2 */}
                    <GlassSurface
                      variant="active"
                      radius={16}
                      style={styles.planCard}
                      contentStyle={styles.planCardInner}
                    >
                      <View style={styles.planHeaderRow}>
                        <View style={styles.vipTitleWrap}>
                          <Text style={styles.planNameText}>1 Yillik VIP (Tejamkor)</Text>
                          <View style={styles.discountBadge}>
                            <Text style={styles.discountBadgeText}>-35%</Text>
                          </View>
                        </View>
                        <Text style={styles.planPriceText}>299,000 so'm</Text>
                      </View>
                      <Text style={styles.planDescriptionText}>
                        • Yillik maksimal imtiyoz va premyeralar{'\n'}
                        • Barcha filmlar va cheksiz yuklab olish{'\n'}
                        • 4 oy mutlaqo bepul
                      </Text>
                    </GlassSurface>
                  </ScrollView>

                  <Pressable
                    onPress={() => {
                      triggerHaptic('success');
                      setActiveSheet(null);
                    }}
                    style={styles.sheetPrimaryBtn}
                  >
                    <Ionicons name="sparkles" size={16} color="#ffffff" />
                    <Text style={styles.sheetPrimaryBtnText}>Obunani faollashtirish</Text>
                  </Pressable>
                </View>
              )}

              {/* ----------------- 7. NOTIFICATIONS SHEET ----------------- */}
              {activeSheet === 'notifications' && (
                <View style={styles.sheetContentWrap}>
                  <View style={styles.sheetHeaderRow}>
                    <View style={styles.sheetHeaderTitles}>
                      <Text style={styles.sheetTitleText}>Bildirishnomalar</Text>
                      <Text style={styles.sheetSubText}>
                        Premyeralar, yangiliklar va tizim xabarlari
                      </Text>
                    </View>
                    <Pressable
                      onPress={() => setActiveSheet(null)}
                      style={styles.sheetCloseBtn}
                    >
                      <Ionicons name="close" size={20} color="#ffffff" />
                    </Pressable>
                  </View>

                  <ScrollView
                    showsVerticalScrollIndicator={false}
                    style={styles.sheetScrollList}
                    contentContainerStyle={styles.sheetScrollListContent}
                  >
                    <View style={styles.notifItemCard}>
                      <View style={styles.notifIconOrb}>
                        <Ionicons name="sparkles" size={17} color="#ffffff" />
                      </View>
                      <View style={styles.notifTextCol}>
                        <Text style={styles.notifTitle}>Yangi film: Gladiator II</Text>
                        <Text style={styles.notifBody}>
                          Ridli Skottning buyuk filmi endi 4K Ultra HD sifatda premyera qilindi!
                        </Text>
                        <Text style={styles.notifTime}>Bugun, 18:30</Text>
                      </View>
                    </View>

                    <View style={styles.notifItemCard}>
                      <View style={styles.notifIconOrb}>
                        <Ionicons name="gift-outline" size={17} color="#ffffff" />
                      </View>
                      <View style={styles.notifTextCol}>
                        <Text style={styles.notifTitle}>Kadr PRO imtiyozi</Text>
                        <Text style={styles.notifBody}>
                          Sizning PRO obunangiz faol. Barcha filmlardan internetsiz foydalanishingiz mumkin.
                        </Text>
                        <Text style={styles.notifTime}>Kecha, 10:15</Text>
                      </View>
                    </View>
                  </ScrollView>

                  <Pressable
                    onPress={() => {
                      triggerHaptic('selection');
                      setActiveSheet(null);
                    }}
                    style={styles.sheetPrimaryBtn}
                  >
                    <Ionicons name="checkmark" size={16} color="#ffffff" />
                    <Text style={styles.sheetPrimaryBtnText}>Barchasini o'qilgan deb belgilash</Text>
                  </Pressable>
                </View>
              )}
            </GlassSurface>
          </View>
        </Modal>

        {/* =========================================================================
            LOGOUT CONFIRMATION MODAL (Colorless Optical Crystal Glass)
           ========================================================================= */}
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
                Haqiqatan ham o'z hisobingizdan chiqmoqchimisiz? Oflayn yuklanmalar va sozlamalar ushbu qurilmada saqlanib qoladi.
              </Text>

              <View style={styles.logoutModalActionsRow}>
                <Pressable
                  onPress={() => {
                    triggerHaptic('selection');
                    setActiveSheet(null);
                  }}
                  style={styles.logoutCancelBtn}
                >
                  <Text style={styles.logoutCancelBtnText}>Bekor qilish</Text>
                </Pressable>

                <Pressable
                  onPress={handlePerformLogout}
                  style={styles.logoutConfirmBtn}
                >
                  <Ionicons name="log-out" size={16} color="#ffffff" />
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
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.18)',
  },
  headerInner: {
    height: 60,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerOrbBtn: {
    width: 38,
    height: 38,
  },
  headerOrbGlass: {
    width: 38,
    height: 38,
  },
  headerOrbInner: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  unreadIndicatorDot: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: '#ffffff',
    borderWidth: 1.5,
    borderColor: '#050b16',
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    gap: 14,
  },
  // Hero Card
  heroGlassCard: {
    width: '100%',
    position: 'relative',
    overflow: 'hidden',
  },
  heroCardContent: {
    padding: 16,
    gap: 14,
  },
  specularSheenLine: {
    position: 'absolute',
    top: 0,
    left: 20,
    right: 20,
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.55)',
  },
  heroProfileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  avatarWrap: {
    position: 'relative',
  },
  avatarBorderRing: {
    width: 68,
    height: 68,
    borderRadius: 34,
    padding: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarImage: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  avatarBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#FFB95F',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#050b16',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 4,
    elevation: 4,
  },
  heroInfoCol: {
    flex: 1,
    justifyContent: 'center',
  },
  userNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  userNameText: {
    fontSize: 19,
    fontWeight: '800',
    color: '#ffffff',
    letterSpacing: -0.3,
  },
  userHandleText: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.65)',
    marginTop: 2,
  },
  rankPill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 6,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 9999,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.28)',
  },
  rankPillText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#ffffff',
    letterSpacing: 0.3,
  },
  // PRO Sub Card
  proSubCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.20)',
    padding: 12,
    gap: 12,
  },
  proSubCardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  proInfoLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  proStarOrb: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(255, 255, 255, 0.10)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.30)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  proBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  proTitleText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#ffffff',
  },
  proActiveTag: {
    paddingHorizontal: 6,
    paddingVertical: 1.5,
    borderRadius: 6,
    backgroundColor: 'rgba(255, 185, 95, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(255, 185, 95, 0.45)',
  },
  proActiveTagText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#FFB95F',
    letterSpacing: 0.4,
  },
  proExpiryText: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.65)',
    marginTop: 2,
  },
  daysLeftPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 9999,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.24)',
  },
  daysLeftText: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#FFB95F',
  },
  proCtaTouch: {
    width: '100%',
  },
  proCtaGlass: {
    width: '100%',
  },
  proCtaInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  proCtaText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#ffffff',
    letterSpacing: 0.2,
  },
  // Section Headers & Blocks
  sectionBlock: {
    gap: 8,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
  },
  sectionHeaderTitle: {
    fontSize: 11.5,
    fontWeight: '800',
    color: 'rgba(255, 255, 255, 0.70)',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  activeWallpaperIndicatorPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 8,
    paddingVertical: 2.5,
    borderRadius: 9999,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.24)',
  },
  pulseDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#ffffff',
  },
  activeWallpaperIndicatorText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#ffffff',
  },
  // Wallpaper Banner
  wallpaperBannerTouch: {
    width: '100%',
  },
  wallpaperBannerGlass: {
    width: '100%',
  },
  wallpaperBannerInner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    gap: 12,
  },
  wallpaperThumbWrap: {
    width: 46,
    height: 46,
    borderRadius: 12,
    overflow: 'hidden',
    position: 'relative',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.35)',
  },
  wallpaperThumbImage: {
    width: '100%',
    height: '100%',
  },
  wallpaperThumbOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  wallpaperBannerInfo: {
    flex: 1,
  },
  wallpaperTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  wallpaperBannerTitle: {
    fontSize: 14.5,
    fontWeight: '700',
    color: '#ffffff',
  },
  countBadgePill: {
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 5,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
  },
  countBadgeText: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#ffffff',
    letterSpacing: 0.3,
  },
  wallpaperBannerSub: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.65)',
    marginTop: 2,
  },
  selectBtnGlass: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.35)',
  },
  selectBtnText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#ffffff',
  },
  // Stats Triplet Row
  statsTripletRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    width: '100%',
  },
  statColCardTouch: {
    flex: 1,
  },
  statColCard: {
    flex: 1,
  },
  statColInner: {
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 6,
  },
  statIconOrb: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  statNumberText: {
    fontSize: 16.5,
    fontWeight: '800',
    color: '#ffffff',
    letterSpacing: -0.2,
  },
  statLabelText: {
    fontSize: 10.5,
    color: 'rgba(255, 255, 255, 0.65)',
    marginTop: 2,
  },
  // Storage Progress Card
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
  },
  storageInfoLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  storageIconOrb: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  storageTitleText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#ffffff',
  },
  storageSubtitleText: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.65)',
    marginTop: 2,
  },
  manageBtnTouch: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  manageBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#ffffff',
  },
  storageBarWrap: {
    gap: 6,
  },
  storageBarTrack: {
    width: '100%',
    height: 9,
    borderRadius: 4.5,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.20)',
    flexDirection: 'row',
    padding: 1,
    overflow: 'hidden',
  },
  storageBarSegment: {
    height: '100%',
    borderRadius: 3.5,
  },
  storageLegendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  storageLegendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  storageLegendDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#ffffff',
  },
  storageLegendLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.85)',
  },
  storageLegendTotal: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.60)',
  },
  // Group Glass Card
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
    paddingVertical: 12,
  },
  menuRowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
    paddingRight: 8,
  },
  rowIconOrb: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowTextCol: {
    flex: 1,
  },
  rowTitleText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#ffffff',
  },
  rowSubText: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.65)',
    marginTop: 2,
  },
  rowDivider: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    marginLeft: 62,
    marginRight: 14,
  },
  titleBadgeInline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  onlineBadge: {
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 4,
    backgroundColor: 'rgba(74, 222, 128, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(74, 222, 128, 0.40)',
  },
  onlineBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#4ade80',
    letterSpacing: 0.3,
  },
  updatedPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 9999,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.20)',
  },
  updatedPillText: {
    fontSize: 10.5,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.70)',
  },
  clearCacheBtnTouch: {
    alignSelf: 'center',
  },
  clearCacheBtnGlass: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.10)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.30)',
  },
  clearCacheBtnCleaned: {
    backgroundColor: 'rgba(74, 222, 128, 0.15)',
    borderColor: 'rgba(74, 222, 128, 0.40)',
  },
  clearCacheBtnText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#ffffff',
  },
  clearCacheBtnCleanedText: {
    color: '#4ade80',
  },
  // Logout & Footer
  logoutWrapper: {
    marginTop: 6,
    gap: 12,
  },
  logoutBtnTouch: {
    width: '100%',
  },
  logoutGlassCard: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: radii.card,
    backgroundColor: 'rgba(239, 68, 68, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255, 180, 171, 0.35)',
  },
  logoutBtnText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#FFB4AB',
  },
  legalFooterText: {
    fontSize: 11,
    textAlign: 'center',
    color: 'rgba(255, 255, 255, 0.45)',
    paddingBottom: 8,
  },
  // Bottom Sheets Container
  modalBackdropBottom: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.72)',
    justifyContent: 'flex-end',
  },
  sheetContainerGlass: {
    width: '100%',
    maxHeight: '85%',
    borderTopLeftRadius: radii.sheet,
    borderTopRightRadius: radii.sheet,
    overflow: 'hidden',
  },
  sheetInnerPadding: {
    padding: 18,
    paddingBottom: spacing.xxl + 8,
  },
  sheetHandle: {
    width: 44,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.35)',
    alignSelf: 'center',
    marginBottom: 12,
  },
  sheetContentWrap: {
    gap: 14,
  },
  sheetHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sheetHeaderTitles: {
    flex: 1,
  },
  sheetTitleText: {
    fontSize: 18,
    fontWeight: '800',
    color: '#ffffff',
    letterSpacing: -0.2,
  },
  sheetSubText: {
    fontSize: 11.5,
    color: 'rgba(255, 255, 255, 0.65)',
    marginTop: 2,
  },
  sheetCloseBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.10)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
  },
  sheetScrollList: {
    maxHeight: 380,
  },
  sheetScrollListContent: {
    gap: 10,
    paddingVertical: 4,
  },
  sheetSectionTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: 'rgba(255, 255, 255, 0.60)',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginTop: 6,
    marginBottom: 2,
  },
  // Media Items (History & Downloads)
  mediaItemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.16)',
    gap: 12,
  },
  mediaItemThumb: {
    width: 52,
    height: 52,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  mediaItemInfo: {
    flex: 1,
    gap: 3,
  },
  mediaItemTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#ffffff',
  },
  mediaItemSub: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.65)',
  },
  mediaProgressBarTrack: {
    width: '100%',
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    overflow: 'hidden',
    marginTop: 4,
  },
  mediaProgressBarFill: {
    height: '100%',
    borderRadius: 2,
    backgroundColor: '#ffffff',
  },
  mediaItemBadgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 2,
  },
  mediaItemPill: {
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.28)',
  },
  mediaItemPillText: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#ffffff',
  },
  mediaItemMetaText: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.65)',
  },
  mediaItemActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  mediaItemActionBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  mediaItemDeleteBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(239, 68, 68, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255, 180, 171, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptySheetBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 32,
    gap: 8,
  },
  emptySheetTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#ffffff',
  },
  emptySheetSub: {
    fontSize: 12,
    textAlign: 'center',
    color: 'rgba(255, 255, 255, 0.60)',
    paddingHorizontal: 24,
    lineHeight: 18,
  },
  sheetDangerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: 'rgba(239, 68, 68, 0.10)',
    borderWidth: 1,
    borderColor: 'rgba(255, 180, 171, 0.32)',
    marginTop: 4,
  },
  sheetDangerBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFB4AB',
  },
  sheetPrimaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 13,
    borderRadius: radii.full,
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.40)',
    marginTop: 6,
  },
  sheetPrimaryBtnText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#ffffff',
    letterSpacing: 0.2,
  },
  // Options Rows (Quality & Language)
  optionsGroup: {
    gap: 6,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
  },
  optionRowActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    borderColor: 'rgba(255, 255, 255, 0.45)',
  },
  optionRowLeft: {
    flex: 1,
    gap: 2,
  },
  optionTitle: {
    fontSize: 13.5,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.85)',
  },
  optionTitleActive: {
    color: '#ffffff',
    fontWeight: '800',
  },
  optionDesc: {
    fontSize: 10.5,
    color: 'rgba(255, 255, 255, 0.55)',
  },
  optionCheckCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    borderWidth: 1,
    borderColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionRadioEmpty: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.30)',
  },
  // Devices Sheet Items
  deviceItemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.16)',
    gap: 12,
  },
  deviceIconOrb: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  deviceInfoCol: {
    flex: 1,
    gap: 2,
  },
  deviceNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  deviceNameText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#ffffff',
  },
  currentDeviceBadge: {
    paddingHorizontal: 6,
    paddingVertical: 1.5,
    borderRadius: 6,
    backgroundColor: 'rgba(74, 222, 128, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(74, 222, 128, 0.40)',
  },
  currentDeviceBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#4ade80',
  },
  deviceSubText: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.65)',
  },
  removeDeviceBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: 'rgba(239, 68, 68, 0.10)',
    borderWidth: 1,
    borderColor: 'rgba(255, 180, 171, 0.30)',
  },
  removeDeviceBtnText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#FFB4AB',
  },
  // Plans Sheet Items
  planCard: {
    width: '100%',
  },
  planCardInner: {
    padding: 14,
    gap: 6,
  },
  planHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  vipTitleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  planNameText: {
    fontSize: 14.5,
    fontWeight: '700',
    color: '#ffffff',
  },
  planPriceText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#ffffff',
  },
  discountBadge: {
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 185, 95, 0.20)',
    borderWidth: 1,
    borderColor: 'rgba(255, 185, 95, 0.50)',
  },
  discountBadgeText: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#FFB95F',
  },
  planDescriptionText: {
    fontSize: 11.5,
    lineHeight: 18,
    color: 'rgba(255, 255, 255, 0.70)',
  },
  // Notifications Sheet Items
  notifItemCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 12,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.16)',
    gap: 12,
  },
  notifIconOrb: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.10)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.28)',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  notifTextCol: {
    flex: 1,
    gap: 3,
  },
  notifTitle: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#ffffff',
  },
  notifBody: {
    fontSize: 11.5,
    color: 'rgba(255, 255, 255, 0.70)',
    lineHeight: 16,
  },
  notifTime: {
    fontSize: 10,
    color: 'rgba(255, 255, 255, 0.45)',
    marginTop: 2,
  },
  // Logout Centered Dialog
  modalBackdropCenter: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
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
    backgroundColor: 'rgba(239, 68, 68, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255, 180, 171, 0.40)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  logoutModalTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#ffffff',
    textAlign: 'center',
  },
  logoutModalDesc: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.70)',
    textAlign: 'center',
    lineHeight: 18,
  },
  logoutModalActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    width: '100%',
    marginTop: 6,
  },
  logoutCancelBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoutCancelBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#ffffff',
  },
  logoutConfirmBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: 'rgba(239, 68, 68, 0.85)',
    borderWidth: 1,
    borderColor: '#FFB4AB',
  },
  logoutConfirmBtnText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#ffffff',
  },
});
