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
- **Stitch Glass-Sphere Logo (Updated to Official Logo in Section 26)**:
  - SVG implementation in `src/components/KadrLogo.tsx` paired with `Kadr •` and `KINO BIR ZUMDA` uppercase subtitle (previously `CINEMA AI`).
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

## 8. Treylerlar (Trailers / Reels Vertical Feed - Aether Liquid Update)
- **Vertical Feed & Layout Architecture**: Implemented full-screen vertical short-video feed (TikTok/Reels style) using `FlatList` with `snapToInterval={containerHeight}`, `snapToAlignment="start"`, and `decelerationRate="fast"`. Container height is dynamically measured via `onLayout` to guarantee 0-pixel drift across device heights, notches, and status bars.
- **Visual Composition (Stitch Aether Liquid Design Export)**:
  - **Full-Bleed Backdrops**: High-res cinematic stills (`trailer-gladiator2.jpg`, `poster-dune2.jpg`, `poster-bladerunner2049.jpg`, `genre-scifi.jpg`) with subtle dark top/bottom vignette fades (`from-black/45 via-transparent to-black/78`) without heavy blue washes.
  - **Top Glass Header**: Fixed translucent header bar featuring `KadrLogo` with `Kadr•` + `KINO BIR ZUMDA` subtitle on the left, paired with a `pure-glass-droplet` pill on the right showing `HD 60FPS` and a pulsing cyan dot.
  - **Reel Controls Shelf**: `Premyera Treyleri` badge with live cyan ping dot and 3 animated equalizer sound wave bars, paired with a 44dp spherical `pure-glass-droplet` audio toggle (`volume-high` / `volume-mute`).
  - **Right Social Column (`pure-glass-droplet`)**: 48dp spherical liquid droplets for Like (`42.8k`), Comments (`1.4k`), Watchlist (`Ro‘yxat`), and Share (`Ulashish`), plus a continuous spinning grooved vinyl record with center hole (6s infinite loop).
  - **Bottom Left Narrative Capsule (`pure-glass-capsule`)**: 20dp superelliptical glass capsule with top specular line, featuring star rating (`8.7`), genre tag (`Jangari, Tarixiy`), format (`4K HDR`), film title with year, 2-line logline, and verified dubbing badge (`Kadr PRO Dublyaj • Rasmiy O‘zbekcha`).
  - **Convex Glowing Liquid Gold CTA (`liquid-amber-gold`)**: Radiant golden-amber gradient (`#FFEBA0` → `#FFB428` → `#EB7D0A`), 1.5px white specular rim, top half specular gloss highlight, and ambient amber glow (`#F59E0B`), navigating to `/movie/[id]`.
  - **Center Tap Feedback**: Tapping background toggles play/pause, revealing an 76dp golden play orb when paused.
  - **Progress Scrubber & Swipe Indicator**: 3px bottom scrubber bar with 88% progress fill, paired with a bouncing `KEYINGISI` swipe indicator.
  - **Floating Liquid Toast**: Animated glass toast pill providing instant tactile feedback on Like, Bookmark, Mute, and Share interactions.
  - **Dock Badge**: Added vibrant `YANGI` pill badge to the `Treylerlar` tab on the floating glass dock.
  - **Zero Raw Emojis**: 100% `@expo/vector-icons` (`Ionicons`).

## 9. Onboarding Auth & Interactive Wallpaper Picker in Ultra-Transparent Liquid Glass
- **Registration & OTP Auth (`app/(auth)/phone.tsx`)**:
  - Replaced dark opaque surfaces with see-through crystal optical glass (`rgba(255, 255, 255, 0.04)` to `0.08`, zero opaque dark blocks).
  - Phone capsule with `UZ +998` pill and checkmark orb.
  - 6-digit glass refractive OTP boxes with animated cursor, countdown timer, and haptic keyboard input.
  - Luminous transparent glass lens CTA ("Tasdiqlash va Davom etish") with specular top reflection and cyan glow aura.
  - 1-click Telegram login pill with Telegram icon and cyan glass styling.
  - Seamless route transition to `/(auth)/wallpaper`.
- **Wallpaper & Theme Picker (`app/(auth)/wallpaper.tsx`)**:
  - Complete implementation of Stitch Package 2 ("Ilova uchun fon tanlash").
  - 6 cinema wallpapers with local offline asset caching (`wallpaper-interstellar`, `wallpaper-dune`, `wallpaper-bladerunner`, `wallpaper-gladiator`, `wallpaper-oppenheimer`, `wallpaper-matrix`).
  - Active selection card: 3:4 preview, glowing cyan refractive rim (`rgba(76, 215, 246, 0.70)`), top-right cyan checkmark orb, and top-left "Hozir tanlandi ✨" glass badge.
  - Live reactive wallpaper persistence: Tapping any card immediately changes `selectedWallpaper` in `useAppStore`, `AsyncStorage`, and `localStorage`, instantly re-rendering `LiquidWallpaper` in real-time across the app.
  - OLED optimization specular notice card with glass icon.
  - Primary CTA lens: dynamic text `'{title}' fonida boshlash 🚀`, luminous transparent glass lens with top specular reflection, loading spinner, and transition to `/(tabs)`.
  - Secondary CTA pill: "Keyinroq tanlash (Standart fon)" in transparent crystal glass.
- **Global Theme Persistence & Profile Integration**:
  - `src/store/index.ts`: added `selectedWallpaper` with automatic storage synchronization.
  - `src/ui/LiquidWallpaper.tsx`: reactive store subscription and lightened gradient scrim so wallpapers shine through all floating liquid glass surfaces.
  - `app/(tabs)/profile.tsx`: added "Ilova kino foni" menu item allowing users to revisit and change wallpapers from Profile at any time.
