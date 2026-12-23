# Aadvik Automate — Production Credentials & Go-Live Checklist

The multi-tenant database schema, 7-day / 1,000-message trial metering engine, webhook signature verification, onboarding wizard, Client Dashboard, and Super Admin Panel are all implemented.

External integrations are **honestly marked as unconfigured / sandbox** until you supply the following environment variables on your production server:

## Required Server Environment Variables
- `META_APP_ID` / `META_APP_SECRET` — Official Meta App for Embedded Signup & `X-Hub-Signature-256` webhook validation
- `META_WEBHOOK_VERIFY_TOKEN` — Token for `GET /api/automate/webhooks/whatsapp` verification
- `META_ACCESS_TOKEN` / `META_PHONE_NUMBER_ID` — System User token for live Cloud API sends
- `OPENAI_API_KEY` — For live Hindi/English AI replies grounded in `aa_knowledge_base`
- `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` / `RAZORPAY_WEBHOOK_SECRET` — Live UPI/Card/NetBanking subscriptions & GST invoices
- `REDIS_URL` — For BullMQ outbound queue, retries & rate limiting at scale

## Prepared Supabase Migration
Apply when ready for production Postgres + RLS:
`supabase/migrations/20261224000000_aadvik_automate_schema.sql`

## Routes
- Product Page & Live Pricing Configurator: `/aadvik-automate`
- 8-Step Onboarding Wizard: `/aadvik-automate/onboarding`
- Client Dashboard: `/aadvik-automate/dashboard`
- Super Admin Console: `/aadvik-automate/admin`
- Interactive Vendor Console Demo: `/services/whatsapp-automation/demo`
