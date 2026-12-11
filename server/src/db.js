import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import { resources, sqlType } from './resources.js';

const DB_PATH = process.env.DB_PATH || './data/excelwork.db';
if (DB_PATH !== ':memory:') fs.mkdirSync(path.dirname(path.resolve(DB_PATH)), { recursive: true });

export const db = new DatabaseSync(DB_PATH);
db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;');

function columnsOf(table) {
  return db.prepare(`PRAGMA table_info(${table})`).all().map((c) => c.name);
}

export function migrate() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS admin_users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE COLLATE NOCASE,
      password_hash TEXT NOT NULL,
      token_version INTEGER NOT NULL DEFAULT 0,
      last_login_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS enquiries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      type TEXT NOT NULL CHECK (type IN ('general','event')),
      name TEXT NOT NULL,
      email TEXT,
      phone TEXT NOT NULL,
      subject TEXT,
      service TEXT,
      message TEXT,
      event_type TEXT,
      event_date TEXT,
      guests INTEGER,
      city TEXT,
      venue TEXT,
      budget TEXT,
      status TEXT NOT NULL DEFAULT 'new',
      email_sent INTEGER NOT NULL DEFAULT 0,
      notes TEXT,
      ip TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_enquiries_type_status ON enquiries(type, status, created_at DESC);
    CREATE TABLE IF NOT EXISTS audit_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      admin_id INTEGER,
      action TEXT NOT NULL,
      entity TEXT,
      entity_id INTEGER,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  // Content tables generated from resources.js. New fields are added as columns automatically.
  for (const [table, def] of Object.entries(resources)) {
    const cols = Object.entries(def.fields).map(([name, f]) => {
      const dflt = f.default !== undefined ? ` DEFAULT ${typeof f.default === 'number' ? f.default : `'${String(f.default).replace(/'/g, "''")}'`}` : '';
      return `${name} ${sqlType(f)}${dflt}`;
    });
    db.exec(`CREATE TABLE IF NOT EXISTS ${table} (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ${cols.join(',\n      ')},
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    )`);
    const existing = columnsOf(table);
    for (const [name, f] of Object.entries(def.fields)) {
      if (!existing.includes(name)) {
        const dflt = f.default !== undefined ? ` DEFAULT ${typeof f.default === 'number' ? f.default : `'${f.default}'`}` : '';
        db.exec(`ALTER TABLE ${table} ADD COLUMN ${name} ${sqlType(f)}${dflt}`);
      }
    }
    db.exec(`CREATE INDEX IF NOT EXISTS idx_${table}_order ON ${table}(active, sort_order)`);
  }
  db.exec('CREATE UNIQUE INDEX IF NOT EXISTS idx_blocks_page_key ON blocks(page, key)');
}

export function audit(adminId, action, entity, entityId) {
  try {
    db.prepare('INSERT INTO audit_log (admin_id, action, entity, entity_id) VALUES (?,?,?,?)').run(adminId ?? null, action, entity ?? null, entityId ?? null);
  } catch { /* never block a request on audit */ }
}

migrate();
