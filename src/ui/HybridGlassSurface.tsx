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
  HYBRID_GLASS_DEFAULT_INTENSITY,
  HYBRID_GLASS_FALLBACK_BG,
  HYBRID_GLASS_BORDER_COLOR,
  clampHybridGlassIntensity,
  supportsNativeHybridGlass,
} from './hybridGlassSupport';

export {
  HYBRID_GLASS_FALLBACK_BG,
  HYBRID_GLASS_BORDER_COLOR,
  clampHybridGlassIntensity,
  supportsNativeHybridGlass,
};

export interface HybridGlassSurfaceProps {
  children?: React.ReactNode;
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
   * Forces the solid translucent obsidian fallback (e.g., for dense repeated badges
   * on Android where spawning 20+ simultaneous native BlurViews would drop frames).
   */
  forceFallback?: boolean;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  pointerEvents?: 'box-none' | 'none' | 'box-only' | 'auto';
}

const CAN_USE_NATIVE_BLUR =
  Boolean(BlurView) && supportsNativeHybridGlass(Platform.OS, Platform.Version);

/**
 * Smart Hybrid Liquid Glass Surface (strictly for the 3 approved zones):
 * 1. Floating 5-Tab Pill Dock
 * 2. Compact Banner & Poster Pill Badges
 * 3. Sticky / Scrolled Top Header
 *
 * Uses subtle GPU-friendly native BlurView (intensity 18-24, tint="dark") on iOS 15+
 * and Android 12+ (`blurMethod="dimezisBlurViewSdk31Plus"`), and falls back cleanly
 * to a crisp translucent obsidian surface (`rgba(17, 24, 34, 0.88)` + hairline border)
 * on older/low-end devices or when blur is unavailable.
 */
export const HybridGlassSurface = React.memo(function HybridGlassSurface({
  children,
  intensity = HYBRID_GLASS_DEFAULT_INTENSITY,
  borderRadius = 999,
  borderColor = HYBRID_GLASS_BORDER_COLOR,
  borderWidth = 1,
  tintColor = 'rgba(17, 24, 34, 0.62)',
  fallbackColor = HYBRID_GLASS_FALLBACK_BG,
  forceFallback = false,
  style,
  contentStyle,
  pointerEvents,
}: HybridGlassSurfaceProps) {
  const safeIntensity = clampHybridGlassIntensity(intensity);
  const useNativeBlur = CAN_USE_NATIVE_BLUR && !forceFallback;

  const containerVisualStyle: ViewStyle = {
    borderRadius,
    borderWidth,
    borderColor,
    backgroundColor: useNativeBlur ? tintColor : fallbackColor,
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
