-- ==============================================================================
-- Aadvik Solutions - Database Schema & Row Level Security (RLS)
-- Migration: 20261013000000_create_schema.sql
-- ==============================================================================

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. ADMIN PROFILES (Role-based access control)
CREATE TABLE IF NOT EXISTS public.admin_profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL UNIQUE,
    full_name TEXT,
    role TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('superadmin', 'admin', 'editor')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.admin_profiles ENABLE ROW LEVEL SECURITY;

-- Security Definer function to check admin privileges securely without recursion
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.admin_profiles
    WHERE id = auth.uid()
    AND role IN ('superadmin', 'admin', 'editor')
  );
$$;

CREATE OR REPLACE FUNCTION public.is_superadmin()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.admin_profiles
    WHERE id = auth.uid()
    AND role = 'superadmin'
  );
$$;

-- RLS for admin_profiles (non-recursive using SECURITY DEFINER helpers)
DROP POLICY IF EXISTS "Admins can view all admin profiles" ON public.admin_profiles;
DROP POLICY IF EXISTS "Users can view own admin profile" ON public.admin_profiles;
CREATE POLICY "Users can view own admin profile"
    ON public.admin_profiles
    FOR SELECT
    TO authenticated
    USING (auth.uid() = id OR public.is_admin());

DROP POLICY IF EXISTS "Superadmins can manage admin profiles" ON public.admin_profiles;
CREATE POLICY "Superadmins can manage admin profiles"
    ON public.admin_profiles
    FOR ALL
    TO authenticated
    USING (public.is_superadmin())
    WITH CHECK (public.is_superadmin());

