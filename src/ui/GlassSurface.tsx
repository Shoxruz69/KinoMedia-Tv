import React, { createContext } from 'react';
import {
  View,
  StyleSheet,
  ViewStyle,
  StyleProp,
  Pressable,
} from 'react-native';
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

export function isLiquidGlassAvailable(): boolean {
  return false;
}

/**
 * Solid Dark Cinema Surface Component
 * Replaces old transparent Liquid Glass with sleek solid dark surfaces and subtle 1px borders.
 */
export function GlassSurface({
  children,
  variant = 'base',
  radius = radii.card,
  tint,
  interactive = false,
  style,
  contentStyle,
  onPress,
  accessibilityLabel,
  accessibilityRole,
}: GlassSurfaceProps) {
  const isPill = variant === 'pill';
  const isActive = variant === 'active' || variant === 'lens';
  const isSheet = variant === 'sheet';
  const isGlow = variant === 'glow';
  const isElevated = variant === 'elevated';
  const effectiveRadius = isPill ? radii.full : radius;

  // Solid Dark Cinema Surface styling
  let surfaceBg = '#131922'; // solid dark slate
  let surfaceBorder = 'rgba(255, 255, 255, 0.08)';
  let surfaceBorderWidth = 1;
  let shadowStyle = styles.baseShadow;

  if (isGlow) {
    // Primary Vibrant Electric Cyan Accent Button / CTA
    surfaceBg = '#1AD2F3';
    surfaceBorder = 'transparent';
    surfaceBorderWidth = 0;
    shadowStyle = styles.glowShadow;
  } else if (isActive) {
    surfaceBg = '#18202C';
    surfaceBorder = 'rgba(26, 210, 243, 0.45)';
    surfaceBorderWidth = 1;
    shadowStyle = styles.activeShadow;
  } else if (isPill) {
    surfaceBg = '#141B24';
    surfaceBorder = 'rgba(255, 255, 255, 0.09)';
    surfaceBorderWidth = 1;
    shadowStyle = styles.pillShadow;
  } else if (isElevated || isSheet) {
    surfaceBg = '#18202C';
    surfaceBorder = 'rgba(255, 255, 255, 0.08)';
    surfaceBorderWidth = 1;
    shadowStyle = isSheet ? styles.sheetShadow : styles.baseShadow;
  }

  if (tint) {
    surfaceBg = tint;
  }

  const content = (
    <View
      style={[
        styles.solidSurfaceContainer,
        {
          borderRadius: effectiveRadius,
          backgroundColor: surfaceBg,
          borderColor: surfaceBorder,
          borderWidth: surfaceBorderWidth,
        },
        shadowStyle,
        style,
      ]}
    >
      <View
        style={[
          styles.contentWrapper,
          { borderRadius: Math.max(0, effectiveRadius - 1) },
          contentStyle,
        ]}
      >
        {children}
      </View>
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
  solidSurfaceContainer: {
    overflow: 'hidden',
    position: 'relative',
  },
  contentWrapper: {
    zIndex: 1,
    position: 'relative',
  },
  baseShadow: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.45,
    shadowRadius: 24,
    elevation: 6,
  },
  pillShadow: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.30,
    shadowRadius: 12,
    elevation: 3,
  },
  activeShadow: {
    shadowColor: '#1AD2F3',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 5,
  },
  glowShadow: {
    shadowColor: '#1AD2F3',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.32,
    shadowRadius: 20,
    elevation: 6,
  },
  sheetShadow: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: -10 },
    shadowOpacity: 0.60,
    shadowRadius: 32,
    elevation: 12,
  },
  pressedScale: {
    transform: [{ scale: 0.97 }],
    opacity: 0.92,
  },
});

