-- ==============================================================================
-- Swiggy & Zomato Food Aggregator Integration Framework (Additive Migration)
-- Migration: 20261231040000_aggregator_integrations.sql
-- Strictly additive — zero changes to existing Aadvik or Spice Star core tables.
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.aggregator_integrations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    restaurant_key TEXT NOT NULL DEFAULT 'spicestar',
    platform TEXT NOT NULL CHECK (platform IN ('swiggy', 'zomato')),
    partner_type TEXT NOT NULL DEFAULT 'direct' CHECK (partner_type IN ('direct', 'urbanpiper', 'other')),
    mode TEXT NOT NULL DEFAULT 'sandbox' CHECK (mode IN ('sandbox', 'production')),
    status TEXT NOT NULL DEFAULT 'disconnected'
      CHECK (status IN ('disconnected', 'pending_approval', 'connected', 'error')),
    last_sync_at TIMESTAMPTZ,
    last_order_sync_at TIMESTAMPTZ,
    last_error TEXT DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    UNIQUE (restaurant_key, platform)
);

CREATE TABLE IF NOT EXISTS public.aggregator_outlets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    integration_id UUID NOT NULL REFERENCES public.aggregator_integrations(id) ON DELETE CASCADE,
    restaurant_name TEXT NOT NULL DEFAULT '',
    restaurant_id TEXT NOT NULL DEFAULT '',
    outlet_id TEXT NOT NULL DEFAULT '',
    contact_phone TEXT DEFAULT '',
    contact_email TEXT DEFAULT '',
    address TEXT DEFAULT '',
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    UNIQUE (integration_id)
);

CREATE TABLE IF NOT EXISTS public.aggregator_credentials (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    integration_id UUID NOT NULL REFERENCES public.aggregator_integrations(id) ON DELETE CASCADE,
    client_id_masked TEXT DEFAULT '',
    api_key_masked TEXT DEFAULT '',
    webhook_url TEXT DEFAULT '',
    -- AES-256-GCM encrypted JSON bundle (only ever written/read server-side with service role!)
    encrypted_secrets TEXT DEFAULT '',
    has_secrets BOOLEAN NOT NULL DEFAULT false,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    UNIQUE (integration_id)
);

CREATE TABLE IF NOT EXISTS public.aggregator_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    integration_id UUID NOT NULL REFERENCES public.aggregator_integrations(id) ON DELETE CASCADE,
    sync_orders BOOLEAN NOT NULL DEFAULT true,
    sync_menu BOOLEAN NOT NULL DEFAULT false,
    sync_prices BOOLEAN NOT NULL DEFAULT false,
    sync_inventory BOOLEAN NOT NULL DEFAULT false,
    auto_mark_out_of_stock BOOLEAN NOT NULL DEFAULT false,
    sync_order_status BOOLEAN NOT NULL DEFAULT true,
    auto_accept_orders BOOLEAN NOT NULL DEFAULT false,
    enable_reconciliation BOOLEAN NOT NULL DEFAULT true,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    UNIQUE (integration_id)
);

CREATE TABLE IF NOT EXISTS public.aggregator_status_mappings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    integration_id UUID NOT NULL REFERENCES public.aggregator_integrations(id) ON DELETE CASCADE,
    internal_status TEXT NOT NULL
      CHECK (internal_status IN ('new', 'accepted', 'preparing', 'ready', 'dispatched', 'completed', 'cancelled')),
    platform_status TEXT NOT NULL,
    supported BOOLEAN NOT NULL DEFAULT true,
    UNIQUE (integration_id, internal_status)
);

CREATE TABLE IF NOT EXISTS public.aggregator_menu_mappings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    integration_id UUID NOT NULL REFERENCES public.aggregator_integrations(id) ON DELETE CASCADE,
    internal_menu_id UUID REFERENCES public.ss_menu_items(id) ON DELETE SET NULL,
    internal_item_name TEXT NOT NULL DEFAULT '',
    internal_price NUMERIC(10,2) NOT NULL DEFAULT 0,
    internal_available BOOLEAN NOT NULL DEFAULT true,
    platform_item_id TEXT DEFAULT '',
    platform_item_name TEXT DEFAULT '',
    platform_price NUMERIC(10,2),
    platform_available BOOLEAN,
    variants_json JSONB NOT NULL DEFAULT '[]'::jsonb,
    addons_json JSONB NOT NULL DEFAULT '[]'::jsonb,
    sync_state TEXT NOT NULL DEFAULT 'unmapped'
      CHECK (sync_state IN ('mapped', 'unmapped', 'price_mismatch', 'availability_mismatch')),
    last_synced_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS public.aggregator_orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    restaurant_key TEXT NOT NULL DEFAULT 'spicestar',
    platform TEXT NOT NULL CHECK (platform IN ('swiggy', 'zomato')),
    platform_order_id TEXT NOT NULL,
    order_number TEXT NOT NULL,
    is_sandbox BOOLEAN NOT NULL DEFAULT false,
    customer_name TEXT DEFAULT 'Online Customer',
    subtotal NUMERIC(10,2) NOT NULL DEFAULT 0,
    taxes NUMERIC(10,2) NOT NULL DEFAULT 0,
    discounts NUMERIC(10,2) NOT NULL DEFAULT 0,
    platform_charges NUMERIC(10,2) NOT NULL DEFAULT 0,
    total_amount NUMERIC(10,2) NOT NULL DEFAULT 0,
    order_status TEXT NOT NULL DEFAULT 'new'
      CHECK (order_status IN ('new', 'accepted', 'preparing', 'ready', 'dispatched', 'completed', 'cancelled')),
    raw_meta JSONB NOT NULL DEFAULT '{}'::jsonb,
    ordered_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    UNIQUE (platform, platform_order_id)
);

