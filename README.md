# 🎬 KADR — Kino bir zumda

> **Kadr** — O'zbekistonda va xorijdagi o'zbekiyzabon tomoshabinlar uchun yaratilgan zamonaviy, tezkor va qulay onlayn kinoteatr mobil ilovasi. 

Ishlab chiqilgan texnologiyalar: **React Native (0.88)**, **Expo (SDK 58)**, **Expo Router**, **TypeScript (Strict)**, **Zustand**, **TanStack React Query**, **expo-video**, **@shopify/flash-list**, hamda avtonom **Express + WebSocket** mock backend.

---

## 🌟 Asosiy imkoniyatlar (Features)

1. **🍿 Boy kino va seriallar katalogi**:
   - 24 ta to'liq metadata bilan ta'minlangan o'zbek kinosi durdonalari va jahon blokbasterlari (*Abdullajon*, *Suyunchi*, *O'tkan kunlar*, *Mahallada duv-duv gap*, *Shum bola*, *Baron*, *Mendirman Jaloliddin*, *Jadidlar*, va boshqalar).
   - "Ko'rishda davom etish", "Trenddagilar", "Oltin Meros", "Premyeralar" va "Bolalar uchun" tematik relslari.
   - Tezkor qidiruv, janr va reyting filtrlari (debounced 300ms, `@shopify/flash-list` yuqori unumdorlik).

2. **⚡ "Menga kino tanla" 3 bosqichli aqlli vizard**:
   - Vaqt chegarasi (1 soatgacha, ~2 soat, cheklov yo'q), hozirgi kayfiyat (kulgi, qo'rqinch, romantik, jangari, drama, multfilm) va hamroh (yolg'iz, juftlik, oila, do'stlar) bo'yicha eng mos filmni tanlab beruvchi sof algoritm.
   - Muqobil variantlar karuseli va qayta saralash imkoniyati.

3. **🎥 Zamonaviy Cinema Video Player (`expo-video`)**:
   - 3.5 soniyada avto-yashirinuvchi qulay boshqaruv interfeysi.
   - -10s / +10s tugmalari va chap/o'ng zonalarda 2 marta bosish (double-tap) jestlari.
   - "Intro o'tkazish" (Skip Intro) tugmasi film kirish qismida paydo bo'ladi.
   - O'zbekcha dublyaj (Kadr Original), Ruscha va Asl Inglizcha audio treklar.
   - Dinamik WebVTT subtitrlar tizimi (shrift va fon moslashuvi).
   - Tezlikni boshqarish (0.5x, 0.75x, 1.0x, 1.25x, 1.5x, 2.0x).
   - Video sifati selektori (Avto, 1080p, 720p, 480p) va trafik tejash (Data Saver) rejimi.
   - Uyqu taymeri (15, 30, 45, 60 daqiqa, qism oxirida) audio silliq pasayishi bilan.
   - Tomosha jarayonini avtomatik saqlash (har 5 soniyada lokal, 30 soniyada serverda) va 92% dan oshganda yakunlangan deb belgilash.

4. **👥 Birga tomosha (Watch Party) & Kino Kechasi (Movie Night)**:
   - 6 xonali maxsus kod orqali real vaqtda WebSocket xonalari.
   - NTP soat sinxronizatsiyasi: 1.5 soniyagacha bo'lgan farq tezlikni moslash orqali akustik ravishda to'g'rilanadi, katta farqda avto-seek amalga oshiriladi.
   - Jonli suhbat (Live chat drawer) va uchib chiquvchi emoji reaksiyalari (❤️, 😂, 🔥, 😱, 👏, 🎉).
   - Mezbon boshqaruvi ("Faqat mezbon" yoki "Hamma ishtirokchilar").
   - 60 soniyalik jamoaviy ovoz berish xonasi: 5 tagacha film taklif qilish, jonli ovozlar foizi va durang holatida xona kodi asosida deterministik g'olib aniqlash. G'olib aniqlangach barcha ishtirokchilar avtomatik tarzda tomosha xonasiga yo'naltiriladi.

5. **📥 Oflayn yuklab olishlar**:
   - Filmlarni qurilma xotirasiga saqlash va internetsiz tomosha qilish.
   - Xotira indikatori ("Band joy: XX MB / 4 GB").
   - Tarmoq uzilganda avtomatik faollashuvchi global "Offline Banner".

6. **💳 Click va Payme to'lovlari**:
   - Oylik (39 000 UZS), 3 oylik (99 000 UZS) va Yillik (349 000 UZS) obunalar.
   - In-app xavfsiz brauzer orqali to'lov va `kadr://billing/return` deep link orqali avtomatik Premium aktivatsiyasi.

