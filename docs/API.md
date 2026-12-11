# API
| Field | Value |
|---|---|
| Project | Excelwork Group website |
| Version | 0.1 |
| Depends on | PRD.md, ARCHITECTURE.md, DATABASE.md |
| Status | Draft |

Base URL: same origin, prefix `/api`. No versioning in v1 (single client). JSON in/out, body limit 200 kB.

## Endpoints
| Method | Path | Auth | Purpose | Feature |
|---|---|---|---|---|
| GET | /api/health | – | Liveness | – |
| GET | /api/content | – | All public content (settings, active items, blocks map) | F-01–F-04, F-12 |
| GET | /api/captcha | – (30/min) | New math captcha `{ id, svg }` | F-05, F-06 |
| POST | /api/enquiries | – (8 per 15 min) | Submit general or event enquiry | F-05, F-06 |
| POST | /api/auth/login | – (10 failures per 15 min) | Log in, sets cookie | F-09 |
| POST | /api/auth/logout | – | Clear cookie | F-09 |
| GET | /api/auth/me | admin | Current admin | F-09 |
| POST | /api/auth/change-password | admin | Change password, revoke other sessions | F-09 |
| GET | /api/admin/schema | admin | Resource + settings definitions for the UI | F-10 |
| GET | /api/admin/stats | admin | Dashboard counts | F-11 |
| GET / PUT | /api/admin/settings | admin | Read / update settings | F-12 |
| GET | /api/admin/enquiries | admin | `?type&status&search&page&limit` | F-11 |
| PATCH | /api/admin/enquiries/:id | admin | `{ status?, notes? }` | F-11 |
| DELETE | /api/admin/enquiries/:id | admin | Delete | F-11 |
| GET | /api/admin/enquiries.csv | admin | CSV export (formula-safe) | F-11 |
| POST | /api/admin/upload | admin | multipart `file` (jpg/png/webp/gif/svg/avif/mp4/webm ≤ 80 MB) → `{ url }` | F-10 |
| GET | /api/admin/:resource | admin | List items | F-10 |
| POST | /api/admin/:resource | admin | Create | F-10 |
| PUT | /api/admin/:resource/:id | admin | Partial update | F-10 |
| DELETE | /api/admin/:resource/:id | admin | Delete (not allowed for `blocks`) | F-10 |

`:resource` ∈ hero_slides, blocks, services, projects, gallery, venues, clients, properties, stats, testimonials, districts. All admin writes require header `X-Requested-With: ewg-admin`.

## POST /api/enquiries
```json
{ "type": "event", "name": "Riya Das", "phone": "+91 90000 00000", "email": "riya@example.com",
  "event_type": "Wedding", "event_date": "2027-02-14", "guests": 400, "city": "Cuttack",
  "venue": "Any", "budget": "₹10 – 25 lakh", "message": "…",
  "captcha_id": "uuid", "captcha_answer": "7", "website": "" }
```
General enquiries use `type: "general"` with optional `service`, `subject`. Response `201 { "ok": true, "id": 12 }`.
Validation: name 2–80; phone `^[+]?[\d\s-]{7,16}$`; email valid if present; message ≤ 3000; `website` (honeypot) must be empty; captcha single use, 10 min.

## Errors
`{ "error": { "code": "VALIDATION", "message": "Please enter a valid phone number" } }`
| Code | HTTP | Meaning |
|---|---|---|
| VALIDATION | 400 | Bad input |
| CAPTCHA | 400 | Wrong/expired captcha |
| UPLOAD | 400 | Bad file |
| UNAUTHENTICATED | 401 | No/expired session |
| INVALID_LOGIN | 401/400 | Wrong credentials |
| CSRF | 403 | Missing admin header |
| NOT_FOUND | 404 | Unknown item/route |
| CONFLICT | 409 | Duplicate block key |
| TOO_LARGE | 413 | Body too large |
| RATE_LIMITED | 429 | Too many requests |
| SERVER_ERROR | 500 | Unexpected |

## Pagination
Enquiries: `page` (1-based), `limit` ≤ 100; response `{ items, total, page, limit }`. Content lists are small and returned whole, ordered by `sort_order, id`.

## Security
Same-origin only (no CORS headers). Helmet CSP. Table names never come from input except via the whitelist in `resources.js`. Media URLs must be `/uploads/…` or `https://…`.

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
