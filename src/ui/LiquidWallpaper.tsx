import React, { useEffect, useState } from 'react';
import { View, StyleSheet, Dimensions, AccessibilityInfo } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Defs, RadialGradient as SvgRadialGradient, Rect as SvgRect, Stop } from 'react-native-svg';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { localArt } from '../../assets/art';
import { useAppStore } from '../store';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface LiquidWallpaperProps {
  customImageUri?: string;
  customArtKey?: keyof typeof localArt;
  children?: React.ReactNode;
}

export function LiquidWallpaper({ customImageUri, customArtKey, children }: LiquidWallpaperProps) {
  const [reduceMotion, setReduceMotion] = useState(false);
  const selectedWallpaper = useAppStore(s => s.selectedWallpaper);

  // Drift shared values for the three chromatic orbs
  const driftX1 = useSharedValue(0);
  const driftY1 = useSharedValue(0);
  const driftX2 = useSharedValue(0);
  const driftY2 = useSharedValue(0);
  const driftX3 = useSharedValue(0);
  const driftY3 = useSharedValue(0);

  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled().then(enabled => {
      if (mounted) setReduceMotion(enabled);
    });
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', enabled => {
      if (mounted) setReduceMotion(enabled);
    });
    return () => {
      mounted = false;
      sub?.remove();
    };
  }, []);

  useEffect(() => {
    if (reduceMotion) return;

    // Orb 1 (Cyan): 24s slow floating loop
    driftX1.value = withRepeat(
      withTiming(25, { duration: 12000, easing: Easing.inOut(Easing.quad) }),
      -1,
      true
    );
    driftY1.value = withRepeat(
      withTiming(20, { duration: 14000, easing: Easing.inOut(Easing.quad) }),
      -1,
      true
    );

    // Orb 2 (Amber): 28s slow floating loop
    driftX2.value = withRepeat(
      withTiming(-30, { duration: 14000, easing: Easing.inOut(Easing.quad) }),
      -1,
      true
    );
    driftY2.value = withRepeat(
      withTiming(25, { duration: 16000, easing: Easing.inOut(Easing.quad) }),
      -1,
      true
    );

    // Orb 3 (Blue): 30s slow floating loop
    driftX3.value = withRepeat(
      withTiming(20, { duration: 15000, easing: Easing.inOut(Easing.quad) }),
      -1,
      true
    );
    driftY3.value = withRepeat(
      withTiming(-20, { duration: 17000, easing: Easing.inOut(Easing.quad) }),
      -1,
      true
    );
  }, [reduceMotion, driftX1, driftY1, driftX2, driftY2, driftX3, driftY3]);

  const orbStyle1 = useAnimatedStyle(() => ({
    transform: [{ translateX: driftX1.value }, { translateY: driftY1.value }],
  }));

  const orbStyle2 = useAnimatedStyle(() => ({
    transform: [{ translateX: driftX2.value }, { translateY: driftY2.value }],
  }));

  const orbStyle3 = useAnimatedStyle(() => ({
    transform: [{ translateX: driftX3.value }, { translateY: driftY3.value }],
  }));

  return (
    <View style={styles.container}>
      {/* 1. Underlying Liquid Cosmic Wallpaper */}
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <Image
          source={
            customImageUri
              ? { uri: customImageUri }
              : customArtKey
              ? localArt[customArtKey]
              : (localArt[selectedWallpaper as keyof typeof localArt] || localArt['wallpaper-interstellar'] || localArt['background-cosmic'])
          }
          style={styles.backgroundImage}
          contentFit="cover"
          priority="high"
        />

        {/* 2. Lightened darkening vertical gradient for ultra-transparent glass */}
        <LinearGradient
          colors={[
            'rgba(10, 14, 26, 0.40)',
            'rgba(10, 14, 26, 0.18)',
            'rgba(10, 14, 26, 0.65)',
          ]}
          locations={[0, 0.35, 1]}
          style={StyleSheet.absoluteFill}
        />

        {/* 3. Three Large Soft Chromatic Glow Orbs */}
        {/* Cyan Orb (~20% top-left) */}
        <Animated.View style={[styles.orbWrap, styles.orbCyanPosition, orbStyle1]}>
          <Svg width={380} height={380} viewBox="0 0 380 380">
            <Defs>
              <SvgRadialGradient id="cyanGrad" cx="50%" cy="50%" rx="50%" ry="50%">
                <Stop offset="0%" stopColor="#4cd7f6" stopOpacity="0.28" />
                <Stop offset="50%" stopColor="#06b6d4" stopOpacity="0.14" />
                <Stop offset="100%" stopColor="#0a0e1a" stopOpacity="0" />
              </SvgRadialGradient>
            </Defs>
            <SvgRect width="380" height="380" fill="url(#cyanGrad)" />
          </Svg>
        </Animated.View>

        {/* Amber Orb (~20% right) */}
        <Animated.View style={[styles.orbWrap, styles.orbAmberPosition, orbStyle2]}>
          <Svg width={340} height={340} viewBox="0 0 340 340">
            <Defs>
              <SvgRadialGradient id="amberGrad" cx="50%" cy="50%" rx="50%" ry="50%">
                <Stop offset="0%" stopColor="#ffb95f" stopOpacity="0.25" />
                <Stop offset="50%" stopColor="#e79400" stopOpacity="0.12" />
                <Stop offset="100%" stopColor="#0a0e1a" stopOpacity="0" />
              </SvgRadialGradient>
            </Defs>
            <SvgRect width="340" height="340" fill="url(#amberGrad)" />
          </Svg>
        </Animated.View>

        {/* Blue Orb (~25% bottom-left) */}
        <Animated.View style={[styles.orbWrap, styles.orbBluePosition, orbStyle3]}>
          <Svg width={400} height={400} viewBox="0 0 400 400">
            <Defs>
              <SvgRadialGradient id="blueGrad" cx="50%" cy="50%" rx="50%" ry="50%">
                <Stop offset="0%" stopColor="#0566d9" stopOpacity="0.30" />
                <Stop offset="50%" stopColor="#002e6a" stopOpacity="0.15" />
                <Stop offset="100%" stopColor="#0a0e1a" stopOpacity="0" />
              </SvgRadialGradient>
            </Defs>
            <SvgRect width="400" height="400" fill="url(#blueGrad)" />
          </Svg>
        </Animated.View>
      </View>

      {/* Children content renders on top of glass wallpaper */}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0e1a',
  },
  backgroundImage: {
    width: '100%',
    height: '100%',
    opacity: 0.7,
    transform: [{ scale: 1.05 }],
  },
  orbWrap: {
    position: 'absolute',
    pointerEvents: 'none',
  },
  orbCyanPosition: {
    top: -80,
    left: -60,
  },
  orbAmberPosition: {
    top: SCREEN_HEIGHT * 0.28,
    right: -80,
  },
  orbBluePosition: {
    bottom: -60,
    left: SCREEN_WIDTH * 0.2,
  },
});