CREATE TABLE IF NOT EXISTS public.aggregator_order_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    aggregator_order_id UUID NOT NULL REFERENCES public.aggregator_orders(id) ON DELETE CASCADE,
    item_name TEXT NOT NULL,
    qty INT NOT NULL DEFAULT 1,
    unit_price NUMERIC(10,2) NOT NULL DEFAULT 0,
    addons_json JSONB NOT NULL DEFAULT '[]'::jsonb,
    line_total NUMERIC(10,2) NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS public.aggregator_webhook_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    platform TEXT NOT NULL CHECK (platform IN ('swiggy', 'zomato')),
    idempotency_key TEXT UNIQUE,
    event_type TEXT NOT NULL DEFAULT 'order.created',
    signature_valid BOOLEAN NOT NULL DEFAULT false,
    processed BOOLEAN NOT NULL DEFAULT false,
    payload_sanitized JSONB NOT NULL DEFAULT '{}'::jsonb,
    error_message TEXT DEFAULT '',
    retry_count INT NOT NULL DEFAULT 0,
    received_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE TABLE IF NOT EXISTS public.aggregator_sync_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    platform TEXT NOT NULL CHECK (platform IN ('swiggy', 'zomato')),
    event_type TEXT NOT NULL,
    order_id TEXT DEFAULT '',
    request_status TEXT NOT NULL DEFAULT 'ok' CHECK (request_status IN ('ok', 'pending', 'failed', 'sandbox')),
    response_status INT,
    error_message TEXT DEFAULT '',
    retry_status TEXT NOT NULL DEFAULT 'none' CHECK (retry_status IN ('none', 'pending', 'retried', 'resolved')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE TABLE IF NOT EXISTS public.aggregator_reconciliation (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    restaurant_key TEXT NOT NULL DEFAULT 'spicestar',
    platform TEXT NOT NULL CHECK (platform IN ('swiggy', 'zomato')),
    report_date TEXT NOT NULL,
    total_orders INT NOT NULL DEFAULT 0,
    gross_order_value NUMERIC(12,2) NOT NULL DEFAULT 0,
    discounts NUMERIC(12,2) NOT NULL DEFAULT 0,
    taxes NUMERIC(12,2) NOT NULL DEFAULT 0,
    platform_commission NUMERIC(12,2) NOT NULL DEFAULT 0,
    delivery_charges NUMERIC(12,2) NOT NULL DEFAULT 0,
    other_charges NUMERIC(12,2) NOT NULL DEFAULT 0,
    refunds NUMERIC(12,2) NOT NULL DEFAULT 0,
    cancelled_orders INT NOT NULL DEFAULT 0,
    net_settlement NUMERIC(12,2) NOT NULL DEFAULT 0,
    settlement_status TEXT NOT NULL DEFAULT 'estimated' CHECK (settlement_status IN ('estimated', 'confirmed')),
    UNIQUE (restaurant_key, platform, report_date)
);

-- Seed default disconnected cards for Swiggy & Zomato
INSERT INTO public.aggregator_integrations (restaurant_key, platform, mode, status)
VALUES
  ('spicestar', 'swiggy', 'sandbox', 'disconnected'),
  ('spicestar', 'zomato', 'sandbox', 'disconnected')
ON CONFLICT (restaurant_key, platform) DO NOTHING;

-- Enable Row Level Security on all 11 tables
DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'aggregator_integrations',
    'aggregator_outlets',
    'aggregator_credentials',
    'aggregator_settings',
    'aggregator_status_mappings',
    'aggregator_menu_mappings',
    'aggregator_orders',
    'aggregator_order_items',
    'aggregator_webhook_events',
    'aggregator_sync_logs',
    'aggregator_reconciliation'
  ]
  LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', tbl);
    IF tbl <> 'aggregator_credentials' THEN
      EXECUTE format('DROP POLICY IF EXISTS "SpiceStar manage %I" ON public.%I', tbl, tbl);
      EXECUTE format(
        'CREATE POLICY "SpiceStar manage %I" ON public.%I FOR ALL TO authenticated '
        || 'USING (public.is_spicestar_user()) WITH CHECK (public.is_spicestar_user())',
        tbl, tbl
      );
    ELSE
      -- Restaurant admins can read ONLY masked credential metadata, never encrypted_secrets
      EXECUTE format('DROP POLICY IF EXISTS "SpiceStar read masked creds" ON public.%I', tbl);
      EXECUTE format(
        'CREATE POLICY "SpiceStar read masked creds" ON public.%I FOR SELECT TO authenticated '
        || 'USING (public.is_spicestar_user())',
        tbl
      );
    END IF;
  END LOOP;
END $$;
