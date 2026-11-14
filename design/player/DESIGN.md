---
name: Aether Liquid
colors:
  surface: '#0f131f'
  surface-dim: '#0f131f'
  surface-bright: '#353946'
  surface-container-lowest: '#0a0e1a'
  surface-container-low: '#171b28'
  surface-container: '#1b1f2c'
  surface-container-high: '#262a37'
  surface-container-highest: '#313442'
  on-surface: '#dfe2f3'
  on-surface-variant: '#bcc9cd'
  inverse-surface: '#dfe2f3'
  inverse-on-surface: '#2c303d'
  outline: '#869397'
  outline-variant: '#3d494c'
  surface-tint: '#4cd7f6'
  primary: '#4cd7f6'
  on-primary: '#003640'
  primary-container: '#06b6d4'
  on-primary-container: '#00424f'
  inverse-primary: '#00687a'
  secondary: '#adc6ff'
  on-secondary: '#002e6a'
  secondary-container: '#0566d9'
  on-secondary-container: '#e6ecff'
  tertiary: '#ffb95f'
  on-tertiary: '#472a00'
  tertiary-container: '#e79400'
  on-tertiary-container: '#563400'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#acedff'
  primary-fixed-dim: '#4cd7f6'
  on-primary-fixed: '#001f26'
  on-primary-fixed-variant: '#004e5c'
  secondary-fixed: '#d8e2ff'
  secondary-fixed-dim: '#adc6ff'
  on-secondary-fixed: '#001a42'
  on-secondary-fixed-variant: '#004395'
  tertiary-fixed: '#ffddb8'
  tertiary-fixed-dim: '#ffb95f'
  on-tertiary-fixed: '#2a1700'
  on-tertiary-fixed-variant: '#653e00'
  background: '#0f131f'
  on-background: '#dfe2f3'
  surface-variant: '#313442'
typography:
  display-lg:
    fontFamily: Outfit
    fontSize: 40px
    fontWeight: '600'
    lineHeight: 48px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Outfit
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 40px
    letterSpacing: -0.015em
  headline-lg-mobile:
    fontFamily: Outfit
    fontSize: 26px
    fontWeight: '600'
    lineHeight: 34px
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Outfit
    fontSize: 22px
    fontWeight: '500'
    lineHeight: 28px
    letterSpacing: -0.01em
  headline-sm:
    fontFamily: Outfit
    fontSize: 18px
    fontWeight: '500'
    lineHeight: 24px
  body-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  body-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 16px
  label-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 13px
    fontWeight: '600'
    lineHeight: 18px
    letterSpacing: 0.01em
  label-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 11px
    fontWeight: '600'
    lineHeight: 14px
    letterSpacing: 0.04em
  label-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 10px
    fontWeight: '700'
    lineHeight: 12px
    letterSpacing: 0.06em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  gutter: 1rem
  gutter-tablet: 1.25rem
  gutter-desktop: 1.5rem
  margin: 1.25rem
  margin-tablet: 2rem
  margin-desktop: 3rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2.25rem
---

## Brand & Style

This design system establishes an elevated refractive lens aesthetic pairing luminous electric cyan accents with fluid, polished pill structures for a futuristic high-end fintech feel. Rooted in iOS liquid wallpaper environments and refractive glass physics, the visual language rejects flat borders and dull shadows in favor of hyper-realistic caustic rims, specular crests, and translucent membrane planes.

The interface evokes clarity, weightlessness, and technological precision. Every element behaves as curved, optical-grade resin hovering over rich, deep indigo substrates with ambient organic ripples. Micro-interactions utilize refractive magnification, glass curvature transitions, and high-frequency light bounces.

## Colors

The palette is engineered around high-transmittance optical surfaces resting over deep oceanic wallpaper tones:

- **Primary (`#06b6d4` - Luminous Cyan):** The signature optical conduit. Used for active glass lenses, interactive highlights, live data traces, and focused specular borders.
- **Secondary (`#3b82f6` - Electric Blue):** Deep refraction accent. Used for atmospheric gradient meshes, card glows, and active state fills.
- **Tertiary (`#f59e0b` - Amber Flare):** Warm chromatic dispersion. Applied sparingly to status badges, card chips, and accent indicators.
- **Neutral (`#0a0e1a` - Midnight Void):** Deep slate and midnight substrate forming the organic curved foundation beneath all refractive glass layers.

Glass surfaces do not use solid background tokens. Surfaces are composed using alpha-blended glass channels:
- `glass-surface-base`: `rgba(255, 255, 255, 0.04)`
- `glass-surface-elevated`: `rgba(255, 255, 255, 0.08)`
- `glass-surface-active`: `rgba(6, 182, 212, 0.14)`
- `glass-specular-edge`: `rgba(255, 255, 255, 0.45)`
- `glass-subtle-rim`: `rgba(255, 255, 255, 0.12)`

## Typography

Typography prioritizes pristine legibility against complex refractive membranes:

- **Headlines (Outfit):** Modern geometric contours with rounded terminations echo the superelliptical shape language. Used for all primary balances, hero numbers, and structural navigation titles.
- **Body & Labels (Plus Jakarta Sans):** Neutral, humanist construction provides high anti-aliasing clarity across translucent and blurred glass backdrops.

