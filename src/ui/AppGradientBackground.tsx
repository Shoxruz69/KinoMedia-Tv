import React from 'react';
import { View, StyleSheet, StyleProp, ViewStyle, LayoutChangeEvent } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '../theme/tokens';

export interface AppGradientBackgroundProps {
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  onLayout?: (event: LayoutChangeEvent) => void;
}

export const APP_GRADIENT_COLORS = colors.canvasSlateGradient;
export const APP_GRADIENT_LOCATIONS = [0, 0.36, 0.84] as const;

/**
 * Reusable GPU-friendly Monochrome Slate-to-Light Background Canvas:
 * Warm off-white (#D8D4CC) highlight behind top header fading smoothly
 * into muted cool slate (#2B323C) and soft charcoal (#1A1F26).
 * Zero BlurView layers, zero JS per-frame re-renders, zero haptics.
 */
export const AppGradientBackground = React.memo(function AppGradientBackground({
  children,
  style,
  onLayout,
}: AppGradientBackgroundProps) {
  return (
    <View style={[styles.root, style]} onLayout={onLayout}>
      <LinearGradient
        colors={APP_GRADIENT_COLORS}
        locations={APP_GRADIENT_LOCATIONS}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        pointerEvents="none"
        style={StyleSheet.absoluteFill}
      />
      {children}
    </View>
  );
});

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.canvasSlateBottom,
  },
});

export default AppGradientBackground;
