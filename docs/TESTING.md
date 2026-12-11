# TESTING
| Field | Value |
|---|---|
| Project | Excelwork Group website |
| Version | 0.1 |
| Depends on | All documents in docs/ |
| Status | Draft |

## Strategy
Small pyramid: API integration tests (node:test, in-memory SQLite) cover security-critical paths; manual E2E checklist for UI; Lighthouse for performance/accessibility.

## Run
```bash
npm test            # server/test/api.test.js (7 tests)
npm run build       # client compiles
```

## Automated cases (current)
| # | Case | Feature |
|---|---|---|
| 1 | `/api/content` returns seeded sections | F-02, F-03 |
| 2 | Wrong captcha → 400 CAPTCHA | F-05 |
| 3 | Event enquiry saved; captcha cannot be reused | F-06 |
| 4 | Honeypot filled → 400 | F-05 |
| 5 | Admin route without cookie → 401 | F-09 |
| 6 | Wrong password → 401 | F-09 |
| 7 | Login sets HttpOnly cookie; CSRF header required; create/hide/delete; bad media URL rejected; hidden item not public | F-09, F-10 |

## Manual E2E (before each release)
- Home: hero slides + video, chips filter, all anchors from nav, WhatsApp opens, back-to-top.
- Events: theme, gallery filters, lightbox keys, films play, event form success.
- Admin: login, edit each content type, upload image + MP4, hide section, settings, enquiry status/notes/CSV, change password.
- Browsers: Chrome, Safari iOS, Chrome Android, Edge. Widths 360, 768, 1366, 1920.
- Accessibility: keyboard only, screen reader labels, reduced motion.

## Performance targets
Lighthouse mobile ≥ 90 performance, ≥ 95 accessibility on production with real images. JS gzip: main ≈ 97 kB, events 3 kB, admin 7 kB.

## Security checks
OWASP items in AUTH-SECURITY.md; `npm audit`; try uploading `.html`/`.exe` (must be rejected).

## Bug report template
Title · Page/URL · Steps · Expected · Actual · Screenshot · Device/browser · Severity (S1 site down / S2 feature broken / S3 cosmetic).

## Known gaps
No frontend unit tests or automated browser E2E yet (add Playwright in v2).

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
