# Coding Agent Rules

> From the Coledra vibecoding kit. Claude Code reads this file automatically.

## Before writing any code
1. Read `docs/PRD.md`, `docs/ARCHITECTURE.md` and `docs/PLAN.md`.
2. Find the current task in `docs/PLAN.md` and the matching feature ID section in `docs/FEATURES.md`.
3. Read only the other docs that task needs (DATABASE, API, DESIGN, AUTH-SECURITY, INTEGRATIONS …).

## While coding
- Follow the stack, folder structure and naming in `docs/ARCHITECTURE.md` exactly. Do not add a new library without asking.
- Use table/column names from `docs/DATABASE.md`, endpoints from `docs/API.md`, tokens and components from `docs/DESIGN.md`, env names from `docs/SETUP.md`.
- Admin-managed content types are defined once in `server/src/resources.js`; the DB, validation and admin forms are generated from it.
- Build only the current task. Do not refactor unrelated code or add unrequested features.
- Every screen handles loading, empty and error states (DESIGN.md).
- Never commit secrets. Validate all input on the server. Enforce roles on the backend (AUTH-SECURITY.md).
- If the docs are missing something or conflict, stop and ask. Do not guess silently.

## After each task
- Run `npm test` and `npm run build`.
- Tick the task in `docs/PLAN.md`.
- If you changed a schema, endpoint, env variable or folder, update the matching doc in the same change and add a Changelog line.
- Summarise: what changed, files touched, how to verify, anything left open.

## When something breaks
Reproduce → isolate → fix the root cause → verify → add a test so it does not come back.