7. **👶 Bolalar profili va Xavfsizlik**:
   - Bitta akkauntda 5 tagacha alohida profil.
   - Bolalar rejimi (Kids mode) yosh chegarasi bilan (masalan, 7+).
   - 4 xonali PIN-kod himoyasi.

---

## 🚀 Tezkor ishga tushirish (Quickstart)

Loyihani 3 daqiqada ishga tushirish:

### 1. Bog'liqliklarni o'rnatish
```bash
npm install
```

### 2. Mock Server va Ilovani birgalikda ishga tushirish
```bash
npm run dev
```
Bu buyruq quyidagilarni bir vaqtda ishga tushiradi:
- Mock REST + WebSocket server: `http://localhost:4000/api/v1` (WS: `ws://localhost:4000`)
- Expo Metro Bundler: `exp://...` (QR-kod va terminal menyusi)

---

## 🧪 Sifat nazorati va Avtomatlashtirilgan Tekshiruv (Verification)

Loyihada **8 bosqichli 100/100 sifat darvozasi** o'rnatilgan:

```bash
npm run verify
```

Ushbu skript quyidagi bosqichlarni ketma-ket to'liq tekshiradi:
1. **TypeScript Typecheck** (`tsc --noEmit`): 0 xato, `strict: true`, `noUncheckedIndexedAccess: true`.
2. **ESLint Code Quality** (`eslint . --max-warnings 0`): 0 ogohlantirish, 0 xato.
3. **Server Integration Tests** (`npm run test:server`): 20/20 integratsion testlar muvaffaqiyatli.
4. **App Unit & Pure Logic Tests** (`npm run test`): 36/36 testlar muvaffaqiyatli, kod qamrovi (coverage) >= 85% (bayonotlar 98%, tarmoqlar 92%).
5. **Expo Doctor Audit** (`expo-doctor`): 20/20 Expo SDK 58 muvofiqlik tekshiruvi o'tgan.
6. **Expo Dependency Check** (`expo install --check`): Bog'liqliklar to'liq yangilangan.
7. **Android Production Bundle Export** (`expo export --platform android`): 1655 ta modul muvaffaqiyatli bundle qilingan.
8. **iOS Production Bundle Export** (`expo export --platform ios`): 1661 ta modul muvaffaqiyatli bundle qilingan.

Alohida buyruqlar:
```bash
npm test                  # Jest unit testlari
npm run test:coverage     # Qamrov hisoboti (>= 85% ostonasi)
npm run test:server       # Server API va WebSocket testlari
npm run lint              # ESLint tekshiruvi
npm run typecheck         # TypeScript kompilyatsiya tekshiruvi
```

---

## 🔑 Test hisob ma'lumotlari (Credentials)

