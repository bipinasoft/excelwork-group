# SETUP
| Field | Value |
|---|---|
| Project | Excelwork Group website |
| Version | 0.1 |
| Depends on | PRD.md, ARCHITECTURE.md, DATABASE.md, API.md, PLAN.md |
| Status | Draft |

## Prerequisites
- **Node.js 22.13+ (LTS)** or 24 LTS: https://nodejs.org (includes npm). Check with `node -v`.
- Git (optional). VS Code recommended with ESLint and Prettier.

## Install
```bash
cd excelwork-group
npm run setup          # installs root, server and client packages
```

## Configure
```bash
cd server
copy .env.example .env      # Windows   (macOS/Linux: cp .env.example .env)
```
| Variable | Description | Example |
|---|---|---|
| NODE_ENV | development / production | development |
| PORT | API port | 4000 |
| CLIENT_ORIGIN | Public site URL | http://localhost:5173 |
| JWT_SECRET | Long random string (48+ bytes) | `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
| DB_PATH | SQLite file | ./data/excelwork.db |
| ADMIN_EMAIL | First admin login | admin@excelworkgroup.in |
| ADMIN_PASSWORD | First admin password (≥10 chars) | YOUR_STRONG_PASSWORD |
| SMTP_HOST / SMTP_PORT | Gmail SMTP | smtp.gmail.com / 465 |
| SMTP_USER | Gmail address that sends mail | your.gmail@gmail.com |
| SMTP_APP_PASSWORD | 16-char Google App Password | YOUR_16_CHAR_APP_PASSWORD |
| ENQUIRY_TO | Inbox for business enquiries | your.gmail@gmail.com |
| EVENT_ENQUIRY_TO | Personal inbox for event enquiries | personal@gmail.com |

The database is created and seeded automatically on first start. The admin user is created from `ADMIN_EMAIL`/`ADMIN_PASSWORD` if none exists.

## Run (development)
```bash
npm run dev     # from the project root: API on :4000, website on :5173
```
Open http://localhost:5173 (site), http://localhost:5173/events, http://localhost:5173/admin.

## Run (production-like)
```bash
npm run build && npm start      # site + API on http://localhost:4000
```

## Useful commands
```bash
npm test                                    # API tests
npm --prefix server run seed -- --force     # reset demo content (keeps enquiries/admins)
npm --prefix server run create-admin -- you@example.com "NewStrongPassword"
```

## Verify
- Home and Events pages load with photos and the hero video.
- Submit both forms: they appear in Admin → Enquiries. With SMTP set, emails arrive.
- Admin: edit a hero slide title, refresh the site (cache ≤ 30 s).

## Common problems
| Problem | Fix |
|---|---|
| `JWT_SECRET is not set` | Create `server/.env` from the example and set it |
| `No such built-in module: node:sqlite` | Upgrade Node to 22.13+ |
| Emails not arriving | Use an App Password (Google Account → Security → 2-Step Verification → App passwords); check spam; see server log `[mail]` lines |
| Admin login works in dev but not on server | Production requires HTTPS (secure cookie) |
| Port in use | Change `PORT` and the proxy target in `client/vite.config.js` |

## Production notes
Run under PM2 or systemd behind Nginx/Caddy with HTTPS. Set `NODE_ENV=production`. Persist `server/data` and `server/uploads`.

## Assumptions
-

## Decisions needed
-

## Conflicts found
None.

## Glossary
-

## Changelog
- 0.1 (2026-12-11): First draft, written alongside the v0.1 build.
- 0.2 (2026-12-11): Added About (/about), Services (/services) and Our Work (/our-work) pages, each with its own hero slides, sections, counters and admin control.
- 0.3 (2026-12-11): `npm run setup` now installs from inside `server/` and `client/`; `npm --prefix <dir> install` on Windows added the root project as a dependency.
