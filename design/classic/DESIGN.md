---
name: Cinematic Luxe
colors:
  surface: '#200e13'
  surface-dim: '#200e13'
  surface-bright: '#4a3338'
  surface-container-lowest: '#1a090e'
  surface-container-low: '#2a161b'
  surface-container: '#2e1a1f'
  surface-container-high: '#3a2429'
  surface-container-highest: '#462e34'
  on-surface: '#fed9e0'
  on-surface-variant: '#d3c5ac'
  inverse-surface: '#fed9e0'
  inverse-on-surface: '#412a30'
  outline: '#9c8f78'
  outline-variant: '#4f4633'
  surface-tint: '#f9bd11'
  primary: '#ffe5b2'
  on-primary: '#3f2e00'
  primary-container: '#ffc21a'
  on-primary-container: '#6e5100'
  inverse-primary: '#795900'
  secondary: '#ffb2bb'
  on-secondary: '#620b23'
  secondary-container: '#812438'
  on-secondary-container: '#ff97a5'
  tertiary: '#f2e6cf'
  on-tertiary: '#363021'
  tertiary-container: '#d5cab4'
  on-tertiary-container: '#5c5544'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#ffdf9e'
  primary-fixed-dim: '#f9bd11'
  on-primary-fixed: '#261a00'
  on-primary-fixed-variant: '#5b4300'
  secondary-fixed: '#ffd9dc'
  secondary-fixed-dim: '#ffb2bb'
  on-secondary-fixed: '#400011'
  on-secondary-fixed-variant: '#812438'
  tertiary-fixed: '#ede1cb'
  tertiary-fixed-dim: '#d0c5b0'
  on-tertiary-fixed: '#201b0d'
  on-tertiary-fixed-variant: '#4d4636'
  background: '#200e13'
  on-background: '#fed9e0'
  surface-variant: '#462e34'
  canvas-deep: '#150509'
  surface-card: '#2A0F19'
  surface-dock: '#1C0A11'
  stroke-bordo: '#4A1A2A'
  gold-vivid: '#FFA800'
  cream-soft: '#F2D8A8'
  muted-text: '#BF9F92'
  dark-contrast: '#111111'
typography:
  display-hero:
    fontFamily: Plus Jakarta Sans
    fontSize: 44px
    fontWeight: '800'
    lineHeight: 52px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 32px
    fontWeight: '800'
    lineHeight: 40px
    letterSpacing: -0.02em
  headline-lg-mobile:
    fontFamily: Plus Jakarta Sans
    fontSize: 26px
    fontWeight: '700'
    lineHeight: 34px
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 22px
    fontWeight: '700'
    lineHeight: 28px
  headline-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 18px
    fontWeight: '700'
    lineHeight: 24px
  title-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 15px
    fontWeight: '700'
    lineHeight: 20px
  section-eyebrow:
    fontFamily: Plus Jakarta Sans
    fontSize: 14px
    fontWeight: '700'
    lineHeight: 18px
    letterSpacing: 0.06em
  body-lg:
    fontFamily: Inter
    fontSize: 15px
    fontWeight: '400'
    lineHeight: 22px
  body-md:
    fontFamily: Inter
    fontSize: 13px
    fontWeight: '400'
    lineHeight: 18px
  label-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 13px
    fontWeight: '700'
    lineHeight: 16px
  label-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 11px
    fontWeight: '700'
    lineHeight: 14px
  caption-md:
    fontFamily: Inter
    fontSize: 11px
    fontWeight: '400'
    lineHeight: 14px
  caption-sm:
    fontFamily: Inter
    fontSize: 10px
    fontWeight: '400'
    lineHeight: 12px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  gutter: 0.75rem
  gutter-mobile: 0.5rem
  margin: 1.125rem
  margin-mobile: 0.75rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 0.75rem
  space-lg: 1rem
  space-xl: 1.5rem
---

## Brand & Style

The design system establishes a high-fidelity, intimate cinematic streaming experience. Built for mobile-first entertainment consumers, it mirrors the atmosphere of a private screening lounge: moody, theatrical, and warm. 

Visual characteristics balance comfortable, ergonomic contours with ultra-clear hierarchy. Moving away from sterile, blue-tinted tech interfaces, this aesthetic leverages deep bordo wine canvas tones, radiant golden highlights, and delicate warm cream text. Surface architecture favors crisp tonal layer contrast over ambient shadows, evoking high-end editorial and premium video consumption without clutter.

## Colors

The palette operates in strict dark mode, anchored by atmospheric deep bordo hues and illuminated with radiant golden metals.

- **Primary (`#FFC21A`)**: Radiant Gold (*Oltin*). Used for primary calls to action, focused states, scrubber progress, and highlighted brand typographic moments.
- **Secondary (`#6A1228`)**: Deep Burgundy (*Bordo*). Represents structural brand surfaces, active thumbnail backdrops, and foundational containers.
- **Tertiary (`#FFF3DC`)**: Warm Cream (*Krem*). Delivers comfortable, non-fatiguing high-contrast typography, standing in place of sterile pure whites.
- **Neutral (`#150509`)**: Deep Darkroom Canvas. Creates an infinite-depth canvas that makes cinematic posters, key art, and golden interactive accents illuminate naturally.

