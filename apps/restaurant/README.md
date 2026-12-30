# Restaurant Management Module (Standalone ERP)

Extracted independently from PakkaChittha as a self-contained Next.js 16 + React 19 + Prisma 6 + PostgreSQL/Supabase application.

## Features Included
- **Restaurant Dashboard** (`/`): Live table occupancy, active KOTs, today's revenue, and quick actions.
- **POS & Orders** (`/restaurant/pos`): Dine-in, Takeaway, Delivery, and QR orders with GST/non-GST, service charge, packaging charge, discounts, and split payments.
- **Tables & Floors** (`/restaurant/tables`): Floor creation, table capacity/status management (`AVAILABLE`, `OCCUPIED`, `RESERVED`, `BILLED`), and QR tokens.
- **Food Menu & Categories** (`/restaurant/menu`): Categories, dietary types (`VEG`, `NON_VEG`, `EGG`, `VEGAN`), variants, addons, HSN codes, and tax rates.
- **Kitchen Display System (KDS)** (`/restaurant/kds`): Station-wise KOT tracking (`PENDING`, `PREPARING`, `READY`, `SERVED`).
- **QR Table Ordering** (`/restaurant/qr-ordering` & `/qr/[token]`): Printable table QR codes and customer self-ordering menu.
- **Reservations** (`/restaurant/reservations`): Table booking lifecycle (`CONFIRMED`, `SEATED`, `COMPLETED`, `CANCELLED`, `NO_SHOW`).
- **Recipes & Raw Materials** (`/restaurant/recipes`): Recipe-linked ingredient inventory with automatic deduction on order/KOT.
- **Billing & GST Invoices** (`/invoices`, `/invoices/new`, `/invoices/[id]`, `/invoices/[id]/print`): Thermal/A4 invoice generation, PDF export, and payment tracking.
- **Customers** (`/customers`, `/customers/[id]`): Customer database, visit/spend profiles, and outstanding balances.
- **Sales Reports** (`/restaurant/reports`): Revenue, item-wise, order-type, and tax summaries with Excel export.
- **Staff, Roles & Settings** (`/staff`, `/settings`, `/settings/printer`): RBAC staff management, 6-digit PIN login, GST/service-charge configuration, and thermal printer settings.

## Prerequisites
- Node.js 20+
- PostgreSQL 15+ (or Supabase PostgreSQL)

## Local Setup
1. Copy environment template and configure your database & secrets:
   ```bash
   cp .env.example .env
   ```
   Fill in `DATABASE_URL`, `SESSION_SECRET`, and (optionally) `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD`.

2. Install dependencies:
   ```bash
   npm install
   ```

3. Generate Prisma client and push schema (or run SQL migrations in `database/`):
   ```bash
   npx prisma generate
   npx prisma db push
   ```
   Or apply `database/001_restaurant_schema.sql` and `database/002_rls_policies.sql` directly in PostgreSQL/Supabase.

4. Seed an initial Restaurant Admin (uses `.env` credentials — no hardcoded passwords):
   ```bash
   npm run db:seed
   ```

5. Run development or production server:
   ```bash
   npm run dev
   # or
   npm run build && npm run start
   ```

## Verification
- Health check: `GET /api/health`
- Login: `/login` (email/password or 6-digit staff PIN)
