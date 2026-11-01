# KADR: Implementation & Verification Plan

## 1. Project Overview & Objective
Build the complete, production-grade mobile app **Kadr** ("Kino bir zumda") for Uzbek-speaking users (with Russian and English support) using React Native, Expo, and TypeScript. The application runs autonomously with a complete mock backend providing streaming, watch parties, movie night voting, offline downloads, authentication, profiles, and billing.

## 2. Milestones & Task Breakdown

### Milestone 1: Planning, Repository Setup & Scaffold
- [x] Initialize Git, configure `.gitignore`, `tsconfig.json` (`strict: true`, `noUncheckedIndexedAccess`), `app.json` (`uz.kadr.app`, scheme `kadr`).
- [x] Setup core dependencies via `expo install`:
  - `expo-router`, `expo-video`, `@shopify/flash-list`, `expo-image`, `react-native-svg`, `react-native-reanimated`, `react-native-gesture-handler`
  - `expo-file-system`, `expo-network`, `expo-localization`, `expo-haptics`, `expo-keep-awake`, `expo-screen-orientation`, `expo-notifications`, `expo-web-browser`, `expo-linking`, `expo-crypto`, `expo-clipboard`, `expo-sharing`, `expo-secure-store`, `@react-native-async-storage/async-storage`
  - `@tanstack/react-query`, `zustand`, `zod`, `i18next`, `react-i18next`
- [x] Setup testing & lint tooling: Jest, `jest-expo`, `@testing-library/react-native`, ESLint, Prettier, `supertest`.
- [x] Create `scripts/verify.mjs` running typecheck, lint, unit tests, server tests, `expo-doctor`, and `expo export` dry runs.
- [x] Commit initial scaffold and verify passing baseline.

### Milestone 2: Design System, Tokens, Logo & Asset Generation
- [x] Implement design tokens in `src/theme/tokens.ts` (palette: bg `#150509`, surface `#2A0F19`, surfaceHigh `#3A1623`, border `#4A1A2A`, bordo `#6A1228`, gold `#FFC21A`, goldGradient, cream `#F2D8A8`, text `#FFF3DC`, textMuted `#BF9F92`, success `#3DDC84`, danger `#FF5A5F`).
- [x] Implement exact `KadrLogo.tsx` with dynamic IDs (`useId`) to prevent SVG gradient/clip collision.
- [x] Implement UI design system primitives: `Button`, `Chip`, `Sheet`, `MovieCard`, `Row`, `Skeleton`, `EmptyState`, `ErrorState`, `OfflineBanner`, `Input`, `Badge`.
- [x] Implement `scripts/generate-assets.mjs` and produce icon (1024x1024), adaptive icons, splash screen, and favicon.

### Milestone 3: Mock Server, Seed Data & Subtitles
- [x] Setup `/server` with Express + `ws` in TypeScript (`tsx`).
- [x] Create seed data with 24+ movies/series with realistic Uzbek-market metadata (posters, descriptions, ratings, genres, seasons/episodes, public test streams).
- [x] Implement REST endpoints:
  - Auth: phone OTP (code `123456`), Telegram bot auth + polling status + dev confirmation, JWT refresh & logout.
  - Profiles: up to 5 profiles, kids mode, maxAge, SHA-256 PIN.
  - Catalog: `/home` rails, `/movies`, `/movies/:id`, `/search`, `/trailers`, `/recommendations/:movieId`.
  - User data: `/me/list`, favorites, progress `/me/progress/:movieId`.
  - Picker: `/pick` endpoint (mirrored on client).
  - Billing: `/plans`, `/billing/checkout` (Click/Payme), `/dev/mock-pay/:paymentId`, `/billing/status/:paymentId`.
  - Subtitles: `/movies/:id/subtitles/:lang.vtt` generation.
  - WebSocket: `/ws/party/:code` (room creation, chat, reactions, NTP sync) and `/nights/:code` (movie night voting & countdown).
- [x] Implement server tests with `supertest` and WebSocket tests.

