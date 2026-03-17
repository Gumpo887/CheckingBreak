import { randomUUID } from 'node:crypto';
import { promises as fs } from 'node:fs';
import { createServer } from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';

const { Pool } = pg;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataDir = path.join(__dirname, 'data');
const dataFile = path.join(dataDir, 'store.json');
const distDir = path.join(__dirname, 'dist');
const port = Number(process.env.PORT || 3001);
const databaseUrl = process.env.DATABASE_URL;
const adminResetKey = process.env.ADMIN_RESET_KEY;
const useDatabase = Boolean(databaseUrl);

const pool = useDatabase
  ? new Pool({
      connectionString: databaseUrl,
      ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
    })
  : null;

function createAttendee(name) {
  return {
    id: randomUUID(),
    name,
    avatar: getInitials(name),
    createdAt: new Date().toISOString(),
  };
}

function getInitials(name) {
  return name
    .trim()
    .split(/\s+/)
    .map((part) => part[0] || '')
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

async function ensureFileStore() {
  await fs.mkdir(dataDir, { recursive: true });
  try {
    await fs.access(dataFile);
  } catch {
    const initialStore = {
      attendees: [],
      breaks: [],
    };
    await fs.writeFile(dataFile, JSON.stringify(initialStore, null, 2));
  }
}

async function readFileStore() {
  await ensureFileStore();
  const raw = await fs.readFile(dataFile, 'utf8');
  const store = JSON.parse(raw);

  return store;
}

async function writeFileStore(store) {
  await fs.writeFile(dataFile, JSON.stringify(store, null, 2));
}

async function ensureDatabase() {
  if (!pool) {
    return;
  }

  await pool.query(`
    CREATE TABLE IF NOT EXISTS attendees (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      avatar TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS breaks (
      id TEXT PRIMARY KEY,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      payer_id TEXT NOT NULL REFERENCES attendees(id) ON DELETE RESTRICT
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS break_attendees (
      break_id TEXT NOT NULL REFERENCES breaks(id) ON DELETE CASCADE,
      attendee_id TEXT NOT NULL REFERENCES attendees(id) ON DELETE CASCADE,
      PRIMARY KEY (break_id, attendee_id)
    )
  `);
}

async function readDatabaseStore() {
  const attendeeResult = await pool.query(`
    SELECT id, name, avatar, created_at
    FROM attendees
    ORDER BY created_at ASC, name ASC
  `);

  const breakResult = await pool.query(`
    SELECT
      b.id AS break_id,
      b.created_at AS break_created_at,
      payer.id AS payer_id,
      payer.name AS payer_name,
      payer.avatar AS payer_avatar,
      attendee.id AS attendee_id,
      attendee.name AS attendee_name,
      attendee.avatar AS attendee_avatar
    FROM breaks b
    JOIN attendees payer ON payer.id = b.payer_id
    JOIN break_attendees ba ON ba.break_id = b.id
    JOIN attendees attendee ON attendee.id = ba.attendee_id
    ORDER BY b.created_at DESC, attendee.name ASC
  `);

  const attendees = attendeeResult.rows.map((row) => ({
    id: row.id,
    name: row.name,
    avatar: row.avatar,
    createdAt: new Date(row.created_at).toISOString(),
  }));

  const breaksById = new Map();
  for (const row of breakResult.rows) {
    const current =
      breaksById.get(row.break_id) ||
      {
        id: row.break_id,
        createdAt: new Date(row.break_created_at).toISOString(),
        attendees: [],
        payer: {
          id: row.payer_id,
          name: row.payer_name,
          avatar: row.payer_avatar,
        },
      };

    current.attendees.push({
      id: row.attendee_id,
      name: row.attendee_name,
      avatar: row.attendee_avatar,
    });

    breaksById.set(row.break_id, current);
  }

  return {
    attendees,
    breaks: [...breaksById.values()].sort(
      (left, right) => new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime()
    ),
  };
}

async function readStore() {
  if (useDatabase) {
    return readDatabaseStore();
  }

  return readFileStore();
}

async function insertAttendee(name) {
  const attendee = createAttendee(name);

  if (useDatabase) {
    await pool.query(
      `
        INSERT INTO attendees (id, name, avatar, created_at)
        VALUES ($1, $2, $3, $4)
      `,
      [attendee.id, attendee.name, attendee.avatar, attendee.createdAt]
    );
    return;
  }

  const store = await readFileStore();
  store.attendees.push(attendee);
  await writeFileStore(store);
}

async function removeAttendeeById(attendeeId) {
  if (useDatabase) {
    const activeBreaks = await pool.query(
      `
        SELECT COUNT(*)::int AS count
        FROM breaks
        WHERE payer_id = $1
      `,
      [attendeeId]
    );

    if (activeBreaks.rows[0]?.count > 0) {
      throw new Error(
        'No se puede eliminar a una persona que ya aparece como pagadora en el historial.'
      );
    }

    await pool.query('DELETE FROM attendees WHERE id = $1', [attendeeId]);
    return;
  }

  const store = await readFileStore();
  store.attendees = store.attendees.filter((attendee) => attendee.id !== attendeeId);
  await writeFileStore(store);
}

async function insertBreak(record) {
  if (useDatabase) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await client.query(
        `
          INSERT INTO breaks (id, created_at, payer_id)
          VALUES ($1, $2, $3)
        `,
        [record.id, record.createdAt, record.payer.id]
      );

      for (const attendee of record.attendees) {
        await client.query(
          `
            INSERT INTO break_attendees (break_id, attendee_id)
            VALUES ($1, $2)
          `,
          [record.id, attendee.id]
        );
      }

      await client.query('COMMIT');
      return;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  const store = await readFileStore();
  store.breaks.push(record);
  await writeFileStore(store);
}

async function resetStore() {
  if (useDatabase) {
    await pool.query('TRUNCATE TABLE break_attendees, breaks, attendees RESTART IDENTITY CASCADE');
    return;
  }

  await writeFileStore({
    attendees: [],
    breaks: [],
  });
}

function formatDate(isoDate) {
  return new Intl.DateTimeFormat('es-ES', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(isoDate));
}

function getMonthKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

function buildStatistics(store) {
  const now = new Date();
  const attendeesCount = store.attendees.length;
  const totalBreaks = store.breaks.length;
  const thisMonthKey = getMonthKey(now);
  const thisMonthBreaks = store.breaks.filter(
    (record) => getMonthKey(new Date(record.createdAt)) === thisMonthKey
  ).length;
  const averageAttendance = totalBreaks
    ? store.breaks.reduce((sum, record) => sum + record.attendees.length, 0) / totalBreaks
    : 0;
  const participation = attendeesCount
    ? Math.round((averageAttendance / attendeesCount) * 100)
    : 0;

  const monthlyMap = new Map();
  for (let offset = 5; offset >= 0; offset -= 1) {
    const date = new Date(now.getFullYear(), now.getMonth() - offset, 1);
    monthlyMap.set(getMonthKey(date), {
      month: new Intl.DateTimeFormat('es-ES', { month: 'short' }).format(date),
      breaks: 0,
    });
  }

  for (const record of store.breaks) {
    const key = getMonthKey(new Date(record.createdAt));
    const bucket = monthlyMap.get(key);
    if (bucket) {
      bucket.breaks += 1;
    }
  }

  const contributionMap = new Map();
  for (const attendee of store.attendees) {
    contributionMap.set(attendee.id, {
      id: attendee.id,
      name: attendee.name,
      avatar: attendee.avatar,
      value: 0,
    });
  }

  for (const record of store.breaks) {
    const current = contributionMap.get(record.payer.id) || {
      id: record.payer.id,
      name: record.payer.name,
      avatar: record.payer.avatar,
      value: 0,
    };
    current.value += 1;
    contributionMap.set(record.payer.id, current);
  }

  const contributionData = [...contributionMap.values()].sort((a, b) => b.value - a.value);
  const topContributor = contributionData.find((entry) => entry.value > 0) || null;

  return {
    totalBreaks,
    thisMonthBreaks,
    activeMembers: attendeesCount,
    participation,
    monthlyData: [...monthlyMap.values()],
    contributionData,
    topContributor,
  };
}

function deriveState(store) {
  const history = [...store.breaks]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .map((record) => ({
      id: record.id,
      createdAt: record.createdAt,
      dateLabel: formatDate(record.createdAt),
      attendees: record.attendees,
      payer: record.payer,
    }));

  return {
    attendees: store.attendees,
    latestBreak: history[0] || null,
    history,
    statistics: buildStatistics(store),
  };
}

function choosePayer(store, presentAttendees) {
  const paymentCount = new Map();
  const lastPaidAt = new Map();

  for (const record of store.breaks) {
    paymentCount.set(record.payer.id, (paymentCount.get(record.payer.id) || 0) + 1);
    lastPaidAt.set(record.payer.id, new Date(record.createdAt).getTime());
  }

  let minPayments = Number.POSITIVE_INFINITY;
  for (const attendee of presentAttendees) {
    minPayments = Math.min(minPayments, paymentCount.get(attendee.id) || 0);
  }

  const lowestPaid = presentAttendees.filter(
    (attendee) => (paymentCount.get(attendee.id) || 0) === minPayments
  );

  let oldestPayment = Number.POSITIVE_INFINITY;
  for (const attendee of lowestPaid) {
    const lastPayment = lastPaidAt.get(attendee.id) || 0;
    oldestPayment = Math.min(oldestPayment, lastPayment);
  }

  const finalists = lowestPaid.filter(
    (attendee) => (lastPaidAt.get(attendee.id) || 0) === oldestPayment
  );

  return finalists[Math.floor(Math.random() * finalists.length)];
}

function sendJson(response, statusCode, payload) {
  response.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
  });
  response.end(JSON.stringify(payload));
}

