import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Polygon, Path } from 'react-native-svg';

export interface KinoMediaLogoProps {
  size?: number;
  layout?: 'horizontal' | 'stacked' | 'emblem';
}

export function KinoMediaLogo({
  size = 34,
  layout = 'horizontal',
}: KinoMediaLogoProps) {
  const emblem = (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      {/* Vertical Left Stem of K (Sky Blue + Deep Navy + Crisp Silver-White) */}
      <Polygon points="12,10 26,22 26,78 12,90" fill="#29B6F6" />
      <Polygon points="26,10 40,10 40,90 26,90" fill="#E6ECF2" />
      <Polygon points="12,10 26,10 26,22" fill="#0B4F71" />
      <Polygon points="12,90 26,78 26,90" fill="#0B4F71" />

      {/* Lower Diagonal Arm of K (Sky Blue + Deep Navy + Silver-White) */}
      <Polygon points="36,56 50,44 86,90 66,90" fill="#E6ECF2" />
      <Polygon points="32,60 44,50 68,90 52,90" fill="#29B6F6" />
      <Polygon points="34,58 46,48 53,58 41,68" fill="#0B4F71" />

      {/* Upper Diagonal Arm of K (Deep Navy + Sky Blue + Crisp White Overpass) */}
      <Polygon points="12,56 58,10 74,10 24,62" fill="#0B4F71" />
      <Polygon points="24,52 66,10 86,10 38,60" fill="#F1F5F9" />
      <Polygon points="56,10 66,10 52,24 42,24" fill="#29B6F6" />

      {/* Amber-Gold Right Highlight on Play Triangle */}
      <Path
        d="M 65 34 L 91 49 C 94 50.8 94 54.2 91 56 L 65 71 C 62.5 72.4 60 70.8 60 68 L 60 37 C 60 34.2 62.5 32.6 65 34 Z"
        fill="#F59E0B"
      />
      {/* Sky-Blue Play Triangle */}
      <Path
        d="M 62 34.5 L 87 49 C 89.8 50.6 89.8 54.4 87 56 L 62 70.5 C 59.6 71.9 57 70.2 57 67.5 L 57 37.5 C 57 34.8 59.6 33.1 62 34.5 Z"
        fill="#29B6F6"
      />
    </Svg>
  );

  if (layout === 'emblem') {
    return emblem;
  }

  if (layout === 'stacked') {
    return (
      <View style={styles.stackedContainer}>
        {emblem}
        <View style={styles.stackedWordmarkRow}>
          <Text style={styles.stackedTitle}>KinoMedia</Text>
          <View style={styles.tvBadgeLarge}>
            <Text style={styles.tvTextLarge}>Tv</Text>
          </View>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.horizontalContainer}>
      {emblem}
      <View style={styles.horizontalWordmarkRow}>
        <Text style={styles.horizontalTitle}>KinoMedia</Text>
        <View style={styles.tvBadgeSmall}>
          <Text style={styles.tvTextSmall}>Tv</Text>
        </View>
      </View>
    </View>
  );
}

export const KinoMediaBrand = KinoMediaLogo;
export const KadrBrand = KinoMediaLogo;
export const KadrLogo = KinoMediaLogo;
export const AetherLogo = KinoMediaLogo;
export default KinoMediaLogo;

const styles = StyleSheet.create({
  horizontalContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  horizontalWordmarkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  horizontalTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  tvBadgeSmall: {
    backgroundColor: '#29B6F6',
    paddingHorizontal: 10,
    paddingVertical: 2,
    borderRadius: 9999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tvTextSmall: {
    color: '#080C12',
    fontSize: 12,
    fontWeight: '900',
    lineHeight: 14,
  },
  stackedContainer: {
    alignItems: 'center',
  },
  stackedWordmarkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 14,
  },
  stackedTitle: {
    color: '#FFFFFF',
    fontSize: 27,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  tvBadgeLarge: {
    backgroundColor: '#29B6F6',
    paddingHorizontal: 11,
    paddingVertical: 3,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tvTextLarge: {
    color: '#080C12',
    fontSize: 16,
    fontWeight: '900',
    lineHeight: 19,
  },
});
