import React, { useId } from 'react';
import { View } from 'react-native';
import Svg, {
  Defs,
  LinearGradient,
  Stop,
  ClipPath,
  Polygon,
  G,
  Circle,
  Rect,
} from 'react-native-svg';

export interface KadrLogoProps {
  size?: number;
  withBackground?: boolean;
  rx?: number;
  variant?: 'classic' | 'aether';
}

export function AetherLogo({ size = 36 }: { size?: number }) {
  const rawId = useId();
  const idPrefix = rawId.replace(/[^a-zA-Z0-9]/g, '');
  const gradId = `c_cyan_amber_${idPrefix}`;

  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        padding: 1.5,
        backgroundColor: '#06b6d4',
        shadowColor: '#4cd7f6',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.6,
        shadowRadius: 8,
        elevation: 6,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <View
        style={{
          width: '100%',
          height: '100%',
          borderRadius: size / 2,
          backgroundColor: '#0f131f',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
          borderWidth: 1,
          borderColor: 'rgba(76, 215, 246, 0.4)',
        }}
      >
        <Svg width={size * 0.65} height={size * 0.65} viewBox="0 0 24 24" fill="none">
          <Defs>
            <LinearGradient id={gradId} x1="4" y1="4" x2="20" y2="20">
              <Stop offset="0" stopColor="#4cd7f6" />
              <Stop offset="1" stopColor="#ffb95f" />
            </LinearGradient>
          </Defs>
          <Circle
            cx="12"
            cy="12"
            r="8"
            stroke={`url(#${gradId})`}
            strokeDasharray="32, 18"
            strokeWidth="2.5"
          />
          <Circle cx="12" cy="12" r="3.5" fill="#4cd7f6" />
        </Svg>
      </View>
    </View>
  );
}

export function KadrLogo({
  size = 64,
  withBackground = true,
  rx = 24,
  variant = 'classic',
}: KadrLogoProps) {
  if (variant === 'aether') {
    return <AetherLogo size={size} />;
  }

  const rawId = useId();
  // Sanitize useId for SVG XML ID compatibility
  const idPrefix = rawId.replace(/[^a-zA-Z0-9]/g, '');

  const bgId = `bg_${idPrefix}`;
  const tId = `t_${idPrefix}`;
  const bId = `b_${idPrefix}`;
  const uId = `u_${idPrefix}`;
  const lId = `l_${idPrefix}`;

  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      accessibilityRole="image"
      accessibilityLabel="Kadr logotipi"
    >
      <Defs>
        <LinearGradient id={bgId} x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#6A1228" />
          <Stop offset="1" stopColor="#220611" />
        </LinearGradient>
        <LinearGradient id={tId} x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#FFF0A8" />
          <Stop offset="0.5" stopColor="#FFC21A" />
          <Stop offset="1" stopColor="#FF8A00" />
        </LinearGradient>
        <LinearGradient id={bId} x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#FFF3DC" />
          <Stop offset="0.5" stopColor="#F2D8A8" />
          <Stop offset="1" stopColor="#D9AB62" />
        </LinearGradient>
        <ClipPath id={uId}>
          <Polygon points="0,0 100,0 100,34 0,66" />
        </ClipPath>
        <ClipPath id={lId}>
          <Polygon points="0,66 100,34 100,100 0,100" />
        </ClipPath>
      </Defs>

      {withBackground && (
        <Rect width="100" height="100" rx={rx} fill={`url(#${bgId})`} />
      )}
      <G transform="translate(3.4,-3.2)">
        <G clipPath={`url(#${uId})`}>
          <Circle cx="50" cy="50" r="35" fill={`url(#${tId})`} />
        </G>
      </G>
      <G transform="translate(-3.4,3.2)">
        <G clipPath={`url(#${lId})`}>
          <Circle cx="50" cy="50" r="35" fill={`url(#${bId})`} />
        </G>
      </G>
    </Svg>
  );
}

export default KadrLogo;
