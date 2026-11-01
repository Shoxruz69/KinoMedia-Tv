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

