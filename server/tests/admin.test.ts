import request from 'supertest';
import { app, server } from '../src/index';
import { resetAdminState } from '../src/routes/admin';

describe('KinoMedia Tv Enterprise Admin Studio API & Static Hosting', () => {
  beforeEach(() => {
    resetAdminState();
  });

  afterAll(done => {
    if (server.listening) {
      server.close(done);
    } else {
      done();
    }
  });

  it('serves the Admin Studio HTML shell at /admin with all 8 module labels', async () => {
    const res = await request(app).get('/admin/');
    expect(res.status).toBe(200);
    expect(res.text).toContain('KinoMedia');
    expect(res.text).toContain('ADMIN STUDIO');
    expect(res.text).toContain('Boshqaruv Markazi');
    expect(res.text).toContain('AI Dublyaj Studiyasi');
    expect(res.text).toContain('Encoding &amp; DRM Himoya');
    expect(res.text).toContain('Kinolar, Seriallar &amp; Vitrina');
    expect(res.text).toContain('Diagonal IMAX Bannerlar');
    expect(res.text).toContain('Reels Treylerlar &amp; Fikrlar');
    expect(res.text).toContain('Moliya, Tariflar &amp; Promokodlar');
    expect(res.text).toContain('Foydalanuvchilar &amp; Push');
  });

  it('returns initial admin studio state with KPIs, DRM flags, and catalog', async () => {
    const res = await request(app).get('/api/v1/admin/state');
    expect(res.status).toBe(200);
    expect(res.body.aiDubbedCount).toBe(148);
    expect(res.body.drm.signedTokenUrls).toBe(true);
    expect(res.body.drm.dynamicWatermark).toBe(true);
    expect(Array.isArray(res.body.catalog)).toBe(true);
    expect(res.body.catalog.length).toBeGreaterThanOrEqual(6);
  });

  it('publishes a 6-voice AI dubbed movie into catalog and increments dubbed count', async () => {
    const pub = await request(app)
      .post('/api/v1/admin/dubbing/publish')
      .send({ title: 'Avatar: Olov va Kul', tier: 'OBUNA', genre: 'Fantastika' });

    expect(pub.status).toBe(201);
    expect(pub.body.item.title).toBe('Avatar: Olov va Kul');
    expect(pub.body.item.aiDubbed).toBe(true);
    expect(pub.body.item.tier).toBe('OBUNA');
    expect(pub.body.aiDubbedCount).toBe(149);

    const stateRes = await request(app).get('/api/v1/admin/state');
    expect(stateRes.body.catalog[0].title).toBe('Avatar: Olov va Kul');
    expect(stateRes.body.auditLog[0].module).toBe('AI Dublyaj');
  });

  it('creates a catalog item and toggles BEPUL / OBUNA access tier', async () => {
    const created = await request(app)
      .post('/api/v1/admin/catalog')
      .send({
        title: 'Toshkent Tuni',
        type: 'series',
        year: 2026,
        genre: 'Drama',
        rating: 8.7,
        tier: 'BEPUL',
        aiDubbed: true,
        section: 'Yangi premyeralar',
      });

    expect(created.status).toBe(201);
    expect(created.body.item.tier).toBe('BEPUL');
    expect(created.body.item.seasons.length).toBe(1);

    const toggled = await request(app)
      .patch(`/api/v1/admin/catalog/${created.body.item.id}/tier`)
      .send({ tier: 'OBUNA' });

    expect(toggled.status).toBe(200);
    expect(toggled.body.item.tier).toBe('OBUNA');
  });

  it('updates DRM protection toggles and creates promocodes and push campaigns', async () => {
    const drmRes = await request(app)
      .patch('/api/v1/admin/drm')
      .send({ blockScreenRecord: false, tokenTtlMinutes: 60 });

    expect(drmRes.status).toBe(200);
    expect(drmRes.body.drm.blockScreenRecord).toBe(false);
    expect(drmRes.body.drm.tokenTtlMinutes).toBe(60);

    const promoRes = await request(app)
      .post('/api/v1/admin/promocodes')
      .send({ code: 'kino50', discountLabel: '50% chegirma', limit: 200 });

    expect(promoRes.status).toBe(201);
    expect(promoRes.body.promo.code).toBe('KINO50');

    const pushRes = await request(app)
      .post('/api/v1/admin/push')
      .send({
        title: 'Yangi premyera!',
        body: 'Hoziroq tomosha qiling.',
        audience: 'Barcha foydalanuvchilar (48,200)',
      });

    expect(pushRes.status).toBe(201);
    expect(pushRes.body.campaign.title).toBe('Yangi premyera!');
  });
});