async function parseBody(request) {
  const chunks = [];
  for await (const chunk of request) {
    chunks.push(chunk);
  }

  if (chunks.length === 0) {
    return {};
  }

  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}

async function handleApi(request, response) {
  const url = new URL(request.url, `http://${request.headers.host}`);

  if (request.method === 'GET' && url.pathname === '/api/health') {
    sendJson(response, 200, { status: 'ok', storage: useDatabase ? 'postgres' : 'file' });
    return true;
  }

  if (request.method === 'GET' && url.pathname === '/api/state') {
    const store = await readStore();
    sendJson(response, 200, deriveState(store));
    return true;
  }

  if (request.method === 'POST' && url.pathname === '/api/admin/reset') {
    if (!adminResetKey) {
      sendJson(response, 404, { message: 'Reset administrativo no configurado.' });
      return true;
    }

    const body = await parseBody(request);
    if (String(body.key || '') !== adminResetKey) {
      sendJson(response, 403, { message: 'Clave de reset invalida.' });
      return true;
    }

    await resetStore();
    const store = await readStore();
    sendJson(response, 200, {
      message: 'Datos reiniciados correctamente.',
      state: deriveState(store),
    });
    return true;
  }

  if (request.method === 'POST' && url.pathname === '/api/attendees') {
    const body = await parseBody(request);
    const name = String(body.name || '').trim();
    if (!name) {
      sendJson(response, 400, { message: 'El nombre es obligatorio.' });
      return true;
    }

    await insertAttendee(name);
    const store = await readStore();
    sendJson(response, 201, deriveState(store));
    return true;
  }

  if (request.method === 'DELETE' && url.pathname.startsWith('/api/attendees/')) {
    const attendeeId = url.pathname.replace('/api/attendees/', '');
    try {
      await removeAttendeeById(attendeeId);
    } catch (error) {
      sendJson(response, 400, {
        message: error instanceof Error ? error.message : 'No se ha podido eliminar el asistente.',
      });
      return true;
    }

    const store = await readStore();
    sendJson(response, 200, deriveState(store));
    return true;
  }

  if (request.method === 'POST' && url.pathname === '/api/breaks') {
    const body = await parseBody(request);
    const requestedIds = Array.isArray(body.presentIds) ? body.presentIds : [];
    const presentIdSet = new Set(requestedIds.map(String));
    const store = await readStore();
    const presentAttendees = store.attendees.filter((attendee) => presentIdSet.has(attendee.id));

    if (presentAttendees.length === 0) {
      sendJson(response, 400, { message: 'Selecciona al menos una persona presente.' });
      return true;
    }

    const payer = choosePayer(store, presentAttendees);
    const record = {
      id: randomUUID(),
      createdAt: new Date().toISOString(),
      attendees: presentAttendees.map((attendee) => ({
        id: attendee.id,
        name: attendee.name,
        avatar: attendee.avatar,
      })),
      payer: {
        id: payer.id,
        name: payer.name,
        avatar: payer.avatar,
      },
    };

    await insertBreak(record);
    const nextStore = await readStore();
    sendJson(response, 201, deriveState(nextStore));
    return true;
  }

  return false;
}

