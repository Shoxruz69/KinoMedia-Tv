import React, { useId } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, {
  Defs,
  LinearGradient,
  Stop,
  ClipPath,
  Circle,
  Polygon,
  Ellipse,
  Line,
  Path,
} from 'react-native-svg';

export interface KadrLogoProps {
  size?: number;
  layout?: 'horizontal' | 'stacked' | 'emblem';
  showAppTile?: boolean;
}

export function KadrLogo({
  size = 38,
  layout = 'horizontal',
  showAppTile = false,
}: KadrLogoProps) {
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9]/g, '');
  const topGradId = `kadrTop_${uid}`;
  const botGradId = `kadrBot_${uid}`;
  const topClipId = `kadrTopClip_${uid}`;
  const botClipId = `kadrBotClip_${uid}`;

  const sphere = (
    <View
      style={[
        styles.sphereWrap,
        {
          width: size,
          height: size,
          shadowColor: '#38BDF8',
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: 0.45,
          shadowRadius: size * 0.25,
        },
      ]}
    >
      <Svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        accessibilityRole="image"
        accessibilityLabel="Kadr logotipi"
      >
        <Defs>
          <LinearGradient id={topGradId} x1="0.2" y1="0" x2="0.8" y2="1">
            <Stop offset="0%" stopColor="#BAE6FD" />
            <Stop offset="45%" stopColor="#38BDF8" />
            <Stop offset="100%" stopColor="#0284C7" />
          </LinearGradient>
          <LinearGradient id={botGradId} x1="0.2" y1="0" x2="0.8" y2="1">
            <Stop offset="0%" stopColor="#FDE047" />
            <Stop offset="55%" stopColor="#F59E0B" />
            <Stop offset="100%" stopColor="#D97706" />
          </LinearGradient>
          <ClipPath id={topClipId}>
            <Polygon points="0,0 100,0 100,45 0,53" />
          </ClipPath>
          <ClipPath id={botClipId}>
            <Polygon points="0,55 100,47 100,100 0,100" />
          </ClipPath>
        </Defs>

        {/* Top Sky-Blue to Cyan Hemisphere */}
        <Circle
          cx="50"
          cy="50"
          r="44"
          fill={`url(#${topGradId})`}
          clipPath={`url(#${topClipId})`}
        />

        {/* Bottom Gold to Amber Hemisphere */}
        <Circle
          cx="50"
          cy="50"
          r="44"
          fill={`url(#${botGradId})`}
          clipPath={`url(#${botClipId})`}
        />

        {/* Top-Left Oval Specular Reflection */}
        <Ellipse
          cx="44"
          cy="24"
          rx="16"
          ry="7.5"
          transform="rotate(-12 44 24)"
          fill="#FFFFFF"
          fillOpacity={0.85}
        />

        {/* Curved White Edge Highlight Along Upper Rim */}
        <Path
          d="M 14 44 A 38 38 0 0 1 78 22"
          stroke="#FFFFFF"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeOpacity={0.75}
          fill="none"
        />

        {/* Bottom Inner Warm Arc Reflection */}
        <Ellipse
          cx="58"
          cy="74"
          rx="18"
          ry="9"
          transform="rotate(-10 58 74)"
          fill="#FEF08A"
          fillOpacity={0.45}
        />

        {/* Bottom-Right Edge Highlight */}
        <Path
          d="M 22 76 A 38 38 0 0 0 86 54"
          stroke="#FFFFFF"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeOpacity={0.4}
          fill="none"
        />

        {/* Slightly Tilted Glowing White Light-Beam Cut Line */}
        <Line
          x1="4"
          y1="54"
          x2="96"
          y2="46"
          stroke="#FFFFFF"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
      </Svg>
    </View>
  );

  const emblem = showAppTile ? (
    <View
      style={[
        styles.appTile,
        {
          width: Math.round(size * 1.4),
          height: Math.round(size * 1.4),
          borderRadius: Math.round(size * 0.38),
        },
      ]}
    >
      {sphere}
    </View>
  ) : (
    sphere
  );

  if (layout === 'emblem') {
    return emblem;
  }

  if (layout === 'stacked') {
    return (
      <View style={styles.stackedContainer}>
        {emblem}
        <View style={styles.stackedWordmarkRow}>
          <Text style={styles.stackedTitle}>Kadr</Text>
          <View style={styles.cyanDotLarge} />
        </View>
        <Text style={styles.stackedTagline}>KINO BIR ZUMDA</Text>
      </View>
    );
  }

  return (
    <View style={styles.horizontalContainer}>
      {emblem}
      <View style={styles.horizontalTextCol}>
        <View style={styles.horizontalWordmarkRow}>
          <Text style={styles.horizontalTitle}>Kadr</Text>
          <View style={styles.cyanDotSmall} />
        </View>
        <Text style={styles.horizontalTagline}>KINO BIR ZUMDA</Text>
      </View>
    </View>
  );
}

export function KadrBrand({ size = 38 }: { size?: number }) {
  return <KadrLogo size={size} layout="horizontal" />;
}

// Alias for backwards compatibility
export const AetherLogo = KadrLogo;
export default KadrLogo;

const styles = StyleSheet.create({
  sphereWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
  },
  appTile: {
    backgroundColor: '#0B1018',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.65,
    shadowRadius: 20,
    elevation: 10,
  },
  horizontalContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  horizontalTextCol: {
    flexDirection: 'column',
    justifyContent: 'center',
  },
  horizontalWordmarkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  horizontalTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: 0.3,
    lineHeight: 22,
  },
  cyanDotSmall: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#26D7F8',
    marginTop: 2,
    shadowColor: '#26D7F8',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 8,
    elevation: 4,
  },
  horizontalTagline: {
    color: '#26D7F8',
    fontSize: 8.5,
    fontWeight: '700',
    letterSpacing: 1.6,
    marginTop: 1,
  },
  stackedContainer: {
    alignItems: 'center',
  },
  stackedWordmarkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 14,
  },
  stackedTitle: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  cyanDotLarge: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#26D7F8',
    marginTop: 3,
    shadowColor: '#26D7F8',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 10,
    elevation: 6,
  },
  stackedTagline: {
    color: '#26D7F8',
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 2.2,
    marginTop: 4,
  },
});
