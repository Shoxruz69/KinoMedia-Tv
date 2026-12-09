import { Router, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { store, User } from '../store';
import { getJwtSecret } from '../config/security';

export const authRouter = Router();

const JWT_SECRET = getJwtSecret();
const ACCESS_EXPIRES_IN = '15m';

// Rate limiting in-memory map: IP -> timestamps
const rateLimitMap = new Map<string, number[]>();
function checkRateLimit(ip: string, limit: number = 10, windowMs: number = 60000): boolean {
  const now = Date.now();
  const timestamps = (rateLimitMap.get(ip) || []).filter(t => now - t < windowMs);
  if (timestamps.length >= limit) return false;
  timestamps.push(now);
  rateLimitMap.set(ip, timestamps);
  return true;
}

export function generateTokens(user: User) {
  const accessToken = jwt.sign(
    { userId: user.id, phone: user.phone, isPremium: user.isPremium },
    JWT_SECRET,
    { expiresIn: ACCESS_EXPIRES_IN }
  );
  const refreshToken = crypto.randomBytes(40).toString('hex');
  store.refreshTokens.set(refreshToken, user.id);
  return { accessToken, refreshToken };
}

// POST /auth/phone
authRouter.post('/auth/phone', (req: Request, res: Response) => {
  const ip = req.ip || 'unknown';
  if (!checkRateLimit(ip, 5, 60000)) {
    return res.status(429).json({
      error: { code: 'RATE_LIMIT_EXCEEDED', message: 'Iltimos, bir daqiqadan so‘ng qayta urining' },
    });
  }

  const { phone } = req.body;
  if (!phone || typeof phone !== 'string' || phone.trim().length < 9) {
    return res.status(400).json({
      error: { code: 'INVALID_PHONE', message: "Noto'g'ri telefon raqam kiritildi" },
    });
  }

  // Mock code is always 123456
  return res.json({
    success: true,
    message: 'Tasdiqlash kodi yuborildi',
    debugCode: '123456',
  });
});

// POST /auth/verify
authRouter.post('/auth/verify', (req: Request, res: Response) => {
  const { phone, code } = req.body;
  if (!phone || !code) {
    return res.status(400).json({
      error: { code: 'MISSING_FIELDS', message: "Telefon va kod kiritilishi shart" },
    });
  }

  if (code !== '123456') {
    return res.status(400).json({
      error: { code: 'INVALID_CODE', message: "Kiritilgan kod noto'g'ri. Qayta urinib ko'ring." },
    });
  }

  const user = store.getOrCreateUserByPhone(phone);
  const tokens = generateTokens(user);
  const profiles = store.profiles.get(user.id) || [];

  return res.json({
    user,
    profiles,
    ...tokens,
  });
});

// POST /auth/guest (Instant guest test login)
authRouter.post('/auth/guest', (_req: Request, res: Response) => {
  const user = store.getOrCreateUserByPhone('+998901234567');
  const tokens = generateTokens(user);
  const profiles = store.profiles.get(user.id) || [];

  return res.json({
    user,
    profiles,
    ...tokens,
  });
});

// POST /auth/refresh
authRouter.post('/auth/refresh', (req: Request, res: Response) => {
  const { refreshToken } = req.body;
  if (!refreshToken || typeof refreshToken !== 'string') {
    return res.status(400).json({
      error: { code: 'MISSING_REFRESH_TOKEN', message: 'Refresh token kiritilmadi' },
    });
  }

  const userId = store.refreshTokens.get(refreshToken);
  if (!userId) {
    return res.status(401).json({
      error: { code: 'INVALID_REFRESH_TOKEN', message: 'Token eskirgan yoki yaroqsiz' },
    });
  }

  const user = store.users.get(userId);
  if (!user) {
    return res.status(401).json({
      error: { code: 'USER_NOT_FOUND', message: 'Foydalanuvchi topilmadi' },
    });
  }

  // Rotate refresh token
  store.refreshTokens.delete(refreshToken);
  const tokens = generateTokens(user);

  return res.json(tokens);
});

// POST /auth/logout
authRouter.post('/auth/logout', (req: Request, res: Response) => {
  const { refreshToken } = req.body;
  if (refreshToken) {
    store.refreshTokens.delete(refreshToken);
  }
  return res.json({ success: true });
});

// POST /auth/telegram/start
authRouter.post('/auth/telegram/start', (req: Request, res: Response) => {
  const token = crypto.randomBytes(24).toString('hex');
  const tempUser: User = {
    id: `user-tg-${Date.now()}`,
    isPremium: false,
  };
  store.users.set(tempUser.id, tempUser);
  store.profiles.set(tempUser.id, [
    {
      id: `prof-${Date.now()}`,
      userId: tempUser.id,
      name: 'Telegram Foydalanuvchi',
      avatar: 'preset-1',
      isKids: false,
      maxAge: 18,
    },
  ]);

  store.telegramTokens.set(token, {
    token,
    confirmed: false,
    userId: tempUser.id,
    createdAt: Date.now(),
  });

  return res.json({
    token,
    botUrl: `https://t.me/kadr_auth_bot?start=${token}`,
  });
});

// GET /auth/telegram/status/:token
authRouter.get('/auth/telegram/status/:token', (req: Request, res: Response) => {
  const token = req.params.token as string;
  if (!token) {
    return res.status(400).json({
      error: { code: 'INVALID_TOKEN', message: 'Token kiritilmadi' },
    });
  }
  const entry = store.telegramTokens.get(token);
  if (!entry) {
    return res.status(404).json({
      error: { code: 'TOKEN_NOT_FOUND', message: 'Telegram sessiyasi topilmadi' },
    });
  }

  if (!entry.confirmed) {
    return res.json({ status: 'pending' });
  }

  const user = store.users.get(entry.userId);
  if (!user) {
    return res.status(500).json({
      error: { code: 'USER_NOT_FOUND', message: 'Foydalanuvchi topilmadi' },
    });
  }

  const tokens = generateTokens(user);
  const profiles = store.profiles.get(user.id) || [];

  return res.json({
    status: 'confirmed',
    user,
    profiles,
    ...tokens,
  });
});

// POST /dev/telegram/confirm/:token (simulates bot confirmation)
authRouter.post('/dev/telegram/confirm/:token', (req: Request, res: Response) => {
  const token = req.params.token as string;
  if (!token) {
    return res.status(400).json({
      error: { code: 'INVALID_TOKEN', message: 'Token kiritilmadi' },
    });
  }
  const entry = store.telegramTokens.get(token);
  if (!entry) {
    return res.status(404).json({
      error: { code: 'TOKEN_NOT_FOUND', message: 'Token topilmadi' },
    });
  }

  entry.confirmed = true;
  return res.json({ success: true, message: 'Telegram avtorizatsiyasi muvaffaqiyatli tasdiqlandi' });
});
