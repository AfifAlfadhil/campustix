import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { neon } from "@neondatabase/serverless";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, "..", "data");
const DB_FILE = path.join(DATA_DIR, "db.json");

export const SCHEMA_VERSION = 3;

const COLLECTION_KEYS = [
  "buyers",
  "organizers",
  "events",
  "tickets",
  "reviews",
  "vouchers",
  "broadcasts",
  "teamMembers",
  "verifications",
  "settlements",
  "sponsors",
  "revenueStreams",
];

export function createEmptyDatabase() {
  return {
    schemaVersion: SCHEMA_VERSION,
    buyers: [],
    organizers: [],
    events: [],
    tickets: [],
    reviews: [],
    vouchers: [],
    broadcasts: [],
    teamMembers: [],
    verifications: [],
    settlements: [],
    sponsors: [],
    revenueStreams: [
      {
        id: "rev-platform",
        label: "1. Platform Fee (Transaksi Tiket)",
        unitRule: "Rp2.000 / tiket berbayar",
        actualMonthly: 0,
        targetMonthly: 5000000,
      },
      {
        id: "rev-listing",
        label: "2. Listing Fee (EO Umum)",
        unitRule: "Rp150.000 / event umum",
        actualMonthly: 0,
        targetMonthly: 750000,
      },
      {
        id: "rev-featured",
        label: "3. Featured Event & Paid Promote",
        unitRule: "Rp250.000 / event",
        actualMonthly: 0,
        targetMonthly: 1000000,
      },
      {
        id: "rev-premium",
        label: "4. Paket Premium Penyelenggara",
        unitRule: "Rp250.000 / event",
        actualMonthly: 0,
        targetMonthly: 750000,
      },
      {
        id: "rev-sponsor",
        label: "5. Official Sponsor & Ad Partnership",
        unitRule: "Kontrak bulanan partner B2C",
        actualMonthly: 0,
        targetMonthly: 750000,
      },
    ],
  };
}

function getConnectionString() {
  return (
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    process.env.POSTGRES_PRISMA_URL ||
    ""
  ).trim();
}

export function getStorageMode() {
  return getConnectionString() ? "neon-postgres" : "local-json";
}

let sqlClient = null;
let tableReady = false;

function getSql() {
  const conn = getConnectionString();
  if (!conn) return null;
  if (!sqlClient) {
    sqlClient = neon(conn);
  }
  return sqlClient;
}

async function ensureNeonTable(sql) {
  if (tableReady) return;
  await sql`
    CREATE TABLE IF NOT EXISTS campustix_collections (
      collection_key TEXT PRIMARY KEY,
      data JSONB NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  tableReady = true;
}

function normalizeDb(raw) {
  const empty = createEmptyDatabase();
  if (!raw || typeof raw !== "object") return empty;
  return {
    schemaVersion: SCHEMA_VERSION,
    buyers: Array.isArray(raw.buyers) ? raw.buyers : [],
    organizers: Array.isArray(raw.organizers) ? raw.organizers : [],
    events: Array.isArray(raw.events) ? raw.events : [],
    tickets: Array.isArray(raw.tickets) ? raw.tickets : [],
    reviews: Array.isArray(raw.reviews) ? raw.reviews : [],
    vouchers: Array.isArray(raw.vouchers) ? raw.vouchers : [],
    broadcasts: Array.isArray(raw.broadcasts) ? raw.broadcasts : [],
    teamMembers: Array.isArray(raw.teamMembers) ? raw.teamMembers : [],
    verifications: Array.isArray(raw.verifications) ? raw.verifications : [],
    settlements: Array.isArray(raw.settlements) ? raw.settlements : [],
    sponsors: Array.isArray(raw.sponsors) ? raw.sponsors : [],
    revenueStreams:
      Array.isArray(raw.revenueStreams) && raw.revenueStreams.length > 0
        ? raw.revenueStreams
        : empty.revenueStreams,
  };
}

export async function readDb() {
  const sql = getSql();
  if (sql) {
    await ensureNeonTable(sql);
    const rows = await sql`SELECT collection_key, data FROM campustix_collections`;
    if (!rows || rows.length === 0) {
      const empty = createEmptyDatabase();
      await writeDb(empty, COLLECTION_KEYS);
      return empty;
    }
    const merged = {};
    for (const row of rows) {
      merged[row.collection_key] = row.data;
    }
    return normalizeDb(merged);
  }

  // Local JSON fallback (for local development without DATABASE_URL)
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    const empty = createEmptyDatabase();
    fs.writeFileSync(DB_FILE, JSON.stringify(empty, null, 2), "utf8");
    return empty;
  }
  try {
    const parsed = JSON.parse(fs.readFileSync(DB_FILE, "utf8"));
    if (!parsed || parsed.schemaVersion !== SCHEMA_VERSION) {
      const empty = createEmptyDatabase();
      fs.writeFileSync(DB_FILE, JSON.stringify(empty, null, 2), "utf8");
      return empty;
    }
    return normalizeDb(parsed);
  } catch {
    const empty = createEmptyDatabase();
    fs.writeFileSync(DB_FILE, JSON.stringify(empty, null, 2), "utf8");
    return empty;
  }
}

export async function writeDb(db, keysToSave = COLLECTION_KEYS) {
  const normalized = normalizeDb(db);
  const sql = getSql();
  if (sql) {
    await ensureNeonTable(sql);
    const targetKeys = Array.isArray(keysToSave) && keysToSave.length > 0
      ? keysToSave.filter((k) => COLLECTION_KEYS.includes(k))
      : COLLECTION_KEYS;

    await Promise.all(
      targetKeys.map((key) => {
        const payload = JSON.stringify(normalized[key]);
        return sql`
          INSERT INTO campustix_collections (collection_key, data, updated_at)
          VALUES (${key}, ${payload}::jsonb, NOW())
          ON CONFLICT (collection_key)
          DO UPDATE SET data = EXCLUDED.data, updated_at = NOW()
        `;
      })
    );
    return;
  }

  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DB_FILE, JSON.stringify(normalized, null, 2), "utf8");
}
