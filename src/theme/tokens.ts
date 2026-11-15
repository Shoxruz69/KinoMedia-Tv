export const colors = {
  // Solid Dark Cinema + Electric Cyan Palette (image_766984.jpg reference)
  // App Canvas Background: #080C12 (deep obsidian midnight)
  bg: '#080C12',
  background: '#080C12',
  canvasBackground: '#080C12',
  midnightVoid: '#080C12',
  surfaceContainerLowest: '#080C12',
  surfaceDim: '#080C12',

  // Card & Surface Fill: #131922 (solid dark slate)
  surface: '#131922',
  surfaceCard: '#131922',
  surfaceContainer: '#131922',
  surfaceContainerLow: '#131922',
  surfaceLiquid: '#131922',
  surfaceLiquidLow: '#131922',
  surfaceLiquidCard: '#131922',

  // Elevated Surface / Secondary Buttons: #18202C & #161D27
  surfaceHigh: '#18202C',
  surfaceContainerHigh: '#18202C',
  surfaceContainerHighest: '#18202C',
  surfaceElevated: '#18202C',
  surfaceBright: '#18202C',
  surfaceVariant: '#18202C',
  surfaceLiquidHigh: '#18202C',
  surfaceLiquidHighest: '#18202C',
  surfaceDock: '#0D131C',
  btnSecondary: '#161D27',
  surfaceSecondary: '#161D27',

  // Subtle Card Border: 1px solid rgba(255, 255, 255, 0.08)
  border: 'rgba(255, 255, 255, 0.08)',
  borderSubtle: 'rgba(255, 255, 255, 0.08)',
  borderBordo: 'rgba(255, 255, 255, 0.08)',
  outline: 'rgba(255, 255, 255, 0.08)',
  outlineVariant: 'rgba(255, 255, 255, 0.06)',

  // Primary Accent (Electric Cyan): #1AD2F3
  primary: '#1AD2F3',
  primaryContainer: '#1AD2F3',
  primaryFixed: '#1AD2F3',
  primaryFixedDim: '#1AD2F3',
  inversePrimary: '#00687A',
  cyan: '#1AD2F3',
  cyanContainer: '#0D2630',
  cyanDark: '#04131A',
  cyanFixed: '#1AD2F3',
  accentCyan: '#1AD2F3',
  cyanGradient: ['#00C4E8', '#26DCFA'] as const,

  // Text on Primary Cyan Buttons/Chips: #04131A
  onPrimary: '#04131A',
  onPrimaryContainer: '#04131A',
  accentCyanText: '#04131A',

  // Secondary Accents
  secondary: '#ADC6FF',
  secondaryContainer: '#161D27',
  secondaryFixed: '#D8E2FF',
  secondaryFixedDim: '#ADC6FF',
  onSecondary: '#FFFFFF',
  onSecondaryContainer: '#E6ECFF',
  bordo: '#1AD2F3',
  bordoDark: '#080C12',
  bordoGradient: ['#131922', '#18202C'] as const,

  // Secondary Gold Accent (IMDb / Star Ratings): #F5B041
  gold: '#F5B041',
  goldVivid: '#F5B041',
  tertiary: '#F5B041',
  tertiaryContainer: '#F5B041',
  tertiaryFixed: '#FFDDB8',
  tertiaryFixedDim: '#F5B041',
  onTertiary: '#04131A',
  onTertiaryContainer: '#04131A',
  amber: '#F5B041',
  amberContainer: '#F5B041',
  amberDark: '#04131A',
  amberFixed: '#FFDDB8',
  accentGold: '#F5B041',
  goldGradient: ['#F5B041', '#FFC86B'] as const,

  // Typography Colors:
  // Primary Headings & Titles: #FFFFFF (crisp white)
  text: '#FFFFFF',
  textPrimary: '#FFFFFF',
  onSurface: '#FFFFFF',
  textLiquid: '#FFFFFF',
  cream: '#FFFFFF',

  // Body & Synopsis Text: #CBD5E1 (soft cool light-gray)
  textBody: '#CBD5E1',
  bodyText: '#CBD5E1',
  textSecondary: '#CBD5E1',

  // Muted Metadata: #8492A6 (2014 • Ilmiy-fantastik • 2 soat 49 daqiqa, inactive tabs)
  textMuted: '#8492A6',
  onSurfaceVariant: '#8492A6',
  textLiquidMuted: '#8492A6',
  textDark: '#04131A',

  // Solid dark mapping for previous glass tokens to prevent breaking any callers:
  glassBase: '#131922',
  glassElevated: '#18202C',
  glassActive: '#1AD2F3',
  glassSpecularEdge: 'rgba(255, 255, 255, 0.08)',
  glassSubtleRim: 'rgba(255, 255, 255, 0.08)',
  glassCard: '#131922',
  glassCardRim: 'rgba(255, 255, 255, 0.08)',
  glassNestedSubCard: '#161D27',
  glassFill: '#131922',
  glassFillDeep: '#131922',
  glassBorder: 'rgba(255, 255, 255, 0.08)',
  glassActiveBorder: '#1AD2F3',
  glassActiveFill: '#1AD2F3',
  translucentSurface: '#131922',

  // Semantic
  success: '#3DDC84',
  danger: '#FF6B6B',
  error: '#FF6B6B',
  onError: '#FFFFFF',
  errorContainer: '#3B1214',
  onErrorContainer: '#FFDAD6',
  overlay: 'rgba(8, 12, 18, 0.85)',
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