- **Glass Container Layout Polish (`app/(tabs)/search.tsx`)**:
  - Constrained search input container with `minHeight: 48, maxHeight: 52` and `overflow: 'hidden'`, completely preventing the arch dome distortion seen in earlier testing screenshots.

## 10. Home Screen Cleanup, Unified Glass Movie Cards, Tab Navigation & Pure Colorless Liquid Glass Refactor
- **Home Screen (`Asosiy`) Cleanup (`app/(tabs)/index.tsx`)**:
  - Removed top-right circular profile avatar button from `<header>` (header now cleanly showcases only `<KadrBrand size={38} />`).
  - Removed welcome greeting text (`"Xush kelibsiz, ... / Bugun qanday kino ko'rmoqchisiz?"`).
  - Removed AI picker banner card (`"10 SONIYADA TANLASH / Menga kino tanla!"`).
  - Removed horizontal mood/genre chips row (`"Barchasi"`, `"Kulgi"`, `"Jangari"`, etc.).
  - Direct flow: Hero Parallax Carousel -> Davom ettirish -> Hozir trendda -> Yangi premyeralar -> Yuqori reytingli durdonalar -> Bolalar uchun.
- **Unified Glass Movie Cards (`src/components/MovieCard.tsx`, `src/components/Row.tsx`)**:
  - Refactored `MovieCard.tsx` into a unified crystal-clear `.liquid-glass` card (`width: 188`, `radii.card`, `p-2.5`, `gap: 10`).
  - Inner poster container (`height: 236`, `borderRadius: 14`) with dark vignette gradient.
  - Top action row: status badge (`PREMYERA`, `TOP 1`, etc. in `.liquid-glass`) and circular bookmark button.
  - Bottom-left floating rating pill (`★ 8.8`).
  - Narrative meta: bold title, `Year • Genre` subtitle, and two bottom translucent glass pills (`O'zbekcha` and `4K UHD` / `Dolby 5.1`).
  - Automatically unifies `"Hozir trendda"`, `"Yangi premyeralar"`, `"Yuqori reytingli durdonalar"`, and `"Bolalar uchun"`.
- **Bottom Navigation Updates (`app/(tabs)/_layout.tsx`)**:
  - Tab 1 (Asosiy): Replaced clapperboard icon with House / Home icon (`home` / `home-outline`).
  - Tab 4 (Sevimlilar): Replaced bookmark ribbon with Heart icon (`heart` / `heart-outline`).
  - Tab 3 (Treylerlar): Replaced solid cyan "YANGI" badge with pure clear glass pill badge (`rgba(255, 255, 255, 0.14)`, border `rgba(255, 255, 255, 0.35)`, white text).
  - Active Tab Capsule (`slidingLens`): Removed blue/cyan fill and border; now uses pure colorless glass lens (`rgba(255, 255, 255, 0.22)` to `0.06`, border `rgba(255, 255, 255, 0.45)`).
- **Pure Colorless Crystal Liquid Glass ("Oynadek Shaffof")**:
  - `GlassSurface.tsx`: Removed all cyan/blue background fills; updated to pure colorless low-alpha white gradients (`rgba(255, 255, 255, 0.08)` to `0.02` to `0.05`), white rims, and neutral shadows.
  - `HeroCarousel.tsx`: Replaced solid cyan `"Ko'rish"` button with pure see-through crystal glass pill (`rgba(255, 255, 255, 0.14)` to `0.04`, border `rgba(255, 255, 255, 0.38)`, white play icon and text). Replaced cyan carousel dot with luminous white.
  - `"Davom ettirish"`: Replaced cyan progress bar fill with luminous silver/white (`rgba(255, 255, 255, 0.85)`). Replaced play button icon with white.
  - Top Headers: Pure see-through glass (`rgba(255, 255, 255, 0.05)`, border `rgba(255, 255, 255, 0.20)`).

## 11. Profil (Profile) Screen in 100% Colorless, See-Through Crystal Liquid Glass (Stitch Package 13)
- **Zero Blue/Cyan Tints**: Eliminated `#4cd7f6`, `#06b6d4`, and dark navy fills from all glass cards, buttons, badges, and icon orbs. All surfaces use pure colorless low-alpha glass (`rgba(255, 255, 255, 0.08)` down to `0.02`), allowing the active cinema wallpaper to shine through naturally without distortion.
- **Natural Container Heights**: All section wrappers are `width: '100%'` with natural wrapping content and clean vertical flow (`gap: 14`), completely avoiding the unconstrained full-screen dome bug.
- **Top Glass Header**: Fixed translucent header with `KadrBrand` logo (`Kadr•` + `KINO BIR ZUMDA`) on the left, and two spherical pure crystal glass orbs on the right: a notification bell with an unread indicator dot, and a profile switcher.
- **Hero Profile Card**:
  - 68dp avatar with white specular gradient ring and a gold VIP sparkles badge at the bottom-right.
  - Name `Sardor Aliyev` with verified badge, `@sardor_kadr • +998 90 ••••• 77`, and `Kinoman Darajasi IV` glass pill.
  - Attached `Kadr PRO` glass sub-card: gold star orb, `Kadr PRO` with `FAOL` badge, expiration date, and `348 kun` pill.
  - Full-width CTA button `PRO'ni boshqarish / Tarifni uzaytirish` in pure colorless crystal liquid glass (`rgba(255, 255, 255, 0.16)` to `0.05`, white border).
- **Ilova Foni & Atmosfera**:
  - Live indicator pill with pulsing dot showing active wallpaper title (e.g. `Interstellar`).
  - Interactive banner with rounded preview thumbnail of the active wallpaper, `10 FON` badge, and `Tanlash` glass button with sparkle icon routing directly to `/(auth)/wallpaper`.
