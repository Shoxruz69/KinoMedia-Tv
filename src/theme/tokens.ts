export const colors = {
  // Monochrome Slate-to-Light Canvas (#D8D4CC -> #2B323C -> #1A1F26) + Editorial Burgundy (#6B1F2E) & Aqua (#85CED1)
  // Semantic Tokens
  canvas: '#1A1F26',
  burgundy: '#6B1F2E',
  burgundyElevated: '#541622',
  aqua: '#85CED1',
  onCanvas: '#F1EFEA',
  onCanvasSecondary: '#D8D4CC',
  onHeaderTop: '#1A1F26',
  onHeaderTopSecondary: '#2B323C',
  onCard: '#F6EFE4',
  onCardSecondary: '#D8D4CC',
  onAccent: '#240B11',
  hairline: 'rgba(216, 212, 204, 0.22)',
  aquaHairline: 'rgba(133, 206, 209, 0.38)',

  // Monochrome Slate-to-Light Home & App Canvas Gradient (#D8D4CC -> #2B323C -> #1A1F26)
  canvasSlateTop: '#D8D4CC',
  canvasSlateMid: '#2B323C',
  canvasSlateBottom: '#1A1F26',
  canvasSlateGradient: ['#D8D4CC', '#2B323C', '#1A1F26'] as const,
  onSlateCanvas: '#F1EFEA',
  onSlateCanvasSecondary: '#D8D4CC',

  // App Canvas Fallback Background: #1A1F26 (soft charcoal — prevents light flash on transitions)
  bg: '#1A1F26',
  background: '#1A1F26',
  canvasBackground: '#1A1F26',
  midnightVoid: '#1A1F26',
  surfaceContainerLowest: '#1A1F26',
  surfaceDim: '#1A1F26',

  // Card & Surface Fill: #6B1F2E (deep burgundy)
  surface: '#6B1F2E',
  surfaceCard: '#6B1F2E',
  surfaceContainer: '#6B1F2E',
  surfaceContainerLow: '#6B1F2E',
  surfaceLiquid: '#6B1F2E',
  surfaceLiquidLow: '#6B1F2E',
  surfaceLiquidCard: '#6B1F2E',

  // Elevated Surface / Secondary Buttons: #541622
  surfaceHigh: '#541622',
  surfaceContainerHigh: '#541622',
  surfaceContainerHighest: '#541622',
  surfaceElevated: '#541622',
  surfaceBright: '#541622',
  surfaceVariant: '#541622',
  surfaceLiquidHigh: '#541622',
  surfaceLiquidHighest: '#541622',
  surfaceDock: '#6B1F2E',
  btnSecondary: '#541622',
  surfaceSecondary: '#541622',

  // Hairline Border
  border: 'rgba(216, 212, 204, 0.22)',
  borderSubtle: 'rgba(216, 212, 204, 0.16)',
  borderBordo: 'rgba(216, 212, 204, 0.22)',
  outline: 'rgba(216, 212, 204, 0.22)',
  outlineVariant: 'rgba(216, 212, 204, 0.14)',

  // Primary Accent (Aqua Splash): #85CED1
  primary: '#85CED1',
  primaryContainer: '#85CED1',
  primaryFixed: '#85CED1',
  primaryFixedDim: '#85CED1',
  inversePrimary: '#6B1F2E',
  cyan: '#85CED1',
  cyanContainer: '#541622',
  cyanDark: '#240B11',
  cyanFixed: '#85CED1',
  accentCyan: '#85CED1',
  cyanGradient: ['#85CED1', '#A6DFE2'] as const,

  // Dark Contrast Text on #85CED1 Pills/Buttons: #240B11
  onPrimary: '#240B11',
  onPrimaryContainer: '#240B11',
  accentCyanText: '#240B11',

  // Secondary Accents
  secondary: '#85CED1',
  secondaryContainer: '#541622',
  secondaryFixed: '#D8D4CC',
  secondaryFixedDim: '#85CED1',
  onSecondary: '#F6EFE4',
  onSecondaryContainer: '#D8D4CC',
  bordo: '#6B1F2E',
  bordoDark: '#541622',
  bordoGradient: ['#6B1F2E', '#541622'] as const,

  // Star Rating Warm Accent: #F5B041
  gold: '#F5B041',
  goldVivid: '#F5B041',
  tertiary: '#F5B041',
  tertiaryContainer: '#F5B041',
  tertiaryFixed: '#FFDDB8',
  tertiaryFixedDim: '#F5B041',
  onTertiary: '#240B11',
  onTertiaryContainer: '#240B11',
  amber: '#F5B041',
  amberContainer: '#F5B041',
  amberDark: '#240B11',
  amberFixed: '#FFDDB8',
  accentGold: '#F5B041',
  goldGradient: ['#F5B041', '#FFC86B'] as const,

  // Typography Colors:
  // Text on Monochrome Slate Canvas (#2B323C -> #1A1F26): #F1EFEA (primary) & #D8D4CC (secondary)
  text: '#F1EFEA',
  textPrimary: '#F1EFEA',
  onSurface: '#F1EFEA',
  textLiquid: '#F6EFE4',
  cream: '#F6EFE4',

  // Body & Secondary Text on Slate Canvas
  textBody: '#D8D4CC',
  bodyText: '#D8D4CC',
  textSecondary: '#D8D4CC',

  // Muted / Secondary Metadata on Slate Canvas
  textMuted: '#D8D4CC',
  onSurfaceVariant: '#D8D4CC',
  textLiquidMuted: '#D8D4CC',
  textDark: '#240B11',

  // Editorial mapping for legacy glass tokens
  glassBase: '#6B1F2E',
  glassElevated: '#541622',
  glassActive: '#85CED1',
  glassSpecularEdge: 'rgba(133, 206, 209, 0.35)',
  glassSubtleRim: 'rgba(107, 31, 46, 0.28)',
  glassCard: '#6B1F2E',
  glassCardRim: 'rgba(107, 31, 46, 0.28)',
  glassNestedSubCard: '#541622',
  glassFill: '#6B1F2E',
  glassFillDeep: '#541622',
  glassBorder: 'rgba(133, 206, 209, 0.35)',
  glassActiveBorder: '#85CED1',
  glassActiveFill: '#85CED1',
  translucentSurface: '#6B1F2E',

  // Semantic
  success: '#3DDC84',
  danger: '#D94350',
  error: '#D94350',
  onError: '#F6EFE4',
  errorContainer: '#541622',
  onErrorContainer: '#F6EFE4',
  overlay: 'rgba(36, 11, 17, 0.78)',
} as const;

