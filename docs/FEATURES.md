# FEATURES
| Field | Value |
|---|---|
| Project | Excelwork Group website |
| Version | 0.1 |
| Depends on | PRD.md, DESIGN.md, ARCHITECTURE.md, DATABASE.md, API.md, PLAN.md, SETUP.md |
| Status | Draft |

Each feature: what it is, where it lives, how to test. Acceptance criteria are in PRD.md.

| ID | Frontend | Backend / data | Test checklist |
|---|---|---|---|
| F-01 Hero | `components/Hero.jsx`, `.hero*` in global.css, `.hero--events` in events.css | `hero_slides` via `/api/content`; admin `/api/admin/hero_slides` | Auto-advances; pauses on hover; video plays muted inline on iOS; hidden slide disappears |
| F-02 Home | `pages/Home.jsx` | `blocks.home.*`, services(page=home), projects, properties, clients(page≠events), districts, stats, testimonials | Hide a block in admin → section disappears; project chips filter |
| F-03 Events | `pages/Events.jsx`, `styles/events.css` (lazy chunk) | `blocks.events.*`, services(page=events), venues, gallery, clients(page≠home) | Theme switches (maroon header, lotus logo, events WhatsApp number) |
| F-04 Gallery | `components/Gallery.jsx` (Gallery + Lightbox) | `gallery` (album, media_type, featured) | Filter chips incl. Films; Esc/arrow keys in lightbox; featured items on home teaser |
| F-05 General enquiry | `components/EnquiryForm.jsx type="general"` | `POST /api/enquiries` → `enquiries` → `lib/mailer.js` to `ENQUIRY_TO` | Wrong captcha rejected; 9th submit in 15 min → 429; saved when SMTP off |
| F-06 Event enquiry | `EnquiryForm type="event"` with venues datalist | same endpoint, emailed to `EVENT_ENQUIRY_TO`, maroon email template | Date cannot be in the past; guest count numeric |
| F-07 WhatsApp | `components/FloatingActions.jsx` | `settings.whatsapp`, `settings.events_whatsapp` | Opens wa.me with pre-filled text |
| F-08 Back to top | `FloatingActions.jsx` | – | Appears after 500 px; progress ring fills |
| F-09 Admin auth | `pages/admin/Login.jsx`, `Password.jsx` | `routes/auth.js`, `lib/auth.js` | 401 without cookie; lockout after 10 failures; password change logs out others |
| F-10 Content manager | `pages/admin/ResourceManager.jsx`, `FieldInput.jsx` | `routes/admin.js` generic CRUD + upload, schema from `resources.js` | Add/edit/hide/delete each resource; upload image and MP4 |
| F-11 Enquiries inbox | `pages/admin/Enquiries.jsx`, `Dashboard.jsx` | `/api/admin/enquiries*` | Filters, search, status, notes, CSV opens in Excel safely |
| F-12 Settings | `pages/admin/SettingsForm.jsx` | `/api/admin/settings` | Phone change reflects in header/footer/contact |
| F-14 Inner pages | `pages/About.jsx`, `pages/Services.jsx`, `pages/Work.jsx`, `components/ProjectGrid.jsx`, `components/PageCta.jsx` | blocks/hero_slides/stats with page = about/services/work; services.details; projects.featured | Each page loads; hiding a block hides its section; values/process lists edit as `Title \| description` lines |
| F-13 Brand | `brand/index.html`, `client/public/brand/*.svg` | – | Logos render crisp at 16–512 px |

## Adding a new content type
1. Add an entry to `server/src/resources.js` (fields, label, group).
2. Restart the server: the table is created automatically and it appears in the admin sidebar.
3. Render it in a page from `useContent().data.<table>`.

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