For numerical metrics, use proportional figures with slight negative tracking on large amounts (`-0.02em`) to maintain monetary density. Subtitles and secondary telemetry utilize `rgba(255, 255, 255, 0.65)` for calm optical hierarchies.

## Layout & Spacing

The layout model adapts to high-density mobile card stacks and wide-canvas desktop glass arrays:

- **Grid Architecture:** 4 columns on mobile, 8 on tablet, and 12 on desktop. Elements stack or span with fluid breathing room to ensure underlying liquid wallpapers bleed continuously through surfaces.
- **Rhythm & Safe Areas:** Spacing tokens adhere to a crisp 4px/8px modular scale. Container margins guarantee 20px padding from physical device notches and gestures.
- **Glass Encapsulation:** Multi-tier groupings (e.g., segment controls sitting inside primary balance modules) maintain `space-sm` internal clearance to avoid optic visual distortion between intersecting glass rims.

## Elevation & Depth

Depth is defined strictly through light transmission, lens curvature, and specular reflections rather than generic drop shadows:

- **Level 0 (Liquid Substrate):** The canvas features deep indigo and midnight fluid ripples with organic cyan luminous pools.
- **Level 1 (Ambient Glass Plate):** Cards and segmented bars use `backdrop-filter: blur(24px) saturate(180%)`, a thin linear surface tint `linear-gradient(135deg, rgba(255,255,255,0.09) 0%, rgba(255,255,255,0.02) 100%)`, and an ultra-fine perimeter line `border: 1px solid rgba(255, 255, 255, 0.12)`.
- **Level 2 (Active Lens / Pill Controls):** Raised interactive layers (e.g., floating toggles, pill triggers) utilize a top-lit refraction highlight:
  `box-shadow: inset 0 1.5px 2px rgba(255, 255, 255, 0.45), 0 8px 32px -4px rgba(0, 0, 0, 0.45)`.
- **Level 3 (Modal & Action Pills):** Pure white-filled buttons or cyan optical lenses cast dynamic color-tinted ambient backdrops (`box-shadow: 0 12px 36px rgba(6, 182, 212, 0.28)`), pairing crisp specular sharpness with radiant diffuse energy.

## Shapes

The design uses a roundedness level of 2 (Rounded):

- **Structural Superellipses:** Main wallet modules, transaction containers, and card layers adopt continuous squircle curvature with `rounded-xl` (2rem / 32px) on outer profiles and `rounded-lg` (1.5rem / 24px) on inner child containers.
- **Full Pills (`rounded-full`):** Segment tabs, action buttons, status tags, search fields, and slider thumbs form continuous semicircular ends.
- **Lens Thumbs:** Knobs and controls use spherical or lens-bulge circular silhouettes (`rounded-full`) overlapping the pill tracks to simulate liquid drops sliding across polished glass surfaces.

## Components

### Buttons
- **Primary Liquid Pill:** High-impact call-to-action with solid white `#ffffff` fill, dark slate typography `#0a0e1a`, and pill profile. Top specular ring `box-shadow: inset 0 1px 1.5px rgba(255, 255, 255, 0.8), 0 12px 28px rgba(0, 0, 0, 0.3)`.
- **Glass Action Pill:** Translucent body `rgba(255, 255, 255, 0.08)`, text `#ffffff`, `backdrop-filter: blur(16px)`, with the distinctive liquid highlight `box-shadow: inset 0 1.5px 2px rgba(255, 255, 255, 0.45)`.

### Liquid Toggles & Segmented Controls
- **Segmented Rails:** Pill track in dark frosted glass `rgba(0, 0, 0, 0.3)`. Active item is an elevated pill with subtle white glass fill and vivid specular crests.
- **Refractive Lens Switch:** Pill track in frosted glass with recessed inner shadow. The toggle thumb is a magnified glass orb containing an inset light glow and liquid curvature overlap that visually distorts and magnifies elements behind it.

### Cards & Modules
- **Liquid Lens Wallet Cards:** Superellipse containers (`rounded-xl`) with `backdrop-filter: blur(32px) saturate(190%)`. Features a dual-point gradient border shifting from `rgba(255,255,255,0.4)` at the top-left light source to `rgba(6,182,212,0.2)` at the bottom edge. Inset specular light: `box-shadow: inset 0 1.5px 2px rgba(255,255,255,0.3)`.
- **Sub-cards & Gauges:** Nested pill and superellipse compartments with darker opacity (`rgba(10, 14, 26, 0.4)`) to anchor numerical charts, expense circles, and dynamic line sparklines.

### Chips & Badges
- Pill-shaped with semi-transparent fills. Tinted with primary cyan (`rgba(6, 182, 212, 0.15)`) or amber (`rgba(245, 158, 11, 0.15)`), paired with a 1px specular border and label typography.

### Input Fields
- Elongated pill enclosures (`rounded-full`) with `rgba(255, 255, 255, 0.04)` fill, frosted blur, and crisp inset top highlights. On active focus, the border shifts from subtle rim white to an electric cyan glow (`0 0 0 1.5px #06b6d4, 0 0 16px rgba(6, 182, 212, 0.3)`).

### Lists & Transactions
- Glass rail items with no hard divider lines. Separation is achieved through `space-xs` vertical stacking and transparent liquid hover/press states (`rgba(255, 255, 255, 0.06)`). Icons sit inside polished miniature glass orbs.