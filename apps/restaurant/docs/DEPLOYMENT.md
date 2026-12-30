# Deployment Guide — `restaurant.aadvik.solutions`

This standalone Next.js 16 + Prisma 6 Restaurant Management ERP lives inside `apps/restaurant/` so it never impacts the main Aadvik Solutions website (`https://www.aadvik.solutions`) or exceeds Vercel's Hobby serverless function limit.

## 1. Visibility & Privacy Checklist
- Zero links anywhere on `https://www.aadvik.solutions` (header, footer, homepage, services, about, or `sitemap.xml`).
- `src/app/layout.tsx` sets `robots: { index: false, follow: false }`.
- `public/robots.txt` sets `Disallow: /`.
- All private pages redirect unauthenticated visitors directly to `/login`.

## 2. Database Setup (PostgreSQL / Supabase)
**Recommended:** Create a dedicated PostgreSQL/Supabase project for Restaurant Management so it stays isolated from Aadvik Solutions production tables.

1. Run the SQL migrations in order:
   - `database/001_restaurant_schema.sql`
   - `database/002_rls_policies.sql`
2. Or push via Prisma CLI (using a local `.env` pointing to the dedicated DB):
   ```bash
   cd apps/restaurant
   npx prisma generate
   npx prisma db push
   ```
3. Seed the first Restaurant Admin (set `SEED_ADMIN_EMAIL` and `SEED_ADMIN_PASSWORD` in `.env` — no hardcoded passwords):
   ```bash
   npm run db:seed
   ```

## 3. Environment Variables (Vercel Project Settings → Environment Variables)
Copy `apps/restaurant/.env.example`:
- `DATABASE_URL` — Pooled or direct PostgreSQL connection string (`sslmode=require`)
- `SESSION_SECRET` — Random 32+ character hex string (`node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`)
- `NEXT_PUBLIC_SITE_URL` — `https://restaurant.aadvik.solutions`
- `NEXT_PUBLIC_APP_NAME` — `Restaurant Management`
- `NEXT_PUBLIC_BRAND_NAME` — `Aadvik Restaurant Suite`
- Optional (seed script only): `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD`, `SEED_ADMIN_NAME`, `SEED_RESTAURANT_NAME`

## 4. Vercel Deployment (Separate Project — Do NOT Modify Main Website)
1. In Vercel, click **Add New → Project** and import the same repository.
2. Set **Root Directory** to **`apps/restaurant`**.
3. Framework Preset: **Next.js** (auto-detected).
4. Build Command: `prisma generate && next build` (matches `package.json`).
5. Add all Environment Variables from Step 3 and click **Deploy**.

## 5. DNS & SSL Configuration (`restaurant.aadvik.solutions`)
In your `aadvik.solutions` DNS provider:
- **Type:** `CNAME`
- **Host / Name:** `restaurant`
- **Value / Target:** `cname.vercel-dns.com`

Attach `restaurant.aadvik.solutions` inside the **new Vercel project → Settings → Domains**. Vercel issues HTTPS/SSL automatically.

## 6. Post-Deployment Verification
- `GET https://restaurant.aadvik.solutions/api/health` → `200 OK`
- `GET https://restaurant.aadvik.solutions/` (logged out) → redirects to `/login`
- `GET https://restaurant.aadvik.solutions/robots.txt` → `Disallow: /`
- Log in with seeded admin email/password, verify Dashboard, Tables, Menu, POS, KDS, QR Ordering, Invoices (GST), Customers, Reports, Staff PIN, and Settings.
