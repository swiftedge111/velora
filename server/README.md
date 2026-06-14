# Velora — Backend API

Express + Prisma 7 + PostgreSQL API for the Velora consignment & tracking platform.

## Stack
- **Express 5** (REST API)
- **Prisma 7** with the **pg driver adapter** (`@prisma/adapter-pg`)
- **PostgreSQL** (local in dev; Supabase in production)
- **JWT** auth (24h sessions), **bcrypt** password hashing, **zod** validation

## Prerequisites
- Node 18+ and a running PostgreSQL instance.
- Local dev uses the database `velora_db` (already created).

## Environment (`.env`)
| Variable | Purpose |
|---|---|
| `DATABASE_URL` | Postgres connection string. Local default points at `velora_db`. |
| `PORT` | API port (default `4000`). |
| `CORS_ORIGIN` | Comma-separated allowed origins. Any `localhost:*` is always allowed in dev. |
| `JWT_SECRET` | **Change before deploying.** Signs admin sessions. |
| `JWT_EXPIRES_IN` | Session lifetime (default `24h`). |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` / `ADMIN_NAME` | Seeded admin account. |
| `SEED_SAMPLE_PACKAGES` | `true` to also seed demo packages. |

## Setup & run (local)
```bash
npm install
npx prisma migrate dev      # apply schema (already done once)
npm run seed:admin          # create the admin (+ sample data)
npm run dev                 # start the API on http://localhost:4000 (auto-reload)
```

Sign in to the admin panel with `ADMIN_EMAIL` / `ADMIN_PASSWORD` from `.env`.
Re-running `npm run seed:admin` updates the admin password to match `.env`.

## Scripts
- `npm run dev` — dev server with auto-reload (nodemon + ts-node)
- `npm run start` — run the server once (ts-node)
- `npm run seed:admin` — create/update the admin account (+ optional sample packages)
- `npm run prisma:migrate` — create & apply a new migration
- `npm run prisma:studio` — open Prisma Studio
- `npm run typecheck` — type-check without emitting

## API surface
**Public**
- `GET  /health`
- `GET  /api/statuses` — the status catalog (label + meaning + tone)
- `GET  /api/track/:trackingNumber` — sanitized public tracking (no emails / addresses / value / internal notes)

**Admin (Bearer token required)**
- `POST /api/auth/login` → `{ token, admin }`
- `GET  /api/auth/me`
- `GET  /api/packages` (`?search=`, `?status=`)
- `POST /api/packages` — auto-generates a unique `VL-XXXX-XXXX` tracking number
- `GET|PATCH|DELETE /api/packages/:id`
- `POST|PATCH|DELETE /api/packages/:id/events[/:eventId]` — manage the status timeline
- `GET  /api/packages/stats/overview` — dashboard stats + chart data

## Data model
- **Admin** — email + bcrypt password.
- **Package** — sender, recipient, product (`category` + optional `customCategory` when "Other"), value, ETA, and three messages: `senderNote` (public), `adminComment` (public — what to do next), `internalNote` (private).
- **StatusEvent** — the timeline. Each stage has a status, optional note + location, and timestamp. The **newest event is the current status**.

## Email notifications (Resend)

Recipients are emailed automatically (branded, in Velora's colours) when a package is
registered and whenever its status changes. Sending is **fire-and-forget** and a missing
`RESEND_API_KEY` simply skips sending (the app keeps working).

**The 6 templates** (in `src/email/templates.tsx`):
| Email | When it sends |
|---|---|
| Package Registered | a package is created |
| Status Update | a normal status change |
| Action Required | status needs the recipient to act (Customs Hold, Duty & Tax, Address Issue, …) |
| Out for Delivery | status → "Out for Delivery" |
| Delivered | status → "Delivered" |
| Shipment Exception / Delay | status → Delayed, On Hold, Exception, Returned, … |

The admin chooses whether to notify via an "Email the recipient" checkbox on the register
form and the add-stage form (on by default).

**Two ways to send** (handled automatically per email):
1. **Resend Templates (recommended by the client):** upload the generated HTML to Resend,
   paste the template IDs into `.env`. The backend sends via `template: { id, variables }`.
2. **Inline HTML fallback:** if a template ID is blank, the backend renders the same React
   Email component to HTML and sends it directly — so notifications work before you finish
   uploading.

**To set up the Resend Templates:**
```bash
npm run emails:build      # renders to emails/out/{upload,preview}/ + VARIABLES.md
```
- `emails/out/preview/*.html` — open in a browser to review the designs (real sample data).
- `emails/out/upload/*.html` — paste each into Resend → Templates → Create → Import HTML.
  Resend auto-detects the `{{{variables}}}`. Publish, copy each template ID into the matching
  `RESEND_TEMPLATE_*` in `.env`. Full per-template variable list is in `emails/out/VARIABLES.md`.

Also set `RESEND_API_KEY`, `EMAIL_FROM` (an address on your verified domain), `PUBLIC_SITE_URL`
(so "Track" links point to the live site), and `SUPPORT_EMAIL`.

## Deploying with Supabase
1. Create a Postgres database on Supabase and copy its connection string.
2. Set `DATABASE_URL` to that string. If you hit SSL errors, append `?sslmode=require`.
3. Set a strong `JWT_SECRET` and your production `CORS_ORIGIN` (the deployed frontend URL).
4. Run `npx prisma migrate deploy` then `npm run seed:admin` against the Supabase database.
