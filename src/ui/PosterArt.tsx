import React from 'react';
import { View, Text, StyleSheet, StyleProp, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, radii } from '../theme/tokens';

export interface PosterArtProps {
  title: string;
  width?: number;
  height?: number;
  radius?: number;
  gradient?: readonly [string, string, ...string[]];
  style?: StyleProp<ViewStyle>;
}

export function PosterArt({
  title,
  width = 80,
  height = 112,
  radius = radii.card,
  gradient = ['#0566D9', '#0A0E1A', '#FFB95F'],
  style,
}: PosterArtProps) {
  return (
    <View
      style={[
        styles.container,
        { width, height, borderRadius: radius },
        style,
      ]}
    >
      <LinearGradient
        colors={gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.scrim} />
      <View style={styles.contentWrap}>
        <Text style={styles.title} numberOfLines={2}>
          {title}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: colors.surfaceContainer,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.16)',
  },
  scrim: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(10, 14, 26, 0.45)',
  },
  contentWrap: {
    position: 'absolute',
    bottom: 6,
    left: 6,
    right: 6,
  },
  title: {
    fontSize: 10,
    fontWeight: '700',
    color: '#ffffff',
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.8)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
});
