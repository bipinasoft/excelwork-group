# Excelwork Group website

Corporate website, Event Management microsite and admin panel for **Excelwork Group**, Odisha: electrical, civil and solar contractor for government departments, event management in Bhubaneswar and Cuttack, and property investment. Built by Coledra Solutions.

## Highlights
- Cinematic full-screen hero with photo and video slides (home and events)
- Corporate landing page: about, divisions, agri-power story, projects across Odisha, properties, clients, districts, testimonials, contact with map
- **About Us**, **Services** and **Our Work** pages, each with its own hero and admin-managed sections
- Separate **Event Management** page with its own maroon/gold theme, partner venues, photo gallery, wedding films and an event enquiry form that emails a personal inbox
- Enquiry forms with self-hosted captcha, honeypot and rate limiting; every enquiry saved in the admin even if email fails
- Floating WhatsApp button and logo back-to-top button
- **Admin panel** at `/admin`: manage every section, slide, photo, video, project, venue, client, counter, testimonial, setting and enquiry
- Brand kit with three logo directions and an Events sub-brand (`brand/index.html`)

## Tech stack
React 19 + Vite · Express 5 · SQLite (built into Node 22) · zod · helmet · nodemailer (Gmail). See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Quick start
```bash
npm run setup                      # install everything
copy server\.env.example server\.env   # then edit it (macOS/Linux: cp)
npm run dev                        # site http://localhost:5173 · admin /admin
```
Full guide: [docs/SETUP.md](docs/SETUP.md). The first admin login comes from `ADMIN_EMAIL` / `ADMIN_PASSWORD` in `server/.env`.

## Production
```bash
npm run build
npm start                          # serves site + API on PORT (default 4000)
```
Run behind HTTPS (Nginx/Caddy) with `NODE_ENV=production`. Back up `server/data` and `server/uploads`.

## Docker
```bash
cp server/.env.example server/.env     # set JWT_SECRET, admin login, Gmail app password
docker compose up -d --build           # site + API on http://localhost:4000
```
One container builds the React site and serves it with the API. The database and uploads live in the
`excelwork-data` and `excelwork-uploads` volumes, so they survive rebuilds.

**HTTPS on a server:** point the domain's DNS at the server, add `DOMAIN=excelworkgroup.in` to a root `.env`,
set `CLIENT_ORIGIN=https://excelworkgroup.in` in `server/.env`, then run
`docker compose --profile https up -d --build`. Caddy gets the certificate automatically.
Admin login needs HTTPS in production (secure cookie), so use this profile on a live server.

**Backup:**
```bash
docker compose exec app node -e "new (require('node:sqlite').DatabaseSync)('data/excelwork.db').exec(\"VACUUM INTO 'data/backup.db'\")"
docker compose cp app:/app/server/data/backup.db ./backup-$(date +%F).db
docker compose cp app:/app/server/uploads ./uploads-$(date +%F)
```
Other commands: `docker compose logs -f app`, `docker compose exec app npm run create-admin`.

## Folder structure
`brand/` logos and brand board · `client/` React app · `server/` API, database, uploads · `docs/` project documentation.

## Tests
`npm test`: see [docs/TESTING.md](docs/TESTING.md).

## Demo content
Photos and videos are free Pexels media linked by URL, and client names, hotels, numbers and testimonials are **placeholders**. Replace them from the admin panel before going live.

## Documentation
| Doc | What it covers |
|---|---|
| [PRD](docs/PRD.md) | Goals, users, features F-01…F-13 |
| [DESIGN](docs/DESIGN.md) | Colours, fonts, components, layouts |
| [ARCHITECTURE](docs/ARCHITECTURE.md) | Stack, folders, data flow |
| [DATABASE](docs/DATABASE.md) | Tables, migrations, backups |
| [API](docs/API.md) | Endpoints and errors |
| [PLAN](docs/PLAN.md) | Build phases and launch checklist |
| [SETUP](docs/SETUP.md) | Install, env variables, run |
| [FEATURES](docs/FEATURES.md) | Where each feature lives, how to test |
| [AUTH-SECURITY](docs/AUTH-SECURITY.md) | Login, sessions, OWASP controls |
| [INTEGRATIONS](docs/INTEGRATIONS.md) | Gmail, captcha, maps, WhatsApp |
| [TESTING](docs/TESTING.md) | Test strategy and checklists |

## License
Proprietary. © Excelwork Group. All rights reserved.
