# Aadvik Solutions Integration Guide

Target Main Website: `https://www.aadvik.solutions`  
Proposed Restaurant Subdomain: `https://restaurant.aadvik.solutions`

## Isolation & Visibility Requirements
1. **Zero Public Links on Aadvik Website:**
   - Do **not** add any link, button, menu item, or footer credit pointing to `restaurant.aadvik.solutions` on `https://www.aadvik.solutions`.
   - The application sets `robots: { index: false, follow: false }` in `src/app/layout.tsx` and has no public marketing homepage (`/` requires authentication and redirects unauthenticated visitors to `/login`).
2. **Independent Deployment (Subdomain Recommended):**
   - Deploy `restaurant-management` as a separate Vercel/Node/Docker project bound to `restaurant.aadvik.solutions`.
   - Point DNS `CNAME` for `restaurant` in `aadvik.solutions` DNS settings to the hosting target.
3. **Database Isolation:**
   - Use either a dedicated PostgreSQL/Supabase database or the shared database with `database/001_restaurant_schema.sql` and `database/002_rls_policies.sql` enabled.
   - All queries are scoped by `businessId` on the server (`requireRestaurantAccess()`).
4. **Environment Variables:**
   - `DATABASE_URL`: PostgreSQL connection string
   - `NEXT_PUBLIC_SITE_URL="https://restaurant.aadvik.solutions"`
   - `NEXT_PUBLIC_APP_NAME="Aadvik Restaurant Suite"` (customizable per deployment)
   - `SESSION_SECRET`: 32+ character random secret
5. **Main Website Unaffected:**
   - Because this project runs as an independent Next.js standalone app on its own subdomain, `https://www.aadvik.solutions` requires zero code changes.
