-- ==============================================================================
-- Spice Star Family Dhaba — Completely Isolated Authentication & RLS
-- Migration: 20261231020000_spice_star_isolated_auth.sql
-- Ensures Spice Star ERP (/spicestar) has ZERO connection to Aadvik Solutions
-- admin_profiles / public.is_admin().
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.ss_admins (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL UNIQUE,
    role TEXT NOT NULL DEFAULT 'Admin'
      CHECK (role IN ('Admin', 'Manager', 'Biller', 'Accountant', 'Kitchen', 'Captain')),
    active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.ss_admins ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Spice Star users read own access" ON public.ss_admins;
CREATE POLICY "Spice Star users read own access"
  ON public.ss_admins
  FOR SELECT
  TO authenticated
  USING (
    user_id = auth.uid()
    OR lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );

-- Isolated authorization helper — NEVER checks public.admin_profiles / public.is_admin()
CREATE OR REPLACE FUNCTION public.is_spicestar_user()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.ss_admins
    WHERE active = true
      AND (
        user_id = auth.uid()
        OR lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
      )
  );
$$;

REVOKE ALL ON FUNCTION public.is_spicestar_user() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_spicestar_user() TO authenticated;

-- Replace RLS policies on all 9 Spice Star tables to use public.is_spicestar_user()
DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'ss_tables',
    'ss_menu_items',
    'ss_orders',
    'ss_bookings',
    'ss_customers',
    'ss_inventory',
    'ss_expenses',
    'ss_staff',
    'ss_settings'
  ]
  LOOP
    IF to_regclass('public.' || tbl) IS NOT NULL THEN
      EXECUTE format('DROP POLICY IF EXISTS "Staff manage %I" ON public.%I', tbl, tbl);
      EXECUTE format(
        'CREATE POLICY "Staff manage %I" ON public.%I FOR ALL TO authenticated '
        || 'USING (public.is_spicestar_user()) WITH CHECK (public.is_spicestar_user())',
        tbl, tbl
      );
    END IF;
  END LOOP;
END $$;

-- Link the isolated Spice Star admin account (if already created in Authentication -> Users).
-- IMPORTANT: This ONLY inserts into public.ss_admins — NOT public.admin_profiles!
-- Therefore spicestar@aadvik.solutions has ZERO access to Aadvik Solutions /admin.
INSERT INTO public.ss_admins (user_id, email, role, active)
SELECT id, lower(email), 'Admin', true
FROM auth.users
WHERE lower(email) = 'spicestar@aadvik.solutions'
ON CONFLICT (email) DO UPDATE
  SET user_id = EXCLUDED.user_id,
      role = 'Admin',
      active = true;
