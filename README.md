# YaSu Venture CRM

A production-ready full-stack CRM built with Next.js 15 (App Router), TypeScript, Tailwind CSS, shadcn/ui primitives, Prisma ORM, and PostgreSQL (Neon). Auth uses JWT + bcrypt with server-side session rows. Email reminders are sent via Resend. Optional file uploads via Cloudinary signed uploads. Deploys directly to Vercel — no separate backend.

---

## Stack versions

| Package | Version |
|---|---|
| next | 15.1.3 |
| react / react-dom | 19.0.0 |
| typescript | 5.6.x |
| tailwindcss | 3.4.17 |
| prisma / @prisma/client | 6.1.x |
| zod | 3.24.x |
| jose (JWT) | 5.9.x |
| bcryptjs | 2.4.3 |
| resend | 4.0.x |
| cloudinary | 2.5.x |
| recharts | 2.15.x |
| xlsx | 0.18.5 |
| papaparse | 5.4.x |

## Environment variables (exactly these 7)

Create `.env` from `.env.example`:

```
DATABASE_URL=postgres://...neon.tech/...?sslmode=require
JWT_SECRET=<openssl rand -base64 48>
RESEND_API_KEY=re_xxx
CLOUDINARY_CLOUD_NAME=xxx
CLOUDINARY_API_KEY=xxx
CLOUDINARY_API_SECRET=xxx
NEXT_PUBLIC_APP_URL=https://your-domain.vercel.app
```

## Setup

```bash
npm install                # installs deps; postinstall runs `prisma generate`
cp .env.example .env       # then fill in the 7 vars
npm run db:migrate:dev     # first time: creates tables + the initial migration
# OR on subsequent envs / Vercel: npm run db:migrate
npm run db:seed            # creates admin + 34 categories
npm run dev                # http://localhost:3000
```

## Default admin

```
Email:    sujixd96@gmail.com
Password: Noteliohub@69
```

The seed (`prisma/seed.ts`) upserts the admin and the full category list.

## Build & run

```bash
npm run build              # prisma generate + next build
npm start                  # production server
```

## Deploy to Vercel

1. Push this folder to GitHub.
2. Import the repo on Vercel.
3. Add the 7 environment variables in Project Settings → Environment Variables.
4. Build command: `npm run build` (default). Install command: `npm install` (default).
5. After the first deploy, run migrations once against your production database:
   - locally with prod `DATABASE_URL`: `npm run db:migrate && npm run db:seed`
   - or add a one-off Vercel build step: `prisma migrate deploy && tsx prisma/seed.ts`.
6. `vercel.json` registers a daily cron at 09:00 UTC hitting `/api/cron/follow-up-reminders` which sends Resend emails for due follow-ups.

## Folder structure

```
yasu-venture-crm/
├─ prisma/
│  ├─ schema.prisma
│  └─ seed.ts
├─ src/
│  ├─ middleware.ts
│  ├─ app/
│  │  ├─ layout.tsx, page.tsx, globals.css
│  │  ├─ (auth)/login/page.tsx
│  │  ├─ (dashboard)/
│  │  │  ├─ layout.tsx
│  │  │  ├─ dashboard/page.tsx
│  │  │  ├─ leads/page.tsx, leads/[id]/page.tsx
│  │  │  ├─ categories/page.tsx, categories/[id]/page.tsx
│  │  │  ├─ follow-ups/page.tsx
│  │  │  ├─ projects/page.tsx, projects/[id]/page.tsx
│  │  │  ├─ finance/page.tsx
│  │  │  ├─ activity/page.tsx
│  │  │  └─ admin/{users,logs}/page.tsx
│  │  └─ api/
│  │     ├─ auth/{login,logout,me}/route.ts
│  │     ├─ leads/route.ts, leads/[id]/route.ts, leads/import/route.ts
│  │     ├─ notes/route.ts
│  │     ├─ categories/route.ts, categories/[id]/route.ts
│  │     ├─ follow-ups/route.ts, follow-ups/[id]/route.ts
│  │     ├─ projects/route.ts, projects/[id]/route.ts
│  │     ├─ payments/route.ts
│  │     ├─ finance/summary/route.ts
│  │     ├─ activity/route.ts
│  │     ├─ users/route.ts, users/[id]/route.ts
│  │     ├─ uploads/sign/route.ts
│  │     └─ cron/follow-up-reminders/route.ts
│  ├─ components/
│  │  ├─ ui/        # shadcn primitives (button, input, card, dialog, etc.)
│  │  ├─ layout/    # sidebar, topbar
│  │  ├─ dashboard/ # charts
│  │  ├─ leads/, categories/, projects/, finance/, admin/
│  └─ lib/
│     ├─ prisma.ts, auth.ts, jwt.ts, password.ts
│     ├─ activity.ts, resend.ts, cloudinary.ts
│     ├─ utils.ts, validators.ts
├─ next.config.ts, tailwind.config.ts, postcss.config.js, tsconfig.json
├─ components.json
├─ vercel.json
├─ package.json, .env.example, .gitignore
```

