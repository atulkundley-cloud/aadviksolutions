-- ==============================================================================
-- Aadvik Solutions — Get Your Website (Multi-Tenant Builder) Schema (FUTURE)
-- Migration: 20261224010000_website_builder_schema.sql
-- DO NOT RUN AGAINST PRODUCTION WITHOUT EXPLICIT APPROVAL.
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.wb_templates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    layout_variant TEXT NOT NULL,
    description TEXT NOT NULL,
    thumbnail_url TEXT DEFAULT '',
    default_primary TEXT NOT NULL DEFAULT '#FF6B00',
    default_secondary TEXT NOT NULL DEFAULT '#0F172A',
    default_font TEXT NOT NULL DEFAULT 'modern',
    sections JSONB NOT NULL DEFAULT '[]'::jsonb,
    version TEXT NOT NULL DEFAULT '1.0',
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE TABLE IF NOT EXISTS public.wb_plans (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    price NUMERIC(10,2) NOT NULL,
    duration_days INT NOT NULL DEFAULT 365,
    website_limit INT NOT NULL DEFAULT 1,
    storage_mb INT NOT NULL DEFAULT 100,
    features JSONB NOT NULL DEFAULT '[]'::jsonb,
    is_active BOOLEAN NOT NULL DEFAULT true
);

CREATE TABLE IF NOT EXISTS public.wb_websites (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    template_id UUID NOT NULL REFERENCES public.wb_templates(id),
    template_version TEXT NOT NULL DEFAULT '1.0',
    business_name TEXT NOT NULL,
    category TEXT NOT NULL,
    subdomain TEXT,
    status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'preview', 'pending_payment', 'published', 'unpublished', 'suspended', 'expired')),
    draft_content JSONB NOT NULL DEFAULT '{}'::jsonb,
    design JSONB NOT NULL DEFAULT '{}'::jsonb,
    social JSONB NOT NULL DEFAULT '{}'::jsonb,
    published_version_id UUID,
    visits_count INT NOT NULL DEFAULT 0,
    is_deleted BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE TABLE IF NOT EXISTS public.wb_website_domains (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    website_id UUID NOT NULL UNIQUE REFERENCES public.wb_websites(id) ON DELETE CASCADE,
    owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    subdomain TEXT NOT NULL UNIQUE,
    full_domain TEXT NOT NULL UNIQUE,
    verification_status TEXT NOT NULL DEFAULT 'pending_dns_wildcard',
    ssl_status TEXT NOT NULL DEFAULT 'pending_provider_ssl',
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE TABLE IF NOT EXISTS public.wb_website_published_versions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    website_id UUID NOT NULL REFERENCES public.wb_websites(id) ON DELETE CASCADE,
    version_number INT NOT NULL,
    template_id UUID NOT NULL,
    snapshot JSONB NOT NULL,
    published_by UUID REFERENCES auth.users(id),
    published_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.wb_websites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wb_website_domains ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Owners manage own websites"
    ON public.wb_websites FOR ALL TO authenticated
    USING (owner_id = auth.uid() OR public.is_admin())
    WITH CHECK (owner_id = auth.uid() OR public.is_admin());

CREATE POLICY "Public reads published domains"
    ON public.wb_website_domains FOR SELECT TO anon, authenticated
    USING (true);
