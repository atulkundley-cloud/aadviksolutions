-- ==============================================================================
-- Spice Star Family Dhaba — Upgrades Migration (Additive)
-- Migration: 20261231030000_spice_star_upgrades.sql
-- Adds:
--   1. ss_menu_items.recipe JSONB (for AI-generated & editable ingredients)
--   2. ss_settings.upi_id TEXT (for scannable exact bill-amount UPI QR on invoice)
-- Zero impact on existing data or Aadvik Solutions tables.
-- ==============================================================================

ALTER TABLE public.ss_menu_items
  ADD COLUMN IF NOT EXISTS recipe JSONB NOT NULL DEFAULT '[]'::jsonb;

ALTER TABLE public.ss_settings
  ADD COLUMN IF NOT EXISTS upi_id TEXT NOT NULL DEFAULT '';