### Milestone 4: API Client, Auth, Profiles & i18n
- [x] API client in `src/api/client.ts` with timeout (15s), exponential retry, token refresh queue with single in-flight lock, and Zod response validation.
- [x] Auth state and SecureStore token persistence (`src/features/auth`).
- [x] i18n system (`uz`, `ru`, `en`) in `src/i18n/`.
- [x] Screens: Welcome, Phone login, OTP screen (6 boxes, autofocus, paste, resend timer), Telegram auth modal/screen, Profile selection & PIN entry.

### Milestone 5: Catalog, Home, Search, Movie Detail & Trailers
- [x] Tab Navigation layout with bottom tabs (Bosh, Qidiruv, Treylerlar, Birga, Profil).
- [x] Home screen: greeting, "Menga kino tanla" gold banner, mood chips, rails (Davom ettirish with progress bar, Trendda, Yangi, Janrlar, Yuqori reyting), pull-to-refresh, skeleton loaders.
- [x] Search screen: debounced search (300ms), filter sheet (genre, year, language, rating), grid display with FlashList, empty states.
- [x] Movie Detail screen: hero backdrop, metadata, watch button, action row (Birga, Yuklash, Ro'yxat, Ulashish), language chips, description, cast, episode selector, similar movies.
- [x] Trailers feed: vertical full-screen pager, autoplay current item, mute toggle, background/tab blur pause.

### Milestone 6: Video Player
- [x] Custom video player wrapping `expo-video`:
  - Play/pause, buffer indicator, seek bar, time labels (`h:mm:ss`).
  - -10s / +10s buttons and double-tap gesture zones.
  - Playback speed selection (0.5x to 2x).
  - "Intro o'tkazish" (skip intro) button within intro range.
  - Subtitle parser & overlay for WebVTT (size & background styling).
  - Audio/dubbing switch (preserving position).
  - Quality selection (Avto, 1080p, 720p, 480p) + data saver logic.
  - Sleep timer (15, 30, 45, 60 min, episode end) with audio fade.
  - Landscape orientation toggle (`expo-screen-orientation`), keep-awake (`expo-keep-awake`).
  - Progress reporting: save locally every 5s, server every 30s, >=92% marked completed, resume prompt.

### Milestone 7: "Menga kino tanla", Birga Ko'rish & Kino Kechasi
- [x] "Menga kino tanla" 3-step wizard (Vaqt, Kayfiyat, Kim bilan) + pure scoring function `pickMovies()`, unit tests for scoring and fallbacks.
- [x] Result screen with cycling alternatives and rerun.
- [x] Watch party (`/party/[code]`): 6-char room code, member list, chat, emoji reactions, WebSocket sync, NTP clock drift estimation, host controls.
- [x] Kino Kechasi (`/night/[code]`): group candidate proposal (up to 5), 60s countdown voting, live WebSocket tally, seeded deterministic tie-breaking, auto-launch into party.

### Milestone 8: Downloads, Billing, Notifications & Settings
- [x] Downloads manager: `expo-file-system` resumable download, progress tracking, pause/resume/delete, offline storage counter, offline playback, entitlement verification.
- [x] Billing & Plans: Click & Payme mock checkout flow with WebBrowser, return deep link handling (`kadr://billing/return`), entitlement updates.
- [x] Local notifications (`expo-notifications`): watchlist reminder, sleep timer finish.
- [x] Settings screen: language switcher, data saver, Wi-Fi only downloads, autoplay next, kids PIN protection, account delete modal.

### Milestone 9: Hardening, Resilience & Quality Verification
- [x] Global Error Boundary with friendly reload screen.
- [x] Network status monitoring (`expo-network`) + global Offline Banner.
- [x] Full automated test suite (Unit tests >= 85% coverage on core modules, Component/Screen tests, Server tests).
- [x] Run `npm run verify` (typecheck, lint, tests, expo-doctor, expo export for android and ios).
- [x] Execute `scripts/e2e-checklist.md` verification.
- [x] Complete `README.md`, `DECISIONS.md`, and final evaluation against the 100/100 rubric.
