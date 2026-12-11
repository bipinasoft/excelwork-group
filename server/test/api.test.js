import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';

process.env.NODE_ENV = 'test';
process.env.DB_PATH = ':memory:';
process.env.JWT_SECRET = 'test-secret-'.padEnd(64, 'x');
process.env.ADMIN_EMAIL = 'admin@test.local';
process.env.ADMIN_PASSWORD = 'TestPassword123';
delete process.env.SMTP_APP_PASSWORD;

const { createApp } = await import('../src/app.js');
const { seedIfEmpty } = await import('../src/seed.js');
const { _peekAnswer } = await import('../src/lib/captcha.js');

let server, base, cookie = '';
before(async () => {
  await seedIfEmpty();
  server = createApp().listen(0);
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => server.close());

const j = (method, path, body, headers = {}) => fetch(base + path, {
  method, headers: { 'Content-Type': 'application/json', ...(cookie ? { cookie } : {}), ...headers }, body: body ? JSON.stringify(body) : undefined,
});

test('public content returns seeded sections', async () => {
  const r = await j('GET', '/api/content');
  assert.equal(r.status, 200);
  const d = await r.json();
  assert.ok(d.hero_slides.length > 0);
  assert.ok(d.blocks.home.about);
  assert.ok(d.blocks.events.enquiry);
  assert.equal(d.settings.company_name, 'Excelwork Group');
  for (const page of ['about', 'services', 'work']) {
    assert.ok(Object.keys(d.blocks[page]).length > 0, `${page} page has sections`);
    assert.ok(d.hero_slides.some((h) => h.page === page), `${page} page has a hero slide`);
  }
});

test('enquiry is rejected without a valid captcha', async () => {
  const c = await (await j('GET', '/api/captcha')).json();
  const r = await j('POST', '/api/enquiries', { type: 'general', name: 'Test User', phone: '+91 9000000000', captcha_id: c.id, captcha_answer: '999' });
  assert.equal(r.status, 400);
  assert.equal((await r.json()).error.code, 'CAPTCHA');
});

test('captcha is single use and event enquiry is saved', async () => {
  const c = await (await j('GET', '/api/captcha')).json();
  const body = { type: 'event', name: 'Riya Das', phone: '9000000000', event_type: 'Wedding', guests: 300, city: 'Cuttack', captcha_id: c.id, captcha_answer: _peekAnswer(c.id) };
  const r = await j('POST', '/api/enquiries', body);
  assert.equal(r.status, 201);
  const again = await j('POST', '/api/enquiries', body);
  assert.equal(again.status, 400);
});

test('honeypot blocks bots', async () => {
  const c = await (await j('GET', '/api/captcha')).json();
  const r = await j('POST', '/api/enquiries', { type: 'general', name: 'Bot', phone: '9000000000', website: 'http://spam', captcha_id: c.id, captcha_answer: _peekAnswer(c.id) });
  assert.equal(r.status, 400);
});

test('admin routes require login', async () => {
  const r = await j('GET', '/api/admin/stats');
  assert.equal(r.status, 401);
});

test('wrong password is rejected', async () => {
  const r = await j('POST', '/api/auth/login', { email: 'admin@test.local', password: 'nope' });
  assert.equal(r.status, 401);
});

test('admin can log in and manage content', async () => {
  const r = await j('POST', '/api/auth/login', { email: 'admin@test.local', password: 'TestPassword123' });
  assert.equal(r.status, 200);
  cookie = r.headers.get('set-cookie').split(';')[0];
  assert.match(r.headers.get('set-cookie'), /HttpOnly/i);

  // CSRF header required for writes
  const noHeader = await j('POST', '/api/admin/districts', { name: 'Boudh' });
  assert.equal(noHeader.status, 403);

  const H = { 'X-Requested-With': 'ewg-admin' };
  const created = await j('POST', '/api/admin/districts', { name: 'Boudh' }, H);
  assert.equal(created.status, 201);
  const row = await created.json();

  const upd = await j('PUT', `/api/admin/districts/${row.id}`, { active: 0 }, H);
  assert.equal(upd.status, 200);
  const content = await (await j('GET', '/api/content')).json();
  assert.ok(!content.districts.some((d) => d.name === 'Boudh'), 'hidden item must not be public');

  const bad = await j('POST', '/api/admin/projects', { title: 'x', category: 'nope', image_url: 'javascript:alert(1)' }, H);
  assert.equal(bad.status, 400);

  const del = await j('DELETE', `/api/admin/districts/${row.id}`, null, H);
  assert.equal(del.status, 200);

  const enq = await (await j('GET', '/api/admin/enquiries?type=event')).json();
  assert.equal(enq.total, 1);
});
