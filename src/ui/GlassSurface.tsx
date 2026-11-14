import React, { createContext, useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ViewStyle,
  StyleProp,
  AccessibilityInfo,
  Pressable,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { radii } from '../theme/tokens';

export type GlassVariant =
  | 'base'
  | 'elevated'
  | 'active'
  | 'lens'
  | 'pill'
  | 'sheet'
  | 'card'
  | 'glow';

export interface GlassSurfaceProps {
  children?: React.ReactNode;
  variant?: GlassVariant;
  radius?: number;
  tint?: string;
  interactive?: boolean;
  blur?: boolean;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  onPress?: () => void;
  accessibilityLabel?: string;
  accessibilityRole?: 'button' | 'link' | 'none';
}

const GlassContainerContext = createContext<{ isInContainer: boolean }>({
  isInContainer: false,
});

export function GlassContainer({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <GlassContainerContext.Provider value={{ isInContainer: true }}>
      <View style={style}>{children}</View>
    </GlassContainerContext.Provider>
  );
}

// Capability check for native iOS 26 Liquid Glass
export function isLiquidGlassAvailable(): boolean {
  // Can be expanded if native expo-glass-effect is linked in a custom client
  return false;
}

export function GlassSurface({
  children,
  variant = 'base',
  radius = radii.card,
  tint,
  interactive = false,
  blur = true,
  style,
  contentStyle,
  onPress,
  accessibilityLabel,
  accessibilityRole,
}: GlassSurfaceProps) {
  const [reduceTransparency, setReduceTransparency] = useState(false);

  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceTransparencyEnabled().then(enabled => {
      if (mounted) setReduceTransparency(enabled);
    });
    const sub = AccessibilityInfo.addEventListener(
      'reduceTransparencyChanged',
      enabled => {
        if (mounted) setReduceTransparency(enabled);
      }
    );
    return () => {
      mounted = false;
      sub?.remove();
    };
  }, []);

  // Determine variant styling parameters
  const isPill = variant === 'pill';
  const isActive = variant === 'active' || variant === 'lens';
  const isSheet = variant === 'sheet';
  const isGlow = variant === 'glow';
  const effectiveRadius = isPill ? radii.full : radius;

  // Ultra-Transparent Crystal Glass Gradients (Aether Liquid Refraction System)
  let bgGradientColors: readonly [string, string, ...string[]] = [
    'rgba(255, 255, 255, 0.07)',
    'rgba(255, 255, 255, 0.02)',
    'rgba(76, 215, 246, 0.03)',
  ];
  let rimColors: readonly [string, string, ...string[]] = [
    'rgba(255, 255, 255, 0.35)',
    'rgba(255, 255, 255, 0.15)',
  ];

  if (isActive) {
    bgGradientColors = [
      'rgba(76, 215, 246, 0.20)',
      'rgba(255, 185, 95, 0.10)',
      'rgba(76, 215, 246, 0.05)',
    ];
    rimColors = [
      'rgba(76, 215, 246, 0.70)',
      'rgba(255, 185, 95, 0.40)',
    ];
  } else if (isGlow) {
    // Primary CTA: Luminous Transparent Glass Lens (NOT solid opaque)
    bgGradientColors = [
      'rgba(76, 215, 246, 0.24)',
      'rgba(6, 182, 212, 0.16)',
      'rgba(255, 185, 95, 0.20)',
    ];
    rimColors = [
      'rgba(76, 215, 246, 0.75)',
      'rgba(255, 185, 95, 0.45)',
    ];
  } else if (variant === 'elevated') {
    bgGradientColors = [
      'rgba(255, 255, 255, 0.08)',
      'rgba(255, 255, 255, 0.03)',
    ];
    rimColors = [
      'rgba(255, 255, 255, 0.40)',
      'rgba(76, 215, 246, 0.20)',
    ];
  } else if (isSheet) {
    bgGradientColors = [
      'rgba(255, 255, 255, 0.10)',
      'rgba(255, 255, 255, 0.03)',
    ];
    rimColors = [
      'rgba(255, 255, 255, 0.42)',
      'rgba(76, 215, 246, 0.22)',
    ];
  } else if (isPill) {
    bgGradientColors = [
      'rgba(255, 255, 255, 0.10)',
      'rgba(255, 255, 255, 0.03)',
    ];
    rimColors = [
      'rgba(255, 255, 255, 0.35)',
      'rgba(255, 255, 255, 0.15)',
    ];
  }

  // If reduce transparency is active or user specified tint
  if (reduceTransparency) {
    bgGradientColors = [
      'rgba(23, 27, 40, 0.95)',
      'rgba(15, 19, 31, 0.98)',
    ];
  } else if (tint) {
    bgGradientColors = [tint, 'rgba(15, 23, 42, 0.4)'];
  }

  const containerShadow = isActive
    ? styles.activeShadow
    : isGlow
    ? styles.glowShadow
    : isSheet
    ? styles.sheetShadow
    : styles.baseShadow;

  const flattenedStyle = StyleSheet.flatten(style);
  const hasExplicitHeight =
    flattenedStyle?.height !== undefined ||
    flattenedStyle?.flex === 1 ||
    flattenedStyle?.flexGrow === 1;

  const content = (
    <View
      style={[
        styles.outerRimWrapper,
        { borderRadius: effectiveRadius },
        containerShadow,
        style,
      ]}
    >
      {/* 1px Gradient Rim Wrapper */}
      <LinearGradient
        colors={rimColors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[
          styles.rimGradient,
          { borderRadius: effectiveRadius },
          hasExplicitHeight && styles.fillHeight,
        ]}
      >
        <View
          style={[
            styles.innerGlassContainer,
            { borderRadius: Math.max(0, effectiveRadius - 1) },
            hasExplicitHeight && styles.fillHeight,
          ]}
        >
          {/* Layer A: Backdrop Blur (Path B) */}
          {blur && !reduceTransparency && (
            <BlurView
              intensity={isSheet ? 90 : 70}
              tint="dark"
              style={StyleSheet.absoluteFill}
            />
          )}

          {/* Layer B: Tint Gradient */}
          <LinearGradient
            colors={bgGradientColors}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />

          {/* Layer D: Specular Highlight (Top-lit crest & line) */}
          <LinearGradient
            colors={[
              isGlow || isActive ? 'rgba(255, 255, 255, 0.65)' : 'rgba(255, 255, 255, 0.45)',
              'transparent',
            ]}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 0.5, y: 1 }}
            style={styles.specularCrest}
          />
          {/* Ultra-fine 1dp Inner Top Line */}
          <View style={styles.specularTopLine} />

          {/* Layer F: Children Content */}
          <View
            style={[
              styles.contentWrapper,
              hasExplicitHeight && styles.fillHeight,
              contentStyle,
            ]}
          >
            {children}
          </View>
        </View>
      </LinearGradient>
    </View>
  );

  if (interactive || onPress) {
    return (
      <Pressable
        onPress={onPress}
        accessible={!!accessibilityLabel}
        accessibilityLabel={accessibilityLabel}
        accessibilityRole={accessibilityRole || 'button'}
        style={({ pressed }) => [
          pressed && styles.pressedScale,
        ]}
      >
        {content}
      </Pressable>
    );
  }

  return content;
}

