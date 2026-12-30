-- ==============================================================================
-- Spice Star Family Dhaba — Isolated Restaurant ERP Tables
-- Migration: 20261231000000_spice_star_restaurant.sql
-- Strictly ADDITIVE. Uses ss_* prefix — zero impact on Aadvik Solutions tables.
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.ss_tables (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    floor TEXT NOT NULL DEFAULT 'Main Hall',
    capacity INT NOT NULL DEFAULT 4,
    status TEXT NOT NULL DEFAULT 'available'
      CHECK (status IN ('available', 'occupied', 'reserved', 'billed')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE TABLE IF NOT EXISTS public.ss_menu_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'Main Course',
    diet TEXT NOT NULL DEFAULT 'veg' CHECK (diet IN ('veg', 'non_veg', 'egg')),
    price NUMERIC(10,2) NOT NULL DEFAULT 0,
    gst_rate NUMERIC(5,2) NOT NULL DEFAULT 5.00,
    available BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE TABLE IF NOT EXISTS public.ss_orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_number TEXT NOT NULL UNIQUE,
    order_type TEXT NOT NULL DEFAULT 'dine_in'
      CHECK (order_type IN ('dine_in', 'takeaway', 'swiggy', 'zomato', 'home_delivery')),
    table_name TEXT DEFAULT '',
    customer_name TEXT DEFAULT 'Walk-in Guest',
    customer_phone TEXT DEFAULT '',
    items JSONB NOT NULL DEFAULT '[]'::jsonb,
    subtotal NUMERIC(10,2) NOT NULL DEFAULT 0,
    discount NUMERIC(10,2) NOT NULL DEFAULT 0,
    gst_amount NUMERIC(10,2) NOT NULL DEFAULT 0,
    total NUMERIC(10,2) NOT NULL DEFAULT 0,
    kot_status TEXT NOT NULL DEFAULT 'pending'
      CHECK (kot_status IN ('pending', 'preparing', 'ready', 'served')),
    payment_status TEXT NOT NULL DEFAULT 'unpaid'
      CHECK (payment_status IN ('unpaid', 'paid')),
    payment_mode TEXT DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE TABLE IF NOT EXISTS public.ss_bookings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    guest_name TEXT NOT NULL,
    phone TEXT NOT NULL,
    event_type TEXT NOT NULL DEFAULT 'Birthday Party'
      CHECK (event_type IN ('Birthday Party', 'Kitty Party', 'Family Gathering', 'Event Reservation')),
    event_date TEXT NOT NULL,
    event_time TEXT NOT NULL DEFAULT '19:30',
    guests INT NOT NULL DEFAULT 10,
    advance_paid NUMERIC(10,2) NOT NULL DEFAULT 0,
    notes TEXT DEFAULT '',
    status TEXT NOT NULL DEFAULT 'confirmed'
      CHECK (status IN ('confirmed', 'seated', 'completed', 'cancelled')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE TABLE IF NOT EXISTS public.ss_customers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    phone TEXT NOT NULL UNIQUE,
    visits INT NOT NULL DEFAULT 1,
    total_spend NUMERIC(12,2) NOT NULL DEFAULT 0,
    notes TEXT DEFAULT '',
    last_visit TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- Enable strict Row Level Security (authenticated staff/admin only!)
ALTER TABLE public.ss_tables ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ss_menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ss_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ss_bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ss_customers ENABLE ROW LEVEL SECURITY;

DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOREACH tbl IN ARRAY ARRAY['ss_tables', 'ss_menu_items', 'ss_orders', 'ss_bookings', 'ss_customers']
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS "Staff manage %I" ON public.%I', tbl, tbl);
    EXECUTE format(
      'CREATE POLICY "Staff manage %I" ON public.%I FOR ALL TO authenticated '
      || 'USING (public.is_admin()) WITH CHECK (public.is_admin())',
      tbl, tbl
    );
  END LOOP;
END $$;
