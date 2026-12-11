# AUTH-SECURITY
| Field | Value |
|---|---|
| Project | Excelwork Group website |
| Version | 0.1 |
| Depends on | PRD.md, ARCHITECTURE.md, DATABASE.md, API.md, SETUP.md, FEATURES.md |
| Status | Draft |

## Approach
Single **admin** role. Email + password → server issues an HS256 JWT (`sub`, `v` = token_version, 8 h) in an **httpOnly, SameSite=Strict, Secure (prod)** cookie scoped to `/api`. Chosen over localStorage tokens to keep the token out of JavaScript (XSS-resistant). No public registration; admins are created via `npm run create-admin` or the first-run env vars.

## Enforcement points
- Backend: `requireAdmin` middleware on every `/api/admin/*` route; checks signature, expiry, user exists, `token_version` matches.
- Frontend: `/admin` shows Login when `/api/auth/me` returns 401; any 401 during use returns to Login. (UX only; the backend is the real gate.)

## Flows
Login `POST /api/auth/login` · Logout `POST /api/auth/logout` · Me `GET /api/auth/me` · Change password `POST /api/auth/change-password` (bumps `token_version`, re-issues cookie, other sessions revoked). Password reset: run `create-admin` on the server (no email reset in v1).

## Controls
| Threat | Control |
|---|---|
| Brute force | 10 failed logins / 15 min / IP; bcrypt cost 12; constant-time compare with dummy hash for unknown emails |
| CSRF | SameSite=Strict cookie + required `X-Requested-With: ewg-admin` header on admin writes |
| XSS | React escaping; strict CSP (`script-src 'self'`); no user HTML rendered (captcha SVG is server-generated); uploads served with `sandbox` CSP + nosniff |
| SQL injection | Prepared statements; table/column names only from `resources.js` whitelist |
| Spam | Self-hosted captcha (single-use, 10 min), honeypot field, 8 enquiries / 15 min / IP |
| File upload abuse | MIME whitelist, random file names, 80 MB limit, never executed |
| Secrets | Only in `server/.env` (git-ignored). Gmail via App Password, not the account password |
| Headers | helmet: CSP, HSTS (prod via proxy), frameguard, referrer-policy, noSniff |
| CSV injection | Cells starting with `= + - @` are prefixed with `'` |
| Audit | `audit_log` records login, create, update, delete, upload |

## OWASP Top 10 (2021)
A01 access control → requireAdmin on all admin routes · A02 crypto → bcrypt, HTTPS, httpOnly cookie · A03 injection → zod + prepared statements · A04 insecure design → save-then-email, single role · A05 misconfig → helmet, no x-powered-by, JWT_SECRET check on boot · A06 components → `npm audit` before release · A07 auth failures → rate limit, session revocation · A08 integrity → lockfiles committed · A09 logging → audit_log + server logs · A10 SSRF → server never fetches user-supplied URLs.

## Env variables
`JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `SMTP_*`, `NODE_ENV`.

## Testing checklist
Covered in `server/test/api.test.js`: 401 without login, wrong password, login sets HttpOnly cookie, CSRF header required, invalid media URL rejected, hidden content not public, captcha single-use, honeypot.

## Assumptions
- ASSUMPTION: One or two trusted staff will use the admin.

## Decisions needed
- DECISION NEEDED: Do you want email-based password reset (needs SMTP) in v2?

## Conflicts found
None.

## Glossary
-

## Changelog
- 0.1 (2026-12-11): First draft, written alongside the v0.1 build.
- 0.2 (2026-12-11): Added About (/about), Services (/services) and Our Work (/our-work) pages, each with its own hero slides, sections, counters and admin control.
