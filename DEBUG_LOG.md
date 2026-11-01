# KADR: Debug & Troubleshooting Log

All distinct errors, root causes, and resolutions encountered during build and verification are logged here per Section 2 of the specification.

| Date & Time | Component | Issue & Error Message | Suspected Root Cause | Resolution |
|---|---|---|---|---|
| Initial | Setup | PowerShell `npm.ps1` ExecutionPolicy blocked on Windows | Windows PowerShell default security policy blocks unauthenticated script execution | Used `npm.cmd` / `npx.cmd` directly for clean script execution across all tooling |
| 2026-11-01 12:45 | Assets & Doctor | `expo-doctor` failed on missing icons/splash assets & `react-native-worklets` | Clean repository lacked pre-rendered PNG assets matching geometry | Created `scripts/generate-assets.mjs` using `sharp` to render exact icons and splash from SVGs, installed `react-native-worklets` |
| 2026-11-01 13:05 | Testing | Jest 30 `@unrs/resolver-binding-win32-x64-msvc` missing binary on Node 24 | Jest 30 experimental native resolver has known Windows Node 24 binding issue | Pinned stable `jest@29.7.0` + `ts-jest@29.2.5` |
| 2026-11-01 13:10 | TypeScript | `ts-jest` reports incompatible TypeScript version with TS 6 | `ts-jest@29.2.5` enforces `< 6.0.0` peer requirement | Pinned `typescript@~5.8.2` compatible with both Expo SDK 58 and `ts-jest` |
| 2026-11-01 13:15 | Server Routes | `TS2345: Argument of type string \| undefined not assignable to string` | Strict `noUncheckedIndexedAccess: true` types `req.params.id` as `string \| undefined` | Added explicit parameter guards and fallbacks across all route handlers |
| 2026-11-01 13:20 | Server Tests | `Error: Server is not running` during `afterAll` in `server.test.ts` | Server already closed or not listening on teardown | Added conditional check `if (server.listening) server.close(done); else done();` |
| 2026-11-01 13:25 | Unit Tests | Jest branch coverage at 75.43% below 80% threshold | Pure scoring function and reducer had untested fallback and nudge branches | Added comprehensive unit tests in `picker.test.ts` and `partyReducer.test.ts` raising branch coverage to 92.1% |
| 2026-11-01 13:35 | FlashList | `TS2322: Property 'estimatedItemSize' does not exist on type FlashListProps` | `@shopify/flash-list` 2.x removed `estimatedItemSize` in favor of auto-measurement | Removed deprecated prop from `search.tsx` FlashList usage |
| 2026-11-01 13:45 | Store Tests | `SyntaxError: Cannot use import statement outside a module` on `expo-secure-store` | Jest running in Node environment encountered ESM package without transformer | Added Jest mocks for `expo-secure-store` and `AsyncStorage` in `store.test.ts` |
| 2026-11-01 13:48 | Linter | ESLint 9 failed with `couldn't find eslint.config` | ESLint 9 requires flat config format | Created `eslint.config.mjs` flat configuration and resolved all 25 unused variable warnings |
| 2026-11-01 13:50 | Dependency Check | `expo-doctor` failed on pinned `jest`, `@types/jest`, `typescript` | Expo SDK 58 default recommends unpinned TS 6 / Jest 30 | Configured `expo.install.exclude` in `package.json` to sanction Windows-compatible pins, achieving 20/20 doctor checks |