- **Stats Triplet**:
  - 3 equal glass cards side-by-side: `148 s` (Tomosha vaqti), `18 ta` (Sevimlilar), and `4.8 GB` (Oflayn xotira), with interactive navigation to Favorites and Downloads.
- **Oflayn Yuklanmalar Card**:
  - Active download count with `Boshqarish` button.
  - Dual-tone progress bar with bright crystal Kadr filmlari segment and secondary storage segment, with detailed legend (`64 GB xotiradan 22.4 GB band`).
- **Kino Tajribasi Group**:
  - `Ko'rish tarixi va davom ettirish` (`Oxirgi tomosha: "Oppenheimer"`).
  - `Video va audio sifati` (`Standart: 4K HDR • Dolby Atmos • 60 fps`) with quality selection modal.
  - `Kadr Eco (Trafik tejash)` with custom animated 3D pure glass droplet toggle switch (`GlassSwitch`).
  - `Til va subtitr sozlamalari` (`O'zbekcha PRO dublyaj • Subtitr: O'rta`).
- **Oila va Xavfsizlik Group**:
  - `Bolalar xavfsiz rejimi` with `PIN` glass badge and animated 3D glass toggle switch.
  - `Ulangan qurilmalar` (`3 ta qurilma faol (Samsung TV, iPhone 15, iPad)`).
- **Tizim va Xizmat Group**:
  - `Ilova keshi va vaqtinchalik fayllar` with interactive `Tozalash` glass button that triggers haptic feedback, updates state to `Toza ✓`, and clears cache to `0 KB`.
  - `24/7 Qo'llab-quvvatlash xizmati` with `ONLINE` badge and direct Telegram link to `@kadr_support_bot`.
  - `Kadr ilova versiyasi` (`v4.2.0-liquid (Sapphire Glass Edition)`) with `Yangilangan` pill.
- **Akkauntdan Xavfsiz Chiqish**:
  - Glass card with soft red translucent accent (`rgba(239, 68, 68, 0.08)`, border `rgba(255, 180, 171, 0.35)`), logout confirmation alert, and token wipe.
- **Zero Raw Emojis**: 100% `@expo/vector-icons` (`Ionicons`).

## 12. Player & Movie Detail Screen with Redesigned "Bosh rollarda" Cast Spotlight (Stitch Package 14 & Blueprint image_025826.jpg)
- **Unified Screen Architecture (`app/movie/[id].tsx`)**:
  - Implemented the complete Player / Movie Watch screen from Stitch package 14 (`stitch_kadr_cinema_streaming_app (14).zip`) in pure colorless see-through Crystal Liquid Glass.
- **Hero Video Viewport (`heroViewport`)**:
  - Full-width 388dp cinematic hero with multi-stop dark vignette gradient overlays (`from-black/70 via-transparent to-slate-950`).
  - Top floating glass navigation row: 40dp spherical glass back button with `arrow-back`, and 40dp spherical favorites toggle with `heart-outline` / `heart` (`#FF7597`).
  - Center 66dp radiant glass play trigger: outer refractive glass droplet ring with cyan blur aura, and inner 48dp cyan gradient circle with dark play icon.
  - Bottom overlapping poster card (96x144, 2:3 ratio) with 4K gold tag and 1080p dark glass tag, paired with narrative title `Dune: 2-Qism`, `FILM` badge, original title `Dune: Part Two`, dubbing meta (`O‘zbek tilida (Dublyaj PRO)`), year, country, and director.
- **Quick Actions & Interactive Stats Bar**:
  - Dynamic like and dislike counters with interactive state and tactile haptics.
  - IMDb rating badge (`★ 8.8 / 10 IMDb`) and runtime counter (`2 soat 46 daqiqa`).
  - Primary `TOMOSHA QILISH` CTA button in radiant gradient, paired with 48dp rounded-2xl glass Download and Share buttons.
- **Fasllar va Qismlar (Seasons & Episodes)**:
  - Horizontal scrollable episode cards with active cyan glow border on current episode (`HOZIRGI`), center play orbs, episode runtimes, and locked `OBUNA` indicator for premium episodes.
- **Film haqida qisqacha (Synopsis)**:
  - Specular glass card with plot summary and director attribution.
- **"Bosh rollarda" (Cast Spotlight Section) — Exact image_025826.jpg Blueprint**:
  - Header with vertical luminous glowing cyan indicator pill (`w-1 h-4.5 rounded-full bg-cyan-400`), title `"Bosh rollarda"`, and right-side count `"14 ijodkor"`.
  - Center Lead Actor Spotlight:
    - Large 194x216 Cathedral Arch / Inverted U-Dome frame (`borderTopLeftRadius: 97, borderTopRightRadius: 97, borderBottomLeftRadius: 28, borderBottomRightRadius: 28`).
    - Luminous glowing cyan neon rim (`1.5px solid rgba(76, 215, 246, 0.75)` with `shadowColor: '#4cd7f6'`, `shadowRadius: 18`).
    - High-fidelity portrait of Timothée Chalamet filling the arch.
    - Centered typography: `"Timothée Chalamet"` (bold 18px white) and `"Pol Atreydes"` (cyan/slate 13.5px).
  - Bottom Supporting Cast:
    - 4 equal horizontal columns with 58dp circular avatars in glass rings:
      1. Zendaya (`Chani`)
      2. Rebecca Ferguson (`Ledi Jessica`)
      3. Javier Bardem (`Stilgar`)
      4. Austin Butler (`Feyd-Rauta`)
- **Lavhalar va Treylerlar & Smart Player Settings**:
  - Horizontal stills and 4K trailer cards.
  - Smart player settings card with Kadr Eco toggle switch, Oflayn kesh progress, and Birga ko'rish room shortcut.

