# KADR: Architecture & Engineering Decisions

This document tracks all design and implementation decisions made in accordance with Section 3, Section 5, and Section 13 of the Kadr specification.

## 1. Project Organization
- **Monorepo / Single Project Structure**: Expo mobile app at root (`app/`, `src/`) and mock backend in `/server`. This allows `npm run dev` to start both the mobile app and server concurrently with single-command ergonomics while maintaining clear boundary separation.
- **Root `app/` Directory**: Expo Router 4+ uses root `app/` or `src/app/`. We adopt root `app/` and root `src/` as explicitly requested in Section 6.
- **Strict TypeScript**: `strict: true` and `noUncheckedIndexedAccess: true` enabled across the codebase.

## 2. Mock Server & Public Test Streams
- **Public Streams**:
  - HLS Stream 1: `https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8`
  - HLS Stream 2: `https://devstreaming-cdn.apple.com/videos/streaming/examples/img_bipbop_adv_example_fmp4/master.m3u8`
  - MP4 Test Stream (Offline Downloads): `https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4`
- **Subtitles**: WebVTT files generated dynamically by `/server` for Uzbek (`uz`), Russian (`ru`), and English (`en`).
- **Real Content Disclaimer**: All content in the demo is simulated using open-source Creative Commons test footage. Real commercial deployment requires licensed content delivery networks.

## 3. Video Player Implementation
- **Underlying Engine**: `expo-video` is used instead of deprecated `expo-av`.
- **Custom Player Controls**: All player overlays, seeking bars, speed selectors, audio/subtitle selectors, -10s/+10s gestures, and sleep timers are implemented as pure React Native components over `expo-video`, ensuring identical UX across iOS and Android.
- **WebVTT Subtitle Parser**: Pure TypeScript WebVTT parser implemented client-side with timed caption rendering, enabling consistent styling, sizing, and accessibility across all platforms.

## 4. Watch Party & Movie Night Synchronization
- **Drift Tolerance**: 1.5 seconds threshold. Clock offset calculated using NTP ping/pong timestamps. Drift within 1.5s is nudged via playback rate; drift beyond 1.5s triggers a seek to host timestamp.
- **Movie Night Voting**: 60-second room countdown. Group proposals capped at 5 movies. Tie-breaking utilizes a seeded pseudo-random hash derived from the room code, ensuring 100% deterministic results across all distributed clients without server desync.

## 5. Security & Tokens
- **Secure Storage**: JWT access and refresh tokens stored strictly in `expo-secure-store`.
- **Concurrency Lock**: API client queues concurrent requests during a 401 refresh so only a single refresh request is in-flight at any time.
- **Kids PIN**: Salted SHA-256 hash stored and validated locally and on the server.

## 6. iOS 26 Liquid Glass Visual Language & Rendering Architecture
- **Aether Liquid Design System**: Complete transition from legacy burgundy/gold to Aether Liquid: Midnight Void substrate (`#0A0E1A`), primary Luminous Cyan (`#4CD7F6` / `#06B6D4`), Amber Flare (`#FFB95F`), and Electric Blue (`#0566D9`).
- **Glass Surface Abstraction (`src/ui/GlassSurface.tsx`)**:
  - Unified component implementing 3 render paths: Path A (native `expo-glass-effect` where supported), Path B (`expo-blur` `BlurView` with tint gradient, top specular highlight, and 1px gradient rim), and Path C (degraded/high-performance translucent mode for recycled list items).
  - Multi-layer stack: (a) backdrop blur; (b) tint gradient; (c) 1px gradient rim (`rgba(255,255,255,0.40)` to `rgba(6,182,212,0.20)`); (d) top specular highlight ellipse and 1dp inner crest; (e) soft ambient shadow.
- **Liquid Wallpaper (`src/ui/LiquidWallpaper.tsx`)**:
  - Full-bleed backdrop with scaled cosmic/movie imagery, darkened with a vertical `#0A0E1A` gradient (40%/30%/60% alpha), and 3 large chromatic glowing orbs (cyan, amber, blue) animated with smooth 20-30s drift loops in Reanimated.
