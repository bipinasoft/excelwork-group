import { Router } from 'express';
import multer from 'multer';
import crypto from 'node:crypto';
import path from 'node:path';
import fs from 'node:fs';
import { z } from 'zod';
import { db, audit } from '../db.js';
import { resources, settingsFields, ENQUIRY_STATUSES } from '../resources.js';
import { requireAdmin } from '../lib/auth.js';
import { schemaFor, zodMessage } from '../lib/validate.js';
import { bustContentCache } from './public.js';

const r = Router();
r.use(requireAdmin);

export const UPLOAD_DIR = path.resolve('uploads');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

// ---- schema for the admin UI ----
r.get('/schema', (req, res) => res.json({ resources, settingsFields, enquiryStatuses: ENQUIRY_STATUSES }));

// ---- dashboard ----
r.get('/stats', (req, res) => {
  const enq = db.prepare("SELECT type, status, COUNT(*) n FROM enquiries GROUP BY type, status").all();
  const counts = Object.fromEntries(Object.keys(resources).map((t) => [t, db.prepare(`SELECT COUNT(*) n FROM ${t}`).get().n]));
  const recent = db.prepare('SELECT id, type, name, phone, event_type, service, status, created_at FROM enquiries ORDER BY id DESC LIMIT 8').all();
  res.json({ enquiries: enq, counts, recent });
});

// ---- settings ----
r.get('/settings', (req, res) => {
  const out = {};
  for (const row of db.prepare('SELECT key, value FROM settings').all()) out[row.key] = row.value;
  res.json(out);
});
r.put('/settings', (req, res) => {
  const parsed = schemaFor(settingsFields, { partial: true }).safeParse(req.body || {});
  if (!parsed.success) return res.status(400).json({ error: { code: 'VALIDATION', message: zodMessage(parsed.error) } });
  const up = db.prepare("INSERT INTO settings (key, value, updated_at) VALUES (?, ?, datetime('now')) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at");
  for (const [k, v] of Object.entries(parsed.data)) up.run(k, v ?? '');
  audit(req.admin.id, 'update', 'settings');
  bustContentCache();
  res.json({ ok: true });
});

// ---- enquiries ----
r.get('/enquiries', (req, res) => {
  const q = z.object({
    type: z.enum(['general', 'event']).optional(),
    status: z.enum(ENQUIRY_STATUSES).optional(),
    search: z.string().max(80).optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(25),
  }).safeParse(req.query);
  if (!q.success) return res.status(400).json({ error: { code: 'VALIDATION', message: zodMessage(q.error) } });
  const { type, status, search, page, limit } = q.data;
  const where = []; const args = [];
  if (type) { where.push('type = ?'); args.push(type); }
  if (status) { where.push('status = ?'); args.push(status); }
  if (search) { where.push('(name LIKE ? OR phone LIKE ? OR email LIKE ?)'); args.push(`%${search}%`, `%${search}%`, `%${search}%`); }
  const w = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const total = db.prepare(`SELECT COUNT(*) n FROM enquiries ${w}`).get(...args).n;
  const items = db.prepare(`SELECT * FROM enquiries ${w} ORDER BY id DESC LIMIT ? OFFSET ?`).all(...args, limit, (page - 1) * limit);
  res.json({ items, total, page, limit });
});
r.patch('/enquiries/:id', (req, res) => {
  const p = z.object({ status: z.enum(ENQUIRY_STATUSES).optional(), notes: z.string().max(2000).optional() }).safeParse(req.body || {});
  if (!p.success) return res.status(400).json({ error: { code: 'VALIDATION', message: zodMessage(p.error) } });
  const sets = Object.keys(p.data);
  if (!sets.length) return res.status(400).json({ error: { code: 'VALIDATION', message: 'Nothing to update' } });
  const info = db.prepare(`UPDATE enquiries SET ${sets.map((k) => `${k} = ?`).join(', ')}, updated_at = datetime('now') WHERE id = ?`).run(...Object.values(p.data), Number(req.params.id));
  if (!info.changes) return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Enquiry not found' } });
  audit(req.admin.id, 'update', 'enquiries', Number(req.params.id));
  res.json({ ok: true });
});
r.delete('/enquiries/:id', (req, res) => {
  const info = db.prepare('DELETE FROM enquiries WHERE id = ?').run(Number(req.params.id));
  if (!info.changes) return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Enquiry not found' } });
  audit(req.admin.id, 'delete', 'enquiries', Number(req.params.id));
  res.json({ ok: true });
});
r.get('/enquiries.csv', (req, res) => {
  const rows = db.prepare('SELECT id, type, status, name, phone, email, service, subject, event_type, event_date, guests, city, venue, budget, message, created_at FROM enquiries ORDER BY id DESC').all();
  const cols = rows[0] ? Object.keys(rows[0]) : ['id'];
  // prefix formula-like cells to stop CSV injection in Excel
  const cell = (v) => { let s = String(v ?? ''); if (/^[=+\-@]/.test(s)) s = "'" + s; return `"${s.replace(/"/g, '""')}"`; };
  res.set('Content-Type', 'text/csv; charset=utf-8');
  res.set('Content-Disposition', 'attachment; filename="enquiries.csv"');
  res.send([cols.join(','), ...rows.map((r) => cols.map((c) => cell(r[c])).join(','))].join('\n'));
});

