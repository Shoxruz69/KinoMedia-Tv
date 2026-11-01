import request from 'supertest';
import { app, server } from '../src/index';
import { store } from '../src/store';

describe('Kadr Mock Server Integration Tests', () => {
  let userToken: string;
  let userRefreshToken: string;

  afterAll((done) => {
    if (server.listening) {
      server.close(done);
    } else {
      done();
    }
  });

  beforeAll(async () => {
    // Perform phone login
    const phoneRes = await request(app)
      .post('/api/v1/auth/phone')
      .send({ phone: '+998901234567' });
    expect(phoneRes.status).toBe(200);

    const verifyRes = await request(app)
      .post('/api/v1/auth/verify')
      .send({ phone: '+998901234567', code: '123456' });
    expect(verifyRes.status).toBe(200);
    expect(verifyRes.body.accessToken).toBeDefined();
    expect(verifyRes.body.refreshToken).toBeDefined();

    userToken = verifyRes.body.accessToken;
    userRefreshToken = verifyRes.body.refreshToken;
    expect(verifyRes.body.user.id).toBeDefined();
  });

  describe('Auth Routes', () => {
    it('logs in as guest instantly without OTP', async () => {
      const res = await request(app).post('/api/v1/auth/guest');
      expect(res.status).toBe(200);
      expect(res.body.accessToken).toBeDefined();
      expect(res.body.refreshToken).toBeDefined();
      expect(res.body.user).toBeDefined();
      expect(res.body.profiles.length).toBeGreaterThan(0);
    });

    it('rejects invalid OTP code', async () => {
      const res = await request(app)
        .post('/api/v1/auth/verify')
        .send({ phone: '+998901234567', code: '000000' });
      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('INVALID_CODE');
    });

    it('refreshes token successfully and rotates refresh token', async () => {
      const res = await request(app)
        .post('/api/v1/auth/refresh')
        .send({ refreshToken: userRefreshToken });
      expect(res.status).toBe(200);
      expect(res.body.accessToken).toBeDefined();
      expect(res.body.refreshToken).toBeDefined();
      userToken = res.body.accessToken;
      userRefreshToken = res.body.refreshToken;
    });

    it('returns 401 for expired/invalid refresh token', async () => {
      const res = await request(app)
        .post('/api/v1/auth/refresh')
        .send({ refreshToken: 'invalid-nonexistent-token' });
      expect(res.status).toBe(401);
      expect(res.body.error.code).toBe('INVALID_REFRESH_TOKEN');
    });

    it('handles Telegram login flow with dev confirmation', async () => {
      const startRes = await request(app).post('/api/v1/auth/telegram/start');
      expect(startRes.status).toBe(200);
      const { token, botUrl } = startRes.body;
      expect(botUrl).toContain(token);

      // Initially pending
      const pendingRes = await request(app).get(`/api/v1/auth/telegram/status/${token}`);
      expect(pendingRes.status).toBe(200);
      expect(pendingRes.body.status).toBe('pending');

      // Dev confirms
      const confirmRes = await request(app).post(`/api/v1/dev/telegram/confirm/${token}`);
      expect(confirmRes.status).toBe(200);

      // Status should now be confirmed with tokens
      const confirmedRes = await request(app).get(`/api/v1/auth/telegram/status/${token}`);
      expect(confirmedRes.status).toBe(200);
      expect(confirmedRes.body.status).toBe('confirmed');
      expect(confirmedRes.body.accessToken).toBeDefined();
    });
  });

  describe('Profiles Routes', () => {
    it('lists profiles for authenticated user', async () => {
      const res = await request(app)
        .get('/api/v1/profiles')
        .set('Authorization', `Bearer ${userToken}`);
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body.profiles)).toBe(true);
      expect(res.body.profiles.length).toBeGreaterThan(0);
    });

    it('creates a new profile', async () => {
      const res = await request(app)
        .post('/api/v1/profiles')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          name: 'Bolalarim',
          avatar: 'preset-kids',
          isKids: true,
          maxAge: 10,
        });
      expect(res.status).toBe(201);
      expect(res.body.profile.name).toBe('Bolalarim');
      expect(res.body.profile.isKids).toBe(true);
    });
  });

  describe('Catalog & Movie Routes', () => {
    it('returns home rails', async () => {
      const res = await request(app)
        .get('/api/v1/home')
        .set('Authorization', `Bearer ${userToken}`);
      expect(res.status).toBe(200);
      expect(res.body.trending).toBeDefined();
      expect(res.body.newReleases).toBeDefined();
      expect(res.body.topRated).toBeDefined();
      expect(res.body.kids).toBeDefined();
      expect(res.body.moods).toBeDefined();
    });

    it('filters catalog for kids mode', async () => {
      const res = await request(app).get('/api/v1/movies?maxAge=12');
      expect(res.status).toBe(200);
      for (const m of res.body.movies) {
        const age = parseInt(m.ageRating.replace('+', ''), 10) || 0;
        expect(age).toBeLessThanOrEqual(12);
      }
    });

    it('returns movie details by ID', async () => {
      const res = await request(app).get('/api/v1/movies/kadr-1');
      expect(res.status).toBe(200);
      expect(res.body.movie.title).toBe('Abdullajon');
    });

    it('returns 402 for premium content when unentitled and access checked', async () => {
      // Create non-premium user
      const unentitledUser = store.getOrCreateUserByPhone('+998990001122');
      unentitledUser.isPremium = false;
      const verifyRes = await request(app)
        .post('/api/v1/auth/verify')
        .send({ phone: '+998990001122', code: '123456' });
      const freeToken = verifyRes.body.accessToken;

      const res = await request(app)
        .get('/api/v1/movies/kadr-3?checkAccess=true')
        .set('Authorization', `Bearer ${freeToken}`);
      expect(res.status).toBe(402);
      expect(res.body.error.code).toBe('PAYMENT_REQUIRED');
    });

    it('searches movies by query and filters', async () => {
      const res = await request(app).get('/api/v1/search?q=Abdulla');
      expect(res.status).toBe(200);
      expect(res.body.results.length).toBeGreaterThan(0);
      expect(res.body.results[0].title).toContain('Abdullajon');
    });

    it('serves dynamic WebVTT subtitles', async () => {
      const res = await request(app).get('/api/v1/movies/kadr-1/subtitles/uz.vtt');
      expect(res.status).toBe(200);
      expect(res.headers['content-type']).toContain('text/vtt');
      expect(res.text).toContain('WEBVTT');
    });
  });

  describe('User Progress, Watchlist & Favorites', () => {
    it('manages watchlist items', async () => {
      // Add
      const addRes = await request(app)
        .post('/api/v1/me/list/kadr-4')
        .set('Authorization', `Bearer ${userToken}`);
      expect(addRes.status).toBe(200);

      // List
      const listRes = await request(app)
        .get('/api/v1/me/list')
        .set('Authorization', `Bearer ${userToken}`);
      expect(listRes.status).toBe(200);
      expect(listRes.body.list.some((m: any) => m.id === 'kadr-4')).toBe(true);

      // Remove
      const delRes = await request(app)
        .delete('/api/v1/me/list/kadr-4')
        .set('Authorization', `Bearer ${userToken}`);
      expect(delRes.status).toBe(200);
    });

    it('saves and retrieves watch progress', async () => {
      const putRes = await request(app)
        .put('/api/v1/me/progress/kadr-5')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ positionSec: 1200, durationSec: 5400 });
      expect(putRes.status).toBe(200);

      const getRes = await request(app)
        .get('/api/v1/me/progress/kadr-5')
        .set('Authorization', `Bearer ${userToken}`);
      expect(getRes.status).toBe(200);
      expect(getRes.body.progress.positionSec).toBe(1200);
    });
  });

  describe('Picker Route', () => {
    it('scores and returns best movie + 2 alternatives', async () => {
      const res = await request(app)
        .post('/api/v1/pick')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          time: 'under_1h',
          mood: 'comedy',
          company: 'family',
        });
      expect(res.status).toBe(200);
      expect(res.body.best).toBeDefined();
      expect(Array.isArray(res.body.alternatives)).toBe(true);
      expect(res.body.alternatives.length).toBeLessThanOrEqual(2);
    });
  });

  describe('Watch Party & Movie Night Routes', () => {
    let partyCode: string;
    let nightCode: string;

    it('creates watch party room with 6-char code', async () => {
      const res = await request(app)
        .post('/api/v1/party')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ movieId: 'kadr-1' });
      expect(res.status).toBe(201);
      expect(res.body.room.code).toHaveLength(6);
      partyCode = res.body.room.code;
    });

    it('fetches watch party details by code', async () => {
      const res = await request(app).get(`/api/v1/party/${partyCode}`);
      expect(res.status).toBe(200);
      expect(res.body.room.movieId).toBe('kadr-1');
    });

    it('creates movie night and handles voting with tally', async () => {
      const createRes = await request(app)
        .post('/api/v1/nights')
        .set('Authorization', `Bearer ${userToken}`);
      expect(createRes.status).toBe(201);
      nightCode = createRes.body.night.code;
      expect(createRes.body.night.proposals.length).toBe(3);

      // Vote for candidate
      const targetMovieId = createRes.body.night.proposals[0].movieId;
      const voteRes = await request(app)
        .post(`/api/v1/nights/${nightCode}/vote`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ movieId: targetMovieId });
      expect(voteRes.status).toBe(200);
      expect(voteRes.body.tally.voteCounts[targetMovieId]).toBe(1);
      expect(voteRes.body.tally.winnerMovieId).toBe(targetMovieId);
    });
  });

  describe('Billing Routes', () => {
    it('returns available subscription plans', async () => {
      const res = await request(app).get('/api/v1/plans');
      expect(res.status).toBe(200);
      expect(res.body.plans.length).toBe(3);
    });

    it('initiates checkout with Click and produces mock checkoutUrl', async () => {
      const res = await request(app)
        .post('/api/v1/billing/checkout')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ planId: 'monthly', provider: 'click' });
      expect(res.status).toBe(200);
      expect(res.body.checkoutUrl).toBeDefined();
      expect(res.body.paymentId).toBeDefined();

      // Check status
      const statusRes = await request(app).get(`/api/v1/billing/status/${res.body.paymentId}`);
      expect(statusRes.status).toBe(200);
      expect(statusRes.body.payment.status).toBe('pending');
    });
  });
});