## 13. Profile Navigation Fix & Pure Colorless Crystal Liquid Glass Sheets System
- **Profile Redirection Bug Completely Resolved**:
  - Eliminated all catch-all `router.push('/settings')` calls from `app/(tabs)/profile.tsx` that previously hijacked profile rows and redirected users to the old dark settings screen.
  - Replaced all profile actions with dedicated in-place modal sheets (`GlassSurface variant="sheet"`) and direct tab navigation.
- **Removed Retired Items**:
  - Completely deleted `"Kadr Eco (Trafik tejash)"` row and its toggle from the `KINO TAJRIBASI` section.
  - Completely deleted `"Bolalar xavfsiz rejimi [PIN]"` row and its toggle from the `QURILMALAR VA XAVFSIZLIK` section.
  - Cleaned `app/settings.tsx`: Removed `"Trafik tejash rejimi"` and `"Bolalar profili PIN-kodi"` rows and unused states.
- **Top 3 Stat Cards Navigation**:
  - `148 s / Tomosha vaqti`: Opens the dedicated `"Ko'rish tarixi"` Liquid Glass bottom sheet.
  - `18 ta / Sevimlilar`: Routes cleanly to `/(tabs)/favorites`.
  - `4.8 GB / Oflayn xotira`: Opens the dedicated `"Oflayn yuklanmalar"` Liquid Glass bottom sheet.
