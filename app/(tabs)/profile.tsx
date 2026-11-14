import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Alert,
  Modal,
  Linking,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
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

// 3D Pure Optical Glass Toggle Switch matching Stitch Reference
interface GlassSwitchProps {
  value: boolean;
  onValueChange: (val: boolean) => void;
  iconOn?: keyof typeof Ionicons.glyphMap;
  iconOff?: keyof typeof Ionicons.glyphMap;
}

function GlassSwitch({ value, onValueChange, iconOn, iconOff }: GlassSwitchProps) {
  const translateX = useSharedValue(value ? 24 : 2);

  useEffect(() => {
    translateX.value = withSpring(value ? 24 : 2, {
      damping: 18,
      stiffness: 240,
      mass: 0.8,
    });
  }, [value, translateX]);

  const thumbAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  const handleToggle = () => {
    try {
      Haptics.selectionAsync();
    } catch {
      // Haptics fallback
    }
    onValueChange(!value);
  };

  return (
    <Pressable
      onPress={handleToggle}
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      style={styles.switchPressable}
    >
      <View
        style={[
          styles.switchTrack,
          {
            backgroundColor: value
              ? 'rgba(255, 255, 255, 0.26)'
              : 'rgba(255, 255, 255, 0.08)',
            borderColor: value
              ? 'rgba(255, 255, 255, 0.50)'
              : 'rgba(255, 255, 255, 0.24)',
          },
        ]}
      >
        <Animated.View style={[styles.switchThumb, thumbAnimatedStyle]}>
          <LinearGradient
            colors={[
              'rgba(255, 255, 255, 0.98)',
              'rgba(255, 255, 255, 0.72)',
              'rgba(255, 255, 255, 0.40)',
            ]}
            style={styles.switchThumbGradient}
          >
            {value && iconOn ? (
              <Ionicons name={iconOn} size={13} color="#002e38" />
            ) : !value && iconOff ? (
              <Ionicons name={iconOff} size={13} color="rgba(0, 0, 0, 0.5)" />
            ) : null}
          </LinearGradient>
        </Animated.View>
      </View>
    </Pressable>
  );
}

