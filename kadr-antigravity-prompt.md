# KADR: ONE-SHOT BUILD PROMPT (React Native, Expo, TypeScript)

You are a senior staff mobile engineer, product designer and QA lead in one. Build the complete, production-grade mobile app **Kadr** (a movie streaming app for Uzbek-speaking users) from an empty folder to a finished, runnable, verified project. You have a terminal, a file editor and, if available, a browser and an emulator. Use all of them. Work autonomously until every gate in section 14 is green. Do not ask me questions: where something is ambiguous, choose the most sensible option, write it down in `DECISIONS.md`, and continue.

---

## 1. Definition of done (the only thing that counts)

The job is finished only when **all** of these are true, and you have shown the evidence (command output) for each:

1. `npm install` on a clean checkout works with no errors and no peer-dependency conflicts.
2. `npm run verify` passes. It runs, in order: type-check, lint, unit/component tests, server tests, `expo-doctor`, and a production bundle export for both Android and iOS.
3. `npm run dev` starts the mock backend and the Expo app together, and the app opens on a device/simulator/Expo Go with no red screen and no yellow-box warnings caused by our code.
4. Every screen in section 8 renders, has loading, empty and error states, and every primary user flow in section 9 was executed end to end (by tests and by hand in the running app).
5. No `any`, no `@ts-ignore`, no `eslint-disable`, no skipped or deleted tests, no `TODO`/`FIXME`, no placeholder text, no dead buttons, no console errors.
6. `README.md` lets a stranger run the whole project in under 10 minutes using only the commands in it.

Do not declare success from memory or from "it should work". Run it, look at it, prove it.

---

## 2. Error protocol (non-negotiable)

Errors are expected. Giving up or hacking around them is not allowed.

- **Time budget: spend up to 60 minutes of focused effort on each distinct error** before considering any fallback. A fallback is allowed only if it is a documented, functionally equivalent alternative that keeps the feature working for the user. Never remove or stub a feature to make an error go away.
- Procedure for every error:
  1. Reproduce it and capture the **full** message and stack trace (not just the first line).
  2. State the suspected root cause in one sentence before changing anything.
  3. Check the **installed version's** types, changelog and docs (`node_modules/<pkg>`, official docs). Never rely on memory for an API; libraries change between versions.
  4. Fix the root cause, not the symptom. One change at a time. Re-run the exact failing command.
  5. Add a regression test when the bug was in our logic.
  6. If still failing after 3 different attempts, write what you tried in `DEBUG_LOG.md`, then try a genuinely different approach (different library, different architecture), still within the 60-minute budget.
- Forbidden "fixes": suppressing errors, `// @ts-ignore`, `as any`, disabling lint rules, `--legacy-peer-deps` / `--force` to hide conflicts (resolve the conflict properly instead), catching and swallowing exceptions, deleting or weakening tests, mocking away the thing under test.
- Dependencies: always install Expo-compatible versions with `npx expo install <pkg>`; use `npx expo-doctor` and `npx expo install --check`. Use the **latest stable Expo SDK** that `npx create-expo-app@latest` provides. Check deprecations in the installed SDK (for example, use `expo-video`, not the old `expo-av` Video).
- Do not invent APIs, props or CLI flags. If unsure, read the package's type definitions.

---

## 3. Product

**Name:** Kadr ("kadr" = a frame/shot in film). **Tagline:** "Kino bir zumda".
**Platforms:** Android and iOS (phones; tablets must not break). **Default language:** Uzbek (Latin script), plus Russian and English via i18n.
**Core promise:** the simplest movie app to use, with more thoughtful features than the competition. Simple UI, powerful features.

**Legal and content rule:** the app must never ship pirated content. It is content-provider-agnostic: a `ContentProvider` interface fronts the catalog, and the project ships a **mock provider with public test streams** so it runs fully without a real catalog. Put a short note in the README that real content must be licensed.

