import { Request, Response, NextFunction } from 'express';

export function onlyAdmin(req: Request, res: Response, next: NextFunction) {
  if (req.auth?.role === 'admin') return next();
  return res.status(403).json({ message: 'Forbidden (admin only)' });
}

export function selfOrAdmin(req: Request, res: Response, next: NextFunction) {
  const paramId = Number(req.params.id);
  if (!Number.isInteger(paramId)) return res.status(400).json({ message: 'Invalid id' });

  if (req.auth?.role === 'admin' || req.auth?.userId === paramId) return next();
  return res.status(403).json({ message: 'Forbidden (self or admin)' });
}
