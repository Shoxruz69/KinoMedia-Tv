import React, { useId } from 'react';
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

interface KadrLogoProps {
  size?: number;
  withBackground?: boolean;
  rx?: number;
}

export function KadrLogo({
  size = 64,
  withBackground = true,
  rx = 24,
}: KadrLogoProps) {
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