## Database schema (Prisma)

See `prisma/schema.prisma`. Models:

- `User` (with `Role = ADMIN | SALES_EXECUTIVE`)
- `Session` (server-side JWT session — logout invalidates the row)
- `Category` (seeded with 34, plus admin-created custom)
- `Lead` (status enum, score, assigned user, indexed for fast search/filter)
- `Note` (unlimited per lead, with user + timestamp)
- `FollowUp` (due date, reminded flag, completion)
- `Project` (created from Closed lead; total/advance, delivery, progress 0/25/50/75/100)
- `Payment` (advance/milestone/final — drives finance aggregates)
- `ActivityLog` (every mutation writes one — full audit timeline)

## Features

- **Auth** — JWT (jose) HS256 in httpOnly cookie, bcrypt password hash, server-side `Session` row, real logout.
- **Roles** — Middleware-protected routes; admin-only routes for users/logs/category creation/lead delete.
- **Dashboard** — 9 KPIs + 4 charts (status distribution, monthly leads, category performance, conversion funnel). All values are live Prisma aggregates.
- **Leads** — CRUD, search (name/phone/website/owner), filters (category/status/assigned), unlimited notes, follow-ups, click-to-call/WhatsApp/Google/Website, lead score, assignment.
- **Categories** — 34 seeded + custom; each category page has a "Upload Leads" button.
- **Import** — JSON / CSV / XLSX, validated with zod against the spec shape, transactional insert, rejected if invalid.
- **Follow-ups** — Schedule, complete, delete. Daily Vercel cron sends Resend email to the assigned user for due items.
- **Projects** — Created automatically when a lead is moved to Closed. Track total, advance, pending, progress, delivery, status.
- **Finance** — Revenue, advance, pending, contracted, monthly revenue chart.
- **Activity Timeline** — Server-side log for every mutation (lead added/edited/status changed/note/follow-up/project/payment).
- **Admin Panel** — Create/delete users, change roles, view audit logs, manage categories.
- **Cloudinary** — Signed-upload endpoint for optional file uploads (see `/api/uploads/sign`).

## Notes

- The dialer opens natively on mobile via `tel:` links.
- WhatsApp uses the stored link when present, else falls back to `https://wa.me/<digits>`.
- The cron route is restricted to Vercel cron user-agent in production. Vercel sends a `vercel-cron/1.0` UA automatically.
- All env vars are server-only except `NEXT_PUBLIC_APP_URL`.

## Migration commands

```bash
# Generate Prisma client (also run by postinstall)
npx prisma generate

# Dev: create + apply a new migration
npx prisma migrate dev --name <change_name>

# Production: apply existing migrations
npx prisma migrate deploy

# Seed
npx prisma db seed
# or
npm run db:seed
```

## License

Proprietary — YaSu Venture.
