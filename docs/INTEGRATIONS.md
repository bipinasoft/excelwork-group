# INTEGRATIONS
| Field | Value |
|---|---|
| Project | Excelwork Group website |
| Version | 0.1 |
| Depends on | PRD.md, ARCHITECTURE.md, API.md, SETUP.md, FEATURES.md, AUTH-SECURITY.md |
| Status | Draft |

MCP.md: Not applicable — no MCP servers.

## Gmail SMTP (F-05, F-06)
- **Get credentials**: Google Account → Security → turn on 2-Step Verification → *App passwords* → create one named "Excelwork Website". Docs: https://support.google.com/accounts/answer/185833
- **Env**: `SMTP_HOST=smtp.gmail.com`, `SMTP_PORT=465`, `SMTP_USER`, `SMTP_APP_PASSWORD`, `ENQUIRY_TO`, `EVENT_ENQUIRY_TO`.
- **Behaviour**: enquiry is saved first, then emailed (`lib/mailer.js`), `Reply-To` = customer email. Timeouts 10–15 s. On failure the enquiry stays in Admin with "Email sent: No" and a `[mail]` log line.
- **Limits**: Gmail ≈ 500 messages/day: plenty for enquiries. Cost ₹0.
- **Test**: set the env, restart, submit a form, check both inboxes and spam.
- **Upgrade path**: Zoho Mail / Google Workspace SMTP on the company domain for better deliverability (just change the SMTP_* values).

## Captcha (self-hosted)
`svg-captcha` math challenge, stored in memory (single process). No keys, no tracking. If you later run several server instances, move the store to Redis or switch to Cloudflare Turnstile.

## Google Maps embed
`https://www.google.com/maps?q=<settings.map_query>&output=embed`, no API key needed. Change the query in Admin → Settings.

## WhatsApp
Click-to-chat `https://wa.me/<digits>?text=…`. Numbers in Admin → Settings (digits with country code, e.g. 919xxxxxxxxx).

## Pexels (demo media only)
Seed data links to free Pexels photos/videos (https://www.pexels.com/license/). Replace them with the company’s own photos via Admin uploads before launch, or download and upload them so the site does not depend on Pexels.

## Secret management
Secrets only in `server/.env` on the server; never in Git, admin UI or client code. Rotate the App Password if a laptop is lost.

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
