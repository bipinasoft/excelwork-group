# ARCHITECTURE
| Field | Value |
|---|---|
| Project | Excelwork Group website |
| Version | 0.1 |
| Depends on | PRD.md, DESIGN.md |
| Status | Draft |

## MVP architecture
### Stack
| Layer | Choice | Why |
|---|---|---|
| Runtime | Node.js 22 LTS (≥22.13) | Built-in SQLite (`node:sqlite`), no native builds on Windows/Linux |
| Frontend | React 19 + Vite 8 + React Router 7 | Fast dev server, small production bundle, code-split Events/Admin |
| Styling | Plain CSS with design tokens | No framework weight; tokens in DESIGN.md |
| Icons/fonts | lucide-react, @fontsource | Tree-shaken icons; self-hosted fonts |
| Backend | Express 5 | Minimal, well known |
| Database | SQLite (WAL) via `node:sqlite` | Zero-ops, fast for a content site, single file backup |
| Validation | zod 4 | Schema validation on every input |
| Auth | jsonwebtoken + bcryptjs, httpOnly cookie | Simple single-role admin |
| Security | helmet (CSP), express-rate-limit | Headers + abuse protection |
| Uploads | multer (disk) | Images/videos stored in `server/uploads` |
| Email | nodemailer (Gmail SMTP, app password) | Owner requested Gmail |
| Captcha | svg-captcha (self-hosted math) | No third-party keys, privacy friendly |

### Frontend
SPA with routes `/`, `/events`, `/admin/*`. `ContentProvider` loads `GET /api/content` once and pages render from it. Events page and Admin are lazy chunks.

### Backend
One Express app: `/api/content`, `/api/captcha`, `/api/enquiries` (public); `/api/auth/*`; `/api/admin/*` (protected). In production the same process serves `client/dist` and `/uploads`.

### Data flow
```mermaid
flowchart LR
  V[Visitor browser] -- GET /api/content --> API[Express API]
  V -- POST /api/enquiries + captcha --> API
  API --> DB[(SQLite)]
  API -- SMTP --> G[Gmail] --> Inbox[Owner inboxes]
  A[Admin browser] -- cookie session --> API
  A -- upload --> FS[server/uploads]
```

### Folder structure
```
excelwork-group/
├── CLAUDE.md               coding-agent rules
├── README.md
├── package.json            root scripts (setup, dev, build, start, test)
├── brand/                  logo concepts + brand board (index.html)
├── docs/                   PRD, DESIGN, ARCHITECTURE, DATABASE, API, PLAN, SETUP, FEATURES, AUTH-SECURITY, INTEGRATIONS, TESTING
│   └── screenshots/        page screenshots (home, events)
├── client/
│   ├── public/brand/       SVG logos, favicon
│   └── src/
│       ├── App.jsx, main.jsx
│       ├── lib/            api.js, content.jsx
│       ├── components/     Hero, Gallery, EnquiryForm, SiteLayout, …
│       ├── pages/          Home, Events, NotFound, admin/*
│       └── styles/         global.css, events.css, admin.css
└── server/
    ├── .env.example
    ├── src/
    │   ├── index.js, app.js, db.js, seed.js, createAdmin.js
    │   ├── resources.js    single source for content types
    │   ├── lib/            auth, captcha, mailer, validate
    │   └── routes/         public, auth, admin
    ├── test/api.test.js
    ├── data/               SQLite file (git-ignored)
    └── uploads/            uploaded media (git-ignored)
```

### Database access
Prepared statements via `node:sqlite` `DatabaseSync`. Table/column names only come from `resources.js` (never from user input). Migrations are additive and automatic on boot (`migrate()` creates tables and adds new columns).

### Auth
Single admin role; see AUTH-SECURITY.md.

### API style
REST + JSON. Errors: `{ "error": { "code", "message" } }`.

### External services
Gmail SMTP, Google Maps embed, WhatsApp links, Pexels media URLs (demo only).

### AI architecture
Not applicable — no AI features in the PRD.

### Environments & config
`server/.env` (see SETUP.md). Dev: Vite on 5173 proxies `/api` and `/uploads` to 4000. Prod: `NODE_ENV=production`, one Node process on `PORT`, behind Nginx/Caddy with HTTPS.

### Errors & logging
Central Express error handler returns safe messages; details to stdout. Mail failures are logged and never lose the enquiry. Admin actions are written to `audit_log`.

### Security boundaries
Browser is untrusted. All validation server-side. Admin cookie scoped to `/api`, SameSite=Strict, plus a required `X-Requested-With` header on writes. Uploads served with a sandboxing CSP and `nosniff`.

### Testing & deployment
`npm test` (node:test API tests). Build with `npm run build`, run `npm start` under PM2/systemd behind HTTPS reverse proxy. CI later: GitHub Actions running test + build.

## Future scalability (not built now)
Postgres if multi-site/multi-admin is needed; S3/R2 + CDN for media; image resizing pipeline (sharp → WebP/AVIF); Redis-backed rate limit and captcha store for multiple instances; SSR/prerender for SEO.

## Assumptions
- ASSUMPTION: Traffic is modest (thousands of visits/day), so one Node process + SQLite is sufficient.

## Decisions needed
- DECISION NEEDED: Hosting provider (see PRD).

## Conflicts found
None.

## Glossary
- **Resource**: a content type defined in `server/src/resources.js`.

## Changelog
- 0.1 (2026-12-11): First draft, written alongside the v0.1 build.
- 0.2 (2026-12-11): Added About (/about), Services (/services) and Our Work (/our-work) pages, each with its own hero slides, sections, counters and admin control.
- 0.3 (2026-12-11): Added `docs/screenshots/` with home and events page screenshots.
