import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { localArt } from '../../assets/art';
import { useAppStore } from '../store';

interface LiquidWallpaperProps {
  customImageUri?: string;
  customArtKey?: keyof typeof localArt;
  children?: React.ReactNode;
}

export function LiquidWallpaper({
  customImageUri,
  customArtKey,
  children,
}: LiquidWallpaperProps) {
  const selectedWallpaper = useAppStore(s => s.selectedWallpaper);

  const imageSource = customImageUri
    ? { uri: customImageUri }
    : customArtKey
    ? localArt[customArtKey]
    : (localArt[selectedWallpaper as keyof typeof localArt] ||
       localArt['wallpaper-interstellar'] ||
       localArt['background-cosmic']);

  return (
    <View style={styles.container}>
      {/* 1. Global 4K Razor-Sharp Background Wallpaper (NO blur on image, NO foggy glow orbs, NO scale stretching!) */}
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <Image
          source={imageSource}
          style={styles.backgroundImage}
          contentFit="cover"
          priority="high"
          blurRadius={0}
          cachePolicy="memory-disk"
        />

        {/* 2. Ultra-clean subtle vignette only for contrast — zero blur! */}
        <LinearGradient
          colors={[
            'rgba(0, 0, 0, 0.25)',
            'transparent',
            'rgba(6, 8, 19, 0.50)',
          ]}
          locations={[0, 0.45, 1]}
          style={StyleSheet.absoluteFill}
        />
      </View>

      {/* Children content renders on top of glass wallpaper */}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#060813',
  },
  backgroundImage: {
    width: '100%',
    height: '100%',
    opacity: 0.92,
  },
});
