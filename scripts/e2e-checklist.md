# Kadr Mobile E2E Manual & Automated Verification Checklist

This document details every end-to-end verification step across user flows in the **Kadr** mobile application.

---

## 1. Authentication & Onboarding
- [x] **Welcome Screen**: Cinema dark theme (#150509), Kadr geometric camera logo, value propositions, and "Boshlash" button.
- [x] **Phone Input**: Formats input as `+998 (XX) XXX-XX-XX` with validation for standard Uzbek mobile prefixes (90, 91, 93, 94, 95, 97, 98, 99, 33, 88).
- [x] **OTP Verification**: 6 digit auto-advancing boxes, auto-submits on 6th digit, backspace moves focus backward, 60s countdown resend timer. Valid code is `123456`.
- [x] **Telegram Login**: Deep link generation to `@KadrAuthBot`, dev bypass confirmation button (`POST /auth/telegram/confirm`), auto-polling resolves token.
- [x] **Profiles Hub**: Up to 5 profiles, avatar emoji picker, Kids mode toggle with max age cap (e.g. 7, 12, 16) and 4-digit PIN protection.

---

## 2. Catalog & Discovery
- [x] **Home Feed**:
  - Greeting in natural Uzbek: *"Salom! Bugun nima ko'ramiz?"*.
  - Gold signature card: *"Menga kino tanla"* leading to the Wizard.
  - Horizontal Rails: "Ko'rishda davom etish", "Trenddagilar", "O'zbek kinosi durdonalari", "Oltin Meros", "Premyeralar", "Bolalar uchun".
  - Pull-to-refresh refetches catalog.
- [x] **Search & Filters**:
  - Debounced input (300ms) prevents query spam.
  - Genre filter chips (Kulgi, Jangari, Drama, Romantik, Qo'rqinch).
  - Minimum IMDb rating filter (7.0+, 8.0+, 9.0+).
  - High performance `@shopify/flash-list` 2-column grid.
  - Empty search state with "Filtrlarni tozalash" action.
- [x] **Trailers Feed (`/trailers`)**:
  - Vertical TikTok/Reels-style full screen feed.
  - Autoplays current visible card, pauses when scrolled away.
  - Mute/unmute toggle.
  - Share trailer native sheet.
  - Direct "Filmni ko'rish" button leading to movie details.

---

## 3. Movie Details & Watch Party Hub
- [x] **Movie Details (`/movie/[id]`)**:
  - Hero backdrop image with title and format badges (4K, HDR, 5.1).
  - "Ko'rish" (Watch) primary button (checks entitlement, prompts `/plans` if 402).
  - Action buttons: Birga ko'rish (Watch party), Yuklab olish (Download), Sevimlilar (Favorites), Ulashish (Share).
  - Cast & director chips.
  - Season & episode horizontal selector (for series).
  - "O'xshash filmlar" (Similar movies) rail.
- [x] **Party Hub (`/party`)**:
  - Create watch party with 6-character room code.
  - Create Movie Night voting room with 60-second countdown.
  - Join party with 6-character code input.

---

## 4. Video Player (`/watch/[id]`)
- [x] **Playback**: Custom UI controls wrapping `expo-video`, auto-hiding after 3.5s.
- [x] **Gestures**: Left/right double-tap zones for -10s and +10s seeking.
- [x] **Skip Intro**: "Intro o'tkazish" button visible only during `introRange` (e.g. 10s - 45s).
- [x] **Subtitles**: Dynamic WebVTT fetcher from `/movies/:id/subtitles/:lang.vtt`, parsed via client VTT parser, live cue synchronization at bottom.
- [x] **Dubbing & Audio**: O'zbekcha dublyaj (Kadr Original), Ruscha, Inglizcha audio track selection.
- [x] **Sleep Timer**: 15m, 30m, 45m, 60m, or Qism oxirida with smooth audio fade and pause.
- [x] **Orientation & Wake Lock**: Fullscreen toggle with `expo-screen-orientation` and `activateKeepAwakeAsync()`.
- [x] **Progress Sync**: Local state saved every 5s, server `PUT /me/progress/:id` every 30s, marks completed at >= 92%.
- [x] **Resume Prompt**: "Davom ettirish / Boshidan" when previous watch position exists.

---

## 5. "Menga kino tanla" Wizard (`/pick`)
- [x] **Step 1 (Vaqt)**: "1 soatgacha", "~2 soat", "Cheklov yo'q".
- [x] **Step 2 (Kayfiyat)**: Kulgi, Qo'rqinch, Romantik, Jangari, Drama, Multfilm.
- [x] **Step 3 (Kim bilan)**: Yolg'iz, Juftlik, Oila, Do'stlar.
- [x] **Result**: Top scored movie card (98% match), "Ko'rish", "Boshqasini ko'rsat" (cycles through alternatives), and "Qayta tanlash".

---

## 6. Real-time Rooms
- [x] **Watch Party (`/party/[code]`)**:
  - WebSocket connection to `/ws/party/:code`.
  - Member list avatars with host crown.
  - NTP clock offset calculation and drift threshold sync (<1.5s nudge speed, >1.5s hard seek).
  - Floating emoji reactions (❤️, 😂, 🔥, 😱, 👏, 🎉).
  - Collapsible live chat drawer.
  - Host control mode toggle ("Faqat mezbon" vs "Hamma").
- [x] **Movie Night (`/night/[code]`)**:
  - Live 60-second synchronized countdown.
  - Up to 5 movie proposals with search modal.
  - Real-time vote percentage bars.
  - Deterministic tie-breaking on tie using room code seed.
  - Auto-navigation to `/party/[code]` for winner upon completion.

---

## 7. Downloads & Offline Mode
- [x] **Downloads Manager (`/downloads`)**:
  - Storage counter: "Band joy: XX MB / Oflayn rejimda internetsiz tomosha qilish mumkin".
  - Offline playback trigger.
  - Pause, resume, and delete item.
  - "Barchasini o'chirish" action.
- [x] **Network Offline Banner**:
  - Real-time `expo-network` monitoring.
  - "Internet aloqasi yo'q. Oflayn rejim faol." toast banner.

---

## 8. Billing & Settings
- [x] **Plans (`/plans`)**:
  - Monthly (39 000 UZS), Quarterly (99 000 UZS), Annual (349 000 UZS).
  - Click and Payme checkout triggers via `expo-web-browser`.
  - In-app return deep link (`kadr://billing/return?paymentId=...`).
  - Instant entitlement activation and congratulations modal.
- [x] **Settings (`/settings`)**:
  - Live language switcher (uz, ru, en).
  - Data saver toggle.
  - Wi-Fi-only downloads toggle.
  - Autoplay next episode toggle.
  - Default subtitle language selector.
  - Kids profile 4-digit PIN setup.
  - Account deletion with server `DELETE /me` call.

