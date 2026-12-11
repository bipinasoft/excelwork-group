# PRD
| Field | Value |
|---|---|
| Project | Excelwork Group website |
| Version | 0.1 |
| Depends on | - |
| Status | Draft |

**Top decisions needed**
1. `DECISION NEEDED:` Final logo direction: A Konark Sun E (recommended), B Rising Hex, C Tower Monogram. See `brand/index.html`.
2. `DECISION NEEDED:` Real client/department names, partner hotels and empanelments to publish (seeded values are placeholders).
3. `DECISION NEEDED:` Hosting: (a) a small VPS running Node (recommended, one process serves site + API), (b) shared cPanel hosting with Node.js App support, (c) Render/Railway.
4. `DECISION NEEDED:` Domain name and the Gmail account used to send enquiry emails.

## Problem & value
Excelwork Group (Odisha) works across five lines: government electrical contracting, civil works, solar integration, event management (Bhubaneswar & Cuttack) and property investment. It has no web presence that shows government departments, families planning weddings and investors that it is credible. The site gives one corporate identity with a distinct, celebratory Events sub-brand, captures enquiries reliably (saved + emailed), and lets staff update every section without a developer.

## Target users
- **Government officers / tender evaluators**: check capability, past projects, districts covered.
- **Families & corporates planning events**: view gallery, venues, and enquire.
- **Investors / land owners**: view property portfolio, contact.
- **Farmers / panchayats**: understand agri-power and solar works.
- **Admin (company staff)**: manage content and enquiries.

## User stories
- As an officer, I want to see projects by category and district so that I can judge experience.
- As a family, I want to browse wedding photos and films and send an event enquiry so that a planner calls me.
- As a visitor, I want to WhatsApp the company in one tap.
- As the admin, I want to change any text, photo, video or section visibility from a browser.
- As the owner, I want event enquiries emailed to my personal inbox.

## Features
| ID | Feature | Acceptance criteria |
|---|---|---|
| F-01 | Cinematic hero slider (home + events) | Full-screen image/video slides, auto-advance 7 s, pause on hover, arrows, dots with progress, Ken Burns on images, respects reduced motion. Admin can add/edit/hide/reorder slides. |
| F-02 | Corporate landing page | Sections: hero, counters, about, divisions/services, agri-power feature, projects (filterable), events teaser, properties, clients marquee, districts, testimonials, contact. Each section can be hidden from admin. |
| F-03 | Event Management page (`/events`) | Separate theme (maroon/gold, serif). Sections: hero, intro, services, counters, partner venues by city, gallery, films, empanelments, testimonials, event enquiry. |
| F-04 | Event gallery | Filter by album, masonry layout, lightbox with keyboard nav, photos and videos (MP4). Featured items appear on home teaser. |
| F-05 | General enquiry form + captcha | Name, phone required; server validation; self-hosted math captcha (single-use, 10 min); honeypot; rate limited 8 per 15 min per IP. Saved to DB, emailed to `ENQUIRY_TO`. |
| F-06 | Event enquiry form + captcha | Event type, date, guests, city, venue, budget. Emailed to `EVENT_ENQUIRY_TO` (personal email). Saved even if email fails. |
| F-07 | WhatsApp button | Floating, pre-filled message; events page uses events number. |
| F-08 | Back-to-top with logo | Appears after 500 px, shows scroll progress ring, logo swaps to arrow on hover. |
| F-09 | Admin authentication | Email + password, bcrypt, httpOnly cookie session (8 h), login rate limit, change password signs out other sessions. |
| F-10 | Admin content management | CRUD for slides, page sections, services, projects, gallery, venues, clients, properties, counters, testimonials, districts; image/video upload; show/hide; sort order. |
| F-11 | Admin enquiries inbox | List, filter by type/status, search, detail view with call/WhatsApp/email shortcuts, status + notes, delete, CSV export. |
| F-12 | Site settings | Company info, phones, WhatsApp, emails, address, map, socials, SEO title/description. |
| F-14 | Inner pages: About, Services, Our Work | `/about` (story, counters, values, founder message, clients, districts), `/services` (all services by division with included points, process steps), `/our-work` (all projects, filter by category and district, counters, feedback). Each has its own hero slides and sections managed in admin; home shows featured projects and links to these pages. |
| F-13 | Brand kit | 3 logo concepts + Events sub-brand, palette, typography (`brand/`). |

## Non-functional
- Performance: public JS < 100 kB gzip; images lazy-loaded; content API cached 30 s. LCP < 2.5 s on 4G for home.
- Security: OWASP Top 10 basics (see AUTH-SECURITY.md).
- Accessibility: WCAG 2.1 AA, keyboard navigable, skip link, reduced motion.
- Privacy: enquiry data used only to respond; no third-party trackers; captcha is self-hosted.
- Availability: single Node process; SQLite with WAL; daily DB backup (see DATABASE.md).

## Pages
`/` Home · `/about` About Us · `/services` Services · `/our-work` Our Work · `/events` Event Management · `/admin` (login, dashboard, enquiries, content managers, settings, password) · 404.

## Roles & permissions
| Action | Visitor | Admin |
|---|---|---|
| View public pages | ✓ | ✓ |
| Submit enquiry | ✓ | ✓ |
| Manage content, settings, enquiries | ✗ | ✓ |

## Data
Settings, content items (per resources), enquiries (PII: name, phone, email), admin users, uploaded media, audit log. Owned by Excelwork Group.

## Integrations
Gmail SMTP (enquiry email), Google Maps embed (contact map), WhatsApp click-to-chat links, Pexels (temporary demo media).

## States
Every public page: loading (logo pulse), error (retry button), empty (section hidden or "coming soon"). Forms: sending, success, error with message. Admin tables: loading, empty with "Add first" button, error.

## MVP scope
Everything in F-01…F-13.

## Later / Out of scope
Multi-admin roles, blog/news, tender documents download area, Odia language version, online payments, project detail pages, WebP image pipeline, CDN.

## Success metrics
Enquiries per month (by type), WhatsApp clicks, time-to-first-response, % of content updated by staff without developer.

## Assumptions
- ASSUMPTION: One admin role is enough for v1.
- ASSUMPTION: Seeded numbers (projects, districts, MW) and testimonials are illustrative and will be replaced.
- ASSUMPTION: English only for v1.

## Decisions needed
See the top of this document.

## Conflicts found
None.

## Glossary
- **Division**: business line (electrical, civil, solar, property, events).
- **Block**: an editable page section (title/subtitle/body/image + visibility).

## Changelog
- 0.1 (2026-12-11): First draft, written alongside the v0.1 build.
- 0.2 (2026-12-11): Added About (/about), Services (/services) and Our Work (/our-work) pages, each with its own hero slides, sections, counters and admin control.
