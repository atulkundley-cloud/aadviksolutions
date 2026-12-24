-- ==============================================================================
-- Aadvik Solutions — Live WhatsApp Business Inbox (+91 75662 45566)
-- Migration: 20261225000000_whatsapp_inbox.sql
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.whatsapp_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    wa_message_id TEXT UNIQUE,
    contact_phone TEXT NOT NULL,
    contact_name TEXT,
    direction TEXT NOT NULL CHECK (direction IN ('inbound', 'outbound')),
    message_type TEXT NOT NULL DEFAULT 'text',
    body TEXT NOT NULL DEFAULT '',
    source TEXT NOT NULL DEFAULT 'customer' CHECK (source IN ('customer', 'ai', 'bot_menu', 'admin')),
    status TEXT NOT NULL DEFAULT 'received',
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_wa_messages_contact_created
    ON public.whatsapp_messages (contact_phone, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_wa_messages_created
    ON public.whatsapp_messages (created_at DESC);

ALTER TABLE public.whatsapp_messages ENABLE ROW LEVEL SECURITY;

-- Strictly admin-only access (public/anon cannot read customer chats!)
DROP POLICY IF EXISTS "Admins can manage whatsapp messages" ON public.whatsapp_messages;
CREATE POLICY "Admins can manage whatsapp messages"
    ON public.whatsapp_messages
    FOR ALL
    TO authenticated
    USING (public.is_admin())
    WITH CHECK (public.is_admin());
