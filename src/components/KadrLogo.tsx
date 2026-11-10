import React, { useId } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, {
  Defs,
  LinearGradient,
  Stop,
  ClipPath,
  Polygon,
  G,
  Circle,
  Ellipse,
  Line,
} from 'react-native-svg';

export interface KadrLogoProps {
  size?: number;
  withBackground?: boolean;
}

export function KadrLogo({ size = 40 }: KadrLogoProps) {
  const rawId = useId();
  const idPrefix = rawId.replace(/[^a-zA-Z0-9]/g, '');

  const topCyanId = `topCyan_${idPrefix}`;
  const botAmberId = `botAmber_${idPrefix}`;
  const splitLightId = `splitLight_${idPrefix}`;
  const cutTopId = `cutTop_${idPrefix}`;
  const cutBotId = `cutBot_${idPrefix}`;

  return (
    <View
      style={[
        styles.logoGlowWrap,
        {
          width: size,
          height: size,
          shadowRadius: size * 0.3,
        },
      ]}
    >
      <Svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        accessibilityRole="image"
        accessibilityLabel="Kadr Stitch logotipi"
      >
        <Defs>
          <LinearGradient id={topCyanId} x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0%" stopColor="#7dd3fc" />
            <Stop offset="50%" stopColor="#38bdf8" />
            <Stop offset="100%" stopColor="#0284c7" />
          </LinearGradient>
          <LinearGradient id={botAmberId} x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0%" stopColor="#fde047" />
            <Stop offset="45%" stopColor="#f59e0b" />
            <Stop offset="100%" stopColor="#d97706" />
          </LinearGradient>
          <LinearGradient id={splitLightId} x1="0%" y1="0%" x2="100%" y2="0%">
            <Stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
            <Stop offset="50%" stopColor="#ffffff" stopOpacity="1" />
            <Stop offset="100%" stopColor="#ffffff" stopOpacity="0.8" />
          </LinearGradient>
          <ClipPath id={cutTopId}>
            <Polygon points="-10,-10 110,-10 110,48 -10,54" />
          </ClipPath>
          <ClipPath id={cutBotId}>
            <Polygon points="-10,54 110,48 110,110 -10,110" />
          </ClipPath>
        </Defs>

        {/* Soft shadow circle */}
        <Circle cx="50" cy="51" r="44" fill="#000000" opacity={0.35} />

        {/* Top Sky-Blue Half with Specular Ellipse */}
        <G clipPath={`url(#${cutTopId})`}>
          <Circle cx="50" cy="50" r="44" fill={`url(#${topCyanId})`} />
          <G transform="rotate(-10, 44, 24)">
            <Ellipse cx="44" cy="24" rx="22" ry="12" fill="#ffffff" opacity={0.45} />
          </G>
        </G>

        {/* Bottom Amber Half with Specular Ellipse */}
        <G clipPath={`url(#${cutBotId})`}>
          <Circle cx="50" cy="50" r="44" fill={`url(#${botAmberId})`} />
          <Ellipse cx="52" cy="74" rx="20" ry="8" fill="#ffffff" opacity={0.25} />
        </G>

        {/* Skewed Light Split Line */}
        <Line
          x1="6"
          y1="54"
          x2="94"
          y2="48"
          stroke={`url(#${splitLightId})`}
          strokeWidth="2.6"
          strokeLinecap="round"
        />

        {/* Fine White Outer Glass Rim */}
        <Circle
          cx="50"
          cy="50"
          r="43.5"
          fill="none"
          stroke="#ffffff"
          strokeWidth="1.2"
          opacity={0.6}
        />
      </Svg>
    </View>
  );
}

export function KadrBrand({ size = 40 }: { size?: number }) {
  return (
    <View style={styles.brandRow}>
      <KadrLogo size={size} />
      <View style={styles.brandTextCol}>
        <View style={styles.wordmarkRow}>
          <Text style={styles.wordmarkText}>KADR</Text>
          <View style={styles.cyanGlowDot} />
        </View>
        <Text style={styles.subText}>CINEMA AI</Text>
      </View>
    </View>
  );
}

// Alias for backwards compatibility
export const AetherLogo = KadrLogo;
export default KadrLogo;

const styles = StyleSheet.create({
  logoGlowWrap: {
    shadowColor: '#06b6d4',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.45,
    elevation: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  brandTextCol: {
    justifyContent: 'center',
  },
  wordmarkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  wordmarkText: {
    fontSize: 18,
    fontWeight: '900',
    color: '#ffffff',
    letterSpacing: 0.7,
    lineHeight: 20,
  },
  cyanGlowDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#38bdf8',
    shadowColor: '#38bdf8',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 8,
    elevation: 4,
  },
  subText: {
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1.44, // 0.16em of 9px
    color: 'rgba(125, 211, 252, 0.85)',
    textTransform: 'uppercase',
    marginTop: 2,
    lineHeight: 11,
  },
});
