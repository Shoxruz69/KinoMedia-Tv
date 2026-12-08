/* ==========================================================================
   KinoMedia Tv — Enterprise OTT Admin Studio Seed Data & State Layer
   Supports live Express backend sync (/api/v1/admin/*) + offline persistence
   ========================================================================== */

(function attachAdminData(global) {
  function resolveArtUrl(filename) {
    if (!filename) return '';
    if (/^https?:\/\//i.test(filename) || filename.startsWith('/') || filename.startsWith('../')) {
      return filename;
    }
    const isFileProtocol = global.location && global.location.protocol === 'file:';
    return isFileProtocol ? `../assets/art/${filename}` : `/assets/art/${filename}`;
  }

  const ART_OPTIONS = [
    { key: 'wallpaper-gladiator.jpg', label: 'Gladiator II (IMAX)' },
    { key: 'wallpaper-dune.jpg', label: 'Dune: 2-Qism (IMAX)' },
    { key: 'wallpaper-interstellar.jpg', label: 'Interstellar (IMAX)' },
    { key: 'wallpaper-bladerunner.jpg', label: 'Blade Runner 2049 (IMAX)' },
    { key: 'wallpaper-oppenheimer.jpg', label: 'Oppenheimer (IMAX)' },
    { key: 'wallpaper-matrix.jpg', label: 'Matritsa (IMAX)' },
    { key: 'poster-gladiator2.jpg', label: 'Gladiator II Poster' },
    { key: 'poster-dune2.jpg', label: 'Dune: 2-Qism Poster' },
    { key: 'poster-bladerunner2049.jpg', label: 'Blade Runner Poster' },
  ];

  const REVENUE_SERIES = {
    '7d': [
      { label: 'Dush', click: 14.2, payme: 10.8 },
      { label: 'Sesh', click: 15.8, payme: 11.4 },
      { label: 'Chor', click: 13.9, payme: 12.1 },
      { label: 'Pay', click: 16.7, payme: 13.2 },
      { label: 'Jum', click: 20.4, payme: 15.9 },
      { label: 'Shan', click: 24.8, payme: 18.6 },
      { label: 'Yak', click: 22.9, payme: 17.5 },
    ],
    '30d': [
      { label: '1-Hafta', click: 25.4, payme: 19.2 },
      { label: '2-Hafta', click: 27.9, payme: 20.8 },
      { label: '3-Hafta', click: 29.1, payme: 22.4 },
      { label: '4-Hafta', click: 32.8, payme: 25.9 },
    ],
    '1y': [
      { label: 'Yan', click: 78, payme: 61 },
      { label: 'Fev', click: 84, payme: 66 },
      { label: 'Mar', click: 92, payme: 74 },
      { label: 'Apr', click: 97, payme: 79 },
      { label: 'May', click: 105, payme: 86 },
      { label: 'Iyn', click: 112, payme: 91 },
      { label: 'Iyl', click: 118, payme: 95 },
      { label: 'Avg', click: 124, payme: 102 },
      { label: 'Sen', click: 131, payme: 108 },
      { label: 'Okt', click: 142, payme: 116 },
      { label: 'Noy', click: 156, payme: 127 },
      { label: 'Dek', click: 174, payme: 141 },
    ],
  };

  const DUBBING_TEMPLATES = {
    'Gladiator II': {
      poster: 'wallpaper-gladiator.jpg',
      genre: 'Tarixiy, Jangari',
      characters: [
        { id: 'ch-1', name: 'Maksimus / Lusiy', voiceId: 'alisher', speed: 1.0, emotion: 'Dramatik' },
        { id: 'ch-2', name: 'Lusilla', voiceId: 'madina', speed: 0.98, emotion: 'Dramatik' },
        { id: 'ch-3', name: 'Markus Akatsiy', voiceId: 'rustam', speed: 0.95, emotion: 'Xotirjam' },
        { id: 'ch-4', name: 'Kadr orti diktor', voiceId: 'bobur', speed: 0.96, emotion: 'Dramatik' },
      ],
      script: [
        { id: 'sc-1', start: '00:01:14', end: '00:01:19', characterId: 'ch-4', text: "Rim imperiyasi sinov ostida. Afsonaviy Kolizey yana adolat uchun uyg'onmoqda." },
        { id: 'sc-2', start: '00:01:20', end: '00:01:26', characterId: 'ch-1', text: "Men bu qumlarga sharafim va xalqimning ozodligi uchun qaytib keldim." },
        { id: 'sc-3', start: '00:01:27', end: '00:01:33', characterId: 'ch-2', text: "Ehtiyot bo'l, o'g'lim — saroy devorlari orasida sadoqatdan ko'ra xiyonat ko'p." },
        { id: 'sc-4', start: '00:01:34', end: '00:01:40', characterId: 'ch-3', text: "Kuch faqat qilichda emas, balki haqiqatga bo'lgan ishonchdadir." },
      ],
    },
    'Dune: 2-Qism': {
      poster: 'wallpaper-dune.jpg',
      genre: 'Fantastika, Drama',
      characters: [
        { id: 'ch-1', name: 'Pol Atreydes', voiceId: 'sardor', speed: 1.02, emotion: 'Hayajonli' },
        { id: 'ch-2', name: 'Chani', voiceId: 'nilufar', speed: 1.0, emotion: 'Dramatik' },
        { id: 'ch-3', name: 'Stilgar', voiceId: 'rustam', speed: 0.94, emotion: 'Xotirjam' },
        { id: 'ch-4', name: 'Kadr orti diktor', voiceId: 'bobur', speed: 0.96, emotion: 'Dramatik' },
      ],
      script: [
        { id: 'sc-1', start: '00:00:42', end: '00:00:48', characterId: 'ch-4', text: "Arrakis sahrolari taqdirni belgilovchi buyuk jangga tayyorlanmoqda." },
        { id: 'sc-2', start: '00:00:49', end: '00:00:55', characterId: 'ch-1', text: "Men Fremenlar bilan birga turaman. Biz cho'lni qaytadan ozod qilamiz." },
        { id: 'sc-3', start: '00:00:56', end: '00:01:02', characterId: 'ch-2', text: "Sening so'zlaringga ishonaman, Pol. Ammo hokimiyat insonni o'zgartirmasin." },
        { id: 'sc-4', start: '00:01:03', end: '00:01:10', characterId: 'ch-3', text: "Lisan al-Gaib! Sahro shamoli ham sening ismingni pichirlamoqda." },
      ],
    },
    Interstellar: {
      poster: 'wallpaper-interstellar.jpg',
      genre: 'Kosmos, Drama',
      characters: [
        { id: 'ch-1', name: 'Kuper', voiceId: 'alisher', speed: 0.98, emotion: 'Dramatik' },
        { id: 'ch-2', name: 'Ameliya Brand', voiceId: 'madina', speed: 1.0, emotion: 'Xotirjam' },
        { id: 'ch-3', name: 'Myorf', voiceId: 'nilufar', speed: 1.03, emotion: 'Hayajonli' },
        { id: 'ch-4', name: 'Kadr orti diktor', voiceId: 'bobur', speed: 0.95, emotion: 'Dramatik' },
      ],
      script: [
        { id: 'sc-1', start: '00:02:05', end: '00:02:11', characterId: 'ch-1', text: "Biz ilgari osmonga boqib o'rnimizni izlardiq, endi esa yulduzlarga uchish vaqti keldi." },
        { id: 'sc-2', start: '00:02:12', end: '00:02:18', characterId: 'ch-2', text: "Sevgi — vaqt va makon chegaralarini kesib o'ta oladigan yagona kuch." },
        { id: 'sc-3', start: '00:02:19', end: '00:02:25', characterId: 'ch-3', text: "Dada, qaytishingizni bilardim! Soat millari sizning xabaringizni yetkazdi." },
      ],
    },
    'Blade Runner 2049': {
      poster: 'wallpaper-bladerunner.jpg',
      genre: 'Kiberpank, Neo-noir',
      characters: [
        { id: 'ch-1', name: 'Ofitser K', voiceId: 'alisher', speed: 0.96, emotion: 'Xotirjam' },
        { id: 'ch-2', name: 'Djoy', voiceId: 'madina', speed: 1.0, emotion: 'Shivirlab' },
        { id: 'ch-3', name: 'Rik Dekard', voiceId: 'rustam', speed: 0.92, emotion: 'Dramatik' },
        { id: 'ch-4', name: 'Kadr orti diktor', voiceId: 'bobur', speed: 0.96, emotion: 'Dramatik' },
      ],
      script: [
        { id: 'sc-1', start: '00:01:08', end: '00:01:14', characterId: 'ch-1', text: "Bu yashirin sir oshkor bo'lsa, dunyo tartibi butunlay o'zgarib ketadi." },
        { id: 'sc-2', start: '00:01:15', end: '00:01:21', characterId: 'ch-2', text: "Sen boshqalardan farqlisan, K. Sening qalbing haqiqiy." },
        { id: 'sc-3', start: '00:01:22', end: '00:01:28', characterId: 'ch-3', text: "Ba'zida sevgan insoningni asrash uchun unga begona bo'lib qolishga to'g'ri keladi." },
      ],
    },
  };

  function createDefaultState() {
    return {
      activeModule: 'dashboard',
      revenuePeriod: '7d',
      kpis: {
        liveViewers: 14820,
        monthlyRevenueUzs: 184500000,
        activeVip: 9412,
        aiDubbedCount: 148,
        gpuLoadPct: 42,
      },
      auditLog: [
        { id: 'au-1', time: '18:28:12', actor: 'AI Dublyaj Engine', module: 'AI Dublyaj', action: 'Gladiator II — 6 ovozli Lip-Sync mastering 100% yakunlandi', severity: 'success' },
        { id: 'au-2', time: '18:15:40', actor: 'Shoxruz (Super Admin)', module: 'DRM Himoya', action: 'Signed Token URLs + Dinamik Watermark faollashtirildi', severity: 'info' },
        { id: 'au-3', time: '17:52:09', actor: 'Payme Webhook', module: 'Moliya', action: "42 ta yangi VIP obuna to'lovi tasdiqlandi (+1,218,000 UZS)", severity: 'success' },
        { id: 'au-4', time: '17:34:51', actor: 'Anti-Sharing Guard', module: 'Foydalanuvchilar', action: '+998 93 551 09 12 hisobida 4/2 qurilma aniqlandi — ogohlantirildi', severity: 'warning' },
      ],
      dubbing: {
        selectedMovie: 'Gladiator II',
        customTitle: '',
        streamUrl: 'https://cdn-tashkent.kinomedia.uz/masters/gladiator2_4k_master.m3u8',
        uploadedFileName: '',
        stemSeparation: true,
        lipSyncMastering: true,
        analyzed: true,
        characters: JSON.parse(JSON.stringify(DUBBING_TEMPLATES['Gladiator II'].characters)),
        script: JSON.parse(JSON.stringify(DUBBING_TEMPLATES['Gladiator II'].script)),
        renderStatus: 'idle', // idle | running | complete
        renderProgress: 0,
        renderStageIndex: -1,
        publishTier: 'OBUNA',
        publishedJustNow: false,
      },
      encodingQueue: [
        {
          id: 'enc-1',
          movieTitle: 'Gladiator II (AI Dublyaj)',
          codec: 'H.265 / AV1',
          renditions: [
            { label: '480p', bitrate: '1.4 Mbps', size: '0.9 GB', status: 'Tayyor' },
            { label: '720p', bitrate: '3.2 Mbps', size: '1.8 GB', status: 'Tayyor' },
            { label: '1080p Full HD', bitrate: '6.8 Mbps', size: '3.9 GB', status: 'Tayyor' },
            { label: '4K HDR', bitrate: '18.5 Mbps', size: '11.4 GB', status: 'Tayyor' },
          ],
          progress: 100,
          status: 'Tayyor',
        },
        {
          id: 'enc-2',
          movieTitle: 'Dune: 2-Qism — 2-Fasl',
          codec: 'H.265 HEVC',
          renditions: [
            { label: '480p', bitrate: '1.3 Mbps', size: '0.8 GB', status: 'Tayyor' },
            { label: '720p', bitrate: '3.0 Mbps', size: '1.7 GB', status: 'Tayyor' },
            { label: '1080p Full HD', bitrate: '6.5 Mbps', size: '3.6 GB', status: 'Jarayonda' },
            { label: '4K HDR', bitrate: '17.8 Mbps', size: '10.8 GB', status: 'Navbatda' },
          ],
          progress: 74,
          status: 'Jarayonda',
        },
        {
          id: 'enc-3',
          movieTitle: 'Oppenheimer (IMAX Master)',
          codec: 'AV1 10-bit',
          renditions: [
            { label: '480p', bitrate: '1.1 Mbps', size: '0.7 GB', status: 'Tayyor' },
            { label: '720p', bitrate: '2.6 Mbps', size: '1.5 GB', status: 'Tayyor' },
            { label: '1080p Full HD', bitrate: '5.4 Mbps', size: '3.1 GB', status: 'Tayyor' },
            { label: '4K HDR', bitrate: '15.2 Mbps', size: '9.2 GB', status: 'Tayyor' },
          ],
          progress: 100,
          status: 'Tayyor',
        },
      ],
      drm: {
        signedTokenUrls: true,
        dynamicWatermark: true,
        blockScreenRecord: true,
        geoRestrictionCis: true,
        tokenTtlMinutes: 30,
      },
      catalogFilter: 'Barchasi',
      catalogQuery: '',
      catalogView: 'table', // table | grid3
      catalog: [
        {
          id: 'kadr-gladiator2',
          title: 'Gladiator II',
          type: 'movie',
          year: 2024,
          genre: 'Tarixiy, Jangari',
          rating: 8.9,
          tier: 'OBUNA',
          aiDubbed: true,
          section: 'Hozir trendda',
          poster: 'poster-gladiator2.jpg',
          seasons: [
            {
              seasonNumber: 1,
              episodes: [
                { id: 'g2-1', number: 1, title: "To'liq film (IMAX 4K)", duration: '2:28:00', tier: 'OBUNA' },
                { id: 'g2-2', number: 2, title: 'Kadr orti maxsus lavhalar', duration: '24:15', tier: 'BEPUL' },
              ],
            },
          ],
        },
        {
          id: 'kadr-dune2',
          title: 'Dune: 2-Qism',
          type: 'series',
          year: 2024,
          genre: 'Fantastika, Drama',
          rating: 8.8,
          tier: 'OBUNA',
          aiDubbed: true,
          section: 'Hozir trendda',
          poster: 'poster-dune2.jpg',
          seasons: [
            {
              seasonNumber: 1,
              episodes: [
                { id: 'd2-s1-1', number: 1, title: '1-Qism (Arrakis qumlari)', duration: '46:20', tier: 'BEPUL' },
                { id: 'd2-s1-2', number: 2, title: '2-Qism (Fremen qasami)', duration: '52:10', tier: 'BEPUL' },
                { id: 'd2-s1-3', number: 3, title: '3-Qism (Qum chuvalchangi)', duration: '49:45', tier: 'OBUNA' },
              ],
            },
            {
              seasonNumber: 2,
              episodes: [
                { id: 'd2-s2-1', number: 1, title: '1-Qism (Imperator qaytishi)', duration: '55:00', tier: 'OBUNA' },
                { id: 'd2-s2-2', number: 2, title: '2-Qism (Hal qiluvchi jang)', duration: '58:30', tier: 'OBUNA' },
              ],
            },
          ],
        },
        {
          id: 'kadr-interstellar',
          title: 'Interstellar',
          type: 'movie',
          year: 2014,
          genre: 'Kosmos, Drama',
          rating: 9.2,
          tier: 'OBUNA',
          aiDubbed: true,
          section: 'Yuqori reytingli durdonalar',
          poster: 'wallpaper-interstellar.jpg',
        },
        {
          id: 'kadr-bladerunner2049',
          title: 'Blade Runner 2049',
          type: 'movie',
          year: 2017,
          genre: 'Kiberpank, Triller',
          rating: 8.8,
          tier: 'BEPUL',
          aiDubbed: true,
          section: 'Yangi premyeralar',
          poster: 'poster-bladerunner2049.jpg',
        },
        {
          id: 'kadr-oppenheimer',
          title: 'Oppenheimer',
          type: 'movie',
          year: 2023,
          genre: 'Biografiya, Drama',
          rating: 8.9,
          tier: 'OBUNA',
          aiDubbed: false,
          section: 'Yuqori reytingli durdonalar',
          poster: 'wallpaper-oppenheimer.jpg',
        },
        {
          id: 'kadr-matrix',
          title: 'Matritsa: Qayta yuklash',
          type: 'series',
          year: 2024,
          genre: 'Fantastika, Jangari',
          rating: 8.6,
          tier: 'BEPUL',
          aiDubbed: true,
          section: 'Bolalar uchun',
          poster: 'wallpaper-matrix.jpg',
          seasons: [
            {
              seasonNumber: 1,
              episodes: [
                { id: 'mx-1', number: 1, title: "1-Qism (Uyg'onish)", duration: '42:00', tier: 'BEPUL' },
                { id: 'mx-2', number: 2, title: '2-Qism (Kodni buzish)', duration: '44:15', tier: 'OBUNA' },
              ],
            },
          ],
        },
      ],
      heroBannerConfig: {
        autoAdvanceMs: 3000,
        wipeDurationMs: 620,
        autoPlayPreview: true,
        activeIndex: 0,
      },
      heroSlides: [
        { id: 'hs-1', movieId: 'kadr-gladiator2', title: 'GLADIATOR II', poster: 'wallpaper-gladiator.jpg', active: true },
        { id: 'hs-2', movieId: 'kadr-dune2', title: 'DUNE: 2-QISM', poster: 'wallpaper-dune.jpg', active: true },
        { id: 'hs-3', movieId: 'kadr-interstellar', title: 'INTERSTELLAR', poster: 'wallpaper-interstellar.jpg', active: true },
        { id: 'hs-4', movieId: 'kadr-bladerunner2049', title: 'BLADE RUNNER 2049', poster: 'wallpaper-bladerunner.jpg', active: true },
        { id: 'hs-5', movieId: 'kadr-oppenheimer', title: 'OPPENHEIMER', poster: 'wallpaper-oppenheimer.jpg', active: true },
      ],
      reels: [
        { id: 'rl-1', movieId: 'kadr-gladiator2', title: 'Gladiator II — Rasmiy Treyler', dubbing: "6-ovozli AI O'zbekcha", views: '164.2k', likes: '42.8k', comments: 1420, ctr: '28.4%', poster: 'trailer-gladiator2.jpg', active: true },
        { id: 'rl-2', movieId: 'kadr-dune2', title: 'Dune: 2-Qism — IMAX Premyera', dubbing: "6-ovozli AI O'zbekcha", views: '142.8k', likes: '58.2k', comments: 2110, ctr: '26.1%', poster: 'poster-dune2.jpg', active: true },
        { id: 'rl-3', movieId: 'kadr-bladerunner2049', title: 'Blade Runner 2049 — 4K Atmos', dubbing: "Rasmiy O'zbekcha", views: '98.5k', likes: '34.6k', comments: 980, ctr: '21.7%', poster: 'poster-bladerunner2049.jpg', active: true },
        { id: 'rl-4', movieId: 'kadr-interstellar', title: 'Interstellar — Yulduzlararo', dubbing: "6-ovozli AI O'zbekcha", views: '189.4k', likes: '71.5k', comments: 3410, ctr: '31.2%', poster: 'wallpaper-interstellar.jpg', active: true },
      ],
      commentFilter: 'Barchasi',
      comments: [
        { id: 'cm-1', user: 'Jasur B.', phone: '+998 90 412 88 10', trailer: 'Gladiator II', time: '3 daqiqa avval', text: "6 ovozli AI dublyaj juda tabiiy chiqibdi, ayniqsa Alisherning ovozi zo'r!", risk: 'Toza', status: 'Kutilmoqda' },
        { id: 'cm-2', user: 'Madina K.', phone: '+998 99 710 22 45', trailer: 'Dune: 2-Qism', time: '9 daqiqa avval', text: "4K HDR sifati va o'zbekcha tarjimasi uchun rahmat! 2-faslni ham kutamiz.", risk: 'Toza', status: 'Tasdiqlangan' },
        { id: 'cm-3', user: 'Anonim_99', phone: '+998 93 114 00 77', trailer: 'Interstellar', time: '14 daqiqa avval', text: 'Bepul kazino saytiga kiring >>> http://spam-link.example', risk: 'Spam', status: 'Shikoyat qilingan' },
        { id: 'cm-4', user: 'Sardor A.', phone: '+998 91 552 30 18', trailer: 'Blade Runner 2049', time: '22 daqiqa avval', text: 'Tashkent CDN juda tez ishlayapti, umuman qotmasdan ochdi.', risk: 'Toza', status: 'Kutilmoqda' },
        { id: 'cm-5', user: 'Dilshod R.', phone: '+998 97 801 44 12', trailer: 'Gladiator II', time: '35 daqiqa avval', text: 'Oxirida kim g‘olib bo‘lishini aytib qo‘yaymi? Spoiler...', risk: 'Tekshiruv kerak', status: 'Kutilmoqda' },
      ],
      plans: [
        { id: 'pl-1', name: 'Oylik VIP', priceUzs: 29000, period: '30 kun', maxDevices: 2, features: ['4K HDR + Dolby 5.1', '6-ovozli AI dublyaj', 'Oflayn yuklab olish'], subscribers: 5120, active: true },
        { id: 'pl-2', name: '3 Oylik PRO', priceUzs: 75000, period: '90 kun', maxDevices: 3, features: ['4K HDR + IMAX', 'Reklamasiz tomosha', '14% chegirma'], subscribers: 2340, active: true },
        { id: 'pl-3', name: 'Oilaviy 4K', priceUzs: 49000, period: '30 kun', maxDevices: 4, features: ['4 ta qurilma bir vaqtda', 'Bolalar profili + PIN', 'Smart TV & Mobil'], subscribers: 1212, active: true },
        { id: 'pl-4', name: 'Yillik Kinoman', priceUzs: 249000, period: '365 kun', maxDevices: 4, features: ['Barcha premyeralar', 'Eng yuqori ustuvorlik', '28% tejash'], subscribers: 740, active: true },
      ],
      promoCodes: [
        { id: 'pr-1', code: 'KINOMEDIA30', discountLabel: '30% chegirma', used: 342, limit: 500, expiresAt: '2026-12-31', active: true },
        { id: 'pr-2', code: 'VIP7KUN', discountLabel: '7 kun bepul VIP', used: 814, limit: 1000, expiresAt: '2026-12-25', active: true },
        { id: 'pr-3', code: 'YANGI2027', discountLabel: '50% birinchi oy', used: 129, limit: 300, expiresAt: '2027-01-15', active: true },
        { id: 'pr-4', code: 'TESTVIP', discountLabel: '100% test', used: 50, limit: 50, expiresAt: '2026-11-01', active: false },
      ],
      txFilter: 'Barchasi',
      transactions: [
        { id: 'TX-90841', user: '+998 90 123 45 67', plan: 'Oylik VIP', amount: 29000, provider: 'Click', time: '18:30', status: 'Muvaffaqiyatli' },
        { id: 'TX-90840', user: '+998 99 884 12 09', plan: 'Yillik Kinoman', amount: 249000, provider: 'Payme', time: '18:24', status: 'Muvaffaqiyatli' },
        { id: 'TX-90839', user: '+998 93 402 77 15', plan: 'Oilaviy 4K', amount: 49000, provider: 'Click', time: '18:17', status: 'Muvaffaqiyatli' },
        { id: 'TX-90838', user: '+998 91 219 63 80', plan: '3 Oylik PRO', amount: 75000, provider: 'Payme', time: '18:05', status: 'Kutilmoqda' },
        { id: 'TX-90837', user: '+998 97 330 11 42', plan: 'Oylik VIP', amount: 29000, provider: 'Click', time: '17:51', status: 'Qaytarilgan' },
      ],
      antiSharing: {
        maxDevicesDefault: 2,
        autoTerminateSuspiciousIp: true,
      },
      userFilter: 'Barchasi',
      userQuery: '',
      users: [
        {
          id: 'u-1',
          name: 'Azizbek Mansurov',
          phone: '+998 90 123 45 67',
          tier: 'OBUNA',
          plan: 'Oilaviy 4K',
          maxDevices: 4,
          city: 'Toshkent',
          status: 'Faol',
          devices: [
            { id: 'dv-1', name: 'Samsung QLED TV 4K', os: 'Tizen TV', ip: '185.139.137.14', lastSeen: 'Hozir onlayn' },
            { id: 'dv-2', name: 'iPhone 15 Pro', os: 'iOS 18', ip: '185.139.137.14', lastSeen: '4 daqiqa avval' },
          ],
        },
        {
          id: 'u-2',
          name: 'Bekzod Karimov',
          phone: '+998 93 551 09 12',
          tier: 'OBUNA',
          plan: 'Oylik VIP',
          maxDevices: 2,
          city: 'Samarqand / Toshkent',
          status: 'Limit oshgan',
          devices: [
            { id: 'dv-3', name: 'Xiaomi 14 Ultra', os: 'HyperOS', ip: '84.54.78.21', lastSeen: 'Hozir onlayn' },
            { id: 'dv-4', name: 'LG OLED WebOS', os: 'WebOS', ip: '84.54.78.21', lastSeen: 'Hozir onlayn' },
            { id: 'dv-5', name: 'Samsung Galaxy S24', os: 'Android 15', ip: '213.230.91.44', lastSeen: '2 daqiqa avval' },
            { id: 'dv-6', name: 'Chrome Desktop', os: 'Windows 11', ip: '91.196.77.10', lastSeen: '7 daqiqa avval' },
          ],
        },
        {
          id: 'u-3',
          name: 'Malika Rustamova',
          phone: '+998 99 710 22 45',
          tier: 'OBUNA',
          plan: '3 Oylik PRO',
          maxDevices: 3,
          city: 'Buxoro',
          status: 'Faol',
          devices: [
            { id: 'dv-7', name: 'iPad Pro M4', os: 'iPadOS', ip: '195.158.14.90', lastSeen: '12 daqiqa avval' },
          ],
        },
        {
          id: 'u-4',
          name: 'Jamshid Aliyev',
          phone: '+998 91 445 19 88',
          tier: 'BEPUL',
          plan: 'Bepul tarif',
          maxDevices: 1,
          city: 'Andijon',
          status: 'Faol',
          devices: [
            { id: 'dv-8', name: 'Redmi Note 13 Pro', os: 'Android 14', ip: '89.236.210.55', lastSeen: '1 soat avval' },
          ],
        },
        {
          id: 'u-5',
          name: 'Rustam_PiracyCheck',
          phone: '+998 93 114 00 77',
          tier: 'BEPUL',
          plan: 'Bepul tarif',
          maxDevices: 1,
          city: 'Toshkent',
          status: 'Bloklangan',
          devices: [],
        },
      ],
      pushDraft: {
        audience: 'Barcha foydalanuvchilar (48,200)',
        title: 'Dune: 2-Qism — Yangi 6-Ovozli AI Dublyaj!',
        body: "O'zbek tilida mukammal Lip-Sync va 4K HDR sifatida hoziroq tomosha qiling.",
        movieId: 'kadr-dune2',
      },
      pushCampaigns: [
        {
          id: 'push-1',
          title: 'Gladiator II — 6 ovozli AI dublyaj chiqdi!',
          body: "4K HDR sifatida professional o'zbekcha dublyajni hoziroq tomosha qiling.",
          audience: 'Barcha foydalanuvchilar (48,200)',
          movieId: 'kadr-gladiator2',
          sentAt: 'Bugun, 14:20',
          delivered: 46840,
          openRate: '28.4%',
        },
        {
          id: 'push-2',
          title: 'VIP tarifga 30% chegirma — KINOMEDIA30',
          body: 'Click va Payme orqali 1 bosishda obuna bo‘ling.',
          audience: 'Bepul foydalanuvchilar (38,788)',
          movieId: 'kadr-dune2',
          sentAt: 'Kecha, 19:00',
          delivered: 37910,
          openRate: '19.7%',
        },
      ],
    };
  }

  global.KinoAdminData = {
    resolveArtUrl,
    ART_OPTIONS,
    REVENUE_SERIES,
    DUBBING_TEMPLATES,
    createDefaultState,
  };
})(window);
