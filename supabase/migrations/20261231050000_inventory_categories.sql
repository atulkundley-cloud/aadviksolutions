-- ==============================================================================
-- Spice Star Family Dhaba — Inventory Categories & Subcategories (Additive)
-- Migration: 20261231050000_inventory_categories.sql
-- ==============================================================================

ALTER TABLE public.ss_inventory
  ADD COLUMN IF NOT EXISTS subcategory TEXT DEFAULT '';

ALTER TABLE public.ss_settings
  ADD COLUMN IF NOT EXISTS inventory_categories JSONB NOT NULL DEFAULT '[]'::jsonb;