export const radii = {
  xs: 4,
  sm: 8,
  control: 12,
  card: 24, // superellipse feel
  module: 32, // hero/modules
  sheet: 32,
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
  fonts: {
    headline: 'Outfit',
    body: 'Plus Jakarta Sans',
  },
  fontWeights: {
    light: '300' as const,
    regular: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
    extrabold: '800' as const,
    black: '900' as const,
  },
  sizes: {
    display: 40,
    headlineLg: 32,
    headlineLgMobile: 26,
    headlineMd: 22,
    headlineSm: 18,
    bodyLg: 16,
    bodyMd: 14,
    bodySm: 12,
    labelLg: 13,
    labelMd: 11,
    labelSm: 10,
    // backwards compatibility aliases
    caption: 11,
    sub: 13,
    body: 14,
    subtitle: 18,
    title: 22,
    h2: 26,
    h1: 32,
  },
  lineHeights: {
    display: 48,
    headlineLg: 40,
    headlineLgMobile: 34,
    headlineMd: 28,
    headlineSm: 24,
    bodyLg: 24,
    bodyMd: 20,
    bodySm: 16,
    labelLg: 18,
    labelMd: 14,
    labelSm: 12,
  },
  letterSpacings: {
    display: -0.8,
    headlineLg: -0.5,
    headlineLgMobile: -0.3,
    headlineMd: -0.2,
    body: 0,
    labelLg: 0.13,
    labelMd: 0.44,
    labelSm: 0.6,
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
    background: colors.background,
    textPrimary: colors.onSurface,
  },
  radii: {
    ...radii,
    md: 12,
    lg: 24,
    xl: 32,
  },
  spacing: {
    ...spacing,
    '2xl': 48,
  },
  fontSizes: {
    xs: 10,
    sm: 11,
    base: 14,
    md: 16,
    lg: 18,
    xl: 22,
    '2xl': 26,
    '3xl': 32,
    '4xl': 40,
  },
};