Public test streams you may use (verify each is reachable first; if one is down, find another public test stream and note it in `DECISIONS.md`):
- HLS: `https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8`
- HLS: `https://devstreaming-cdn.apple.com/videos/streaming/examples/img_bipbop_adv_example_fmp4/master.m3u8`
- MP4 (for downloads): `https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4`
- Subtitles: generate your own small `.vtt` files in the mock server (uz, ru, en).

Create at least **24 mock movies/series** with realistic Uzbek-market metadata: title, original title, year, runtime, genres, age rating (0+, 6+, 12+, 16+, 18+), rating 1 to 10, description in Uzbek, poster and backdrop (generate attractive SVG or gradient posters locally, with no external image dependency), languages (`uz` dub, `ru`, `en`), subtitles, intro range (start/end seconds), trailer URL, access (`free` or `premium`), and for series: seasons and episodes.

---

## 4. Brand and design system

**Dark theme only** (cinema feeling). Palette (use as design tokens in `src/theme/tokens.ts`, never hard-code hex elsewhere):

| Token | Value |
|---|---|
| bg | `#150509` |
| surface (cards) | `#2A0F19` |
| surfaceHigh | `#3A1623` |
| border | `#4A1A2A` |
| bordo (brand) | `#6A1228` |
| gold (accent) | `#FFC21A` |
| goldGradient | `#FFD35C` to `#FFA800` (135deg) |
| cream | `#F2D8A8` |
| text | `#FFF3DC` |
| textMuted | `#BF9F92` |
| success / danger | `#3DDC84` / `#FF5A5F` |

Rules: text on gold is near-black `#1A0A0E`. Primary buttons use the gold gradient, secondary buttons use `surface` with cream text. Corner radius 12 (controls), 16 (cards), 24 (sheets). Spacing scale 4/8/12/16/24/32. Typography: system font, weights 400/600/800; support Dynamic Type up to 130%. Minimum touch target 44x44. WCAG AA contrast. Every interactive element has `accessibilityRole` and `accessibilityLabel`. Haptic feedback on key actions (`expo-haptics`). Smooth, restrained animations with `react-native-reanimated` (150 to 250 ms), and honor "reduce motion".

**Logo (implement exactly, as `src/components/KadrLogo.tsx` with `react-native-svg`):** a circle cut diagonally into two halves that are slightly offset (a "Kadr!" clap-cut). Top half gold gradient, bottom half cream gradient, on a burgundy gradient rounded square. Geometry in a 100x100 viewBox:

```tsx
import Svg, { Defs, LinearGradient, Stop, ClipPath, Polygon, G, Circle, Rect } from 'react-native-svg';

export function KadrLogo({ size = 64, withBackground = true }: { size?: number; withBackground?: boolean }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100" accessibilityLabel="Kadr logotipi">
      <Defs>
        <LinearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor="#6A1228" /><Stop offset="1" stopColor="#220611" /></LinearGradient>
        <LinearGradient id="t" x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor="#FFF0A8" /><Stop offset="0.5" stopColor="#FFC21A" /><Stop offset="1" stopColor="#FF8A00" /></LinearGradient>
        <LinearGradient id="b" x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor="#FFF3DC" /><Stop offset="0.5" stopColor="#F2D8A8" /><Stop offset="1" stopColor="#D9AB62" /></LinearGradient>
        <ClipPath id="u"><Polygon points="0,0 100,0 100,34 0,66" /></ClipPath>
        <ClipPath id="l"><Polygon points="0,66 100,34 100,100 0,100" /></ClipPath>
      </Defs>
      {withBackground && <Rect width="100" height="100" rx="24" fill="url(#bg)" />}
      <G transform="translate(3.4,-3.2)"><G clipPath="url(#u)"><Circle cx="50" cy="50" r="35" fill="url(#t)" /></G></G>
      <G transform="translate(-3.4,3.2)"><G clipPath="url(#l)"><Circle cx="50" cy="50" r="35" fill="url(#b)" /></G></G>
    </Svg>
  );
}
```

