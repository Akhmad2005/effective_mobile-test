import { Router } from 'express';
import { authGuard } from '../middleware/auth';
import { onlyAdmin, selfOrAdmin } from '../middleware/permissions';
import { db } from '../db/client';
import { users } from '../db/schema';
import { eq, desc } from 'drizzle-orm';

const router = Router();

function toPublic(u: any) {
  const { passwordHash, ...safe } = u;
  return safe;
}

/**
 * 3) Получение пользователя по ID — сам пользователь или админ
 */
router.get('/:id', authGuard, selfOrAdmin, async (req, res) => {
  const id = Number(req.params.id);
  const u = await db.select().from(users).where(eq(users.id, id)).get();
  if (!u) return res.status(404).json({ message: 'User not found' });
  return res.json(toPublic(u));
});

/**
 * 4) Список пользователей — только для админа, с пагинацией
 */
router.get('/', authGuard, onlyAdmin, async (req, res) => {
  const limit = Math.min(Number(req.query.limit ?? 20), 100);
  const offset = Number(req.query.offset ?? 0);

  const rows = await db.select().from(users).orderBy(desc(users.id)).limit(limit).offset(offset).all();
  return res.json(rows.map(toPublic));
});

/**
 * 5) Блокировка пользователя — сам себя или админ
 * Ставит isActive=false
 */
router.patch('/:id/block', authGuard, selfOrAdmin, async (req, res) => {
  const id = Number(req.params.id);
  const u = await db.select().from(users).where(eq(users.id, id)).get();
  if (!u) return res.status(404).json({ message: 'User not found' });
  if (!u.isActive) return res.status(409).json({ message: 'Already blocked' });

  const now = new Date().toISOString();
  await db.update(users).set({ isActive: false, updatedAt: now }).where(eq(users.id, id)).run();

  const updated = await db.select().from(users).where(eq(users.id, id)).get();
  return res.json(toPublic(updated));
});

export default router;
