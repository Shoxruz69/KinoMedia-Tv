import React from 'react';
import { View, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { localArt } from '../../assets/art';

interface LiquidWallpaperProps {
  customImageUri?: string;
  customArtKey?: keyof typeof localArt;
  children?: React.ReactNode;
}

/**
 * Solid Dark Cinema Canvas (#080C12) with subtle top ambient glow
 * Replaces old transparent wallpaper and blur system.
 */
export function LiquidWallpaper({
  children,
}: LiquidWallpaperProps) {
  return (
    <View style={styles.container}>
      {/* 1. Subtle top radial/linear ambient glow: rgba(26, 210, 243, 0.08) fading to #080C12 */}
      <LinearGradient
        colors={[
          'rgba(26, 210, 243, 0.08)',
          'rgba(8, 12, 18, 0.50)',
          '#080C12',
          '#080C12',
        ]}
        locations={[0, 0.28, 0.60, 1]}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />

      {/* Children content renders cleanly over solid dark cinema canvas */}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#080C12',
  },
});