If gradient or clip IDs collide when the component is rendered several times on one screen, make the IDs unique per instance (`useId`) and verify visually. Generate all store assets from this same geometry with a script `scripts/generate-assets.mjs` (use `@resvg/resvg-js` or `sharp`): `icon.png` (1024, full-bleed, no rounded corners), Android adaptive icon foreground and monochrome, `splash` (logo centered on `#150509`), `favicon.png`. Wire them in `app.config.ts`. App name "Kadr", scheme `kadr`, bundle/package id `uz.kadr.app`.

---

## 5. Tech stack (decisions are made; do not re-litigate)

- **Expo (latest stable SDK), React Native, TypeScript `strict: true`** (plus `noUncheckedIndexedAccess`). New Architecture and Hermes as the SDK defaults.
- **Navigation:** `expo-router` (file-based), typed routes.
- **Server state:** `@tanstack/react-query`. **Client state:** `zustand` with `persist` (AsyncStorage). Secrets (tokens) in `expo-secure-store`.
- **Validation:** `zod` for every API response (never trust the network).
- **Video:** `expo-video`. **Lists:** `@shopify/flash-list`. **Images:** `expo-image`. **SVG:** `react-native-svg`. **Animation/gestures:** `react-native-reanimated`, `react-native-gesture-handler`.
- **Other Expo modules:** `expo-file-system` (downloads; read the installed version's docs, since the API changed between SDKs), `expo-network` or `@react-native-community/netinfo`, `expo-localization`, `expo-haptics`, `expo-keep-awake`, `expo-screen-orientation`, `expo-notifications` (local notifications), `expo-web-browser`, `expo-linking`, `expo-crypto`, `expo-clipboard`, `expo-sharing`.
- **i18n:** `i18next` + `react-i18next` (uz default, ru, en). All user-facing strings live in locale files. No hard-coded strings in components.
- **Quality:** ESLint (typescript-eslint, react-hooks, import order), Prettier, Jest (`jest-expo`), React Native Testing Library, `supertest` for the server, `husky` + `lint-staged` optional.
- **Mock backend:** Node + Express + `ws` in `/server` (TypeScript, run with `tsx`), in-memory plus a JSON file for persistence.
- Prefer libraries that run in **Expo Go** so `npm run dev` works with one scan. If a feature truly needs a development build, isolate it behind a capability check, degrade gracefully in Expo Go, and document the exact command (`npx expo run:android`) in the README.

---

## 6. Project structure

```
kadr/
  app/                      # expo-router routes
    (auth)/ welcome, phone, otp, telegram, profiles
    (tabs)/ index (Bosh), search, trailers, party, profile
    movie/[id], watch/[id], pick, night/[code], party/[code], downloads, plans, kids-pin, settings
  src/
    api/        client.ts (fetch wrapper, auth refresh, retry/backoff), schemas.ts (zod), endpoints/*.ts
    components/ (design system + KadrLogo, MovieCard, Row, Chip, Button, Sheet, Skeleton, EmptyState, ErrorState, ...)
    features/   auth, catalog, picker, player, party, night, trailers, downloads, billing, profiles, settings
    hooks/  store/  theme/  i18n/ (locales/uz.json, ru.json, en.json)  utils/  types/
  server/       src/ (index.ts, routes/, ws/, data/seed.ts, subtitles/), tests/
  scripts/      generate-assets.mjs, verify.mjs
  assets/  __tests__/  README.md  DECISIONS.md  DEBUG_LOG.md  .env.example
```

---

## 7. Backend (mock, but built like a real one)

REST under `/api/v1`, JSON, with proper status codes and a consistent error shape `{ error: { code, message } }`. Rate limit auth routes. CORS on. Seeded data in `server/src/data/seed.ts`.

- **Auth:** `POST /auth/phone` (send OTP; mock code is always `123456`), `POST /auth/verify`, `POST /auth/refresh`, `POST /auth/logout`. Telegram login: `POST /auth/telegram/start` returns `{ token, botUrl }` (a `https://t.me/<bot>?start=<token>` link); the app opens it and polls `GET /auth/telegram/status/:token`; mock endpoint `POST /dev/telegram/confirm/:token` simulates the bot confirming. JWT access (15 min) + refresh (30 days, rotating).
- **Profiles:** up to 5 per account: `GET/POST/PATCH/DELETE /profiles`; fields: name, avatar preset, `isKids`, `maxAge`, optional PIN hash.
- **Catalog:** `GET /home` (rails: continue watching, trending, new, by mood, top rated, kids), `GET /movies`, `GET /movies/:id`, `GET /search?q=&genre=&year=&lang=&minRating=&page=`, `GET /trailers?cursor=`, `GET /recommendations/:movieId`.
- **User data:** watchlist (`/me/list`), favorites, progress (`PUT /me/progress/:movieId { positionSec, durationSec }`), history.
- **Picker:** `POST /pick` (server-side scoring too, mirrored by the client algorithm so it works offline).
- **Party (WebSocket `/ws/party/:code`):** room create/join, member list, chat, reactions, playback sync (see 9.5).
- **Movie night:** `POST /nights`, `POST /nights/:code/join`, `POST /nights/:code/propose`, `POST /nights/:code/vote`, WebSocket updates (see 9.6).
- **Billing:** `GET /plans` (Oylik 39 000, 3 oy 99 000, Yillik 349 000 UZS), `POST /billing/checkout { planId, provider: 'click'|'payme' }` returns `{ checkoutUrl, paymentId }`; `GET /dev/mock-pay/:paymentId` is an HTML page with a "To'lash" button that marks it paid and redirects to `kadr://billing/return?paymentId=...`; `GET /billing/status/:paymentId`. Premium content returns `402` without an active entitlement.
- **Subtitles/dubbing:** `GET /movies/:id/subtitles/:lang.vtt`; audio variants as alternative source URLs per language.

---

## 8. Screens

1. **Welcome / Auth:** logo, tagline, "Telefon raqami bilan kirish" and "Telegram orqali kirish". OTP screen with 6 boxes, auto-focus, paste support, 60 s resend timer, clear errors.
2. **Profile picker** (Netflix-style): avatars, add profile (name, avatar, kids toggle, PIN), edit/manage mode.
3. **Bosh (Home):** header with logo and avatar; greeting "Salom! Bugun nima ko'ramiz?"; big gold card **"Menga kino tanla"** (subtitle "3 savol, 10 soniya, tayyor kino"); mood chips (Kulgi, Qo'rqinch, Romantik, Jangari, Drama, Multfilm) that open a filtered list; rails: Davom ettirish (with progress bars), Trendda, Yangi, Janrlar, Yuqori reyting; pull-to-refresh; skeleton loaders.
4. **Qidiruv:** debounced (300 ms) search, recent searches, filter sheet (janr, yil, til, reyting), grid results, empty state with suggestions.
5. **Treylerlar:** vertical full-screen pager (see 9.7).
6. **Birga (Party hub):** create/join party and movie night by 6-character code; share code via native share sheet.
7. **Movie detail:** hero backdrop with gradient, title, meta (year, runtime, age, rating), gold "Ko'rish" button, action row (Birga, Yuklash, Ro'yxat, Ulashish), language chips (O'zbekcha, Rus, Subtitr, sifat), description, cast, episodes (series), similar movies.
8. **Player** (see 9.4).
9. **Pick wizard** (see 9.1) and result screen.
10. **Party room** and **Kino kechasi room**.
11. **Yuklanmalar (Downloads):** progress, pause/resume/delete, storage used, play offline.
12. **Tariflar (Plans) + checkout return.**
13. **Profil:** profile switch, my list, history, downloads, plans, settings, logout.
14. **Sozlamalar:** language, data saver, Wi-Fi-only downloads, autoplay next, default subtitle language, notifications, kids PIN, about/legal, delete account (with confirmation).
15. **Error boundary screen**, **offline banner** (global), **404 route**.

Bottom tab bar: Bosh, Qidiruv, Treylerlar, Birga, Profil (icons from `@expo/vector-icons`). Gold active tint.

---

## 9. Feature specifications

### 9.1 "Menga kino tanla" (signature feature)
Three-step wizard with a progress bar: (1) **Vaqt**: "1 soatgacha", "~2 soat", "Cheklov yo'q"; (2) **Kayfiyat**: Kulgi, Qo'rqinch, Romantik, Jangari, Drama, Multfilm; (3) **Kim bilan**: Yolg'iz, Juftlik, Oila, Do'stlar. Pure function `pickMovies(answers, catalog, history, profile)` in `src/features/picker/pick.ts`:
- Hard filters: runtime fit (<=65 / 80 to 150 / any), profile max age (kids), exclude already completed titles, premium titles only if entitled or flagged as preview.
- Score (0 to 1): genre/mood match 0.45, runtime closeness 0.15, rating 0.20, recency 0.10, company fit (oila favors <=12+, juftlik favors romance/drama, do'stlar favors comedy/action) 0.10. Deterministic tie-break by id.
- Return 1 best + 2 alternatives. Result screen: big poster, "Ko'rish", "Boshqasini ko'rsat" (cycles alternatives), "Qayta tanlash". Fully unit-tested, including edge cases (empty catalog, all filtered out shows a friendly fallback with relaxed filters).

### 9.2 Continue watching and progress
Save position every 5 s locally and to the server every 30 s, on pause, and on exit. Mark completed at >=92%. Resume prompt offers "Davom ettirish / Boshidan".

### 9.3 Watchlist, favorites, history, recommendations
Optimistic updates with rollback on failure. "Siz uchun" rail uses genre affinity from history, falling back to trending.

### 9.4 Player (custom controls over `expo-video`)
Play/pause, seek bar with buffered indicator, **-10 s / +10 s** buttons and double-tap left/right zones, playback speed (0.5x to 2x), **Skip intro** button shown only inside the intro range, **language/dubbing** switch (separate audio-variant sources; keep position on switch), **subtitles** (own WebVTT parser and overlay so it works on every platform; size and background options; remembers default language), **quality** menu (Avto, 1080p, 720p, 480p; Avto adapts to network type and measured stalls; data-saver caps at 480p on cellular), **sleep timer** (15/30/45/60 min, "epizod oxirigacha"; fades volume then pauses), next-episode countdown with autoplay toggle, landscape lock in fullscreen (`expo-screen-orientation`), keep screen awake, auto-hide controls (3 s), Android back button and iOS swipe-back handled, audio focus/pause on interruptions, picture-in-picture if the installed `expo-video` supports it, graceful error UI with Retry on stream failure. Time labels use `h:mm:ss`.

### 9.5 Birga ko'rish (Watch party)
Room code (6 chars, no ambiguous letters). Members list with avatars, live **chat**, floating **emoji reactions**. Playback sync over WebSocket: messages `{type:'state', playing, positionSec, serverTs}`; clients estimate clock offset (NTP-style ping/pong), apply `position + (now - serverTs)` when playing, and correct drift only if it exceeds 1.5 s (smooth speed nudge for small drift, hard seek for large). Control mode set by host: "Faqat mezbon" or "Hamma". Reconnect with exponential backoff and state resync; handle host leaving (promote the next member). Pure reducer for room state, unit-tested.

### 9.6 Kino kechasi (movie night)
Group picks a movie by vote. Room fills with 3 candidates (auto-recommended; each member may propose 1 extra, max 5 total). Each member gets one vote, changeable until the 60 s countdown ends or everyone voted. Winner = most votes; tie broken by a seeded pseudo-random using the room code (so everyone computes the same). Then everyone is navigated to a watch party for the winner. Live vote counts via WebSocket. Tally logic is a tested pure function.

### 9.7 Treylerlar feed
Vertical `pagingEnabled` list; only the visible item plays (muted by default, mute toggle remembered); preload next item; pause on tab blur and when app backgrounds; per-item actions: "Ko'rish", "Ro'yxatga", "Ulashish"; respects data saver (no autoplay on cellular when enabled).

### 9.8 Downloads (offline)
Progressive MP4 downloads using resumable downloads from `expo-file-system` (use the API of the installed SDK), progress, pause/resume, delete, storage usage, Wi-Fi-only option, survive app restart (persisted manifest), offline playback from the local file, entitlement-aware (premium only). HLS titles are marked "streaming only" with a clear explanation; do not fake HLS downloads. Handle low storage and interrupted downloads.

### 9.9 Auth and security
Phone OTP and Telegram bot-link login (see section 7). Tokens only in `expo-secure-store`. Automatic refresh on 401 with a single in-flight refresh (queue concurrent requests); logout on refresh failure. PINs hashed (`expo-crypto` SHA-256 with per-profile salt). Kids profile: only content within `maxAge`, no access to settings/plans without PIN. No secrets in code; use `.env` (`EXPO_PUBLIC_API_URL`) and commit `.env.example`. The dev server URL must work on a physical device (use the machine's LAN IP, documented in README, with auto-detection helper if possible) and on emulators (`10.0.2.2` for Android).

### 9.10 Billing
Plans screen with clear pricing. Choosing Click or Payme calls checkout and opens `checkoutUrl` with `expo-web-browser`; on return via deep link `kadr://billing/return?paymentId=` verify status with the server and update entitlement. Handle cancel, pending, failed, and duplicate-return cases. Restore entitlement on app start.

### 9.11 Notifications
Permission flow with an explanation screen. Local notifications for "Ro'yxatdagi kino eslatmasi" (user picks a time) and sleep-timer end. Deep links from notifications open the movie.

### 9.12 Settings, i18n, accessibility
Live language switching (uz/ru/en) without restart. Data saver, Wi-Fi-only downloads, autoplay, subtitle defaults persisted. Screen-reader labels, focus order, reduce-motion support, scalable text.

### 9.13 Resilience
Global error boundary with a reload action; offline banner with queued retry for failed mutations; React Query retry with backoff and sensible `staleTime`; every list has skeleton, empty and error states; every network call has a timeout (15 s) and cancellation on unmount; image fallbacks.

### 9.14 Analytics and logging
A small `analytics.track(event, props)` abstraction (console adapter in dev, no-op in prod) and a `logger` wrapper. Track: onboarding, pick_started/completed, play_started, play_error, download_started, party_joined, purchase_started/completed. Never log tokens or PII.

---

## 10. Uzbek UI copy (use these, and write the rest in the same natural, friendly tone)

Bosh, Qidiruv, Treylerlar, Birga, Profil; "Salom! Bugun nima ko'ramiz?"; "Menga kino tanla"; "Davom ettirish"; "Trendda"; "Yangi"; "Ko'rish"; "Yuklash"; "Ro'yxat"; "Ulashish"; "Keyin ko'raman"; "Kino kechasi"; "Birga ko'rish"; "Kodni kiriting"; "Boshqasini ko'rsat"; "Intro o'tkazish"; "Uyqu taymeri"; "Sifat: Avto"; "Subtitr"; "O'zbekcha dublyaj"; "Internet yo'q. Yuklab olingan kinolarni ko'rishingiz mumkin."; "Nimadir xato ketdi. Qayta urinib ko'ring."; "Bolalar rejimi"; "PIN-kod".

---

## 11. Testing requirements

- **Unit tests** (>= 85% coverage of these modules): picker scoring, WebVTT parser, party sync/drift reducer, vote tally and tie-break, auth refresh queue, kids filtering, progress saving throttle, zod schemas against seed data.
- **Component/screen tests** (RNTL): Home, Pick wizard, Movie detail, Player controls (with a mocked video), Search, Downloads, Plans, OTP screen.
- **Server tests** (`supertest` + `ws` client): auth flow, 401/refresh, premium 402, party join/sync, vote flow, billing flow.
- **Manual end-to-end script** (`scripts/e2e-checklist.md`) that you actually execute in the running app and tick off with notes: login (phone and Telegram), create kids profile, pick a movie, play, skip intro, switch subtitle/dubbing, sleep timer, download and play offline, watch party with two clients (two simulators or a simulator + web client), movie night vote, purchase flow, language switch, airplane-mode behavior.
- If a browser or emulator tool is available, take screenshots of every screen and check them against the design system (colors, spacing, truncation, safe areas, notch/gesture bars, keyboard overlap, small and large phones, large font).

---

## 12. Code quality bar

Small, single-purpose modules; no file over ~300 lines; feature folders own their screens, hooks, API and tests; pure logic separated from UI; no prop drilling beyond two levels (use context/store); memoize list items; stable keys; no inline heavy objects in render of lists; avoid unnecessary re-renders (verify with React DevTools profiler or logs for Home and Player). Comments explain *why*, not *what*. Consistent naming. Public functions documented with TSDoc where non-obvious. Conventional commits if you use git (`git init` and commit after each milestone).

---

## 13. Workflow (follow this order)

1. **Plan:** write `PLAN.md` (milestones, risks, library choices with the exact installed versions) and a task list. Then proceed without waiting for approval.
2. **Scaffold:** Expo + TypeScript + router + lint/format/test tooling; commit; run `verify` (must already pass on the empty app).
3. **Design system and logo:** tokens, components, asset generation script; screenshot-check.
4. **Mock server + seed data + tests.**
5. **API layer, auth, profiles.**
6. **Catalog screens (Home, Search, Detail).**
7. **Player** (the hardest part: do it carefully and test on both platforms).
8. **Picker, Party, Movie night, Trailers.**
9. **Downloads, Billing, Notifications, Settings, i18n (ru/en complete).**
10. **Hardening:** error/empty/offline states, accessibility pass, performance pass, security pass.
11. **QA pass:** run the full e2e checklist, fix everything found (apply the error protocol).
12. **Docs:** README (setup, scripts, architecture diagram in text, env vars, how to swap the mock `ContentProvider` for a real one, how to build with EAS: `eas.json` with development/preview/production profiles), `DECISIONS.md`, `DEBUG_LOG.md`.

After **every** milestone run `npm run verify` and fix before moving on. Never stack up broken work.

---

## 14. Quality gates (all must pass before you finish)

```
npm install
npm run typecheck        # tsc --noEmit, zero errors
npm run lint             # zero errors, zero warnings
npm run test             # all green, coverage thresholds met
npm run test:server      # all green
npx expo-doctor          # all checks pass
npx expo install --check # no mismatched versions
npx expo export --platform android
npx expo export --platform ios
npm run dev              # app + server boot, manual e2e checklist completed
```

`npm run verify` must run all non-interactive gates in one command and exit non-zero on any failure.

---

## 15. Final report (your last message)

Provide: what was built (short), exact commands to run it, the e2e checklist results, test/coverage numbers, any limitation stated honestly (for example "HLS download is streaming-only because ..."), and the list of decisions from `DECISIONS.md`. Do not claim anything you did not run and verify.

---

## 16. Self-review rubric: score yourself before finishing (target 100/100)

- Builds and runs clean on Android and iOS: 15
- All screens and flows work, all states covered: 15
- Player quality (subtitles, dubbing, quality, skip intro, sleep timer, resume): 15
- Party sync + movie night correctness: 10
- Auth, security, token handling, kids safety: 10
- Tests, coverage, verify script: 10
- Visual fidelity to the design system and logo: 10
- Performance and resilience (offline, retries, large lists): 5
- Accessibility and i18n: 5
- Documentation and project hygiene: 5

If any category is below full marks, **fix it, then re-score**. Only stop at 100/100 with evidence.
