# DATABASE
| Field | Value |
|---|---|
| Project | Excelwork Group website |
| Version | 0.1 |
| Depends on | PRD.md, ARCHITECTURE.md |
| Status | Draft |

SQLite file at `DB_PATH` (default `server/data/excelwork.db`), WAL mode, foreign keys on.

## System tables
**admin_users** (F-09): `id` INTEGER PK · `email` TEXT UNIQUE NOCASE NOT NULL · `password_hash` TEXT NOT NULL (bcrypt 12) · `token_version` INTEGER DEFAULT 0 (bump = revoke sessions) · `last_login_at` TEXT · `created_at` TEXT.

**settings** (F-12): `key` TEXT PK · `value` TEXT · `updated_at`.

**enquiries** (F-05, F-06, F-11): `id` PK · `type` TEXT CHECK in (general, event) · `name` NOT NULL · `email` · `phone` NOT NULL · `subject` · `service` · `message` · `event_type` · `event_date` (YYYY-MM-DD) · `guests` INTEGER · `city` · `venue` · `budget` · `status` DEFAULT 'new' (new, in-progress, closed, spam) · `email_sent` INTEGER DEFAULT 0 · `notes` · `ip` · `created_at` · `updated_at`. Index `idx_enquiries_type_status (type, status, created_at DESC)` for inbox filters.

**audit_log**: `id` · `admin_id` · `action` · `entity` · `entity_id` · `created_at`.

## Content tables (generated from `server/src/resources.js`)
Every content table also has `id` PK, `sort_order` INTEGER DEFAULT 0, `active` INTEGER DEFAULT 1, `created_at`, `updated_at`, and index `(active, sort_order)`.

| Table | Feature | Fields |
|---|---|---|
| hero_slides | F-01 | page (home/events), eyebrow, title*, subtitle, media_type (image/video), media_url*, poster_url, cta_label, cta_link |
| blocks | F-02, F-03 | page, key* (UNIQUE with page), eyebrow, title, subtitle, body, image_url |
| services | F-02, F-03, F-14 | page (home/about/services/work/events), division, title*, summary, details, icon, image_url |
| projects | F-02 | category (electrical/civil/solar/agri-power), title*, district, department, year, description, image_url*, featured |
| gallery | F-04 | album, media_type, media_url*, poster_url, caption, featured |
| venues | F-03 | name*, city, category, image_url |
| clients | F-02, F-03 | name*, kind (client/empanelment/vendor), logo_url, page (home/events/both) |
| properties | F-02 | title*, city, kind, status, description, image_url |
| stats | F-02, F-03 | page, label*, value*, suffix |
| testimonials | F-02, F-03 | page, name*, role, quote* |
| districts | F-02 | name* |

```mermaid
erDiagram
  admin_users ||--o{ audit_log : performs
  enquiries }o--|| settings : "routed by ENQUIRY_TO / EVENT_ENQUIRY_TO (env)"
  blocks { int id text page text key }
  hero_slides { int id text page }
```
(Content tables are independent; there are no foreign keys between them.)

## Migrations
Automatic and additive on server start (`migrate()` in `db.js`): `CREATE TABLE IF NOT EXISTS` and `ALTER TABLE ADD COLUMN` for fields newly added to `resources.js`. Destructive changes require a manual SQL script.

## Seed data
`npm --prefix server run seed` seeds demo content if empty; `-- --force` wipes content tables and reseeds (enquiries and admins kept). First admin is created from `ADMIN_EMAIL` / `ADMIN_PASSWORD`.

## Validation at DB level
CHECK on `enquiries.type`; UNIQUE (`blocks.page`, `blocks.key`), UNIQUE `admin_users.email`. All other validation in zod (API).

## Audit / soft delete
Hiding uses `active = 0` (soft). Delete is hard and audited. `blocks` cannot be deleted, only hidden.

## Retention, backups, PII
Enquiries contain PII (name, phone, email, IP). Keep 24 months, then delete or anonymise (manual for v1). Back up daily: `sqlite3 data/excelwork.db ".backup backups/excelwork-$(date +%F).db"` plus `uploads/`. Never commit `data/`.

## Assumptions
- ASSUMPTION: 24-month retention is acceptable.

## Decisions needed
- DECISION NEEDED: Retention period for enquiries.

## Conflicts found
None.

## Glossary
-

## Changelog
- 0.1 (2026-12-11): First draft, written alongside the v0.1 build.
- 0.2 (2026-12-11): Added About (/about), Services (/services) and Our Work (/our-work) pages, each with its own hero slides, sections, counters and admin control.
