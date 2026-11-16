import React from 'react';
import { Redirect } from 'expo-router';

/**
 * Wallpaper picker has been removed from the application.
 * All screens now use the standard solid Obsidian Dark cinema canvas (#080C12).
 */
export default function WallpaperScreen() {
  return <Redirect href="/(tabs)" />;
}
