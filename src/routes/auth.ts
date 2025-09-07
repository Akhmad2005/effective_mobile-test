import { Router } from 'express';
import { db } from '../db/client';
import { users } from '../db/schema';
import { eq } from 'drizzle-orm';
import { RegisterSchema, LoginSchema } from '../utils/validate';
import { hashPassword, verifyPassword } from '../utils/hash';
import jwt from 'jsonwebtoken';

const router = Router();

function toPublic(u: any) {
  const { passwordHash, ...safe } = u;
  return safe;
}

router.post('/register', async (req, res) => {
  const parsed = RegisterSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: 'Validation failed', issues: parsed.error.issues });

  const { fullName, birthDate, email, password } = parsed.data;

  const exists = await db.select().from(users).where(eq(users.email, email)).get();
  if (exists) return res.status(409).json({ message: 'Email already in use' });

  const passwordHash = await hashPassword(password);
  const now = new Date().toISOString();

  // создаём обычного пользователя (role=user, isActive=true)
  const inserted = await db.insert(users).values({
    fullName, birthDate, email, passwordHash,
    role: 'user', isActive: true, createdAt: now, updatedAt: now
  }).returning().get();

  const token = jwt.sign(
    { sub: inserted.id, role: inserted.role, isActive: inserted.isActive },
    process.env.JWT_SECRET as string,
    { expiresIn: '7d' }
  );

  return res.status(201).json({ token, user: toPublic(inserted) });
});

router.post('/login', async (req, res) => {
  const parsed = LoginSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: 'Validation failed', issues: parsed.error.issues });

  const { email, password } = parsed.data;
  const u = await db.select().from(users).where(eq(users.email, email)).get();
  if (!u) return res.status(401).json({ message: 'Invalid credentials' });

  if (!u.isActive) return res.status(403).json({ message: 'User is blocked' });

  const ok = await verifyPassword(password, u.passwordHash);
  if (!ok) return res.status(401).json({ message: 'Invalid credentials' });

  const token = jwt.sign(
    { sub: u.id, role: u.role, isActive: u.isActive },
    process.env.JWT_SECRET as string,
    { expiresIn: '7d' }
  );

  return res.json({ token, user: toPublic(u) });
});

export default router;
