import { sqlite } from './client';
import { db } from './client';
import { users } from './schema';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';

export function ensureTables() {
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      full_name TEXT NOT NULL,
      birth_date TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'user',
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);
}

export async function seedAdminIfNeeded() {
  const ADMIN_EMAIL = process.env.ADMIN_EMAIL;
  const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;

  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) return;

  const existing = await db.select().from(users).where(eq(users.email, ADMIN_EMAIL)).get();
  if (existing) return;

  const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 10);
  const now = new Date().toISOString();

  await db.insert(users).values({
    fullName: 'Administrator',
    birthDate: '1970-01-01',
    email: ADMIN_EMAIL,
    passwordHash,
    role: 'admin',
    isActive: true,
    createdAt: now,
    updatedAt: now
  });
}
