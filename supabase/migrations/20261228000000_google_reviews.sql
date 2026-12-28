-- ==============================================================================
-- Aadvik Solutions — Google Reviews Sync & Gemini AI Auto-Reply
-- Migration: 20261228000000_google_reviews.sql
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.google_reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    google_review_id TEXT UNIQUE,
    reviewer_name TEXT NOT NULL,
    reviewer_photo_url TEXT,
    rating INT NOT NULL DEFAULT 5 CHECK (rating >= 1 AND rating <= 5),
    comment TEXT NOT NULL DEFAULT '',
    review_time TIMESTAMPTZ DEFAULT timezone('utc'::text, now()),
    owner_reply TEXT,
    reply_source TEXT NOT NULL DEFAULT 'manual' CHECK (reply_source IN ('ai', 'manual', 'google_synced')),
    reply_status TEXT NOT NULL DEFAULT 'pending' CHECK (reply_status IN ('pending', 'draft', 'posted', 'local_only')),
    replied_at TIMESTAMPTZ,
    published BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_google_reviews_published_time
    ON public.google_reviews (published, review_time DESC);

ALTER TABLE public.google_reviews ENABLE ROW LEVEL SECURITY;

-- Public visitors can read only published reviews for the homepage showcase
DROP POLICY IF EXISTS "Public can view published google reviews" ON public.google_reviews;
CREATE POLICY "Public can view published google reviews"
    ON public.google_reviews
    FOR SELECT
    TO anon, authenticated
    USING (published = true OR public.is_admin());

-- Only authenticated admins can insert, reply, edit, hide, or delete reviews
DROP POLICY IF EXISTS "Admins can manage google reviews" ON public.google_reviews;
CREATE POLICY "Admins can manage google reviews"
    ON public.google_reviews
    FOR ALL
    TO authenticated
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

DROP TRIGGER IF EXISTS set_google_reviews_timestamp ON public.google_reviews;
CREATE TRIGGER set_google_reviews_timestamp
    BEFORE UPDATE ON public.google_reviews
    FOR EACH ROW EXECUTE PROCEDURE public.handle_updated_at();
