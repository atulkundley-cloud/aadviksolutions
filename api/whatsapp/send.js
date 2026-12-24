const GRAPH_VERSION = process.env.META_GRAPH_VERSION || 'v21.0';

function getSupabaseUrl() {
  // Prefer VITE_SUPABASE_URL so admin replies write to the exact same project /admin reads from
  return (process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL || '').replace(/\/+$/, '');
}

async function verifyAdminRequest(req) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    return { ok: false, status: 401, error: 'Missing admin session token.' };
  }
  const token = authHeader.slice(7).trim();
  const supabaseUrl = getSupabaseUrl();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  const anonKey = process.env.VITE_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY || serviceKey;

  if (!supabaseUrl || !anonKey) {
    return { ok: false, status: 503, error: 'Supabase credentials not configured on server.' };
  }

  // 1. Validate JWT via Supabase Auth
  const userResp = await fetch(`${supabaseUrl}/auth/v1/user`, {
    headers: {
      Authorization: `Bearer ${token}`,
      apikey: anonKey,
    },
  });
  if (!userResp.ok) {
    return { ok: false, status: 401, error: 'Invalid or expired admin session.' };
  }
  const user = await userResp.json();
  if (!user?.id) {
    return { ok: false, status: 401, error: 'Invalid user session.' };
  }

  // 2. Confirm user is in public.admin_profiles
  const keyForCheck = serviceKey || anonKey;
  const authForCheck = serviceKey ? `Bearer ${serviceKey}` : `Bearer ${token}`;
  const adminResp = await fetch(
    `${supabaseUrl}/rest/v1/admin_profiles?id=eq.${encodeURIComponent(user.id)}&select=id,role`,
    {
      headers: {
        Authorization: authForCheck,
        apikey: keyForCheck,
      },
    }
  );
  const rows = await adminResp.json().catch(() => []);
  if (!Array.isArray(rows) || rows.length === 0) {
    return { ok: false, status: 403, error: 'Admin privileges required.' };
  }

  return { ok: true, user };
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  const auth = await verifyAdminRequest(req);
  if (!auth.ok) {
    return res.status(auth.status).json({ ok: false, error: auth.error });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      body = {};
    }
  }

  const to = String(body?.to || '').replace(/\D/g, '');
  const text = String(body?.text || '').trim();
  const contactName = body?.contact_name ? String(body.contact_name).slice(0, 120) : null;

  if (!to || to.length < 8) {
    return res.status(400).json({ ok: false, error: 'Valid recipient phone number is required.' });
  }
  if (!text) {
    return res.status(400).json({ ok: false, error: 'Message text cannot be empty.' });
  }

  const accessToken = process.env.META_ACCESS_TOKEN || '';
  const phoneNumberId = process.env.META_PHONE_NUMBER_ID || '';

  if (!accessToken || !phoneNumberId) {
    return res.status(503).json({
      ok: false,
      error: 'META_ACCESS_TOKEN or META_PHONE_NUMBER_ID is not configured on Vercel.',
    });
  }

  const metaResp = await fetch(
    `https://graph.facebook.com/${GRAPH_VERSION}/${phoneNumberId}/messages`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        recipient_type: 'individual',
        to,
        type: 'text',
        text: { preview_url: true, body: text.slice(0, 4000) },
      }),
    }
  );
  const metaData = await metaResp.json().catch(() => ({}));

  if (!metaResp.ok) {
    return res.status(metaResp.status || 502).json({
      ok: false,
      error: metaData?.error?.message || 'Meta Cloud API failed to send message.',
    });
  }

  const waMessageId = metaData?.messages?.[0]?.id || null;

  // Store outbound admin reply in Supabase inbox if service role key is set
  const supabaseUrl = getSupabaseUrl();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  if (supabaseUrl && serviceKey) {
    await fetch(`${supabaseUrl}/rest/v1/whatsapp_messages`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${serviceKey}`,
        apikey: serviceKey,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal',
      },
      body: JSON.stringify({
        wa_message_id: waMessageId,
        contact_phone: to,
        contact_name: contactName,
        direction: 'outbound',
        message_type: 'text',
        body: text.slice(0, 4000),
        source: 'admin',
        status: 'sent',
      }),
    }).catch(() => {});
  }

  return res.status(200).json({ ok: true, wa_message_id: waMessageId });
}
