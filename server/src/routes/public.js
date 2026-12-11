import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { z } from 'zod';
import { db } from '../db.js';
import { resources, PAGES } from '../resources.js';
import { newCaptcha, verifyCaptcha } from '../lib/captcha.js';
import { sendEnquiryEmail } from '../lib/mailer.js';
import { phoneRe, zodMessage } from '../lib/validate.js';

const r = Router();

// One call returns everything the public site needs. Cached briefly in memory and busted on admin writes.
let cache = null;
export function bustContentCache() { cache = null; }

function buildContent() {
  const out = { settings: {} };
  for (const row of db.prepare('SELECT key, value FROM settings').all()) out.settings[row.key] = row.value;
  for (const table of Object.keys(resources)) {
    out[table] = db.prepare(`SELECT * FROM ${table} WHERE active = 1 ORDER BY sort_order, id`).all()
      .map(({ created_at, updated_at, active, sort_order, ...rest }) => rest);
  }
  // blocks become a lookup: blocks.home.about
  const blocks = Object.fromEntries(PAGES.map((p) => [p, {}]));
  for (const b of db.prepare('SELECT * FROM blocks').all()) {
    (blocks[b.page] ||= {})[b.key] = b.active ? { eyebrow: b.eyebrow, title: b.title, subtitle: b.subtitle, body: b.body, image_url: b.image_url } : null;
  }
  out.blocks = blocks;
  return out;
}

r.get('/content', (req, res) => {
  if (!cache || cache.exp < Date.now()) cache = { data: buildContent(), exp: Date.now() + 30_000 };
  res.set('Cache-Control', 'public, max-age=30');
  res.json(cache.data);
});

const captchaLimiter = rateLimit({ windowMs: 60_000, limit: 30, standardHeaders: 'draft-8', legacyHeaders: false });
r.get('/captcha', captchaLimiter, (req, res) => {
  res.set('Cache-Control', 'no-store');
  res.json(newCaptcha());
});

const enquiryLimiter = rateLimit({
  windowMs: 15 * 60_000, limit: 8, standardHeaders: 'draft-8', legacyHeaders: false,
  message: { error: { code: 'RATE_LIMITED', message: 'Too many enquiries from this device. Please try again later or call us.' } },
});

const str = (max) => z.string().trim().max(max).optional().or(z.literal(''));
const base = {
  name: z.string().trim().min(2, 'Please enter your name').max(80),
  phone: z.string().trim().regex(phoneRe, 'Please enter a valid phone number'),
  email: z.string().trim().email('Please enter a valid email').max(120).optional().or(z.literal('')),
  message: str(3000),
  captcha_id: z.string().uuid(),
  captcha_answer: z.string().trim().min(1, 'Please solve the captcha').max(4),
  website: z.string().max(0).optional().or(z.literal('')), // honeypot: must stay empty
};
const generalSchema = z.object({ ...base, type: z.literal('general'), subject: str(140), service: str(80) });
const eventSchema = z.object({
  ...base,
  type: z.literal('event'),
  event_type: z.string().trim().min(2, 'Please choose an event type').max(60),
  event_date: z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/, 'Please pick a date').optional().or(z.literal('')),
  guests: z.coerce.number().int().min(0).max(100000).optional(),
  city: str(60), venue: str(120), budget: str(60),
});

r.post('/enquiries', enquiryLimiter, async (req, res) => {
  const schema = req.body?.type === 'event' ? eventSchema : generalSchema;
  const parsed = schema.safeParse(req.body || {});
  if (!parsed.success) return res.status(400).json({ error: { code: 'VALIDATION', message: zodMessage(parsed.error) } });
  const d = parsed.data;
  if (!verifyCaptcha(d.captcha_id, d.captcha_answer)) {
    return res.status(400).json({ error: { code: 'CAPTCHA', message: 'Captcha answer is wrong or expired. Please try the new one.' } });
  }
  const row = {
    type: d.type, name: d.name, email: d.email || null, phone: d.phone, subject: d.subject || null, service: d.service || null,
    message: d.message || null, event_type: d.event_type || null, event_date: d.event_date || null, guests: d.guests ?? null,
    city: d.city || null, venue: d.venue || null, budget: d.budget || null, ip: req.ip,
  };
  const cols = Object.keys(row);
  const info = db.prepare(`INSERT INTO enquiries (${cols.join(',')}) VALUES (${cols.map(() => '?').join(',')})`).run(...Object.values(row));
  const id = Number(info.lastInsertRowid);

  // Saved first, emailed second: an SMTP outage never loses an enquiry.
  try {
    const result = await sendEnquiryEmail({ ...row, id });
    if (result.sent) db.prepare('UPDATE enquiries SET email_sent = 1 WHERE id = ?').run(id);
    else console.warn(`[mail] enquiry #${id} saved, email skipped: ${result.reason}`);
  } catch (e) {
    console.error(`[mail] enquiry #${id} saved, email failed:`, e.message);
  }
  res.status(201).json({ ok: true, id });
});

export default r;
