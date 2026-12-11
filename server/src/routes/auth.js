import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { db, audit } from '../db.js';
import { issueSession, clearSession, requireAdmin } from '../lib/auth.js';

const r = Router();
const loginLimiter = rateLimit({
  windowMs: 15 * 60_000, limit: 10, standardHeaders: 'draft-8', legacyHeaders: false, skipSuccessfulRequests: true,
  message: { error: { code: 'RATE_LIMITED', message: 'Too many login attempts. Try again in 15 minutes.' } },
});
const DUMMY_HASH = bcrypt.hashSync('timing-equaliser', 12);

r.post('/login', loginLimiter, async (req, res) => {
  const p = z.object({ email: z.string().trim().email().max(120), password: z.string().min(1).max(200) }).safeParse(req.body || {});
  if (!p.success) return res.status(400).json({ error: { code: 'VALIDATION', message: 'Email and password are required.' } });
  const user = db.prepare('SELECT * FROM admin_users WHERE email = ?').get(p.data.email);
  const ok = await bcrypt.compare(p.data.password, user ? user.password_hash : DUMMY_HASH);
  if (!user || !ok) return res.status(401).json({ error: { code: 'INVALID_LOGIN', message: 'Wrong email or password.' } });
  db.prepare("UPDATE admin_users SET last_login_at = datetime('now') WHERE id = ?").run(user.id);
  issueSession(res, user);
  audit(user.id, 'login');
  res.json({ user: { id: user.id, email: user.email } });
});

r.post('/logout', (req, res) => { clearSession(res); res.json({ ok: true }); });

r.get('/me', requireAdmin, (req, res) => res.json({ user: { id: req.admin.id, email: req.admin.email } }));

r.post('/change-password', requireAdmin, async (req, res) => {
  const p = z.object({
    current: z.string().min(1).max(200),
    next: z.string().min(10, 'New password must be at least 10 characters').max(200),
  }).safeParse(req.body || {});
  if (!p.success) return res.status(400).json({ error: { code: 'VALIDATION', message: p.error.issues[0].message } });
  const user = db.prepare('SELECT * FROM admin_users WHERE id = ?').get(req.admin.id);
  if (!(await bcrypt.compare(p.data.current, user.password_hash))) {
    return res.status(400).json({ error: { code: 'INVALID_LOGIN', message: 'Current password is wrong.' } });
  }
  const hash = await bcrypt.hash(p.data.next, 12);
  // bumping token_version signs out every other session
  db.prepare('UPDATE admin_users SET password_hash = ?, token_version = token_version + 1 WHERE id = ?').run(hash, user.id);
  issueSession(res, { ...user, token_version: user.token_version + 1 });
  audit(user.id, 'change_password');
  res.json({ ok: true });
});

export default r;
