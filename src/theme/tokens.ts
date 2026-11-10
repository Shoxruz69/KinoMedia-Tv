export const colors = {
  bg: '#150509',
  surface: '#2A0F19',
  surfaceCard: '#2A0F19',
  surfaceHigh: '#3A1623',
  surfaceDock: '#1C0A11',
  border: '#4A1A2A',
  borderBordo: '#4A1A2A',
  bordo: '#6A1228',
  bordoDark: '#220611',
  gold: '#FFC21A',
  goldVivid: '#FFA800',
  goldGradient: ['#FFD35C', '#FFA800'] as const,
  bordoGradient: ['#6A1228', '#220611'] as const,
  cream: '#F2D8A8',
  text: '#FFF3DC',
  textMuted: '#BF9F92',
  textDark: '#1A0A0E',
  success: '#3DDC84',
  danger: '#FF5A5F',
  overlay: 'rgba(0, 0, 0, 0.75)',
  translucentSurface: 'rgba(42, 15, 25, 0.85)',
  // Aether Liquid Theme
  cyan: '#4cd7f6',
  cyanContainer: '#06b6d4',
  cyanDark: '#003640',
  cyanFixed: '#acedff',
  amber: '#ffb95f',
  amberContainer: '#e79400',
  amberDark: '#472a00',
  amberFixed: '#ffddb8',
  midnightVoid: '#0a0e1a',
  surfaceLiquid: '#0f131f',
  surfaceLiquidLow: '#171b28',
  surfaceLiquidCard: '#1b1f2c',
  surfaceLiquidHigh: '#262a37',
  surfaceLiquidHighest: '#313442',
  textLiquid: '#dfe2f3',
  textLiquidMuted: '#bcc9cd',
  glassFill: 'rgba(255, 255, 255, 0.08)',
  glassFillDeep: 'rgba(15, 25, 45, 0.35)',
  glassBorder: 'rgba(255, 255, 255, 0.16)',
  glassActiveBorder: 'rgba(76, 215, 246, 0.55)',
  glassActiveFill: 'rgba(76, 215, 246, 0.18)',
} as const;

export const radii = {
  xs: 4,
  sm: 8,
  control: 12,
  card: 16,
  sheet: 24,
  full: 9999,
} as const;

export const spacing = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const typography = {
  fontWeights: {
    regular: '400' as const,
    semibold: '600' as const,
    bold: '800' as const,
  },
  sizes: {
    caption: 11,
    sub: 13,
    body: 15,
    subtitle: 17,
    title: 20,
    h2: 24,
    h1: 28,
    display: 34,
  },
} as const;

export const layout = {
  minTouchTarget: 44,
} as const;

export type ColorToken = keyof typeof colors;
export type SpacingToken = keyof typeof spacing;
export type RadiusToken = keyof typeof radii;

export const tokens = {
  colors: {
    ...colors,
    background: colors.bg,
    textPrimary: colors.text,
  },
  radii: {
    ...radii,
    md: 12,
    lg: 16,
    xl: 24,
  },
  spacing: {
    ...spacing,
    '2xl': 48,
  },
  fontSizes: {
    xs: 11,
    sm: 13,
    base: 15,
    md: 17,
    lg: 20,
    xl: 24,
    '2xl': 28,
  },
};

