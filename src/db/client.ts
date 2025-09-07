import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import * as schema from './schema';

const sqlite = new Database('data.sqlite'); // файл создастся сам в корне
export const db = drizzle(sqlite, { schema });
export { sqlite };
