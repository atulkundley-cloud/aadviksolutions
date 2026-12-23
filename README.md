# Aadvik Solutions — Production Website & Admin Portal

> **Infinite solutions. One vision.**  
> Ultra-premium advertising, branding, and growth marketing digital platform for **Aadvik Solutions** (Raipur, CG).

---

## 1. Overview & Brand Identity

- **Official Website**: [https://www.aadvik.solutions/](https://www.aadvik.solutions/)
- **Brand Tagline**: *“Infinite solutions. One vision.”*
- **Primary Phone**: `+91 75664 45566`
- **Email**: `aadviksolutionsraipur@gmail.com`
- **Headquarters**: Professor Colony, Patel Para, Raipur, CG
- **Design Philosophy**: Deep navy (`#070C18`, `#0B1220`), clean typography (*Plus Jakarta Sans* & *Space Grotesk*), glowing warm orange accents (`#FF6B00`), subtle glassmorphism, responsive bento grids, and high-performance animations.

---

## 2. Core Capabilities & 9 Disciplines

1. **WhatsApp API**: Enterprise Meta Business API, automated AI chatbots, broadcast messaging, and CRM webhook integration.
2. **Brand Identity & Strategy**: Visual positioning, logo suites, typography, messaging bibles, and packaging guidelines.
3. **Social Media**: High-retention short-form reels, narrative carousels, algorithmic engagement loops, and creator management.
4. **Graphic Design**: Corporate pitch decks, product catalogues, digital display advertising, and high-resolution print files.
5. **Performance Marketing**: Full-funnel Meta Ads, Google Ads (Search & YouTube), conversion rate optimization (CRO), and ROAS analytics.
6. **Website Design & Development**: Next-gen React and modern web platforms, headless CMS architecture, and sub-second Core Web Vitals.
7. **Event Management**: Corporate summits, mega expos, truss stage design, 4K LED backdrops, acoustic engineering, and live broadcasting.
8. **Outdoor Advertising**: Prime urban hoardings, transit/bus wraps, digital LED unipoles, and high-footfall geographic mapping.
9. **Printing Solutions**: Commercial offset and digital printing, luxury gold foil, spot UV, rigid box packaging, and corporate merchandise.

---

## 3. Four-Step Methodology

- **01 Discover**: Deep dive into brand architecture, competitive landscape, and market psychology.
- **02 Strategize**: Map precise creative messaging, channel mix, and high-conversion marketing funnels.
- **03 Execute**: Flawless production, rapid deployment, pixel-perfect design, and relentless quality control.
- **04 Scale**: Continuous performance analytics, creative refresh iterations, and data-backed growth.

---

## 4. Technical Architecture

- **Frontend**: React 18 with TypeScript, Vite 6, Tailwind CSS, Lucide React, and Framer Motion.
- **Backend / Database**: Supabase (PostgreSQL 15+, Supabase Auth, Row Level Security, Supabase Storage).
- **Client**: Official `@supabase/supabase-js` client with an offline/sandbox state provider ensuring zero crashes before database connection.
- **Security**:
  - Full Row Level Security (RLS) across all tables.
  - Public visitors can only view published records (`published = true`).
  - Contact enquiries form allows anonymous insert, but completely denies public select/read, update, or delete.
  - Role-based authorization (`admin_profiles` table + `is_admin()` SQL function).
  - Anti-spam honeypot (`website_url` bot trap) + human interaction timestamp check + 45s client cooldown.

---

## 5. Local Setup & Quickstart

### Prerequisites
- Node.js `v18+` or `v20+` (tested on Node v24)
- npm `v9+` or `v11+`

### Installation
```bash
# Clone or navigate to the project directory
cd "d:/Aadvik Solutions/New Website"

# Install dependencies
npm install

# Start development server
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) (or the port shown in your terminal).

### Production Build
```bash
npm run build
npm run preview
```

---

## 6. Supabase Backend Setup & Migrations

To connect your own live Supabase project:

### Step 1: Create a Supabase Project
1. Go to [https://supabase.com](https://supabase.com) and create a new project.
2. Under **Project Settings -> API**, copy your **Project URL** and **anon public key**.

### Step 2: Configure Environment Variables
Copy `.env.example` to `.env` and fill in your Supabase credentials:
```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-actual-anon-key-here
VITE_SITE_URL=https://www.aadvik.solutions
```

### Step 3: Run Database Migrations
In your Supabase Dashboard, open the **SQL Editor** and run the migration scripts in order:

1. **Schema & Security Policies**: Run [`supabase/migrations/20261013000000_create_schema.sql`](file:///d:/Aadvik%20Solutions/New%20Website/supabase/migrations/20261013000000_create_schema.sql).
   - Creates tables: `admin_profiles`, `site_settings`, `pages`, `services`, `projects`, `testimonials`, `contact_enquiries`.
   - Enables RLS on all tables and creates secure policies.
   - Creates the `website-assets` public storage bucket.

2. **Seed Data**: Run [`supabase/seed.sql`](file:///d:/Aadvik%20Solutions/New%20Website/supabase/seed.sql).
   - Inserts site identity, the 9 core services, case studies, and verified client testimonials.

---

## 7. Admin Account Bootstrap Instructions

### Option A: Remote Supabase Admin Setup (Production)
1. In Supabase Dashboard -> **Authentication -> Users**, click **Add User** -> **Create User**.
2. Enter email: `aadviksolutionsraipur@gmail.com` (or your chosen email) and a strong password.
3. Copy the created User UUID (`id`).
4. In Supabase **SQL Editor**, execute the following SQL to grant admin authorization:
   ```sql
   INSERT INTO public.admin_profiles (id, email, full_name, role)
   VALUES (
     '<PASTE_USER_UUID_HERE>',
     'aadviksolutionsraipur@gmail.com',
     'Aadvik Administrator',
     'superadmin'
   )
   ON CONFLICT (id) DO UPDATE SET role = 'superadmin';
   ```
5. Navigate to [http://localhost:3000/admin/login](http://localhost:3000/admin/login) and sign in!

### Option B: Local Sandbox Mode (Instant Development)
If you have not set up Supabase yet, the application automatically runs in local sandbox mode.
- Visit `/admin/login`
- Click **"Fill Development Credentials"** (or use `admin@aadvik.solutions` / `Aadvik@2026`).
- Full admin features (creating/editing services, case studies, testimonials, site settings, and inquiries) can be tested and persisted in the local browser sandbox.

---

## 8. Admin Portal Capabilities (`/admin`)

- **Dashboard Overview**: Summary statistics (total inquiries, active services, portfolio count, reviews count) and recent inquiries feed.
- **Site Settings & SEO**: Manage company name, official tagline, hero title/subtitle/description, contact numbers, email, physical address, social links, and Open Graph share image.
- **Services Management**: Create, edit, reorder, toggle draft/published, assign icons, and update features.
- **Portfolio Projects**: Create and edit case studies with thumbnails, client names, year, challenge, solution, and commercial results.
- **Testimonials**: Manage client endorsements with star ratings and verified badges.
- **Inquiries Inbox**: View customer submissions, filter by status (`new`, `contacted`, `in_progress`, `closed`), reply directly via WhatsApp or email, and delete records with confirmation dialogs.
- **Image Uploader**: Upload images directly to the Supabase `website-assets` storage bucket or specify external URLs with instant preview.

---

## 9. Verification & Checks Performed

- [x] TypeScript validation (`tsc -b`) passed with 0 errors.
- [x] Vite production build (`npm run build`) created optimized bundle assets in `dist/`.
- [x] Verified all routes return HTTP 200: `/`, `/services`, `/portfolio`, `/about`, `/contact`, `/admin`, `/admin/login`, `/robots.txt`, `/sitemap.xml`, `/logo.png`.
- [x] Verified case study modal interaction, filters, and anti-spam protection.
- [x] Verified admin authentication flow and dashboard tabs.
