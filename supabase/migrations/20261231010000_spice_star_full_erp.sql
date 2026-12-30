-- ==============================================================================
-- Spice Star Family Dhaba — Full ERP Expansion (Additive Migration)
-- Migration: 20261231010000_spice_star_full_erp.sql
-- Adds: Inventory, Expenses, Staff & Roles/PINs, Customizable Invoice/Printer Settings
-- Zero impact on existing Aadvik Solutions or ss_tables/ss_menu_items/ss_orders tables.
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.ss_inventory (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'Groceries',
    unit TEXT NOT NULL DEFAULT 'kg',
    stock NUMERIC(10,2) NOT NULL DEFAULT 0,
    min_alert NUMERIC(10,2) NOT NULL DEFAULT 5,
    unit_cost NUMERIC(10,2) NOT NULL DEFAULT 0,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE TABLE IF NOT EXISTS public.ss_expenses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    category TEXT NOT NULL DEFAULT 'Groceries',
    title TEXT NOT NULL,
    amount NUMERIC(10,2) NOT NULL DEFAULT 0,
    payment_mode TEXT NOT NULL DEFAULT 'Cash',
    expense_date TEXT NOT NULL DEFAULT to_char(now(), 'YYYY-MM-DD'),
    notes TEXT DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE TABLE IF NOT EXISTS public.ss_staff (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    email TEXT DEFAULT '',
    phone TEXT DEFAULT '',
    role TEXT NOT NULL DEFAULT 'Biller'
      CHECK (role IN ('Admin', 'Manager', 'Biller', 'Accountant', 'Kitchen', 'Captain')),
    pin TEXT NOT NULL DEFAULT '123456',
    active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE TABLE IF NOT EXISTS public.ss_settings (
    id TEXT PRIMARY KEY DEFAULT 'global',
    business_name TEXT NOT NULL DEFAULT 'Spice Star Family Dhaba',
    tagline TEXT NOT NULL DEFAULT 'Come Hungry, Leave Happy!',
    address TEXT NOT NULL DEFAULT 'Ring Road No. 1, Near Raipura Over Bridge, Raipur (CG)',
    phone TEXT NOT NULL DEFAULT '077133666336',
    gstin TEXT DEFAULT '',
    fssai TEXT DEFAULT '',
    gst_rate NUMERIC(5,2) NOT NULL DEFAULT 5.00,
    paper_size TEXT NOT NULL DEFAULT '80mm' CHECK (paper_size IN ('58mm', '80mm', 'A4')),
    auto_print_kot BOOLEAN NOT NULL DEFAULT true,
    auto_print_invoice BOOLEAN NOT NULL DEFAULT true,
    show_logo_on_bill BOOLEAN NOT NULL DEFAULT true,
    invoice_header TEXT NOT NULL DEFAULT 'TAX INVOICE',
    invoice_footer TEXT NOT NULL DEFAULT 'Thank you for visiting! Good Food & Great Memories.',
    role_permissions JSONB NOT NULL DEFAULT '{
      "Admin": ["dashboard","pos","tables","kds","menu","bookings","billing","inventory","expenses","customers","reports","staff","settings"],
      "Manager": ["dashboard","pos","tables","kds","menu","bookings","billing","inventory","expenses","customers","reports"],
      "Biller": ["dashboard","pos","tables","billing","customers"],
      "Accountant": ["dashboard","billing","expenses","inventory","reports"],
      "Kitchen": ["kds","menu"],
      "Captain": ["pos","tables","kds","bookings"]
    }'::jsonb,
    lock_minutes INT NOT NULL DEFAULT 10,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

INSERT INTO public.ss_settings (id) VALUES ('global') ON CONFLICT (id) DO NOTHING;

ALTER TABLE public.ss_inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ss_expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ss_staff ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ss_settings ENABLE ROW LEVEL SECURITY;

DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOREACH tbl IN ARRAY ARRAY['ss_inventory', 'ss_expenses', 'ss_staff', 'ss_settings']
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS "Staff manage %I" ON public.%I', tbl, tbl);
    EXECUTE format(
      'CREATE POLICY "Staff manage %I" ON public.%I FOR ALL TO authenticated '
      || 'USING (public.is_admin()) WITH CHECK (public.is_admin())',
      tbl, tbl
    );
  END LOOP;
END $$;
