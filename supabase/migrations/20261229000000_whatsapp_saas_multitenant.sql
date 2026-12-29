-- ==============================================================================
-- Aadvik Solutions — Multi-Tenant WhatsApp Automation SaaS Schema
-- Migration: 20261229000000_whatsapp_saas_multitenant.sql
-- Strictly ADDITIVE. Does NOT modify or drop public.whatsapp_messages (+91 75662 45566).
-- ==============================================================================

-- 1. Platform Settings (Super Admin editable pricing, trial & Meta config)
CREATE TABLE IF NOT EXISTS public.aa_platform_settings (
    id TEXT PRIMARY KEY DEFAULT 'global',
    product_name TEXT NOT NULL DEFAULT 'WhatsApp Business Automation',
    default_monthly_price NUMERIC(10,2) NOT NULL DEFAULT 2499.00,
    currency TEXT NOT NULL DEFAULT 'INR',
    billing_cycle_days INT NOT NULL DEFAULT 30,
    trial_enabled BOOLEAN NOT NULL DEFAULT true,
    trial_duration_days INT NOT NULL DEFAULT 7,
    trial_max_messages INT NOT NULL DEFAULT 500,
    grace_period_days INT NOT NULL DEFAULT 3,
    meta_charges_note TEXT NOT NULL DEFAULT '₹2,499/month is Aadvik Solutions platform subscription fee. Meta WhatsApp Business API & template messaging charges are billed separately by Meta.',
    razorpay_enabled BOOLEAN NOT NULL DEFAULT false,
    manual_upi_enabled BOOLEAN NOT NULL DEFAULT true,
    manual_upi_id TEXT DEFAULT '',
    meta_app_id TEXT DEFAULT '',
    webhook_url TEXT DEFAULT 'https://www.aadvik.solutions/api/webhooks/whatsapp',
    support_whatsapp TEXT DEFAULT '+91 75662 45566',
    support_email TEXT DEFAULT 'aadviksolutionsraipur@gmail.com',
    plan_features JSONB NOT NULL DEFAULT '["Business automation dashboard","Welcome & away messages","Keyword-based auto replies","No-code automation & chatbot builder","Contacts CRM & CSV import","Meta-approved template campaigns","Analytics & delivery logs","Shared live team chat inbox"]'::jsonb,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

INSERT INTO public.aa_platform_settings (id)
VALUES ('global')
ON CONFLICT (id) DO NOTHING;

-- 2. Tenants (strictly isolated business workspaces)
CREATE TABLE IF NOT EXISTS public.aa_tenants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
    business_name TEXT NOT NULL,
    owner_name TEXT DEFAULT '',
    industry TEXT NOT NULL DEFAULT 'Other',
    phone TEXT DEFAULT '',
    email TEXT DEFAULT '',
    website TEXT DEFAULT '',
    description TEXT DEFAULT '',
    business_hours JSONB NOT NULL DEFAULT '{"enabled":false,"timezone":"Asia/Kolkata","start":"09:30","end":"20:00","days":[1,2,3,4,5,6],"away_message":"Thank you for messaging us! We are currently closed and will reply during business hours."}'::jsonb,
    is_internal_platform BOOLEAN NOT NULL DEFAULT false,
    onboarding_step INT NOT NULL DEFAULT 1,
    onboarding_completed BOOLEAN NOT NULL DEFAULT false,
    status TEXT NOT NULL DEFAULT 'onboarding'
      CHECK (status IN ('onboarding', 'trial', 'active', 'past_due', 'suspended', 'trial_expired')),
    monthly_price_inr NUMERIC(10,2) NOT NULL DEFAULT 2499.00,
    trial_started_at TIMESTAMPTZ,
    trial_ends_at TIMESTAMPTZ,
    grace_ends_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- Ensure columns exist if an earlier draft of aa_tenants was already applied
ALTER TABLE public.aa_tenants ADD COLUMN IF NOT EXISTS owner_name TEXT DEFAULT '';
ALTER TABLE public.aa_tenants ADD COLUMN IF NOT EXISTS website TEXT DEFAULT '';
ALTER TABLE public.aa_tenants ADD COLUMN IF NOT EXISTS description TEXT DEFAULT '';
ALTER TABLE public.aa_tenants ADD COLUMN IF NOT EXISTS business_hours JSONB NOT NULL DEFAULT '{"enabled":false,"timezone":"Asia/Kolkata","start":"09:30","end":"20:00","days":[1,2,3,4,5,6]}'::jsonb;
ALTER TABLE public.aa_tenants ADD COLUMN IF NOT EXISTS is_internal_platform BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE public.aa_tenants ADD COLUMN IF NOT EXISTS monthly_price_inr NUMERIC(10,2) NOT NULL DEFAULT 2499.00;
ALTER TABLE public.aa_tenants ADD COLUMN IF NOT EXISTS grace_ends_at TIMESTAMPTZ;

-- 3. Per-Tenant WhatsApp Cloud API Connection (encrypted token stored server-side only)
CREATE TABLE IF NOT EXISTS public.aa_whatsapp_connections (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL UNIQUE REFERENCES public.aa_tenants(id) ON DELETE CASCADE,
    connection_status TEXT NOT NULL DEFAULT 'not_connected'
      CHECK (connection_status IN ('not_connected', 'pending_verification', 'connected', 'error', 'disconnected')),
    connection_method TEXT NOT NULL DEFAULT 'embedded_signup'
      CHECK (connection_method IN ('embedded_signup', 'manual_api')),
    meta_business_id TEXT DEFAULT '',
    waba_id TEXT DEFAULT '',
    phone_number_id TEXT DEFAULT '',
    display_phone TEXT DEFAULT '',
    verified_name TEXT DEFAULT '',
    business_verification_status TEXT DEFAULT 'unknown',
    quality_rating TEXT DEFAULT 'UNKNOWN',
    webhook_subscribed BOOLEAN NOT NULL DEFAULT false,
    encrypted_access_token TEXT DEFAULT '',
    token_iv TEXT DEFAULT '',
    token_auth_tag TEXT DEFAULT '',
    token_last_rotated_at TIMESTAMPTZ,
    last_verified_at TIMESTAMPTZ,
    last_error TEXT DEFAULT '',
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.aa_whatsapp_connections ADD COLUMN IF NOT EXISTS connection_method TEXT NOT NULL DEFAULT 'embedded_signup';
ALTER TABLE public.aa_whatsapp_connections ADD COLUMN IF NOT EXISTS meta_business_id TEXT DEFAULT '';
ALTER TABLE public.aa_whatsapp_connections ADD COLUMN IF NOT EXISTS verified_name TEXT DEFAULT '';
ALTER TABLE public.aa_whatsapp_connections ADD COLUMN IF NOT EXISTS business_verification_status TEXT DEFAULT 'unknown';
ALTER TABLE public.aa_whatsapp_connections ADD COLUMN IF NOT EXISTS webhook_subscribed BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE public.aa_whatsapp_connections ADD COLUMN IF NOT EXISTS encrypted_access_token TEXT DEFAULT '';
ALTER TABLE public.aa_whatsapp_connections ADD COLUMN IF NOT EXISTS token_iv TEXT DEFAULT '';
ALTER TABLE public.aa_whatsapp_connections ADD COLUMN IF NOT EXISTS token_auth_tag TEXT DEFAULT '';
ALTER TABLE public.aa_whatsapp_connections ADD COLUMN IF NOT EXISTS token_last_rotated_at TIMESTAMPTZ;
ALTER TABLE public.aa_whatsapp_connections ADD COLUMN IF NOT EXISTS last_verified_at TIMESTAMPTZ;
ALTER TABLE public.aa_whatsapp_connections ADD COLUMN IF NOT EXISTS last_error TEXT DEFAULT '';

CREATE UNIQUE INDEX IF NOT EXISTS idx_aa_wa_conn_phone_id
    ON public.aa_whatsapp_connections (phone_number_id)
    WHERE phone_number_id IS NOT NULL AND phone_number_id <> '';

-- 4. Contacts CRM (Tenant-Isolated)
CREATE TABLE IF NOT EXISTS public.aa_contacts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES public.aa_tenants(id) ON DELETE CASCADE,
    phone TEXT NOT NULL,
    name TEXT DEFAULT '',
    email TEXT DEFAULT '',
    tags TEXT[] NOT NULL DEFAULT '{}',
    custom_fields JSONB NOT NULL DEFAULT '{}'::jsonb,
    lead_status TEXT NOT NULL DEFAULT 'new'
      CHECK (lead_status IN ('new', 'contacted', 'qualified', 'converted', 'closed')),
    opt_in_status BOOLEAN NOT NULL DEFAULT true,
    opted_out_at TIMESTAMPTZ,
    notes TEXT DEFAULT '',
    last_interaction_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    UNIQUE (tenant_id, phone)
);

CREATE INDEX IF NOT EXISTS idx_aa_contacts_tenant_phone
    ON public.aa_contacts (tenant_id, phone);

-- 5. Messages Ledger (Tenant-Isolated)
CREATE TABLE IF NOT EXISTS public.aa_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES public.aa_tenants(id) ON DELETE CASCADE,
    contact_id UUID REFERENCES public.aa_contacts(id) ON DELETE SET NULL,
    contact_phone TEXT NOT NULL,
    contact_name TEXT DEFAULT '',
    wa_message_id TEXT UNIQUE,
    direction TEXT NOT NULL CHECK (direction IN ('inbound', 'outbound')),
    message_type TEXT NOT NULL DEFAULT 'text',
    body TEXT NOT NULL DEFAULT '',
    payload JSONB NOT NULL DEFAULT '{}'::jsonb,
    source TEXT NOT NULL DEFAULT 'customer'
      CHECK (source IN ('customer', 'automation', 'chatbot', 'ai', 'agent', 'campaign')),
    status TEXT NOT NULL DEFAULT 'received'
      CHECK (status IN ('received', 'queued', 'sent', 'delivered', 'read', 'failed')),
    error_code TEXT DEFAULT '',
    error_message TEXT DEFAULT '',
    campaign_id UUID,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_aa_messages_tenant_created
    ON public.aa_messages (tenant_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_aa_messages_tenant_phone
    ON public.aa_messages (tenant_id, contact_phone, created_at DESC);

-- 6. No-Code Automation Rules (Trigger -> Condition -> Action -> Response)
CREATE TABLE IF NOT EXISTS public.aa_automations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES public.aa_tenants(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    type TEXT NOT NULL DEFAULT 'keyword'
      CHECK (type IN ('welcome', 'default', 'keyword', 'faq', 'business_hours', 'away', 'lead', 'product', 'appointment', 'order', 'followup')),
    description TEXT DEFAULT '',
    trigger_config JSONB NOT NULL DEFAULT '{}'::jsonb,
    conditions JSONB NOT NULL DEFAULT '[]'::jsonb,
    actions JSONB NOT NULL DEFAULT '[]'::jsonb,
    response_text TEXT NOT NULL DEFAULT '',
    priority INT NOT NULL DEFAULT 10,
    is_active BOOLEAN NOT NULL DEFAULT true,
    hit_count INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_aa_automations_tenant_active
    ON public.aa_automations (tenant_id, is_active, priority);

-- 7. Interactive Chatbot Flows
CREATE TABLE IF NOT EXISTS public.aa_chatbot_flows (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES public.aa_tenants(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    trigger_keyword TEXT DEFAULT '',
    nodes JSONB NOT NULL DEFAULT '[]'::jsonb,
    edges JSONB NOT NULL DEFAULT '[]'::jsonb,
    handover_enabled BOOLEAN NOT NULL DEFAULT true,
    is_active BOOLEAN NOT NULL DEFAULT false,
    version INT NOT NULL DEFAULT 1,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 8. Synced Meta Message Templates
CREATE TABLE IF NOT EXISTS public.aa_templates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES public.aa_tenants(id) ON DELETE CASCADE,
    meta_template_id TEXT DEFAULT '',
    name TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'UTILITY',
    language TEXT NOT NULL DEFAULT 'en',
    status TEXT NOT NULL DEFAULT 'PENDING',
    components JSONB NOT NULL DEFAULT '[]'::jsonb,
    last_synced_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    UNIQUE (tenant_id, name, language)
);

-- 9. Campaigns & Broadcasts (Meta-approved templates + opted-in contacts only)
CREATE TABLE IF NOT EXISTS public.aa_campaigns (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES public.aa_tenants(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    template_id UUID REFERENCES public.aa_templates(id) ON DELETE SET NULL,
    template_name TEXT NOT NULL DEFAULT '',
    template_language TEXT NOT NULL DEFAULT 'en',
    target_tags TEXT[] NOT NULL DEFAULT '{}',
    variable_mapping JSONB NOT NULL DEFAULT '{}'::jsonb,
    status TEXT NOT NULL DEFAULT 'draft'
      CHECK (status IN ('draft', 'scheduled', 'running', 'completed', 'paused', 'failed')),
    scheduled_at TIMESTAMPTZ,
    total_recipients INT NOT NULL DEFAULT 0,
    sent_count INT NOT NULL DEFAULT 0,
    delivered_count INT NOT NULL DEFAULT 0,
    read_count INT NOT NULL DEFAULT 0,
    failed_count INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE TABLE IF NOT EXISTS public.aa_campaign_recipients (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES public.aa_tenants(id) ON DELETE CASCADE,
    campaign_id UUID NOT NULL REFERENCES public.aa_campaigns(id) ON DELETE CASCADE,
    contact_id UUID REFERENCES public.aa_contacts(id) ON DELETE SET NULL,
    phone TEXT NOT NULL,
    wa_message_id TEXT DEFAULT '',
    status TEXT NOT NULL DEFAULT 'queued'
      CHECK (status IN ('queued', 'sent', 'delivered', 'read', 'failed', 'skipped_optout')),
    error_message TEXT DEFAULT '',
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 10. Subscriptions, Payments & Invoices (Aadvik Platform Fee ₹2,499/mo — Meta charges separate)
CREATE TABLE IF NOT EXISTS public.aa_subscriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES public.aa_tenants(id) ON DELETE CASCADE,
    plan_name TEXT NOT NULL DEFAULT 'WhatsApp Business Automation',
    monthly_amount_inr NUMERIC(10,2) NOT NULL DEFAULT 2499.00,
    status TEXT NOT NULL DEFAULT 'pending'
      CHECK (status IN ('pending', 'trial', 'active', 'past_due', 'cancelled', 'expired')),
    provider TEXT NOT NULL DEFAULT 'manual'
      CHECK (provider IN ('manual', 'razorpay')),
    provider_subscription_id TEXT DEFAULT '',
    current_period_start TIMESTAMPTZ,
    current_period_end TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE TABLE IF NOT EXISTS public.aa_payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES public.aa_tenants(id) ON DELETE CASCADE,
    subscription_id UUID REFERENCES public.aa_subscriptions(id) ON DELETE SET NULL,
    amount_inr NUMERIC(10,2) NOT NULL,
    gst_inr NUMERIC(10,2) NOT NULL DEFAULT 0,
    total_inr NUMERIC(10,2) NOT NULL,
    currency TEXT NOT NULL DEFAULT 'INR',
    provider TEXT NOT NULL DEFAULT 'manual',
    provider_order_id TEXT DEFAULT '',
    provider_payment_id TEXT DEFAULT '',
    status TEXT NOT NULL DEFAULT 'pending'
      CHECK (status IN ('pending', 'paid', 'failed', 'refunded')),
    reference_note TEXT DEFAULT '',
    paid_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE TABLE IF NOT EXISTS public.aa_invoices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES public.aa_tenants(id) ON DELETE CASCADE,
    payment_id UUID REFERENCES public.aa_payments(id) ON DELETE SET NULL,
    invoice_number TEXT NOT NULL UNIQUE,
    amount_inr NUMERIC(10,2) NOT NULL,
    gst_inr NUMERIC(10,2) NOT NULL DEFAULT 0,
    total_inr NUMERIC(10,2) NOT NULL,
    meta_charges_note TEXT NOT NULL DEFAULT 'Platform subscription fee only. Meta WhatsApp API & template charges are billed separately by Meta.',
    status TEXT NOT NULL DEFAULT 'issued',
    issued_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 11. Support Tickets & Audit Logs
CREATE TABLE IF NOT EXISTS public.aa_support_tickets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES public.aa_tenants(id) ON DELETE CASCADE,
    subject TEXT NOT NULL,
    message TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'resolved')),
    admin_reply TEXT DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE TABLE IF NOT EXISTS public.aa_audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    actor_user_id UUID,
    tenant_id UUID,
    action TEXT NOT NULL,
    level TEXT NOT NULL DEFAULT 'info' CHECK (level IN ('info', 'warn', 'error')),
    details JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- ==============================================================================
-- ROW LEVEL SECURITY (Strict Tenant Isolation + Super Admin RBAC)
-- NOTE: encrypted_access_token is NEVER returned to frontend queries; all reads
-- happen strictly inside Vercel serverless functions with SERVICE_ROLE_KEY.
-- ==============================================================================

ALTER TABLE public.aa_platform_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.aa_tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.aa_whatsapp_connections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.aa_contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.aa_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.aa_automations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.aa_chatbot_flows ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.aa_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.aa_campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.aa_campaign_recipients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.aa_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.aa_payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.aa_invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.aa_support_tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.aa_audit_logs ENABLE ROW LEVEL SECURITY;

-- Public read on platform pricing/settings; admin write
DROP POLICY IF EXISTS "Public read aa_platform_settings" ON public.aa_platform_settings;
CREATE POLICY "Public read aa_platform_settings"
    ON public.aa_platform_settings FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Admin manage aa_platform_settings" ON public.aa_platform_settings;
CREATE POLICY "Admin manage aa_platform_settings"
    ON public.aa_platform_settings FOR ALL TO authenticated
    USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Helper tenant ownership check
CREATE OR REPLACE FUNCTION public.aa_is_tenant_owner(check_tenant_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.aa_tenants
    WHERE id = check_tenant_id AND owner_user_id = auth.uid()
  );
$$;

-- Apply strict tenant-owner policies (Super Admin sees operational metadata via backend API)
DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'aa_contacts',
    'aa_automations',
    'aa_chatbot_flows',
    'aa_templates',
    'aa_campaigns',
    'aa_campaign_recipients',
    'aa_subscriptions',
    'aa_payments',
    'aa_invoices',
    'aa_support_tickets'
  ]
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS "Tenant isolated %I" ON public.%I', tbl, tbl);
    EXECUTE format(
      'CREATE POLICY "Tenant isolated %I" ON public.%I FOR ALL TO authenticated '
      || 'USING (public.aa_is_tenant_owner(tenant_id) OR public.is_admin()) '
      || 'WITH CHECK (public.aa_is_tenant_owner(tenant_id) OR public.is_admin())',
      tbl, tbl
    );
  END LOOP;
END $$;

-- Messages: Tenant owns their own chats. Super Admin does NOT browse private client chats by default.
DROP POLICY IF EXISTS "Tenant owns messages" ON public.aa_messages;
CREATE POLICY "Tenant owns messages"
    ON public.aa_messages FOR ALL TO authenticated
    USING (public.aa_is_tenant_owner(tenant_id))
    WITH CHECK (public.aa_is_tenant_owner(tenant_id));

-- WhatsApp connections: NEVER allow client browser direct SELECT of encrypted token columns.
-- All reads/writes go through backend serverless API using service_role.
DROP POLICY IF EXISTS "Deny direct client reads of tokens" ON public.aa_whatsapp_connections;
CREATE POLICY "Deny direct client reads of tokens"
    ON public.aa_whatsapp_connections FOR ALL TO authenticated
    USING (false) WITH CHECK (false);

-- Audit logs: Admin read-only from client; writes happen via service_role backend
DROP POLICY IF EXISTS "Admin read audit logs" ON public.aa_audit_logs;
CREATE POLICY "Admin read audit logs"
    ON public.aa_audit_logs FOR SELECT TO authenticated
    USING (public.is_admin());
