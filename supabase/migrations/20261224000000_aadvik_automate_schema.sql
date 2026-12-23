-- ==============================================================================
-- Aadvik Automate — Multi-Tenant WhatsApp Automation SaaS Schema (FUTURE MIGRATION)
-- Migration: 20261224000000_aadvik_automate_schema.sql
-- DO NOT RUN AGAINST PRODUCTION WITHOUT EXPLICIT APPROVAL.
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.aa_service_catalog (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    short_description TEXT NOT NULL,
    setup_price NUMERIC(10,2) NOT NULL DEFAULT 0,
    monthly_price NUMERIC(10,2) NOT NULL DEFAULT 0,
    annual_price NUMERIC(10,2) NOT NULL DEFAULT 0,
    included_messages INT NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT true,
    sort_order INT NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS public.aa_trial_config (
    id TEXT PRIMARY KEY DEFAULT 'global',
    duration_days INT NOT NULL DEFAULT 7,
    max_messages INT NOT NULL DEFAULT 1000,
    warning_threshold_1 INT NOT NULL DEFAULT 700,
    warning_threshold_2 INT NOT NULL DEFAULT 900,
    count_inbound BOOLEAN NOT NULL DEFAULT false,
    count_outbound BOOLEAN NOT NULL DEFAULT true,
    count_template BOOLEAN NOT NULL DEFAULT true,
    count_session BOOLEAN NOT NULL DEFAULT true,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE TABLE IF NOT EXISTS public.aa_tenants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
    business_name TEXT NOT NULL,
    industry TEXT NOT NULL DEFAULT 'Other',
    phone TEXT DEFAULT '',
    email TEXT DEFAULT '',
    selected_services JSONB NOT NULL DEFAULT '[]'::jsonb,
    selected_bundle_slug TEXT,
    onboarding_step INT NOT NULL DEFAULT 1,
    onboarding_completed BOOLEAN NOT NULL DEFAULT false,
    status TEXT NOT NULL DEFAULT 'onboarding' CHECK (status IN ('onboarding', 'trial', 'trial_expired', 'active', 'suspended')),
    trial_started_at TIMESTAMPTZ,
    trial_ends_at TIMESTAMPTZ,
    trial_messages_used INT NOT NULL DEFAULT 0,
    billing_cycle TEXT NOT NULL DEFAULT 'monthly',
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE TABLE IF NOT EXISTS public.aa_whatsapp_connections (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL UNIQUE REFERENCES public.aa_tenants(id) ON DELETE CASCADE,
    connection_status TEXT NOT NULL DEFAULT 'not_connected',
    waba_id TEXT DEFAULT '',
    phone_number_id TEXT DEFAULT '',
    display_phone TEXT DEFAULT '',
    quality_rating TEXT DEFAULT 'UNKNOWN',
    encrypted_token_ref TEXT DEFAULT '',
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE TABLE IF NOT EXISTS public.aa_message_usage_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES public.aa_tenants(id) ON DELETE CASCADE,
    webhook_event_id TEXT NOT NULL UNIQUE,
    direction TEXT NOT NULL,
    message_type TEXT NOT NULL,
    is_billable BOOLEAN NOT NULL DEFAULT true,
    funding_source TEXT NOT NULL DEFAULT 'aadvik_trial',
    ai_cost_usd NUMERIC(10,6) NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.aa_tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.aa_whatsapp_connections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.aa_message_usage_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Tenants own their data"
    ON public.aa_tenants FOR ALL TO authenticated
    USING (owner_user_id = auth.uid() OR public.is_admin())
    WITH CHECK (owner_user_id = auth.uid() OR public.is_admin());