- **Local Asset Autonomy**:
  - All 10 design images from `liquid/code.html` downloaded into `assets/art/` and statically indexed in `assets/art/index.ts`. No runtime remote image dependency.
- **Stitch Glass-Sphere Logo**:
  - Exact SVG implementation in `src/components/KadrLogo.tsx` with top sky-blue gradient `#7DD3FC → #0284C7`, bottom amber `#FDE047 → #D97706`, white highlight ellipses, 2.6px split line, and 1.2px rim, paired with `KADR` (with 6px cyan glowing dot) and `CINEMA AI` uppercase subtitle.
- **Floating 5-Tab Bar & Hero Carousel**:
  - Floating pill container with sliding spring lens capsule behind active tab.
  - Parallax push hero carousel with Reanimated progress mapping (`translateX = (1 - p) * W` for incoming, `-p * 0.3 * W` with scrim dimming for outgoing).
  - Defensive tab navigation routing with safe optional chaining around `navigation.emit` and fallback to `useRouter().push()`, resolving `TypeError: Cannot read property 'emit' of undefined` during touch dispatch in Expo Go.

## 7. Verification & Production Readiness (Section 10)
- **TypeScript Typecheck**: Passed with 0 errors across all routes, components, and tests (`npm run typecheck`).
- **ESLint**: Passed with 0 warnings and 0 errors (`npm run lint`).
- **Unit & Math Tests**: All 7 suites passed (40/40 tests) including the newly added `heroCarouselMath.test.ts` testing parallax translations and crossfades.
- **Server Integration Tests**: All 21 tests passed (`npm run test:server`).
- **Client Bundle Export**: Successfully compiled and exported Web, iOS, and Android production bundles and 108 assets using `npx expo export`.
- **Zero Raw Emojis**: 100% of UI components utilize `@expo/vector-icons` (`Ionicons`).

## 8. Treylerlar (Trailers / Reels Vertical Feed)
- **Vertical Feed & Layout Architecture**: Implemented full-screen vertical short-video feed (TikTok/Reels style) using `FlatList` with `snapToInterval={containerHeight}`, `snapToAlignment="start"`, and `decelerationRate="fast"`. Container height is dynamically measured via `onLayout` to guarantee 0-pixel drift across device heights, notches, and status bars.
- **Visual Composition (Blueprint & Reference Match)**:
  - Full-bleed cinematic backdrop poster (`poster-gladiator2.jpg`, `poster-dune2.jpg`, `poster-bladerunner2049.jpg`, `genre-scifi.jpg`, `genre-thriller.jpg`) paired with a multi-stop vignette gradient (`rgba(10, 14, 26, 0.72)` to `#0a0e1a`).
  - Top header: `KadrBrand` + `PREMYERA` glass chip on row 1, paired with `TREYLER` glass badge and circular glass mute/volume toggle (`volume-high` / `volume-mute`) on row 2.
  - Right-side vertical social stack: 44dp circular Liquid Glass buttons for Like (`4.8K`), Comments (`324`), Native Share (`Ulashish`), Watchlist (`Saqlash`), and Details (`Tafsilot`).
  - Bottom Floating Liquid Glass Info Card: `GlassSurface variant="card" radius={18}` featuring movie title, `4K UHD` / `IMAX 70mm` cyan chip, 2-line clamped synopsis, dubbing badge with cyan glowing animated pulse dot (`O'zbek tilida - Professional dublyaj`), and radiant gradient full-width CTA pill (`To'liq filmni ko'rish` with play icon, navigating to `/movie/[id]`).
  - Interactive Comments Sheet: Modal bottom sheet with blur backdrop, realistic Uzbek user comments, and real-time comment authoring.
  - Zero raw emojis: 100% `@expo/vector-icons` (`Ionicons`).




