import { Router } from 'express';

export interface AdminCatalogItem {
  id: string;
  title: string;
  type: 'movie' | 'series';
  year: number;
  genre: string;
  rating: number;
  tier: 'BEPUL' | 'OBUNA';
  aiDubbed: boolean;
  section: string;
  poster: string;
  seasons?: Array<{
    seasonNumber: number;
    episodes: Array<{
      id: string;
      number: number;
      title: string;
      duration: string;
      tier: 'BEPUL' | 'OBUNA';
    }>;
  }>;
}

export interface AdminAuditEntry {
  id: string;
  time: string;
  actor: string;
  module: string;
  action: string;
  severity: 'info' | 'success' | 'warning' | 'danger';
}

export interface AdminDrmSettings {
  signedTokenUrls: boolean;
  dynamicWatermark: boolean;
  blockScreenRecord: boolean;
  geoRestrictionCis: boolean;
  tokenTtlMinutes: number;
}

export interface AdminPromoCode {
  id: string;
  code: string;
  discountLabel: string;
  used: number;
  limit: number;
  expiresAt: string;
  active: boolean;
}

export interface AdminPushCampaign {
  id: string;
  title: string;
  body: string;
  audience: string;
  movieId: string;
  sentAt: string;
  delivered: number;
  openRate: string;
}

interface AdminStudioState {
  aiDubbedCount: number;
  drm: AdminDrmSettings;
  catalog: AdminCatalogItem[];
  promoCodes: AdminPromoCode[];
  pushCampaigns: AdminPushCampaign[];
  auditLog: AdminAuditEntry[];
}

function nowUzTime(): string {
  const d = new Date();
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  const ss = String(d.getSeconds()).padStart(2, '0');
  return `${hh}:${mm}:${ss}`;
}

export function createInitialAdminState(): AdminStudioState {
  return {
    aiDubbedCount: 148,
    drm: {
      signedTokenUrls: true,
      dynamicWatermark: true,
      blockScreenRecord: true,
      geoRestrictionCis: true,
      tokenTtlMinutes: 30,
    },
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
              { id: 'mx-1', number: 1, title: '1-Qism (Uyg‘onish)', duration: '42:00', tier: 'BEPUL' },
              { id: 'mx-2', number: 2, title: '2-Qism (Kodni buzish)', duration: '44:15', tier: 'OBUNA' },
            ],
          },
        ],
      },
    ],
    promoCodes: [
      { id: 'pr-1', code: 'KINOMEDIA30', discountLabel: '30% chegirma', used: 342, limit: 500, expiresAt: '2026-12-31', active: true },
      { id: 'pr-2', code: 'VIP7KUN', discountLabel: '7 kun bepul VIP', used: 814, limit: 1000, expiresAt: '2026-12-25', active: true },
      { id: 'pr-3', code: 'YANGI2027', discountLabel: '50% birinchi oy', used: 129, limit: 300, expiresAt: '2027-01-15', active: true },
      { id: 'pr-4', code: 'TESTVIP', discountLabel: '100% test', used: 50, limit: 50, expiresAt: '2026-11-01', active: false },
    ],
    pushCampaigns: [
      {
        id: 'push-1',
        title: 'Gladiator II — 6 ovozli AI dublyaj chiqdi!',
        body: '4K HDR sifatida professional o‘zbekcha dublyajni hoziroq tomosha qiling.',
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
    auditLog: [
      { id: 'au-1', time: '18:28:12', actor: 'AI Dublyaj Engine', module: 'AI Dublyaj', action: 'Gladiator II — 6 ovozli Lip-Sync mastering 100% yakunlandi', severity: 'success' },
      { id: 'au-2', time: '18:15:40', actor: 'Shoxruz (Super Admin)', module: 'DRM Himoya', action: 'Signed Token URLs + Dinamik Watermark faollashtirildi', severity: 'info' },
      { id: 'au-3', time: '17:52:09', actor: 'Payme Webhook', module: 'Moliya', action: '42 ta yangi VIP obuna to‘lovi tasdiqlandi (+1,218,000 UZS)', severity: 'success' },
      { id: 'au-4', time: '17:34:51', actor: 'Anti-Sharing Guard', module: 'Foydalanuvchilar', action: '+998 93 551 09 12 hisobida 4/2 qurilma aniqlandi — ogohlantirildi', severity: 'warning' },
    ],
  };
}

