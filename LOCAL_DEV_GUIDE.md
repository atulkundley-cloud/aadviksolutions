# Aadvik Solutions — Business Growth Intelligence (Local Development)

This workspace contains the complete Aadvik Solutions website extended with the integrated **Business Consulting & Business Growth Intelligence (BGI)** module, running **100% locally** with zero production database or live payment connections.

## Important Safety Confirmations
- Original website folder (`d:\Aadvik Solutions\New Website`) was **not modified**.
- **No Vercel deployment** or production file changes were made.
- **No live Supabase connection** was made (local SQLite is used at `data/local-dev.db`).
- **No live Razorpay credentials** were configured (a clearly labeled mock gateway is used).

## How to Run Locally

```powershell
# Start both the local SQLite API (port 3001) and Vite dev server (port 3000)
npm run dev:all
```

Then open **http://localhost:3000/business-consulting**

## Local Demo Accounts (Development Only)

| Role | Email | Password | Dashboard Route |
| :--- | :--- | :--- | :--- |
| Customer (Demo Retail) | `demo@retailbusiness.in` | `Demo@123` | `/dashboard` |
| Lead Consultant | `consultant@aadvik.solutions` | `Consultant@123` | `/consultant` |
| Administrator | `admin@aadvik.solutions` | `Admin@123` | `/bgi-admin` |

## Test Coupons (Mock Checkout)
- `AADVIK10` — 10% off
- `GROWTH200` — ₹200 flat off

## Key Routes
- Existing website: `/`, `/services`, `/portfolio`, `/about`, `/contact`, `/admin`
- Business Consulting landing page: `/business-consulting`
- SaaS & Software Products: `/business-consulting/products`
- Login / Business Registration: `/business-consulting/login`, `/business-consulting/register`
- Industry-Specific Assessment Engine: `/business-consulting/assessment`
- Business Health Report & PDF Export: `/business-consulting/reports/:id`
- Mock Checkout & Payment Verification: `/business-consulting/checkout`
- Customer Dashboard: `/dashboard`
- Consultant Dashboard: `/consultant`
- BGI Admin Console: `/bgi-admin`

## Future Supabase Migration Readiness
- All frontend calls go through the abstracted repository `src/lib/bgiApi.ts`.
- A full Supabase SQL migration with Row Level Security policies is prepared at `supabase/migrations/20261223000000_bgi_schema.sql` (not executed against any cloud database).