### Named Accent Tokens
- `canvas-deep` (`#150509`): The base layer for screens and root containers.
- `surface-card` (`#2A0F19`): Tier 1 elevated components, modular cards, and selectable options.
- `surface-dock` (`#1C0A11`): Bottom navigation bars and floating toolbars.
- `stroke-bordo` (`#4A1A2A`): Structural borders, dividers, and inactive indicator bars.
- `gold-vivid` (`#FFA800`): Dynamic gradient partner to primary gold, driving interactive energy.
- `muted-text` (`#BF9F92`): Muted copy, metadata, timestamps, and secondary captions.
- `dark-contrast` (`#111111`): Text and icon color strictly applied against gold interactive surfaces.

## Typography

Typography balances cinematic flair with functional legibility. 

- **Plus Jakarta Sans** leads all display titles, module headers, interactive labels, and navigation. Its geometric curves soften the dark theme, adding an inviting character to screen titles and hero displays.
- **Inter** handles dense information architecture, synopsis descriptions, episode lists, and user metadata. Its neutral proportions ensure sustained reading comfort at sub-14px sizes.
- **Section Eyebrows** rely on letter-spaced uppercase formatting (`0.06em`) to organize horizontal carousels without visual clutter.

## Layout & Spacing

The interface applies a fluid columnar grid calibrated for high content density and hand-held reachability.

### Layout Rhythm
- **Mobile Handheld (under 600px)**: Root margins are fixed to `12px` (`margin-mobile`), expanding elements outwards to maximize poster space. Component gaps rely heavily on 4px and 8px primitives to keep content accessible on smaller viewports.
- **Tablet / Large Views (600px+)**: Outer margin increases to `18px` (`margin`), with multi-column auto-fit grids maintaining minmax thresholds of `250px` for discovery grids.

### Media Spacing Conventions
- **Horizontal Carousels**: Break through outer side margins via negative indentation, allowing movie posters to blead seamlessly off the viewport edge.
- **Hero Backdrops**: Break full-bleed through top and horizontal margins, anchoring media player controls within hardware safe areas (`env(safe-area-inset-top)`).

## Elevation & Depth

The design system intentionally rejects heavy, blurred drop-shadows. Depth is articulated through **tonal layering** and **deliberate luminescent contrast**:

- **Ground Level (Base Canvas - `#150509`)**: Canvas floor, media scroll runways, and letterbox areas.
- **Level 1 (Dock & System Bars - `#1C0A11`)**: Anchored persistent controls, pinned headers, and the bottom navigation shelf.
- **Level 2 (Cards & Modules - `#2A0F19`)**: Media tiles, modal sheets, genre selectors, and profile cards.
- **Level 3 (Focused & Elevated Interactive Surfaces - `#FFC21A` to `#FFA800`)**: Floating play triggers and primary CTA buttons. Their prominence stems from strong color contrast rather than blur shadows.
- **Structural Outlines**: When boundaries are required between dark surfaces, crisp `1px` or `2px` strokes in `#4A1A2A` deliver separation without raising elevation artificially.

## Shapes

The design system embraces a **Rounded (Level 2)** shape identity. Contours are tuned to balance soft modern corners with screen real estate efficiency:

- **Base Radius (`0.5rem` / `8px`)**: Numerical badges, track scrubbers, and internal micro-indicators.
- **Container Radius (`rounded-lg` - `1rem` / `16px`)**: Media poster cards, curated feature containers, modal drawers, and interactive preference tiles.
- **Display Radius (`rounded-xl` - `1.5rem` / `24px`)**: Brand presentation blocks, video hero playback frames, and modal cards.
- **Pill Contours (`9999px`)**: Genre filter chips, secondary interactive pill tags, and search action tags.
- **Circular Contours (`50%`)**: User avatars, step bullets, and primary circular play actions.

## Components

### Buttons
- **Primary CTA**: Styled in solid gold or horizontal gradient (`#FFC21A` to `#FFA800`). Employs inverted typography (`#111111`) set in Plus Jakarta Sans Bold. Padding is `11px 16px` with an 8px–12px radius.
- **Floating Play Action**: 54px circular button (`50%` radius) filled with solid gold, containing a centered high-contrast playback glyph.
- **Secondary Action**: Surface fill `#2A0F19`, bordered with 1px stroke `#4A1A2A`, housing warm cream text (`#FFF3DC`).

### Chips & Filter Tags
- **Default State**: Background `#2A0F19`, padding `5px 10px`, pill-shaped (`9999px`), text `#BF9F92` in `11px`.
- **Selected State**: Full radiant gold fill (`#FFC21A`), text `#111111` with semi-bold weight. No borders needed.

### Cards & Media Posters
- **Movie Poster Card**: 10px corner radius, background `#2A0F19`, with cinematic artwork. 
- **Embedded Scrubber**: Integrated directly on the card base. Rail track is semi-transparent cream (`rgba(255, 255, 255, 0.2)` with a 3px radius), filled dynamically by `#FFC21A`.
- **Curated / Recommendation Card**: High-contrast container `#2A0F19`, framed with subtle `#4A1A2A` border, hosting Plus Jakarta Sans titles and warm cream highlights.

### Lists & Preference Tiles
- Row items use surface `#2A0F19` with a 12px–14px radius, padded at `12px 14px`.
- Active rows display a prominent 2px perimeter border in `#FFC21A`.

### Bottom Navigation
- Anchored firmly to the bottom with hardware safe-area considerations.
- Filled with `#1C0A11`, topped with a 1px border `#4A1A2A`.
- Active icons and labels transition from `#BF9F92` to radiant `#FFC21A`.