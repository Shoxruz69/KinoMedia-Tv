import React from 'react';
import {
  View,
  Platform,
  StyleSheet,
  StyleProp,
  ViewStyle,
} from 'react-native';
import { BlurView } from 'expo-blur';
import {
  HybridGlassZone,
  HYBRID_GLASS_DEFAULT_INTENSITY,
  HYBRID_GLASS_FALLBACK_BG,
  HYBRID_GLASS_BORDER_COLOR,
  HYBRID_GLASS_BADGE_FALLBACK_BG,
  HYBRID_GLASS_BADGE_BORDER_COLOR,
  clampHybridGlassIntensity,
  supportsNativeHybridGlass,
} from './hybridGlassSupport';

export {
  HYBRID_GLASS_FALLBACK_BG,
  HYBRID_GLASS_BORDER_COLOR,
  HYBRID_GLASS_BADGE_FALLBACK_BG,
  HYBRID_GLASS_BADGE_BORDER_COLOR,
  clampHybridGlassIntensity,
  supportsNativeHybridGlass,
};
export type { HybridGlassZone };

export interface HybridGlassSurfaceProps {
  children?: React.ReactNode;
  /** Which of the 3 approved Smart Hybrid zones this surface belongs to. */
  zone?: HybridGlassZone;
  /** Subtle GPU-friendly blur intensity (clamped to 18-24). */
  intensity?: number;
  borderRadius?: number;
  borderColor?: string;
  borderWidth?: number;
  /** Translucent obsidian overlay color when native blur is active. */
  tintColor?: string;
  /** Fallback surface color when native blur is disabled or unsupported. */
  fallbackColor?: string;
  /**
   * Forces the solid translucent obsidian fallback regardless of OS.
   */
  forceFallback?: boolean;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  pointerEvents?: 'box-none' | 'none' | 'box-only' | 'auto';
}

const HAS_BLUR_VIEW = Boolean(BlurView);

/**
 * Smart Hybrid Liquid Glass Surface (strictly for the 3 approved zones):
 * 1. Floating 5-Tab Pill Dock (zone="dock")
 * 2. Compact Banner & Poster Pill Badges (zone="badge")
 * 3. Sticky / Scrolled Top Header (zone="header")
 *
 * Uses subtle GPU-friendly native BlurView (intensity 18-24, tint="dark") on iOS 15+
 * and Android 12+ (dock & header only, via `blurMethod="dimezisBlurViewSdk31Plus"`).
 * On Android small badges and older/low-end devices, falls back cleanly to a solid
 * translucent obsidian surface with zero GPU blur stutter.
 */
export const HybridGlassSurface = React.memo(function HybridGlassSurface({
  children,
  zone = 'dock',
  intensity = HYBRID_GLASS_DEFAULT_INTENSITY,
  borderRadius = 999,
  borderColor,
  borderWidth = 1,
  tintColor = 'rgba(17, 24, 34, 0.62)',
  fallbackColor,
  forceFallback = false,
  style,
  contentStyle,
  pointerEvents,
}: HybridGlassSurfaceProps) {
  const safeIntensity = clampHybridGlassIntensity(intensity);
  const useNativeBlur =
    HAS_BLUR_VIEW &&
    !forceFallback &&
    supportsNativeHybridGlass(Platform.OS, Platform.Version, zone);

  const resolvedBorderColor =
    borderColor ??
    (zone === 'badge' ? HYBRID_GLASS_BADGE_BORDER_COLOR : HYBRID_GLASS_BORDER_COLOR);
  const resolvedFallbackColor =
    fallbackColor ??
    (zone === 'badge' ? HYBRID_GLASS_BADGE_FALLBACK_BG : HYBRID_GLASS_FALLBACK_BG);

  const containerVisualStyle: ViewStyle = {
    borderRadius,
    borderWidth,
    borderColor: resolvedBorderColor,
    backgroundColor: useNativeBlur ? tintColor : resolvedFallbackColor,
    overflow: 'hidden',
  };

  return (
    <View
      pointerEvents={pointerEvents}
      style={[styles.base, containerVisualStyle, style]}
    >
      {useNativeBlur && (
        <BlurView
          intensity={safeIntensity}
          tint="dark"
          blurMethod="dimezisBlurViewSdk31Plus"
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />
      )}

      {contentStyle ? (
        <View style={contentStyle} pointerEvents={pointerEvents}>
          {children}
        </View>
      ) : (
        children
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  base: {
    position: 'relative',
  },
});

export default HybridGlassSurface;