-- 3. SITE SETTINGS (Singleton configuration row)
CREATE TABLE IF NOT EXISTS public.site_settings (
    id TEXT PRIMARY KEY DEFAULT 'global',
    company_name TEXT NOT NULL DEFAULT 'Aadvik Solutions',
    tagline TEXT NOT NULL DEFAULT 'Infinite solutions. One vision.',
    hero_title TEXT NOT NULL DEFAULT 'Infinite solutions. One vision.',
    hero_subtitle TEXT NOT NULL DEFAULT 'Future of Growth',
    hero_description TEXT NOT NULL DEFAULT 'Aadvik Solutions is a premium advertising & branding studio helping ambitious brands dominate through cutting-edge design, digital marketing, WhatsApp API, and memorable experiences.',
    primary_phone TEXT NOT NULL DEFAULT '+91 75664 45566',
    secondary_phone TEXT DEFAULT '',
    email TEXT NOT NULL DEFAULT 'aadviksolutionsraipur@gmail.com',
    address TEXT NOT NULL DEFAULT 'Professor Colony, Patel Para, Raipur, CG',
    whatsapp_number TEXT NOT NULL DEFAULT '917566445566',
    logo_url TEXT DEFAULT '/logo.png',
    instagram_url TEXT DEFAULT 'https://www.instagram.com/aadvik_solutions_raipur/',
    facebook_url TEXT DEFAULT 'https://facebook.com/aadviksolutions',
    youtube_url TEXT DEFAULT 'https://youtube.com/@aadviksolutions',
    linkedin_url TEXT DEFAULT 'https://linkedin.com/company/aadviksolutions',
    meta_title TEXT DEFAULT 'Aadvik Solutions — Infinite solutions. One vision.',
    meta_description TEXT DEFAULT 'A premium advertising and branding studio in Raipur. Designing brands, running high-ROI campaigns and building experiences that dominate the market.',
    og_image_url TEXT DEFAULT '/logo.png',
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read access to site settings"
    ON public.site_settings
    FOR SELECT
    TO anon, authenticated
    USING (true);

CREATE POLICY "Admin write access to site settings"
    ON public.site_settings
    FOR ALL
    TO authenticated
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

-- 4. PAGES (Metadata and custom section contents)
CREATE TABLE IF NOT EXISTS public.pages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    subtitle TEXT,
    content JSONB NOT NULL DEFAULT '{}'::jsonb,
    meta_title TEXT,
    meta_description TEXT,
    published BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.pages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view published pages"
    ON public.pages
    FOR SELECT
    TO anon, authenticated
    USING (published = true OR public.is_admin());

CREATE POLICY "Admins can manage pages"
    ON public.pages
    FOR ALL
    TO authenticated
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

-- 5. SERVICES
CREATE TABLE IF NOT EXISTS public.services (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    short_description TEXT NOT NULL,
    full_description TEXT,
    icon TEXT NOT NULL DEFAULT 'Sparkles',
    image_url TEXT,
    features TEXT[] NOT NULL DEFAULT '{}',
    sort_order INT NOT NULL DEFAULT 0,
    published BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view published services"
    ON public.services
    FOR SELECT
    TO anon, authenticated
    USING (published = true OR public.is_admin());

CREATE POLICY "Admins can manage services"
    ON public.services
    FOR ALL
    TO authenticated
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

-- 6. PROJECTS (Portfolio & Case Studies)
CREATE TABLE IF NOT EXISTS public.projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    client TEXT NOT NULL,
    year TEXT NOT NULL DEFAULT '2024',
    category TEXT NOT NULL, -- e.g. branding, digital, web, event, marketing, print
    thumbnail_url TEXT NOT NULL,
    summary TEXT NOT NULL,
    challenge TEXT,
    solution TEXT,
    results TEXT,
    tags TEXT[] NOT NULL DEFAULT '{}',
    gallery_urls TEXT[] NOT NULL DEFAULT '{}',
    featured BOOLEAN NOT NULL DEFAULT false,
    sort_order INT NOT NULL DEFAULT 0,
    published BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view published projects"
    ON public.projects
    FOR SELECT
    TO anon, authenticated
    USING (published = true OR public.is_admin());

CREATE POLICY "Admins can manage projects"
    ON public.projects
    FOR ALL
    TO authenticated
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

-- 7. TESTIMONIALS
CREATE TABLE IF NOT EXISTS public.testimonials (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_name TEXT NOT NULL,
    company TEXT,
    role TEXT,
    content TEXT NOT NULL,
    rating INT NOT NULL DEFAULT 5 CHECK (rating >= 1 AND rating <= 5),
    avatar_url TEXT,
    project_name TEXT,
    is_verified BOOLEAN NOT NULL DEFAULT true,
    sort_order INT NOT NULL DEFAULT 0,
    published BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view published testimonials"
    ON public.testimonials
    FOR SELECT
    TO anon, authenticated
    USING (published = true OR public.is_admin());

CREATE POLICY "Admins can manage testimonials"
    ON public.testimonials
    FOR ALL
    TO authenticated
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

-- 8. CONTACT ENQUIRIES
CREATE TABLE IF NOT EXISTS public.contact_enquiries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL CHECK (char_length(trim(name)) > 0),
    email TEXT NOT NULL CHECK (char_length(trim(email)) > 3 AND position('@' in email) > 1),
    phone TEXT,
    service TEXT,
    message TEXT NOT NULL CHECK (char_length(trim(message)) > 0),
    status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'in_progress', 'closed')),
    ip_hash TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.contact_enquiries ENABLE ROW LEVEL SECURITY;

-- CRITICAL SECURITY RULE: Public can insert enquiries, but CANNOT select/read them!
CREATE POLICY "Public can submit contact enquiries"
    ON public.contact_enquiries
    FOR INSERT
    TO anon, authenticated
    WITH CHECK (
        char_length(trim(name)) > 0 AND
        char_length(trim(email)) > 3 AND
        char_length(trim(message)) > 0
    );

CREATE POLICY "Admins can view and manage contact enquiries"
    ON public.contact_enquiries
    FOR ALL
    TO authenticated
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

-- 9. AUTOMATIC TIMESTAMP TRIGGER
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = timezone('utc'::text, now());
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS set_site_settings_timestamp ON public.site_settings;
CREATE TRIGGER set_site_settings_timestamp
    BEFORE UPDATE ON public.site_settings
    FOR EACH ROW EXECUTE PROCEDURE public.handle_updated_at();

DROP TRIGGER IF EXISTS set_services_timestamp ON public.services;
CREATE TRIGGER set_services_timestamp
    BEFORE UPDATE ON public.services
    FOR EACH ROW EXECUTE PROCEDURE public.handle_updated_at();

DROP TRIGGER IF EXISTS set_projects_timestamp ON public.projects;
CREATE TRIGGER set_projects_timestamp
    BEFORE UPDATE ON public.projects
    FOR EACH ROW EXECUTE PROCEDURE public.handle_updated_at();

DROP TRIGGER IF EXISTS set_testimonials_timestamp ON public.testimonials;
CREATE TRIGGER set_testimonials_timestamp
    BEFORE UPDATE ON public.testimonials
    FOR EACH ROW EXECUTE PROCEDURE public.handle_updated_at();

-- 10. STORAGE BUCKET CONFIGURATION & POLICIES
-- Create website-assets bucket if it doesn't already exist
INSERT INTO storage.buckets (id, name, public)
VALUES ('website-assets', 'website-assets', true)
ON CONFLICT (id) DO UPDATE SET public = true;

-- Storage policies: Public can read assets, authenticated admins can upload & delete
DROP POLICY IF EXISTS "Public can view website assets" ON storage.objects;
CREATE POLICY "Public can view website assets"
    ON storage.objects
    FOR SELECT
    TO public
    USING (bucket_id = 'website-assets');

DROP POLICY IF EXISTS "Admins can upload website assets" ON storage.objects;
CREATE POLICY "Admins can upload website assets"
    ON storage.objects
    FOR INSERT
    TO authenticated
    WITH CHECK (bucket_id = 'website-assets' AND public.is_admin());

DROP POLICY IF EXISTS "Admins can update website assets" ON storage.objects;
CREATE POLICY "Admins can update website assets"
    ON storage.objects
    FOR UPDATE
    TO authenticated
    USING (bucket_id = 'website-assets' AND public.is_admin());

DROP POLICY IF EXISTS "Admins can delete website assets" ON storage.objects;
CREATE POLICY "Admins can delete website assets"
    ON storage.objects
    FOR DELETE
    TO authenticated
    USING (bucket_id = 'website-assets' AND public.is_admin());