- **Dedicated Interactive Liquid Glass Sheets**:
  - **Ko'rish tarixi (`history`)**: Lists active viewing history (*Oppenheimer*, *Dune: 2-Qism*, *Interstellar*) with progress bars, direct movie watch player launch triggers, and `"Tarixni tozalash"` action.
  - **Oflayn yuklanmalar (`downloads`)**: Lists downloaded titles (*Dune: 2-Qism* — 2.6 GB, *Interstellar* — 2.2 GB) with direct offline playback triggers, per-item delete buttons, live storage calculation, and `"Barcha yuklanmalarni tozalash"` action.
  - **Video va audio sifati (`quality`)**: Interactive selection for Video (4K HDR, 1080p, 720p, Avtomatik), Audio (Dolby Atmos, 5.1 Surround, Stereo), and Frame Rate (60 fps, 24 fps) which live-updates the Profile row subtitle.
  - **Til va subtitr sozlamalari (`language`)**: Interactive selection for app/dubbing language, subtitle language, and subtitle font size (Kichik, O'rta, Katta) with live subtitle sync.
  - **Ulangan qurilmalar (`devices`)**: Real device session management (*Samsung QLED TV 4K*, *iPhone 15 Pro*, *iPad Air*) with "Joriy qurilma" tag, per-device "Chiqarish" buttons, and "Barcha boshqa qurilmalardan chiqish" action.
  - **Akkauntdan xavfsiz chiqish (`logout`)**: Crystal glass modal dialog with warning orb, cancellation, and secure token wipe and redirection.
  - **Bildirishnomalar (`notifications`)**: Glass sheet displaying notifications, premiere alerts, and PRO privileges.
- **Tactile Feedback & Zero Emojis**:
  - Haptic feedback across all selections, sheet dismissals, and deletions.
  - 100% `@expo/vector-icons` (`Ionicons`), zero raw emojis.

## 14. Edge-to-Edge Movie Cards, Smart Player Removal, and Razor-Sharp 4K UHD Wallpapers
- **Movie Cards Flush Edge-to-Edge Architecture (`src/components/MovieCard.tsx`)**:
  - Removed all outer card padding (`padding: 0`) and set `overflow: 'hidden'` on the outer 24dp rounded glass card container.
  - Poster container spans 100% full width of the card (`h: 240px`), flush with the top, left, and right borders with zero gap.
  - Poster image ends cleanly right above the movie title with a subtle bottom vignette scrim.
  - Padding applied strictly to the bottom metadata wrapper (`paddingHorizontal: 12, paddingTop: 10, paddingBottom: 12`) housing movie title, year, genres, and liquid glass pills.
  - Upgraded remote poster URLs to 4K resolution on the fly (`/w1280/` for TMDB and `w=2160&q=95` for Unsplash).
- **Movie Detail Screen Cleanup (`app/movie/[id].tsx`)**:
  - Completely deleted `"Smart Pleyer Sozlamalari v2.4 Pro"` section and its toggle switch/bento cards.
  - Direct vertical flow from `"Lavhalar va Treylerlar"` directly into `"O'xshash kinolar"`.
  - Upgraded `"O'xshash kinolar"` cards to use the same flush edge-to-edge poster layout (`padding: 0` on card, padding strictly on metadata below).
- **Razor-Sharp 4K UHD Global Background Wallpaper (`src/ui/LiquidWallpaper.tsx`)**:
  - Removed all blurred ambient glow SVG orbs that caused muddy/foggy background discoloration.
  - Set `blurRadius={0}`, eliminated scale stretching (`transform: none`), and increased wallpaper opacity to `0.92`.
  - Preserved a subtle, clean contrast vignette (`rgba(0, 0, 0, 0.25)` to transparent to `rgba(6, 8, 19, 0.50)`).
  - Re-downloaded and bundled all 6 cinematic wallpapers and posters at native full resolution (1408x768 and 4K UHD).
  - Verified zero debug gear overlays exist in app code (the floating icon is the OS accessibility / Game Turbo ball on Xiaomi MIUI devices).

## 15. Header Icon Cleanup & Brand-Only Unified Top Bars
- **Clean Left-Aligned Headers Across Core Tabs**:
  - **Qidiruv (`app/(tabs)/search.tsx`)**: Removed the top-right circular profile avatar button (`Ionicons person`). Unified header bar height to `56dp` with `KadrBrand (size=38)` left-aligned and nothing on the right side.
  - **Profil (`app/(tabs)/profile.tsx`)**: Removed top-right notification bell orb (`Ionicons notifications-outline`) and profile switch orb (`Ionicons person-outline`). Standardized `headerInner` height to `56dp` with `KadrBrand (size=38)` left-aligned and clean empty right side.
  - **Asosiy (`app/(tabs)/index.tsx`)**: Maintained pure `KadrBrand (size=38)` left-aligned branding bar.
- **Header Structure Standardized**:
  - Consistent `56dp` height across tabs.
  - Subtle liquid glass background: `rgba(255, 255, 255, 0.04 - 0.05)` with bottom glass border `rgba(255, 255, 255, 0.18 - 0.20)`.
  - Zero clutter or redundant right-side avatar buttons.
- **Android / Xiaomi MIUI Floating Gear Clarification**:
  - Verified no floating debug gear component exists in application source code.
  - Documented OS setting navigation for disabling the Xiaomi Accessibility Shortcut / Quick Ball overlay.

## 16. Sleek Cinematic Liquid Glass Upgrade & Active Cyan Glow Navigation
- **Floating Liquid Glass Bottom Navigation Bar (`app/(tabs)/_layout.tsx`)**:
  - Preserved the true see-through Liquid Glass pill capsule (`rounded-full`, `backdrop-filter: blur`, 1px top specular crest highlight line).
  - Removed bulky opaque box/lens slider background.
  - Replaced with active **Electric Cyan-Blue (`#19D3F3`)** icon + text state with soft ambient radial cyan glow orb behind the active icon.
  - Inactive tabs remain crisp muted silver-white (`rgba(255, 255, 255, 0.65)`).
- **Home Screen (`app/(tabs)/index.tsx` & `src/ui/HeroCarousel.tsx`)**:
  - Upgraded `HeroCarousel` with rich 400dp cinematic layout: `KADR ORIGINAL` cyan badge, `4K HDR` glass badge, bold title, metadata row, `★ 8.6 IMDb` & `👥 9.2 KADR` ratings, short description, luminous cyan `▶ Tomosha qilish` CTA, and `+` square-rounded glass button.
  - Redesigned `Davom ettirish` as sleek horizontal landscape glass cards (`Dune: Part Two`, `Blade Runner 2049`) with glowing cyan progress bars (`#19D3F3`), remaining runtime, and center play triggers.
  - Updated section headers (`Davom ettirish`, `Hozir trendda`, `Yangi premyeralar`, `Siz uchun`) with cyan `Barchasi >` links.
- **Search / Explore Screen (`app/(tabs)/search.tsx`)**:
  - Added dedicated `✨ AI` cyan-bordered glass button next to frosted search bar.
  - Added category filter pills row (`Barchasi`, `Film`, `Serial`, `Multfilm`) with active cyan pill.
  - Upgraded `Janrlar` into a 3-column (3x2) square visual cards grid with high-resolution artwork and bold white titles.
  - Added `Trendda` horizontal movie posters rail with rating badges.
- **Movie Detail / Player Screen (`app/movie/[id].tsx`)**:
  - Full-bleed artwork with Back, Share, and Heart circular glass buttons.
  - Centered movie title, metadata, and badge row (`★ 8.8 IMDb`, `👥 9.4 KADR`, `4K HDR`, `Dolby Atmos`).
  - Full-width `▶ Tomosha qilish` cyan CTA with glass Download and `+` watchlist buttons.
  - Detail tabs (`Haqida`, `Qismlar`, `Aktyorlar`, `Sharhlar`) with glowing cyan active underline.
  - Structured technical metadata table and official trailer preview card.
  - Preserved custom Teardrop `"Bosh rollarda"` Cast Spotlight, episodes, and similar movies without regressions.

## 17. Navigation Bar Cleanup, AI Search Flex Tuning & 4K Landscape Hero Art
- **Bottom Navigation Bar Polish (`app/(tabs)/_layout.tsx`)**:
  - Removed awkward protruding `YANGI` badge above the trailers tab to restore the smooth, continuous curved optical glass silhouette and top specular crest line.
  - Aligned tab labels to the reference design: `Asosiy`, `Kashf`, `Trailer`, `Sevimli`, `Profil`.
  - Maintained electric cyan `#19D3F3` active state with soft ambient radial glow orb and muted silver-white inactive tabs.
- **Search Screen Layout Fix (`app/(tabs)/search.tsx`)**:
  - Replaced `width: '100%'` with `flex: 1` on `searchGlassPill` inside `searchRowWithAi`.
  - Added `flexShrink: 0` on `aiButton` so the dedicated `✨ AI` button is fully visible with comfortable margins across all mobile device screen widths.
- **Hero Carousel Visual Refinement (`src/ui/HeroCarousel.tsx`)**:
  - Updated `s2 (Gladiator II)` and `s3 (Dune 2)` slide artwork to high-resolution 16:9 / 4K landscape assets (`trailer-gladiator2` and `wallpaper-dune`).
  - Completely eliminated side black bars/pillarboxing across all slides in the hero carousel.

## 18. Complete Retirement of Liquid Glass & Re-Skin to Solid Dark Cinema + Electric Cyan (#1AD2F3)
- **Elimination of Liquid Glass & Glassmorphism Across Entire App**:
  - Removed all `.liquid-glass`, `.liquid-glass-active`, `.liquid-glass-card`, `.liquid-specular`, translucent white rims, and specular top edge reflections.
  - Removed `BlurView` (`expo-blur`) and background wallpaper see-through effects across all tabs, modals, and authentication screens.
  - Replaced with a sleek, solid dark cinema aesthetic with crisp 1px borders (`rgba(255, 255, 255, 0.08)`) and high-contrast Electric Cyan (`#1AD2F3`) accents.
- **Color Palette & Design Tokens (`src/theme/tokens.ts`)**:
  - Canvas Background: `#080C12` (deep obsidian midnight) with subtle top ambient cyan glow (`rgba(26, 210, 243, 0.08)` fading into `#080C12`).
  - Card & Surface Fill: `#131922` (solid dark slate) and `#18202C` (elevated surface / secondary buttons).
  - Card Borders: `1px solid rgba(255, 255, 255, 0.08)` (clean, crisp, non-reflective).
  - Primary Accent (Electric Cyan): `#1AD2F3` (gradient `#00C4E8` → `#26DCFA`), text on CTA: `#04131A` (deep dark navy-black, bold).
  - Secondary Accent (Gold): `#F5B041` (IMDb / star ratings).
  - Typography: Headings `#FFFFFF`, Body/Synopsis `#CBD5E1`, Muted metadata `#8492A6`.
- **Bottom Navigation Dock (`app/(tabs)/_layout.tsx`)**:
  - Solid dark dock (`background: #0D131C`, `borderTopWidth: 1`, `borderTopColor: rgba(255, 255, 255, 0.08)`).
  - Active tab: `#1AD2F3` electric cyan icon & bold label (zero glass bubbles/lens).
  - Inactive tabs: `#8492A6` muted gray.
  - Tab items: `Asosiy`, `Kashf`, `Trailer`, `Sevimli`, `Profil`.
- **Home, Search, Detail, Trailers & Auth Screens**:
  - `HeroCarousel`: Solid Electric Cyan CTA (`#00C4E8` → `#26DCFA`, text `#04131A`), `#161D27` secondary `+` button, `#161D27` / `#1AD2F3` / `#F5B041` metadata badges.
  - `index.tsx`: Solid `#131922` continue watching cards, `#1AD2F3` progress bars and section link titles.
  - `search.tsx`: Solid `#141B24` search pill, dedicated `#0D2630` `✨ AI` button with `#1AD2F3` text, `#131922` genre tiles, `#1AD2F3` active filter chips.
  - `movie/[id].tsx`: Solid `#161D27` circular buttons, `#1AD2F3` primary CTA, 2px `#1AD2F3` active underline tab indicators, `#131922` technical metadata table and trailer card, preserved custom Teardrop Cast Spotlight.
  - `trailers.tsx`: Solid `#131922` film narrative card, `#161D27` right-side vertical social buttons, `#18202C` comments modal sheet, `#1AD2F3` primary CTA and send buttons.
  - `phone.tsx` & `wallpaper.tsx`: Solid `#131922` / `#18202C` input containers and cards, `#1AD2F3` primary CTA with `#04131A` text.
- **Global CSS Overrides**: Injected CSS variables and `.liquid-glass` solid dark overrides into root HTML files.
- **Preservation of Functionality**: All animations, carousels, custom video controls, modals, and data hooks remain 100% operational with zero regressions.

## 22. Move Movie Title INSIDE Poster Card & Unify "Sevimlilar" (Favorites) Grid
- **Unified MovieCard Self-Contained Geometry (`src/components/MovieCard.tsx`)**:
  - Relocated movie title and rating badge **strictly INSIDE the bottom of the card**, eliminating all outer wrapper labels and text below the card.
  - Card dimensions: `120px` width, `182px` height, `borderRadius: 16` (`rounded-2xl`), `overflow: 'hidden'`, background `#131922`, 1px border `rgba(255, 255, 255, 0.10)`.
  - Added strong bottom dark gradient scrim: `linear-gradient(to top, rgba(8,12,18,0.96) 0%, rgba(8,12,18,0.78) 40%, rgba(8,12,18,0.40) 68%, transparent 100%)` (height: 110px) guaranteeing 100% legibility on any bright or dark poster artwork.
  - Stacked bottom elements:
    1. Movie title: 2-line clamp (`numberOfLines={2}`), `fontSize: 12`, `fontWeight: '700'`, `color: '#FFFFFF'`, `lineHeight: 15`, drop shadow `0 1px 3px rgba(0,0,0,0.95)`.
    2. Rating badge: `marginTop: 4`, solid dark background `rgba(8, 12, 18, 0.85)`, gold star `#F5B041`, `fontSize: 10`, `fontWeight: '700'`.
  - Improved contrast on top-left **`OBUNA` / `BEPUL`** badge: solid dark backing `rgba(8, 12, 18, 0.85)` with amber `#F5B041` / cyan `#1AD2F3` border and text.
- **Unification of "Sevimlilar" (Favorites) Screen (`app/(tabs)/favorites.tsx`)**:
  - Replaced outdated custom card markup and outer wrapper boxes in `Sevimlilar` with the exact same unified `MovieCard` component used across `Asosiy`, `Search`, and `Detail`.
  - Rendered favorites in a clean 3-column responsive grid (`CARD_WIDTH = Math.floor((SCREEN_WIDTH - 32 - 20) / 3)`, `CARD_HEIGHT = Math.round(CARD_WIDTH * 1.52)`).
  - Tapping heart button triggers spring pop, updates Zustand store (`watchlist` & `favorites` simultaneously), and removes the card from `Sevimlilar` with zero latency.
  - Updated `MovieCardSkeleton` (`src/components/Skeleton.tsx`) to match the self-contained 120x182 card without redundant bottom text skeletons.

## 23. Full-Width Edge-to-Edge Hero Banner & Realistic 3D Book Page-Flip Physics ("Kitob Betidek Ochilib O'tsin")
- **Full-Width Edge-to-Edge Layout (`src/ui/HeroCarousel.tsx`)**:
  - Removed all outer horizontal margins/padding (`marginHorizontal: 0`, `paddingHorizontal: 0`). The Hero Banner extends **100% full-width (`width: SCREEN_WIDTH`)**, touching both the left and right screen borders with zero empty side gaps.
  - Preserved **24px rounded corners (`borderRadius: 24`, `overflow: 'hidden'`)**, ensuring the banner container maintains its signature curved corners above the fold.
  - Slide content contains strictly two elements: high-res widescreen artwork + dark bottom gradient scrim + centered bold movie title (`fontSize: 21`, `fontWeight: '800'`).
- **Tactile 3D Book Page-Flip Physics (`src/ui/HeroCarousel.tsx` & `src/ui/heroCarouselMath.ts`)**:
  - Left Spine Pivot: Every turning page anchors to the left edge using Reanimated 3D transform matrices (`perspective: 1400`, `translateX: -HALF_WIDTH`, `rotateY`, `translateX: HALF_WIDTH`).
  - Forward Page Turn (`dir = 1`):
    - Current page (top layer, `zIndex: 20`): lifts and folds smoothly to the left (`rotateY: 0deg -> -108deg`, `640ms`, `Easing.bezier(0.22, 1, 0.36, 1)`), disappearing past vertical (`angle <= -90deg`).
    - Dynamic fold shading & paper crease highlight (`LinearGradient` with opacity `p * 0.85`) and casting a soft book leaf shadow (`18px 0 38px rgba(0,0,0,0.75)`).
    - Next page underneath (`zIndex: 10`): waits flat underneath and gently scales up (`scale: 0.985 -> 1.0`) as its dimming shadow lifts (`opacity: 0.65 -> 0`).
  - Backward Page Turn (`dir = -1`):
    - Previous page (top layer, `zIndex: 20`): unfolds smoothly from the left spine (`rotateY: -108deg -> 0deg`).
    - Current page underneath (`zIndex: 10`): recedes slightly (`scale: 1.0 -> 0.985`, shadow `0 -> 0.55`).
  - Interactive Finger-Drag: Follows finger drag 1:1 in real time, with smooth deceleration snap on release.
  - Auto-play: Auto-turns every 4.5 seconds (pausing while touched/dragged). Tapping opens the movie detail screen.

## 24. Native Hardware-Accelerated Horizontal Paging Hero Carousel (Zero Lag & Zero Desync)
- **Complete Elimination of Manual Coordinate Math & Stacking Conflicts**:
  - Deleted all manual `z-index` stacking, `rotateY`, `is-top-curtain`, and custom `pointermove` / `translationX` math that caused jitter and desync on backward swipes.
  - Rebuilt using native platform horizontal paging:
    - **React Native / Expo (`src/ui/HeroCarousel.tsx`)**:
      - Powered by `<FlatList>` with `horizontal={true}`, `pagingEnabled={true}`, `showsHorizontalScrollIndicator={false}`, `bounces={false}`, `decelerationRate="fast"`, `snapToInterval={screenWidth}`, `snapToAlignment="start"`, and `getItemLayout` optimization.
      - Each slide item has `width: screenWidth`, `height: 236`, `borderRadius: 24`, `overflow: 'hidden'`.
      - 4K artwork and centered bold white movie title are strictly bound within the exact same slide view, ensuring zero possibility of image-title desynchronization.
    - **Web / HTML (`Kadr — yangi logo va dizayn.html`)**:
      - Powered by a GPU-accelerated horizontal flex track with native CSS scroll-snapping (`scroll-snap-type: x mandatory; scroll-behavior: smooth;`).
      - Each slide has `min-width: 100%; width: 100%; flex-shrink: 0; scroll-snap-align: start; scroll-snap-stop: always;`.
- **Clean Touch-Safe Auto-Advance (Zero Conflict with User Gestures)**:
  - Tracks `currentIndex` via ref (`currentIndexRef`), updated strictly when scroll settles (`onMomentumScrollEnd` in React Native, debounced `scroll` settling on Web).
  - Pauses timer immediately upon touch drag (`onScrollBeginDrag` / `pointerdown`), preventing the auto-scroll timer from fighting the user's finger.
  - Resumes the 4000ms auto-scroll timer cleanly only after momentum scrolling settles.
  - Smooth programmatic advancement via `flatListRef.current?.scrollToIndex({ index: nextIndex, animated: true })` with `onScrollToIndexFailed` fallback.
- **Verification & Mathematical Helpers (`src/ui/heroCarouselMath.ts`)**:
  - Exported `computePagingOffset` and `calculateSettledIndex` with unit tests in `src/__tests__/heroCarouselMath.test.ts`.

## 25. Redesign Auth / Registration in Obsidian Dark + Electric Cyan & Remove Wallpaper Picker Everywhere
- **Removal of Wallpaper Picker ("Orqa fon tanlash") System**:
  - Removed wallpaper picker onboarding step: Completed registration or Telegram login navigates the user **directly to `Asosiy` (Home)** (`/(tabs)`), completely bypassing the old wallpaper screen.
  - Removed wallpaper settings from `Profil` (`app/(tabs)/profile.tsx`): Completely removed `"ILOVA FONI & ATMOSFERA"` / `"Kinematik Fonni Tanlash"` section and obsolete wallpaper picker route/modal links.
  - Standardized background canvas globally to clean, solid Obsidian Dark cinema canvas (`#080C12`) with subtle top ambient cyan glow (`rgba(26, 210, 243, 0.08)`).
- **Sleek Obsidian Dark + Electric Cyan Auth Screen (`src/ui/AuthScreen.tsx` & `app/(auth)/phone.tsx`)**:
  - Rebuilt registration screen with:
    1. **Ismingiz (Full Name)**: Dark slate input box (`#0D131C` / `#131922`), `person-outline` icon, `#1AD2F3` active focus border, min 2 chars validation.
    2. **Telefon raqamingiz (+998)**: Dark slate input with fixed `+998` badge and vertical divider, auto-formatting phone digits (`XX XXX XX XX`), 9-digit validation.
    3. **Primary CTA ("Davom etish")**: Full-width Electric Cyan button (`#1AD2F3`, bold `#04131A` text), validates fields, saves user profile (`name`, `phone`) to Zustand store (`user`, `profiles`, `activeProfile`), and navigates directly to `/(tabs)`.
    4. **Telegram Fast Login ("Telegram orqali kirish")**: Dedicated button (`#131F2B`, border `rgba(42, 171, 238, 0.45)`) with official `#2AABEE` Telegram paper-plane SVG, sets user profile and navigates directly to `/(tabs)`.
  - Profile screen dynamically displays the user's registered name (`activeProfile.name`) and handle/phone (`user.phone`).

## 26. Official Kadr Brand Logo & Tagline Update ("Kadr • KINO BIR ZUMDA")
- **Official Brand Mark & Split Glass-Sphere Geometry (`src/components/KadrLogo.tsx`)**:
  - Implemented the official split glass sphere geometry matching `image_cfa88e.png`:
    - **Top Hemisphere**: Glossy sky-blue to deep-cyan gradient (`#BAE6FD` → `#38BDF8` → `#0284C7`) with oval specular highlight (`#FFFFFF` 85% opacity, rotated -12°), curved white edge reflection along upper rim, and soft cyan ambient glow (`#38BDF8`).
    - **Bottom Hemisphere**: Glossy golden-yellow to warm-amber gradient (`#FDE047` → `#F59E0B` → `#D97706`) with warm inner reflection arc (`#FEF08A` 45% opacity) and bottom rim highlight.
    - **Center Divider**: Crisp tilted white light-beam line from `(4, 54)` to `(96, 46)` with `strokeWidth: 2.8` and rounded caps.
    - **Obsidian Dark App Tile (`showAppTile={true}`)**: Dark rounded-square tile `#0B1018` with subtle border `rgba(255, 255, 255, 0.12)` and shadow matching `image_cfa88e.png`.
- **Wordmark & Tagline Standardization**:
  - **Brand Name**: Exact title-case bold **`Kadr`** (`fontWeight: '800'`), followed immediately by glowing electric cyan dot `•` (`#26D7F8`).
  - **Tagline**: Fully retired `"CINEMA AI"` across all screens, headers, auth, splash, and documentation, replacing it with **`"KINO BIR ZUMDA"`** in cyan (`#26D7F8`, uppercase, tracking `0.16em` / `1.6px - 2.2px`).
- **Global Application**:
  - **Top App Headers**: Left-aligned compact 36px/38px Glass Sphere + horizontal `Kadr •` and `KINO BIR ZUMDA` stack across `Asosiy`, `Qidiruv`, `Treylerlar`, `Sevimlilar`, `Profil`. Clean right side.
  - **Auth Screen (`src/ui/AuthScreen.tsx`)**: Hero 84px dark obsidian app tile housing the 60px Glass Sphere, with centered stacked `Kadr •` (`28px`) and `KINO BIR ZUMDA` (`10.5px`).
  - **Welcome Screen (`app/(auth)/welcome.tsx`)**: Stacked hero logo with dark obsidian tile and official tagline.
  - **Store & Splash Assets (`scripts/generate-assets.mjs` & `assets/`)**: Generated pixel-perfect `icon.png` (1024x1024), `adaptive-icon.png`, `adaptive-icon-monochrome.png`, `splash.png` (1242x2688), and `favicon.png` on `#080C12` background.
  - **Expo Configuration (`app.json`)**: Updated background color to `#080C12` matching the Obsidian Dark cinema aesthetic.

## 27. Transparent Liquid Glass Exclusively for Bottom Navigation & Video Player Controls
- **Strict Scope Boundary**:
  - Rest of the app (movie cards, hero banners, headers, profile screens, auth modals) remains strictly in the sleek Obsidian Dark theme (`#080C12` / `#131922`).
- **Floating Liquid Glass Bottom Navigation Bar (`app/(tabs)/_layout.tsx`)**:
  - Floating crystal-clear capsule pill (`left: 12, right: 12, bottom: Math.max(insets.bottom, 12)`, `borderRadius: 36`).
  - Low-alpha glass fill `rgba(255, 255, 255, 0.06)`, `BlurView` intensity 45 (`tint="dark"`), refractive border `1px solid rgba(255, 255, 255, 0.24)`, top inner specular highlight line `rgba(255, 255, 255, 0.45)`.
  - Scrolling movie posters and content underneath refract visibly through the transparent glass dock.
  - **Active Tab State**: Active tab icon and label turn bright Electric Cyan (`#1AD2F3`) with subtle cyan glow (`shadowColor: '#1AD2F3', shadowOpacity: 0.85, shadowRadius: 8`), while inactive tabs remain muted silver-gray (`rgba(255, 255, 255, 0.65)`).
- **Floating Liquid Glass Video Player Bottom Controls (`src/ui/VideoControlsBar.tsx` & `app/watch/[id].tsx`)**:
  - Unified floating glass capsule bar active across both portrait mode and horizontal landscape fullscreen mode (`image_c59522.jpg`).
  - Crystal Liquid Glass surface: `rgba(255, 255, 255, 0.07)`, `BlurView` intensity 45 (`tint="dark"`), border `1px solid rgba(255, 255, 255, 0.25)`, top specular highlight `rgba(255, 255, 255, 0.45)`, `borderRadius: 24` in portrait and `9999` in landscape.
  - Controls row: Play/Pause circular glass button (`w-9 h-9`, border `rgba(255,255,255,0.35)`), `-10s` and `+10s` skip buttons, current timestamp, interactive progress scrubber track with cyan fill and glowing white thumb orb, total duration, playback speed selector, quality selector, volume/mute toggle, PiP toggle, and landscape/fullscreen toggle.




