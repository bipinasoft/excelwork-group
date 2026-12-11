# PLAN
| Field | Value |
|---|---|
| Project | Excelwork Group website |
| Version | 0.1 |
| Depends on | PRD.md, DESIGN.md, ARCHITECTURE.md, DATABASE.md, API.md |
| Status | Draft |

AGENTS.md: Not applicable — no AI features.

## Phase 0 · Setup (done when `npm run dev` shows a page)
- [x] Monorepo with `client/` + `server/`, root scripts · S · High
- [x] `.env.example`, git-ignore secrets, data, uploads · S · High

## Phase 1 · Foundation (done when content API serves seeded data)
- [x] `resources.js` + auto-migrating SQLite schema · M · High · F-10
- [x] Seed demo content with Pexels media · M · High · F-01–F-04
- [x] `GET /api/content` with 30 s cache · S · High
- [x] Brand kit: logos, palette, type (`brand/`) · M · High · F-13

## Phase 2 · Core features (done when both pages render all sections)
- [x] Hero slider (image/video, Ken Burns) · M · High · F-01
- [x] Home page sections · L · High · F-02
- [x] Events page + theme · L · High · F-03
- [x] Gallery + lightbox + films · M · High · F-04
- [x] WhatsApp + back-to-top · S · Medium · F-07, F-08

- [x] About, Services, Our Work pages · L · High · F-14

## Phase 3 · Integrations (done when an enquiry arrives by email)
- [x] Captcha + honeypot + rate limit · S · High · F-05, F-06
- [x] Enquiry API saves then emails via Gmail · M · High · F-05, F-06
- [ ] Add Gmail app password to `server/.env` and send a live test · S · High · depends on owner

## Phase 4 · Admin (done when staff can edit every section)
- [x] Login, session cookie, change password · M · High · F-09
- [x] Generic content manager + uploads · L · High · F-10
- [x] Enquiries inbox + CSV · M · High · F-11
- [x] Settings form · S · High · F-12

## Phase 5 · Hardening & launch
- [x] API tests (`npm test`) · M · High
- [ ] Replace placeholder clients, hotels, numbers, testimonials, photos · M · High · owner
- [ ] Pick final logo; export final vector + PNG set · S · High · F-13
- [ ] Choose hosting + domain; deploy behind HTTPS (Docker + Caddy ready) · M · High
- [ ] Daily backup cron for DB + uploads · S · High
- [ ] Lighthouse pass (≥ 90 performance/accessibility) on real photos · S · Medium
- [ ] Push to the GitHub repo · S · Medium

## Production-readiness checklist
- [ ] `NODE_ENV=production`, strong `JWT_SECRET`, admin password changed
- [ ] HTTPS, HSTS at proxy; `trust proxy` correct
- [ ] SMTP verified with a real enquiry (both inboxes)
- [ ] Backups tested by restoring
- [ ] Placeholder content removed
- [ ] Google Search Console + sitemap

## Assumptions
-

## Decisions needed
- DECISION NEEDED: Hosting and domain (blocks Phase 5).

## Conflicts found
None.

## Glossary
-

## Changelog
- 0.1 (2026-12-11): First draft, written alongside the v0.1 build.
- 0.2 (2026-12-11): Added About (/about), Services (/services) and Our Work (/our-work) pages, each with its own hero slides, sections, counters and admin control.
- 0.3 (2026-12-11): Added Docker setup (Dockerfile, docker-compose.yml with optional Caddy HTTPS profile, .dockerignore).