const styles = StyleSheet.create({
  outerRimWrapper: {
    overflow: 'visible',
  },
  rimGradient: {
    padding: 1,
    overflow: 'hidden',
  },
  innerGlassContainer: {
    overflow: 'hidden',
    position: 'relative',
    width: '100%',
  },
  fillHeight: {
    height: '100%',
    flex: 1,
  },
  specularCrest: {
    position: 'absolute',
    top: 0,
    left: '20%',
    right: '20%',
    height: 18,
    borderTopLeftRadius: 9999,
    borderTopRightRadius: 9999,
  },
  specularTopLine: {
    position: 'absolute',
    top: 0,
    left: 12,
    right: 12,
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.55)',
  },
  contentWrapper: {
    zIndex: 10,
    position: 'relative',
  },
  baseShadow: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 24,
    elevation: 8,
  },
  activeShadow: {
    shadowColor: '#06b6d4',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.45,
    shadowRadius: 28,
    elevation: 10,
  },
  glowShadow: {
    shadowColor: '#06b6d4',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.55,
    shadowRadius: 30,
    elevation: 12,
  },
  sheetShadow: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: -12 },
    shadowOpacity: 0.65,
    shadowRadius: 36,
    elevation: 16,
  },
  pressedScale: {
    transform: [{ scale: 0.96 }],
    opacity: 0.92,
  },
});

