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
  HYBRID_GLASS_HEADER_TINT_BG,
  HYBRID_GLASS_HEADER_FALLBACK_BG,
  clampHybridGlassIntensity,
  supportsNativeHybridGlass,
} from './hybridGlassSupport';

export {
  HYBRID_GLASS_FALLBACK_BG,
  HYBRID_GLASS_BORDER_COLOR,
  HYBRID_GLASS_BADGE_FALLBACK_BG,
  HYBRID_GLASS_BADGE_BORDER_COLOR,
  HYBRID_GLASS_HEADER_TINT_BG,
  HYBRID_GLASS_HEADER_FALLBACK_BG,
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
  /** Native blur tint ('light' for #E6DCCB scrolled header, 'dark' for #6B1F2E dock/badges). */
  blurTint?: 'dark' | 'light';
  borderRadius?: number;
  borderColor?: string;
  borderWidth?: number;
  /** Translucent overlay color when native blur is active. */
  tintColor?: string;
  /** Fallback surface color when native blur is disabled or unsupported. */
  fallbackColor?: string;
  /**
   * Forces the solid translucent editorial fallback regardless of OS.
   */
  forceFallback?: boolean;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  pointerEvents?: 'box-none' | 'none' | 'box-only' | 'auto';
}

const HAS_BLUR_VIEW = Boolean(BlurView);

/**
 * Smart Hybrid Liquid Glass Surface (strictly for the 3 approved zones):
 * 1. Floating 5-Tab Pill Dock (zone="dock") — deep burgundy (#6B1F2E) with #85CED1 hairline
 * 2. Compact Banner & Poster Pill Badges (zone="badge") — burgundy (#541622) with #85CED1 hairline
 * 3. Sticky / Scrolled Top Header (zone="header") — warm oat cream (#E6DCCB) with burgundy hairline
 *
 * Uses subtle GPU-friendly native BlurView (intensity 18-24) on iOS 15+
 * and Android 12+ (dock & header only, via `blurMethod="dimezisBlurViewSdk31Plus"`).
 * On Android small badges and older/low-end devices, falls back cleanly to a solid
 * translucent editorial surface with zero GPU blur stutter.
 */
export const HybridGlassSurface = React.memo(function HybridGlassSurface({
  children,
  zone = 'dock',
  intensity = HYBRID_GLASS_DEFAULT_INTENSITY,
  blurTint,
  borderRadius = 999,
  borderColor,
  borderWidth = 1,
  tintColor,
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

  const resolvedBlurTint = blurTint ?? (zone === 'header' ? 'light' : 'dark');
  const resolvedTintColor =
    tintColor ??
    (zone === 'header' ? HYBRID_GLASS_HEADER_TINT_BG : 'rgba(107, 31, 46, 0.76)');
  const resolvedBorderColor =
    borderColor ??
    (zone === 'header'
      ? 'rgba(107, 31, 46, 0.28)'
      : zone === 'badge'
        ? HYBRID_GLASS_BADGE_BORDER_COLOR
        : HYBRID_GLASS_BORDER_COLOR);
  const resolvedFallbackColor =
    fallbackColor ??
    (zone === 'header'
      ? HYBRID_GLASS_HEADER_FALLBACK_BG
      : zone === 'badge'
        ? HYBRID_GLASS_BADGE_FALLBACK_BG
        : HYBRID_GLASS_FALLBACK_BG);

  const containerVisualStyle: ViewStyle = {
    borderRadius,
    borderWidth,
    borderColor: resolvedBorderColor,
    backgroundColor: useNativeBlur ? resolvedTintColor : resolvedFallbackColor,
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
          tint={resolvedBlurTint}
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
