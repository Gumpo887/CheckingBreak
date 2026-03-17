import { promises as fs } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';

const { Pool } = pg;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const dataDir = path.join(rootDir, 'data');
const dataFile = path.join(dataDir, 'store.json');
const databaseUrl = process.env.DATABASE_URL;

async function resetFileStore() {
  await fs.mkdir(dataDir, { recursive: true });
  await fs.writeFile(
    dataFile,
    JSON.stringify(
      {
        attendees: [],
        breaks: [],
      },
      null,
      2
    )
  );

  console.log('Datos locales reiniciados en data/store.json');
}

async function resetDatabase() {
  const pool = new Pool({
    connectionString: databaseUrl,
    ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
  });

  try {
    await pool.query('BEGIN');
    await pool.query('TRUNCATE TABLE break_attendees, breaks, attendees RESTART IDENTITY CASCADE');
    await pool.query('COMMIT');
    console.log('Base de datos Postgres reiniciada sin asistentes ni historial');
  } catch (error) {
    await pool.query('ROLLBACK');
    throw error;
  } finally {
    await pool.end();
  }
}

if (databaseUrl) {
  await resetDatabase();
} else {
  await resetFileStore();
}
