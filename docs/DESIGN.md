# DESIGN
| Field | Value |
|---|---|
| Project | Excelwork Group website |
| Version | 0.1 |
| Depends on | PRD.md |
| Status | Draft |

## Visual direction
Corporate pages feel **engineered, trustworthy and cinematic**: midnight navy, solar amber, full-bleed photography of Odisha’s fields, power lines and solar sites. The Events page switches to a **royal wedding-card** feel: maroon, temple gold, blush, serif display type with script accents.

Principles: 1) Photography leads, UI frames it. 2) One accent colour per theme. 3) Generous whitespace, strong type hierarchy. 4) Motion is slow and purposeful (no bouncing). 5) Every number, phone and form is one tap away on mobile.

## Colour tokens
| Token | Hex | Use | Text pair (contrast) |
|---|---|---|---|
| `--navy` | #0B1B34 | primary bg/text | white 16.9:1 |
| `--amber` | #F5A524 | accent, CTAs | navy on amber 8.9:1 |
| `--amber-ink` | #8A5600 | amber text on light | on white 5.6:1 |
| `--ivory` | #FAF7F0 | alt section bg | navy 16.2:1 |
| `--slate` | #5B6779 | body text secondary | on white 5.7:1 |
| `--green` | #1F9D6B | solar/agri tags | white 3.4:1 (large/bold only) |
| `--maroon` (events) | #6E1A2E | events primary | white 12.3:1 |
| `--gold` (events) | #D9B66A | events accent | maroon-deep #3A0D18 on gold 8.6:1 |
| `--ev-gold-ink` | #8A6420 | gold text on light | on cream 5.0:1 |
| `--ev-blush` | #F9EEE9 | events alt bg | maroon 10.9:1 |
| `--wa` | #25D366 | WhatsApp button only | white icon |

## Typography
- Corporate: **Sora** (headings, 650–800), **Inter** (body 16 px / 1.65).
- Events: **Cormorant Garamond** 500/600 (+ italic) for headings and quotes; **Pinyon Script** for eyebrows/accents only.
- Self-hosted via @fontsource (no Google Fonts request).
- Scale: h1 clamp(2.4rem, 6vw, 5rem) · h2 clamp(1.9rem, 3.4vw, 3rem) · h3 1.25rem · body 1rem · small .85rem.

## Spacing, grid, breakpoints
Spacing 4/8/12/16/24/32/48/72/128. Container 1240 px with 20 px gutters. Radii 10/18/28. Breakpoints: 560, 640, 720, 860, 960, 1024 px. Cards: 3-col → 2-col (≤1024) → 1-col (≤640).

## Components
Header (transparent → solid on scroll; mobile drawer) · Logo (corporate / events, light) · Hero slider · SectionHead (eyebrow/title/subtitle) · Reveal (fade-up on view) · Stats (count-up) · Service card · Project card (hover reveals description) · Chips filter · Masonry gallery + Lightbox · Venue card · Film tile · Client marquee · Quote card · EnquiryForm (general/event) with Captcha · Floating WhatsApp · Back-to-top with logo & progress ring · Footer. Buttons: primary, glass, ghost, gold; sizes md/lg; states hover (lift 2px), focus (3px amber ring), disabled.

## Navigation & forms
Home nav: About, Services, Projects, Properties, Events (page), Contact + “Get a quote”. Events nav: Services, Venues, Gallery, Films, Excelwork Group + “Plan your event”. Forms: labels above inputs, required marked *, native validation + server message shown in a red alert box, success replaces form with a thank-you card.

## States
Loading: full-screen navy with pulsing logo. Error: logo + message + Try again. Empty: section hidden; gallery shows “Gallery coming soon”. Admin: “Nothing here yet” + Add button.

## Motion
Hero crossfade 1.4 s; Ken Burns 14 s; reveal 0.9 s `cubic-bezier(.22,.61,.36,1)`; hover lifts 0.25–0.4 s; counters 1.8 s ease-out. All disabled under `prefers-reduced-motion`.

## Responsive
Mobile: hero text 2.4 rem, arrows smaller, scroll cue hidden; nav becomes a drawer; contact form moves above contact list; project descriptions always visible.

## Accessibility
Skip link, landmark elements, alt text on content images, aria-labels on icon buttons, focus-visible rings, lightbox closes on Esc and supports arrow keys, carousel dots are tabs with aria-selected, colour pairs above meet AA.

## Page layouts
- **Home**: hero → stats band → about split → services grid (ivory) → agri feature (parallax) → projects grid with chips → events teaser (maroon) → properties (ivory) → clients marquee → districts (navy) → testimonials → contact split (ivory) → footer.
- **Events**: hero → intro split with arch photo → services (blush) → stats (maroon) → venues grouped by city → gallery (blush) → films (dark) → empanelments → testimonials (blush) → enquiry split over photo.
- **Admin**: left sidebar (navy) grouped by Content / Events / Site; top bar; content area with cards and tables; modal forms.
- **404**: centred logo, message, back home.

## Assumptions
- ASSUMPTION: Brand colours approved with logo concept A.

## Decisions needed
- DECISION NEEDED: Approve palette or request a variation (e.g. teal instead of green for agri).

## Conflicts found
None.

## Glossary
-

## Changelog
- 0.1 (2026-12-11): First draft, written alongside the v0.1 build.
- 0.2 (2026-12-11): Added About (/about), Services (/services) and Our Work (/our-work) pages, each with its own hero slides, sections, counters and admin control.