// ---- uploads ----
const ALLOWED = {
  'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp', 'image/gif': '.gif', 'image/svg+xml': '.svg', 'image/avif': '.avif',
  'video/mp4': '.mp4', 'video/webm': '.webm',
};
const upload = multer({
  storage: multer.diskStorage({
    destination: UPLOAD_DIR,
    filename: (req, file, cb) => cb(null, `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ALLOWED[file.mimetype]}`),
  }),
  limits: { fileSize: 80 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, cb) => cb(ALLOWED[file.mimetype] ? null : new Error('Only JPG, PNG, WEBP, GIF, SVG, AVIF, MP4 or WEBM files are allowed'), !!ALLOWED[file.mimetype]),
});
r.post('/upload', (req, res) => {
  upload.single('file')(req, res, (err) => {
    if (err) return res.status(400).json({ error: { code: 'UPLOAD', message: err.message } });
    if (!req.file) return res.status(400).json({ error: { code: 'UPLOAD', message: 'No file received' } });
    audit(req.admin.id, 'upload', 'file');
    res.status(201).json({ url: `/uploads/${req.file.filename}`, size: req.file.size, type: req.file.mimetype });
  });
});

// ---- generic CRUD for every resource ----
function def(req, res) {
  const d = resources[req.params.resource];
  if (!d) { res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Unknown resource' } }); return null; }
  return d;
}
r.get('/:resource', (req, res) => {
  const d = def(req, res); if (!d) return;
  res.json(db.prepare(`SELECT * FROM ${req.params.resource} ORDER BY sort_order, id`).all());
});
r.post('/:resource', (req, res) => {
  const d = def(req, res); if (!d) return;
  const p = schemaFor(d.fields).safeParse(req.body || {});
  if (!p.success) return res.status(400).json({ error: { code: 'VALIDATION', message: zodMessage(p.error) } });
  const data = Object.fromEntries(Object.entries(p.data).filter(([, v]) => v !== undefined));
  const cols = Object.keys(data);
  try {
    const info = db.prepare(`INSERT INTO ${req.params.resource} (${cols.join(',')}) VALUES (${cols.map(() => '?').join(',')})`).run(...Object.values(data));
    audit(req.admin.id, 'create', req.params.resource, Number(info.lastInsertRowid));
    bustContentCache();
    res.status(201).json(db.prepare(`SELECT * FROM ${req.params.resource} WHERE id = ?`).get(info.lastInsertRowid));
  } catch (e) {
    if (String(e.message).includes('UNIQUE')) return res.status(409).json({ error: { code: 'CONFLICT', message: 'An item with this key already exists' } });
    throw e;
  }
});
r.put('/:resource/:id', (req, res) => {
  const d = def(req, res); if (!d) return;
  const p = schemaFor(d.fields, { partial: true }).safeParse(req.body || {});
  if (!p.success) return res.status(400).json({ error: { code: 'VALIDATION', message: zodMessage(p.error) } });
  const data = Object.fromEntries(Object.entries(p.data).filter(([, v]) => v !== undefined));
  const cols = Object.keys(data);
  if (!cols.length) return res.status(400).json({ error: { code: 'VALIDATION', message: 'Nothing to update' } });
  const info = db.prepare(`UPDATE ${req.params.resource} SET ${cols.map((c) => `${c} = ?`).join(', ')}, updated_at = datetime('now') WHERE id = ?`).run(...Object.values(data), Number(req.params.id));
  if (!info.changes) return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Item not found' } });
  audit(req.admin.id, 'update', req.params.resource, Number(req.params.id));
  bustContentCache();
  res.json(db.prepare(`SELECT * FROM ${req.params.resource} WHERE id = ?`).get(Number(req.params.id)));
});
r.delete('/:resource/:id', (req, res) => {
  const d = def(req, res); if (!d) return;
  if (req.params.resource === 'blocks') return res.status(400).json({ error: { code: 'FORBIDDEN', message: 'Page sections cannot be deleted. Untick "Visible" to hide one.' } });
  const info = db.prepare(`DELETE FROM ${req.params.resource} WHERE id = ?`).run(Number(req.params.id));
  if (!info.changes) return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Item not found' } });
  audit(req.admin.id, 'delete', req.params.resource, Number(req.params.id));
  bustContentCache();
  res.json({ ok: true });
});

export default r;
