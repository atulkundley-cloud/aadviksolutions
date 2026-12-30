-- ==============================================================================
-- Spice Star Family Dhaba — Per-field Print Font Sizes (Additive)
-- Migration: 20261231060000_print_font_sizes.sql
-- ==============================================================================

ALTER TABLE public.ss_settings
  ADD COLUMN IF NOT EXISTS font_sizes JSONB NOT NULL DEFAULT '{}'::jsonb;
