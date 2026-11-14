import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  Animated,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { KadrLogo } from '../../src/components/KadrLogo';
import { LiquidWallpaper } from '../../src/ui/LiquidWallpaper';
import { GlassSurface } from '../../src/ui/GlassSurface';
import { localArt } from '../../assets/art';
import { useAppStore } from '../../src/store';
import { colors, radii, spacing } from '../../src/theme/tokens';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_GAP = 12;
const CARD_PADDING = 20;
const CARD_WIDTH = (SCREEN_WIDTH - CARD_PADDING * 2 - CARD_GAP) / 2;

interface WallpaperOption {
  id: string;
  key: keyof typeof localArt;
  title: string;
  subtitle: string;
  altDescription: string;
}

const WALLPAPER_OPTIONS: WallpaperOption[] = [
  {
    id: 'interstellar',
    key: 'wallpaper-interstellar',
    title: 'Interstellar',
    subtitle: 'Gargantua qora tuynugi',
    altDescription: 'Gargantua supermassive black hole cosmic render',
  },
  {
    id: 'dune',
    key: 'wallpaper-dune',
    title: 'Dune: 2-Qism',
    subtitle: 'Arrakis oltin bo‘roni',
    altDescription: 'Arrakis desert dunes and glowing amber sand storm',
  },
  {
    id: 'bladerunner',
    key: 'wallpaper-bladerunner',
    title: 'Blade Runner 2049',
    subtitle: 'Neon kiber shahar',
    altDescription: 'Misty neon cyberpunk futuristic city',
  },
  {
    id: 'gladiator',
    key: 'wallpaper-gladiator',
    title: 'Gladiator II',
    subtitle: 'Rim tilla nurlari',
    altDescription: 'Roman Colosseum with golden sunbeams',
  },
  {
    id: 'oppenheimer',
    key: 'wallpaper-oppenheimer',
    title: 'Oppenheimer',
    subtitle: 'Trinity olovli alanga',
    altDescription: 'Trinity atomic explosion fireball practical effect',
  },
  {
    id: 'matrix',
    key: 'wallpaper-matrix',
    title: 'Matrix Neo',
    subtitle: 'Kiber kod portal',
    altDescription: 'Vertical falling green digital code glyphs portal',
  },
];