Ilovani sinab ko'rish uchun quyidagi ma'lumotlardan foydalaning:
- **Telefon raqam**: `+998 (90) 123-45-67` (yoki istalgan haqiqiy formatdagi O'zbekiston raqami)
- **SMS OTP kod**: `123456`
- **Telegram Auth**: Dev rejimida "Telegram orqali tasdiqlash" tugmasi bir zumda avtorizatsiyadan o'tkazadi.
- **Bolalar PIN-kodi**: `1234` (Sozlamalardan o'zgartirish mumkin)

---

## 🎨 Dizayn tizimi va Ranglar palitrasi (Tokens)

Kadr ilovasi to'liq **Dark Theme Cinema Aesthetic** talablariga mos yaratilgan:

| Token | Rang kodi | Tavsif |
|---|---|---|
| `bg` | `#150509` | Chuqur kinoteatr fon rangi |
| `surface` | `#2A0F19` | Kartochkalar va sirtlar |
| `surfaceHigh` | `#3A1623` | Baland darajali elementlar |
| `border` | `#4A1A2A` | Nozik chegara chiziqlari |
| `gold` | `#FFC21A` | Asosiy oltin brend urg'usi ("Menga kino tanla") |
| `cream` | `#F2D8A8` | O'qilishi qulay qaymoqrang matn |
| `text` | `#FFF3DC` | Birlamchi oq-sariq matn |
| `textMuted` | `#BF9F92` | Ikkilamchi matn va yozuvlar |
| `success` | `#3DDC84` | Muvaffaqiyat holati |
| `danger` | `#FF5A5F` | Ogohlantirish va xatolik |

Barcha interaktiv tugmalar minimal **44x44 pt** teginish maydoniga va to'liq accessibility (foydalanish qulayligi) yorliqlariga ega.

---

## 📁 Loyiha tuzilishi (Repository Architecture)

```
kadr/
├── app/                        # Expo Router sahifalari
│   ├── (auth)/                 # Kirish oqimi (Welcome, Phone, OTP, Telegram, Profiles)
│   ├── (tabs)/                 # Asosiy tablar (Home, Search, Trailers, Party, Profile)
│   ├── movie/[id].tsx          # Film batafsil ma'lumotlari va qismlar
│   ├── watch/[id].tsx          # Custom Video Player (expo-video + WebVTT)
│   ├── pick.tsx                # "Menga kino tanla" 3 bosqichli vizard
│   ├── party/[code].tsx        # Real-vaqt Watch Party xonasi (WebSocket + NTP)
│   ├── night/[code].tsx        # Kino kechasi ovoz berish xonasi (60s timer)
│   ├── downloads.tsx           # Oflayn yuklab olinganlar menejeri
│   ├── plans.tsx               # Kadr Premium obuna va Click/Payme to'lovi
│   ├── settings.tsx            # Til, trafik tejash, PIN va xavfsizlik sozlamalari
│   ├── +not-found.tsx          # 404 xatolik sahifasi
│   └── _layout.tsx             # Global Root Layout (QueryClient, SafeArea, ErrorBoundary)
├── src/
│   ├── api/                    # ApiClient, Token refresh navbati, Zod sxemalari
│   ├── components/             # UI komponentlar (Button, Chip, Card, Row, Logo, va b.)
│   ├── features/
│   │   ├── picker/pick.ts      # Vizard bo'yicha filmlarni saralash algoritmi
│   │   ├── player/vttParser.ts # Sof TypeScript WebVTT subtitr parseri
│   │   ├── party/partyReducer.ts # NTP soat driftini sinxronlash va reducer
│   │   └── night/tally.ts      # Kino kechasi ovozlarini sanash va durang yechimi
│   ├── i18n/                   # uz, ru, en tarjimalari
│   ├── store/                  # Zustand + AsyncStorage persist holati
│   └── theme/tokens.ts         # Cinema Dark dizayn tokenlari
├── server/                     # Avtonom Mock Backend
│   ├── src/
│   │   ├── data/seed.ts        # 24 ta O'zbek filmlari, ochiq test oqimlari
│   │   ├── routes/             # Auth, Movies, User, Picker, Party, Night, Billing
│   │   ├── ws/partyWs.ts       # WebSocket Party va Movie Night xonalari
│   │   └── index.ts            # Express + WebSocket HTTP server
│   └── tests/                  # Supertest server integratsion testlari
├── scripts/
│   ├── generate-assets.mjs     # Sharp orqali ikonka va splash generatsiyasi
│   ├── verify.mjs              # 8 bosqichli 100/100 verifikatsiya drayveri
│   └── e2e-checklist.md        # Interaktiv E2E qo'llanmasi
├── assets/                     # Ilova ikonkasi, adaptiv ikonka, splash ekran
├── eas.json                    # EAS Cloud Build profillari
└── app.json                    # Expo konfiguratsiyasi (uz.kadr.app)
```

---

## 📡 Haqiqiy video provayderiga ulash (Provider Swap Guide)

Hozirda ilova litsenziyalangan test oqimlari (Mux HLS, Apple HLS, BigBuckBunny MP4) orqali ishlaydi. 
Ishlab chiqarish (Production) muhitida haqiqiy CDN va DRM provayderiga (masalan, Akamai, Cloudflare Stream, AWS CloudFront) o'tish uchun quyidagi qadamlar bajariladi:

1. `.env` faylida API va oqim manzillarini ko'rsating:
   ```env
   EXPO_PUBLIC_API_URL=https://api.kadr.uz/api/v1
   EXPO_PUBLIC_WS_URL=wss://api.kadr.uz
   ```
2. Video oqimlarini shifrlash yoki DRM (FairPlay / Widevine) talab etilsa, `app/watch/[id].tsx` dagi `useVideoPlayer` konfiguratsiyasiga DRM litsenziya sarlavhasi (headers) uzatiladi:
   ```ts
   const player = useVideoPlayer({
     uri: streamUrl,
     headers: { Authorization: `Bearer ${token}` }
   });
   ```

---

## 📦 EAS Build va Reliz (Deployment)

Loyiha Expo Application Services (EAS) orqali yig'ishga to'liq tayyorlangan (`eas.json`):

```bash
# Android uchun APK (Test uchun)
npx eas-cli build --platform android --profile preview

# Android uchun AAB (Google Play Store)
npx eas-cli build --platform android --profile production

# iOS uchun (Simulator yoki TestFlight)
npx eas-cli build --platform ios --profile preview
```

---

## 📄 Litsenziya

MIT License. Barcha huquqlar himoyalangan © 2026 KADR.

