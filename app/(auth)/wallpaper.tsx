import React from 'react';
import { Redirect } from 'expo-router';

/**
 * Wallpaper picker has been removed from the application.
 * All screens now use the standard Monochrome Slate-to-Light AppGradientBackground.
 */
export default function WallpaperScreen() {
  return <Redirect href="/(tabs)" />;
}
