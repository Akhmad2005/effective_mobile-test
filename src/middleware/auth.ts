import { Request, Response, NextFunction } from 'express';
import jwt, { JwtPayload } from 'jsonwebtoken';

const HEADER_PREFIX = 'Bearer ';

type DecodedJwt = string | JwtPayload;

interface AuthPayloadLike {
  sub: string | number;
  role: 'admin' | 'user';
  isActive: boolean;
  // допускаем любые дополнительные поля
  [k: string]: unknown;
}

function isAuthPayload(obj: unknown): obj is AuthPayloadLike {
  if (!obj || typeof obj !== 'object') return false;
  const anyObj = obj as Record<string, unknown>;
  const sub = anyObj.sub;
  const role = anyObj.role;
  const isActive = anyObj.isActive;
  const validSub = typeof sub === 'number' || (typeof sub === 'string' && sub.trim() !== '');
  return validSub && (role === 'admin' || role === 'user') && typeof isActive === 'boolean';
}

export function authGuard(req: Request, res: Response, next: NextFunction) {
  const auth = req.header('Authorization');
  if (!auth || !auth.startsWith(HEADER_PREFIX)) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  const token = auth.substring(HEADER_PREFIX.length);
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET as string) as DecodedJwt;

    if (typeof decoded === 'string') {
      return res.status(401).json({ message: 'Invalid token payload' });
    }

    if (!isAuthPayload(decoded)) {
      return res.status(401).json({ message: 'Invalid token payload structure' });
    }

    // привести sub к number (если он был строкой)
    const rawSub = decoded.sub;
    const userId = typeof rawSub === 'number' ? rawSub : Number(rawSub);

    if (!Number.isFinite(userId) || userId <= 0) {
      return res.status(401).json({ message: 'Invalid token subject (sub)' });
    }

    req.auth = {
      userId,
      role: decoded.role,
      isActive: decoded.isActive,
    };

    if (!req.auth.isActive) {
      return res.status(403).json({ message: 'User is blocked' });
    }

    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid token' });
  }
}
