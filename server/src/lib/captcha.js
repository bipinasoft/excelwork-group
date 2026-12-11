import svgCaptcha from 'svg-captcha';
import crypto from 'node:crypto';

// Self-hosted math captcha: no third-party keys, works offline, no tracking.
// Each challenge is single-use and expires after 10 minutes.
const store = new Map();
const TTL = 10 * 60 * 1000;
const MAX = 5000;

export function newCaptcha() {
  const c = svgCaptcha.createMathExpr({ mathMin: 1, mathMax: 9, mathOperator: '+', noise: 2, color: true, background: '#f4f1ea', width: 140, height: 48 });
  const id = crypto.randomUUID();
  if (store.size > MAX) store.delete(store.keys().next().value);
  store.set(id, { answer: c.text, exp: Date.now() + TTL });
  return { id, svg: c.data };
}

export function verifyCaptcha(id, answer) {
  const entry = id && store.get(id);
  if (!entry) return false;
  store.delete(id); // single use
  if (entry.exp < Date.now()) return false;
  return String(answer).trim() === entry.answer;
}

setInterval(() => {
  const now = Date.now();
  for (const [k, v] of store) if (v.exp < now) store.delete(k);
}, 60_000).unref();

// test-only helper so automated tests can solve a challenge
export const _peekAnswer = process.env.NODE_ENV === 'test' ? (id) => store.get(id)?.answer : undefined;