export default function ProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();

  const user = useAppStore(s => s.user);
  const activeProfile = useAppStore(s => s.activeProfile);
  const logout = useAppStore(s => s.logout);
  const downloads = useAppStore(s => s.downloads);
  const favorites = useAppStore(s => s.favorites);
  const selectedWallpaper = useAppStore(s => s.selectedWallpaper);
  const settings = useAppStore(s => s.settings);
  const updateSettings = useAppStore(s => s.updateSettings);

  // Local interactive states
  const [plansModalVisible, setPlansModalVisible] = useState(false);
  const [qualityModalVisible, setQualityModalVisible] = useState(false);
  const [selectedQuality, setSelectedQuality] = useState('4K HDR • Dolby Atmos');
  const [ecoMode, setEcoMode] = useState(settings?.dataSaver || false);
  const [kidsMode, setKidsMode] = useState(activeProfile?.isKids || false);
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

  const handleEcoToggle = (val: boolean) => {
    setEcoMode(val);
    updateSettings({ dataSaver: val });
  };

  const handleKidsToggle = (val: boolean) => {
    if (val) {
      Alert.alert(
        'Bolalar xavfsiz rejimi',
        'Bolalar profiliga o‘tish yoki PIN kod orqali qulflashni xohlaysizmi?',
        [
          { text: 'Bekor qilish', style: 'cancel' },
          {
            text: 'Faollashtirish',
            onPress: () => {
              setKidsMode(true);
              router.push('/(auth)/profiles');
            },
          },
        ]
      );
    } else {
      setKidsMode(false);
    }
  };

  const handleClearCache = () => {
    if (isCacheCleaned || isClearingCache) return;
    setIsClearingCache(true);
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch {}

    setTimeout(() => {
      setIsClearingCache(false);
      setIsCacheCleaned(true);
      setCacheSize('0 KB');
      try {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } catch {}
    }, 600);
  };

  const handleSupportOpen = async () => {
    const url = 'https://t.me/kadr_support_bot';
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        Alert.alert('Qo‘llab-quvvatlash', 'Telegram bot manzili: @kadr_support_bot');
      }
    } catch {
      Alert.alert('Qo‘llab-quvvatlash', 'Telegram bot manzili: @kadr_support_bot');
    }
  };

  const handleLogout = () => {
    Alert.alert(
      t('profile.logout', 'Akkauntdan chiqish'),
      t('profile.logoutConfirm', 'Haqiqatan ham hisobingizdan xavfsiz chiqmoqchimisiz?'),
      [
        { text: t('common.cancel', 'Bekor qilish'), style: 'cancel' },
        {
          text: t('profile.logout', 'Chiqish'),
          style: 'destructive',
          onPress: async () => {
            try {
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
            } catch {}
            await logout();
            router.replace('/(auth)/welcome');
          },
        },
      ]
    );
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
                  try {
                    Haptics.selectionAsync();
                  } catch {}
                  Alert.alert(
                    'Bildirishnomalar',
                    'Yangi xabarlar va film premyeralari tez orada shu yerda aks etadi.'
                  );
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
                onPress={() => router.push('/(auth)/profiles')}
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
                onPress={() => setPlansModalVisible(true)}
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
              onPress={() => router.push('/(auth)/wallpaper')}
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
            {/* Stat 1: Tomosha vaqti */}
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

            {/* Stat 2: Sevimlilar */}
            <Pressable
              onPress={() => router.push('/(tabs)/favorites')}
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

            {/* Stat 3: Oflayn xotira */}
            <Pressable
              onPress={() => router.push('/downloads')}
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
                <Text style={styles.statNumberText}>4.8 GB</Text>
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
                    {downloads.length > 0
                      ? `${downloads.length} ta film yuklangan`
                      : '2 ta film • Dune 2, Interstellar'}
                  </Text>
                </View>
              </View>

              <Pressable
                onPress={() => router.push('/downloads')}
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
                  style={[styles.storageBarSegment, { width: '28%' }]}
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
                  <Text style={styles.storageLegendLabel}>Kadr filmlari (4.8 GB)</Text>
                </View>
                <Text style={styles.storageLegendTotal}>
                  64 GB xotiradan 22.4 GB band
                </Text>
              </View>
            </View>
          </GlassSurface>

          {/* E. 1-Guruh: Kino Tajribasi */}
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
                  try {
                    Haptics.selectionAsync();
                  } catch {}
                  Alert.alert(
                    'Ko‘rish tarixi',
                    'Oxirgi tomosha qilingan film: Oppenheimer (48-daqiqa)'
                  );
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
                      Oxirgi tomosha: "Oppenheimer" (48-daqiqa)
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
                onPress={() => setQualityModalVisible(true)}
                style={styles.menuRowItem}
              >
                <View style={styles.menuRowLeft}>
                  <View style={styles.rowIconOrb}>
                    <Ionicons name="options-outline" size={19} color="#ffffff" />
                  </View>
                  <View style={styles.rowTextCol}>
                    <Text style={styles.rowTitleText}>Video va audio sifati</Text>
                    <Text style={styles.rowSubText}>
                      Standart: {selectedQuality} • 60 fps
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

              {/* Row 3: Kadr Eco (Trafik tejash) with 3D Glass Switch */}
              <View style={styles.menuRowItem}>
                <View style={styles.menuRowLeft}>
                  <View style={styles.rowIconOrb}>
                    <Ionicons name="leaf-outline" size={19} color="#ffffff" />
                  </View>
                  <View style={styles.rowTextCol}>
                    <Text style={styles.rowTitleText}>Kadr Eco (Trafik tejash)</Text>
                    <Text style={styles.rowSubText}>
                      Mobil internetda sifatni avtomatik moslash
                    </Text>
                  </View>
                </View>
                <GlassSwitch
                  value={ecoMode}
                  onValueChange={handleEcoToggle}
                  iconOn="leaf"
                />
              </View>

              <View style={styles.rowDivider} />

              {/* Row 4: Til va subtitr sozlamalari */}
              <Pressable
                onPress={() => router.push('/settings')}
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
                      O'zbekcha PRO dublyaj • Subtitr: O'rta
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

          {/* F. 2-Guruh: Oila va Xavfsizlik */}
          <View style={styles.sectionBlock}>
            <Text style={styles.sectionHeaderTitle}>OILA VA XAVFSIZLIK</Text>
            <GlassSurface
              variant="card"
              radius={radii.card}
              style={styles.groupGlassCard}
              contentStyle={styles.groupCardInner}
            >
              {/* Row 1: Bolalar xavfsiz rejimi with PIN tag & Glass Switch */}
              <View style={styles.menuRowItem}>
                <View style={styles.menuRowLeft}>
                  <View style={styles.rowIconOrb}>
                    <Ionicons name="shield-checkmark-outline" size={19} color="#ffffff" />
                  </View>
                  <View style={styles.rowTextCol}>
                    <View style={styles.titleBadgeInline}>
                      <Text style={styles.rowTitleText}>Bolalar xavfsiz rejimi</Text>
                      <View style={styles.pinBadge}>
                        <Text style={styles.pinBadgeText}>PIN</Text>
                      </View>
                    </View>
                    <Text style={styles.rowSubText}>
                      16+ va 18+ filmlarni PIN kod bilan qulflash
                    </Text>
                  </View>
                </View>
                <GlassSwitch
                  value={kidsMode}
                  onValueChange={handleKidsToggle}
                  iconOn="lock-closed"
                  iconOff="lock-open-outline"
                />
              </View>

              <View style={styles.rowDivider} />

              {/* Row 2: Ulangan qurilmalar */}
              <Pressable
                onPress={() => router.push('/settings')}
                style={styles.menuRowItem}
              >
                <View style={styles.menuRowLeft}>
                  <View style={styles.rowIconOrb}>
                    <Ionicons name="tv-outline" size={19} color="#ffffff" />
                  </View>
                  <View style={styles.rowTextCol}>
                    <Text style={styles.rowTitleText}>Ulangan qurilmalar</Text>
                    <Text style={styles.rowSubText}>
                      3 ta qurilma faol (Samsung TV, iPhone 15, iPad)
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
              <Pressable onPress={handleSupportOpen} style={styles.menuRowItem}>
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
            <Pressable onPress={handleLogout} style={styles.logoutBtnTouch}>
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

        {/* MODAL: PRO Plans & Subscription Sheet */}
        <Modal
          visible={plansModalVisible}
          transparent={true}
          animationType="slide"
          onRequestClose={() => setPlansModalVisible(false)}
        >
          <View style={styles.modalBackdrop}>
            <Pressable
              style={StyleSheet.absoluteFill}
              onPress={() => setPlansModalVisible(false)}
            />
            <GlassSurface
              variant="sheet"
              radius={radii.sheet}
              style={styles.plansSheet}
              contentStyle={styles.plansSheetInner}
            >
              <View style={styles.sheetHandle} />

              <View style={styles.plansHeaderRow}>
                <View>
                  <Text style={styles.plansTitle}>Kadr PRO Obunasi</Text>
                  <Text style={styles.plansSub}>
                    4K Ultra HD, Dolby Atmos va barcha filmlar ochiq
                  </Text>
                </View>
                <Pressable
                  onPress={() => setPlansModalVisible(false)}
                  style={styles.closeModalBtn}
                >
                  <Ionicons name="close" size={20} color="#ffffff" />
                </Pressable>
              </View>

              {/* Plan 1: 1 Oylik */}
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

              {/* Plan 2: 1 Yillik VIP */}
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

              {/* Activate Button */}
              <Pressable
                onPress={() => {
                  try {
                    Haptics.notificationAsync(
                      Haptics.NotificationFeedbackType.Success
                    );
                  } catch {}
                  Alert.alert(
                    'Muvaffaqiyatli',
                    'Kadr PRO obunasi muvaffaqiyatli uzaytirildi!'
                  );
                  setPlansModalVisible(false);
                }}
                style={styles.activateBtnTouch}
              >
                <GlassSurface
                  variant="glow"
                  radius={radii.full}
                  style={styles.activateBtnGlass}
                  contentStyle={styles.activateBtnInner}
                >
                  <Ionicons name="sparkles" size={16} color="#ffffff" />
                  <Text style={styles.activateBtnText}>Obunani faollashtirish</Text>
                </GlassSurface>
              </Pressable>
            </GlassSurface>
          </View>
        </Modal>

        {/* MODAL: Video & Audio Quality Sheet */}
        <Modal
          visible={qualityModalVisible}
          transparent={true}
          animationType="fade"
          onRequestClose={() => setQualityModalVisible(false)}
        >
          <View style={styles.modalBackdropCenter}>
            <Pressable
              style={StyleSheet.absoluteFill}
              onPress={() => setQualityModalVisible(false)}
            />
            <GlassSurface
              variant="sheet"
              radius={radii.sheet}
              style={styles.qualityDialogCard}
              contentStyle={styles.qualityDialogInner}
            >
              <Text style={styles.qualityDialogTitle}>Video va audio sifati</Text>
              <Text style={styles.qualityDialogSub}>
                Kino tomosha qilishda standart sifatni tanlang
              </Text>

              {[
                { id: '4k', label: '4K HDR • Dolby Atmos (Maksimal)' },
                { id: '1080p', label: 'Full HD 1080p (Standart)' },
                { id: '720p', label: 'HD 720p (Trafik tejovchi)' },
                { id: 'auto', label: 'Avtomatik (Internetga moslashuvchi)' },
              ].map(opt => {
                const labelPrefix = opt.label.split(' ')[0] ?? '';
                const isSelected = selectedQuality.startsWith(labelPrefix);
                return (
                  <Pressable
                    key={opt.id}
                    onPress={() => {
                      setSelectedQuality(opt.label.split(' (')[0] ?? opt.label);
                      setQualityModalVisible(false);
                      try {
                        Haptics.selectionAsync();
                      } catch {}
                    }}
                    style={styles.qualityOptionItem}
                  >
                    <Text
                      style={[
                        styles.qualityOptionText,
                        isSelected && styles.qualityOptionSelectedText,
                      ]}
                    >
                      {opt.label}
                    </Text>
                    {isSelected && (
                      <Ionicons name="checkmark" size={18} color="#ffffff" />
                    )}
                  </Pressable>
                );
              })}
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
  pinBadge: {
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.28)',
  },
  pinBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#ffffff',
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
  // 3D Glass Switch
  switchPressable: {
    padding: 2,
  },
  switchTrack: {
    width: 54,
    height: 30,
    borderRadius: 15,
    borderWidth: 1,
    justifyContent: 'center',
    position: 'relative',
  },
  switchThumb: {
    position: 'absolute',
    width: 26,
    height: 26,
    borderRadius: 13,
  },
  switchThumbGradient: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#ffffff',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 3,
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
  // Modals
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.70)',
    justifyContent: 'flex-end',
  },
  plansSheet: {
    width: '100%',
    borderTopLeftRadius: radii.sheet,
    borderTopRightRadius: radii.sheet,
  },
  plansSheetInner: {
    padding: 18,
    paddingBottom: spacing.xxl,
    gap: 12,
  },
  sheetHandle: {
    width: 44,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.35)',
    alignSelf: 'center',
    marginBottom: 4,
  },
  plansHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  plansTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: '#ffffff',
  },
  plansSub: {
    fontSize: 11.5,
    color: 'rgba(255, 255, 255, 0.65)',
    marginTop: 2,
  },
  closeModalBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.10)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
  },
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
  activateBtnTouch: {
    width: '100%',
    marginTop: 4,
  },
  activateBtnGlass: {
    width: '100%',
  },
  activateBtnInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 13,
  },
  activateBtnText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#ffffff',
    letterSpacing: 0.3,
  },
  // Quality Modal Center
  modalBackdropCenter: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  qualityDialogCard: {
    width: '100%',
    maxWidth: 380,
  },
  qualityDialogInner: {
    padding: 18,
    gap: 12,
  },
  qualityDialogTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#ffffff',
  },
  qualityDialogSub: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.65)',
    marginBottom: 4,
  },
  qualityOptionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 11,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.18)',
  },
  qualityOptionText: {
    fontSize: 13,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.85)',
  },
  qualityOptionSelectedText: {
    color: '#ffffff',
    fontWeight: '800',
  },
});
