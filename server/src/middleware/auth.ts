import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { store, User } from '../store';
import { getJwtSecret } from '../config/security';

const JWT_SECRET = getJwtSecret();

export interface AuthenticatedRequest extends Request {
  userId?: string;
  user?: User;
}

export function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      error: { code: 'UNAUTHORIZED', message: 'Tizimga kirish talab qilinadi' },
    });
  }

  const token = authHeader.split(' ')[1];
  if (!token) {
    return res.status(401).json({
      error: { code: 'UNAUTHORIZED', message: 'Token kiritilmadi' },
    });
  }

  try {
    const payload = jwt.verify(token, JWT_SECRET) as unknown as { userId: string };
    const user = store.users.get(payload.userId);
    if (!user) {
      return res.status(401).json({
        error: { code: 'USER_NOT_FOUND', message: 'Foydalanuvchi topilmadi' },
      });
    }
    req.userId = user.id;
    req.user = user;
    next();
  } catch {
    return res.status(401).json({
      error: { code: 'TOKEN_EXPIRED', message: 'Avtorizatsiya eskirgan, tokenni yangilang' },
    });
  }
}

export function optionalAuth(req: AuthenticatedRequest, _res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next();
  }

  const token = authHeader.split(' ')[1];
  if (!token) {
    return next();
  }

  try {
    const payload = jwt.verify(token, JWT_SECRET) as unknown as { userId: string };
    const user = store.users.get(payload.userId);
    if (user) {
      req.userId = user.id;
      req.user = user;
    }
  } catch {
    // Ignore invalid optional tokens
  }
  next();
}