export default function WallpaperPickerScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const selectedWallpaper = useAppStore(s => s.selectedWallpaper);
  const setSelectedWallpaper = useAppStore(s => s.setSelectedWallpaper);

  const [activeKey, setActiveKey] = useState<string>(
    selectedWallpaper || 'wallpaper-interstellar'
  );
  const [submitting, setSubmitting] = useState(false);

  // Animation values
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Pulse animation for active step dot
    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 0.35, duration: 800, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
      ])
    );
    pulseLoop.start();

    return () => pulseLoop.stop();
  }, [pulseAnim]);

  const handleBack = () => {
    try {
      Haptics.selectionAsync();
    } catch {
      // fallback
    }
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(tabs)' as any);
    }
  };

  const handleSelect = (option: WallpaperOption) => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {
      // fallback
    }
    setActiveKey(option.key);
    // Persist live to store so underlying LiquidWallpaper updates instantly
    setSelectedWallpaper(option.key);
  };

  const handleApplyAndContinue = async () => {
    try {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch {
      // fallback
    }
    setSubmitting(true);
    setSelectedWallpaper(activeKey);

    // Brief smooth transition
    setTimeout(() => {
      setSubmitting(false);
      router.replace('/(tabs)' as any);
    }, 600);
  };

  const handleSkip = () => {
    try {
      Haptics.selectionAsync();
    } catch {
      // fallback
    }
    // Retain currently selected or default interstellar
    if (!selectedWallpaper) {
      setSelectedWallpaper('wallpaper-interstellar');
    }
    router.replace('/(tabs)' as any);
  };

  const activeOption =
    WALLPAPER_OPTIONS.find(o => o.key === activeKey) ?? WALLPAPER_OPTIONS[0]!;

  return (
    <LiquidWallpaper customArtKey={activeKey as keyof typeof localArt}>
      <View style={[styles.container, { paddingTop: insets.top }]}>
        {/* Top Header Bar */}
        <View style={styles.header}>
          <Pressable
            onPress={handleBack}
            style={({ pressed }) => [
              styles.backButton,
              pressed && styles.buttonPressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel="Orqaga qaytish"
          >
            <BlurView intensity={30} tint="dark" style={StyleSheet.absoluteFill} />
            <LinearGradient
              colors={['rgba(255, 255, 255, 0.12)', 'rgba(255, 255, 255, 0.03)']}
              style={StyleSheet.absoluteFill}
            />
            <Ionicons name="chevron-back" size={20} color="#dfe2f3" />
          </Pressable>

          {/* KADR Logo + Wordmark */}
          <View style={styles.logoRow}>
            <KadrLogo size={32} />
            <Text style={styles.brandWordmark}>
              KADR<Text style={styles.brandDot}>•</Text>
            </Text>
          </View>

          {/* Right Spacer for optical balance */}
          <View style={styles.headerSpacer} />
        </View>

        {/* Scrollable Content */}
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: insets.bottom + 24 },
          ]}
        >
          {/* Stepper & Heading */}
          <View style={styles.stepContainer}>
            <View style={styles.stepRow}>
              {/* Step Capsule */}
              <View style={styles.stepCapsule}>
                <Animated.View
                  style={[
                    styles.pulsingDot,
                    { opacity: pulseAnim },
                  ]}
                />
                <Text style={styles.stepCapsuleText}>1-QADAM / SHAXSIY MUHIT</Text>
              </View>

              {/* Progress Indicator Bars: 1 active, 2 inactive */}
              <View style={styles.progressRow}>
                <View style={styles.progressBarActive} />
                <View style={styles.progressBarInactive} />
                <View style={styles.progressBarInactive} />
              </View>
            </View>

            <Text style={styles.mainTitle}>
              O‘zingizga yoqqan kino fonini tanlang
            </Text>
            <Text style={styles.mainSubtitle}>
              Tanlagan foningiz ilovaga kirganingizda avtomatik asosiy fon sifatida o‘rnatiladi. Xohlagan vaqtda profildan o‘zgartirishingiz mumkin.
            </Text>
          </View>

          {/* 6 Cinema Wallpapers 2-Column Grid */}
          <View style={styles.grid}>
            {WALLPAPER_OPTIONS.map(option => {
              const isActive = option.key === activeKey;

              return (
                <Pressable
                  key={option.id}
                  onPress={() => handleSelect(option)}
                  style={[
                    styles.cardWrapper,
                    isActive && styles.cardWrapperActive,
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel={`${option.title} fonini tanlash`}
                >
                  {/* Outer Refractive Rim Container */}
                  <View
                    style={[
                      styles.cardBorderFrame,
                      isActive ? styles.cardBorderFrameActive : styles.cardBorderFrameInactive,
                    ]}
                  >
                    {/* Image Preview (3:4 aspect ratio) */}
                    <View style={styles.imageContainer}>
                      <Image
                        source={localArt[option.key]}
                        style={StyleSheet.absoluteFill}
                        contentFit="cover"
                        priority="high"
                      />

                      {/* Bottom Gradient Scrim on Image */}
                      <LinearGradient
                        colors={['transparent', 'rgba(15, 19, 31, 0.4)', 'rgba(15, 19, 31, 0.85)']}
                        locations={[0, 0.5, 1]}
                        style={StyleSheet.absoluteFill}
                      />

                      {/* Top Status Badge (Active: "Hozir tanlandi ✨") */}
                      {isActive && (
                        <View style={styles.statusPill}>
                          <BlurView intensity={40} tint="dark" style={StyleSheet.absoluteFill} />
                          <Text style={styles.statusPillText}>Hozir tanlandi ✨</Text>
                        </View>
                      )}

                      {/* Top-Right Checkmark Orb */}
                      <View
                        style={[
                          styles.checkOrb,
                          isActive ? styles.checkOrbActive : styles.checkOrbInactive,
                        ]}
                      >
                        {isActive ? (
                          <Ionicons name="checkmark" size={14} color="#003640" />
                        ) : (
                          <View style={styles.checkOrbHole} />
                        )}
                      </View>
                    </View>

                    {/* Bottom Meta Strip (Pure Crystal Glass) */}
                    <View style={styles.metaStrip}>
                      <BlurView intensity={25} tint="dark" style={StyleSheet.absoluteFill} />
                      <LinearGradient
                        colors={['rgba(255, 255, 255, 0.08)', 'rgba(255, 255, 255, 0.02)']}
                        style={StyleSheet.absoluteFill}
                      />
                      <Text style={styles.metaTitle} numberOfLines={1}>
                        {option.title}
                      </Text>
                      <Text style={styles.metaSubtitle} numberOfLines={1}>
                        {option.subtitle}
                      </Text>
                    </View>
                  </View>
                </Pressable>
              );
            })}
          </View>

          {/* Bottom OLED Specular Notice Card */}
          <GlassSurface
            variant="card"
            radius={radii.card}
            blur={true}
            style={styles.infoGlassCard}
            contentStyle={styles.infoCardInner}
          >
            <View style={styles.infoIconOrb}>
              <Ionicons name="sparkles-outline" size={18} color={colors.cyan} />
            </View>
            <Text style={styles.infoText}>
              OLED ekranlar uchun optimallashtirilgan: Batareya tejash va dinamik yorug‘lik harakatlari avtomatik yoqiladi.
            </Text>
          </GlassSurface>

          {/* Bottom Action CTA Buttons */}
          <View style={styles.actionContainer}>
            {/* Primary CTA: Luminous Transparent Glass Lens */}
            <Pressable
              onPress={handleApplyAndContinue}
              disabled={submitting}
              style={({ pressed }) => [
                styles.primaryBtn,
                pressed && styles.buttonPressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel="Ushbu fon bilan ilovaga kirish"
            >
              <LinearGradient
                colors={['#06b6d4', '#38bdf8', '#0284c7']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.primaryBtnGradient}
              >
                {/* Top Specular Inner Reflection */}
                <LinearGradient
                  colors={['rgba(255, 255, 255, 0.65)', 'transparent']}
                  style={styles.primarySpecularReflect}
                />
                <View style={styles.primaryBtnContent}>
                  {submitting ? (
                    <>
                      <ActivityIndicator color="#003640" size="small" />
                      <Text style={styles.primaryBtnText}>Kadr tayyorlanmoqda...</Text>
                    </>
                  ) : (
                    <>
                      <Text style={styles.primaryBtnText}>
                        '{activeOption.title}' fonida boshlash
                      </Text>
                      <Ionicons name="rocket-outline" size={18} color="#003640" style={styles.btnRocket} />
                    </>
                  )}
                </View>
              </LinearGradient>
            </Pressable>

            {/* Secondary CTA: Crystal Glass Pill */}
            <Pressable
              onPress={handleSkip}
              disabled={submitting}
              style={({ pressed }) => [
                styles.secondaryBtn,
                pressed && styles.buttonPressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel="Keyinroq tanlash (Standart fon)"
            >
              <BlurView intensity={25} tint="dark" style={StyleSheet.absoluteFill} />
              <LinearGradient
                colors={['rgba(255, 255, 255, 0.08)', 'rgba(255, 255, 255, 0.02)']}
                style={StyleSheet.absoluteFill}
              />
              <Text style={styles.secondaryBtnText}>
                Keyinroq tanlash (Standart fon)
              </Text>
            </Pressable>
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
  header: {
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: CARD_PADDING,
    backgroundColor: 'rgba(15, 19, 31, 0.50)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.10)',
    zIndex: 50,
  },
  backButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
  },
  buttonPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.97 }],
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  brandWordmark: {
    fontSize: 20,
    fontWeight: '800',
    color: '#ffffff',
    letterSpacing: -0.3,
  },
  brandDot: {
    color: colors.cyan,
    fontSize: 24,
  },
  headerSpacer: {
    width: 42,
  },
  scrollContent: {
    paddingHorizontal: CARD_PADDING,
    paddingTop: spacing.md,
  },
  stepContainer: {
    marginBottom: spacing.md,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  stepCapsule: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 9999,
    backgroundColor: 'rgba(38, 42, 55, 0.65)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
  },
  pulsingDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.cyan,
    shadowColor: colors.cyan,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 6,
  },
  stepCapsuleText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.cyan,
    letterSpacing: 0.6,
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  progressBarActive: {
    width: 24,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.cyan,
    shadowColor: colors.cyan,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 6,
  },
  progressBarInactive: {
    width: 8,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
  },
  mainTitle: {
    fontSize: 23,
    fontWeight: '700',
    color: '#dfe2f3',
    lineHeight: 30,
    letterSpacing: -0.3,
    marginTop: spacing.xs,
  },
  mainSubtitle: {
    fontSize: 13,
    color: colors.onSurfaceVariant,
    lineHeight: 19,
    marginTop: 6,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: spacing.xs,
    marginBottom: spacing.md,
  },
  cardWrapper: {
    width: CARD_WIDTH,
    marginBottom: CARD_GAP,
    borderRadius: radii.card,
    overflow: 'hidden',
  },
  cardWrapperActive: {
    transform: [{ scale: 1.015 }],
  },
  cardBorderFrame: {
    borderRadius: radii.card,
    overflow: 'hidden',
  },
  cardBorderFrameInactive: {
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.10)',
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
  },
  cardBorderFrameActive: {
    borderWidth: 1.5,
    borderColor: 'rgba(76, 215, 246, 0.70)',
    backgroundColor: 'rgba(6, 182, 212, 0.12)',
    shadowColor: '#06b6d4',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.45,
    shadowRadius: 20,
    elevation: 8,
  },
  imageContainer: {
    width: '100%',
    aspectRatio: 3 / 4,
    position: 'relative',
    overflow: 'hidden',
  },
  cardImage: {
    width: '100%',
    height: '100%',
  },
  statusPill: {
    position: 'absolute',
    top: 8,
    left: 8,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 9999,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
    overflow: 'hidden',
  },
  statusPillText: {
    fontSize: 9,
    fontWeight: '700',
    color: colors.cyan,
    letterSpacing: 0.4,
  },
  checkOrb: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkOrbActive: {
    backgroundColor: colors.cyan,
    shadowColor: colors.cyan,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 8,
  },
  checkOrbInactive: {
    backgroundColor: 'rgba(15, 19, 31, 0.60)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.20)',
  },
  checkOrbHole: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.10)',
  },
  metaStrip: {
    paddingHorizontal: 10,
    paddingVertical: 9,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.10)',
    overflow: 'hidden',
  },
  metaTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#dfe2f3',
    letterSpacing: -0.2,
  },
  metaSubtitle: {
    fontSize: 10.5,
    color: colors.onSurfaceVariant,
    marginTop: 1.5,
  },
  infoGlassCard: {
    width: '100%',
    marginBottom: spacing.lg,
  },
  infoCardInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  infoIconOrb: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(76, 215, 246, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(76, 215, 246, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoText: {
    flex: 1,
    fontSize: 12,
    color: colors.onSurfaceVariant,
    lineHeight: 17,
  },
  actionContainer: {
    flexDirection: 'column',
    gap: 10,
  },
  primaryBtn: {
    width: '100%',
    borderRadius: radii.full,
    overflow: 'hidden',
    shadowColor: colors.cyan,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.45,
    shadowRadius: 24,
    elevation: 8,
  },
  primaryBtnGradient: {
    paddingVertical: 14,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.2,
    borderColor: 'rgba(255, 255, 255, 0.45)',
    borderRadius: radii.full,
    position: 'relative',
    overflow: 'hidden',
  },
  primarySpecularReflect: {
    position: 'absolute',
    top: 0,
    left: '15%',
    right: '15%',
    height: 14,
    borderTopLeftRadius: 9999,
    borderTopRightRadius: 9999,
  },
  primaryBtnContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#003640',
    letterSpacing: 0.2,
  },
  btnRocket: {
    marginLeft: 2,
  },
  secondaryBtn: {
    width: '100%',
    borderRadius: radii.full,
    paddingVertical: 13,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
    overflow: 'hidden',
  },
  secondaryBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#dfe2f3',
    letterSpacing: 0.2,
  },
});
