import jwt from 'jsonwebtoken';
import { db } from '../db.js';

const COOKIE = 'ewg_admin';
const TTL_HOURS = 8;

function secret() {
  const s = process.env.JWT_SECRET;
  if (!s || s.length < 32 || s.startsWith('CHANGE_ME')) {
    throw new Error('JWT_SECRET is missing or too short. Set a long random value in server/.env');
  }
  return s;
}

export function issueSession(res, user) {
  const token = jwt.sign({ sub: user.id, v: user.token_version }, secret(), { expiresIn: `${TTL_HOURS}h`, algorithm: 'HS256' });
  res.cookie(COOKIE, token, {
    httpOnly: true,
    sameSite: 'strict',
    secure: process.env.NODE_ENV === 'production',
    maxAge: TTL_HOURS * 3600 * 1000,
    path: '/api',
  });
}

export function clearSession(res) {
  res.clearCookie(COOKIE, { path: '/api' });
}

// Protects every /api/admin route. Also requires a custom header on state-changing
// requests so a cross-site form post can never act as the admin (CSRF defence in depth).
export function requireAdmin(req, res, next) {
  const token = req.cookies?.[COOKIE];
  if (!token) return res.status(401).json({ error: { code: 'UNAUTHENTICATED', message: 'Please log in.' } });
  try {
    const payload = jwt.verify(token, secret(), { algorithms: ['HS256'] });
    const user = db.prepare('SELECT id, email, token_version FROM admin_users WHERE id = ?').get(payload.sub);
    if (!user || user.token_version !== payload.v) throw new Error('revoked');
    if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method) && req.get('X-Requested-With') !== 'ewg-admin') {
      return res.status(403).json({ error: { code: 'CSRF', message: 'Missing request header.' } });
    }
    req.admin = user;
    next();
  } catch {
    clearSession(res);
    return res.status(401).json({ error: { code: 'UNAUTHENTICATED', message: 'Session expired. Please log in again.' } });
  }
}