function getContentType(filePath) {
  const extension = path.extname(filePath);
  switch (extension) {
    case '.html':
      return 'text/html; charset=utf-8';
    case '.js':
      return 'application/javascript; charset=utf-8';
    case '.css':
      return 'text/css; charset=utf-8';
    case '.json':
      return 'application/json; charset=utf-8';
    case '.svg':
      return 'image/svg+xml';
    default:
      return 'text/plain; charset=utf-8';
  }
}

async function serveStatic(request, response) {
  const url = new URL(request.url, `http://${request.headers.host}`);
  const requestedPath = url.pathname === '/' ? 'index.html' : url.pathname.replace(/^\/+/, '');
  const filePath = path.join(distDir, requestedPath);

  try {
    const stat = await fs.stat(filePath);
    if (stat.isFile()) {
      const file = await fs.readFile(filePath);
      response.writeHead(200, { 'Content-Type': getContentType(filePath) });
      response.end(file);
      return true;
    }
  } catch {
    // Fall through to SPA fallback.
  }

  try {
    const indexFile = await fs.readFile(path.join(distDir, 'index.html'));
    response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    response.end(indexFile);
    return true;
  } catch {
    sendJson(response, 503, {
      message: 'No hay build disponible. Ejecuta "npm run build" antes de arrancar el servidor.',
    });
    return true;
  }
}

const server = createServer(async (request, response) => {
  try {
    const handled = await handleApi(request, response);
    if (handled) {
      return;
    }

    if (request.method === 'GET') {
      await serveStatic(request, response);
      return;
    }

    sendJson(response, 404, { message: 'Ruta no encontrada.' });
  } catch (error) {
    sendJson(response, 500, {
      message: 'Error interno del servidor.',
      detail: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

if (useDatabase) {
  await ensureDatabase();
} else {
  await ensureFileStore();
}

server.listen(port, '0.0.0.0', () => {
  console.log(`CheckingBreak API escuchando en http://0.0.0.0:${port}`);
});
