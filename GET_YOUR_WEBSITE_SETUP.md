# Get Your Website — Multi-Tenant Deployment & Wildcard Subdomain Guide

## Implemented Routes
- Landing Page & 12-Template Marketplace: `/get-your-website`
- 5-Step Form-Based Builder Wizard: `/get-your-website/builder`
- Customer Dashboard: `/my-account`
- Super Admin Console: `/get-your-website/admin`
- Preview Path Renderer (works locally & on Vercel preview): `/site/:subdomain`
- Production Wildcard Hostname Resolver: `businessname.aadvik.solutions` (via `getTenantSubdomainFromHost` in `src/App.tsx`)

## Infrastructure Required Before Claiming Live Subdomain Publishing
1. **DNS Wildcard Record:** Add `*.aadvik.solutions` CNAME → `cname.vercel-dns.com` (or A record per your hosting provider).
2. **Vercel Wildcard Domain + SSL:** Add `*.aadvik.solutions` in Vercel Project Settings → Domains (requires nameserver / DNS verification for wildcard Let's Encrypt SSL).
3. **Database Migration:** Apply `supabase/migrations/20261224010000_website_builder_schema.sql` to Supabase PostgreSQL (RLS enabled).
4. **Object Storage:** Configure Supabase Storage bucket or S3-compatible bucket for uploaded logos & gallery images (enforce MIME + file size checks).
5. **Razorpay Live Keys:** Set `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, and `RAZORPAY_WEBHOOK_SECRET` on your server environment. Currently sandbox mode is active.

## Security & Isolation Guarantees
- Reserved subdomains (`www`, `admin`, `api`, `mail`, `ftp`, `support`, `dashboard`, `app`, `assets`, `static`, etc.) are blocked server-side.
- Customer dashboard & admin routes are never rendered when accessed via a tenant subdomain.
- Draft edits are stored separately from immutable `wb_website_published_versions` snapshots.
- Suspending a website immediately blocks public access while preserving all data.