let adminState: AdminStudioState = createInitialAdminState();

export function resetAdminState(): void {
  adminState = createInitialAdminState();
}

function appendAudit(actor: string, module: string, action: string, severity: AdminAuditEntry['severity'] = 'info'): void {
  adminState.auditLog.unshift({
    id: `au-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    time: nowUzTime(),
    actor,
    module,
    action,
    severity,
  });
  if (adminState.auditLog.length > 40) {
    adminState.auditLog = adminState.auditLog.slice(0, 40);
  }
}

export const adminRouter = Router();

// GET /api/v1/admin/state
adminRouter.get('/admin/state', (_req, res) => {
  res.json(adminState);
});

// POST /api/v1/admin/dubbing/publish
adminRouter.post('/admin/dubbing/publish', (req, res) => {
  const { title, tier, genre, poster } = req.body as {
    title?: string;
    tier?: 'BEPUL' | 'OBUNA';
    genre?: string;
    poster?: string;
  };
  const cleanTitle = (title || '').trim();
  if (!cleanTitle) {
    res.status(400).json({ error: { code: 'INVALID_TITLE', message: 'Film nomi kiritilishi shart' } });
    return;
  }
  const normalizedTier: 'BEPUL' | 'OBUNA' = tier === 'BEPUL' ? 'BEPUL' : 'OBUNA';
  const existing = adminState.catalog.find(
    item => item.title.toLowerCase() === cleanTitle.toLowerCase()
  );

  let savedItem: AdminCatalogItem;
  if (existing) {
    existing.aiDubbed = true;
    existing.tier = normalizedTier;
    savedItem = existing;
  } else {
    savedItem = {
      id: `kadr-ai-${Date.now()}`,
      title: cleanTitle,
      type: 'movie',
      year: new Date().getFullYear(),
      genre: genre?.trim() || 'Fantastika, Drama',
      rating: 8.9,
      tier: normalizedTier,
      aiDubbed: true,
      section: 'Yangi premyeralar',
      poster: poster || 'wallpaper-dune.jpg',
    };
    adminState.catalog.unshift(savedItem);
  }

  adminState.aiDubbedCount += 1;
  appendAudit(
    'Shoxruz (Super Admin)',
    'AI Dublyaj',
    `"${savedItem.title}" 6-ovozli AI dublyaj bilan katalogga (${normalizedTier}) joylandi`,
    'success'
  );

  res.status(201).json({
    item: savedItem,
    aiDubbedCount: adminState.aiDubbedCount,
  });
});

// POST /api/v1/admin/catalog
adminRouter.post('/admin/catalog', (req, res) => {
  const { title, type, year, genre, rating, tier, section, aiDubbed, poster } = req.body as Partial<AdminCatalogItem>;
  const cleanTitle = (title || '').trim();
  if (!cleanTitle) {
    res.status(400).json({ error: { code: 'INVALID_TITLE', message: 'Kino yoki serial nomi majburiy' } });
    return;
  }
  const created: AdminCatalogItem = {
    id: `kadr-cat-${Date.now()}`,
    title: cleanTitle,
    type: type === 'series' ? 'series' : 'movie',
    year: Number(year) || 2025,
    genre: genre?.trim() || 'Drama',
    rating: Number(rating) || 8.5,
    tier: tier === 'BEPUL' ? 'BEPUL' : 'OBUNA',
    aiDubbed: Boolean(aiDubbed),
    section: section || 'Yangi premyeralar',
    poster: poster || 'poster-gladiator2.jpg',
    seasons:
      type === 'series'
        ? [
            {
              seasonNumber: 1,
              episodes: [
                { id: `ep-${Date.now()}`, number: 1, title: '1-Qism (Boshlanish)', duration: '45:00', tier: 'BEPUL' },
              ],
            },
          ]
        : undefined,
  };
  adminState.catalog.unshift(created);
  appendAudit('Shoxruz (Super Admin)', 'Katalog', `Yangi kontent qo‘shildi: "${created.title}" (${created.tier})`, 'success');
  res.status(201).json({ item: created });
});

// PATCH /api/v1/admin/catalog/:id/tier
adminRouter.patch('/admin/catalog/:id/tier', (req, res) => {
  const item = adminState.catalog.find(m => m.id === req.params.id);
  if (!item) {
    res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Kontent topilmadi' } });
    return;
  }
  const nextTier = req.body?.tier === 'BEPUL' ? 'BEPUL' : req.body?.tier === 'OBUNA' ? 'OBUNA' : item.tier === 'OBUNA' ? 'BEPUL' : 'OBUNA';
  item.tier = nextTier;
  appendAudit('Shoxruz (Super Admin)', 'Katalog', `"${item.title}" tarifi ${nextTier} holatiga o‘zgartirildi`, 'info');
  res.json({ item });
});

// PATCH /api/v1/admin/drm
adminRouter.patch('/admin/drm', (req, res) => {
  const patch = req.body as Partial<AdminDrmSettings>;
  adminState.drm = {
    ...adminState.drm,
    ...(typeof patch.signedTokenUrls === 'boolean' ? { signedTokenUrls: patch.signedTokenUrls } : {}),
    ...(typeof patch.dynamicWatermark === 'boolean' ? { dynamicWatermark: patch.dynamicWatermark } : {}),
    ...(typeof patch.blockScreenRecord === 'boolean' ? { blockScreenRecord: patch.blockScreenRecord } : {}),
    ...(typeof patch.geoRestrictionCis === 'boolean' ? { geoRestrictionCis: patch.geoRestrictionCis } : {}),
    ...(typeof patch.tokenTtlMinutes === 'number' ? { tokenTtlMinutes: patch.tokenTtlMinutes } : {}),
  };
  appendAudit('Shoxruz (Super Admin)', 'DRM Himoya', 'Anti-piracy va DRM himoya sozlamalari yangilandi', 'info');
  res.json({ drm: adminState.drm });
});

// POST /api/v1/admin/promocodes
adminRouter.post('/admin/promocodes', (req, res) => {
  const { code, discountLabel, limit, expiresAt } = req.body as Partial<AdminPromoCode>;
  const cleanCode = (code || '').trim().toUpperCase();
  if (!cleanCode) {
    res.status(400).json({ error: { code: 'INVALID_CODE', message: 'Promokod kiritilishi shart' } });
    return;
  }
  const promo: AdminPromoCode = {
    id: `pr-${Date.now()}`,
    code: cleanCode,
    discountLabel: discountLabel?.trim() || '20% chegirma',
    used: 0,
    limit: Math.max(1, Number(limit) || 250),
    expiresAt: expiresAt || '2026-12-31',
    active: true,
  };
  adminState.promoCodes.unshift(promo);
  appendAudit('Shoxruz (Super Admin)', 'Moliya', `Yangi promokod yaratildi: ${promo.code} (${promo.discountLabel})`, 'success');
  res.status(201).json({ promo });
});

// POST /api/v1/admin/push
adminRouter.post('/admin/push', (req, res) => {
  const { title, body, audience, movieId } = req.body as Partial<AdminPushCampaign>;
  const cleanTitle = (title || '').trim();
  const cleanBody = (body || '').trim();
  if (!cleanTitle || !cleanBody) {
    res.status(400).json({ error: { code: 'INVALID_PUSH', message: 'Sarlavha va matn majburiy' } });
    return;
  }
  const campaign: AdminPushCampaign = {
    id: `push-${Date.now()}`,
    title: cleanTitle,
    body: cleanBody,
    audience: audience || 'Barcha foydalanuvchilar (48,200)',
    movieId: movieId || 'kadr-gladiator2',
    sentAt: `Hozir (${nowUzTime()})`,
    delivered: 46950,
    openRate: 'Kuzatilmoqda...',
  };
  adminState.pushCampaigns.unshift(campaign);
  appendAudit('Shoxruz (Super Admin)', 'Push Markazi', `Push xabarnoma yuborildi: "${campaign.title}"`, 'info');
  res.status(201).json({ campaign });
});
