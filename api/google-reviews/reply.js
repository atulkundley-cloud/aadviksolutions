function getSupabaseUrl() {
  return (process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL || '').replace(/\/+$/, '');
}

async function verifyAdmin(req) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) return { ok: false, status: 401, error: 'Missing admin session.' };
  const token = authHeader.slice(7).trim();
  const supabaseUrl = getSupabaseUrl();
  const anonKey = process.env.VITE_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY || '';
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  if (!supabaseUrl || !anonKey) return { ok: false, status: 503, error: 'Supabase not configured.' };

  const userResp = await fetch(`${supabaseUrl}/auth/v1/user`, {
    headers: { Authorization: `Bearer ${token}`, apikey: anonKey },
  });
  if (!userResp.ok) return { ok: false, status: 401, error: 'Invalid admin session.' };
  const user = await userResp.json();
  if (!user?.id) return { ok: false, status: 401, error: 'Invalid user.' };

  const adminResp = await fetch(
    `${supabaseUrl}/rest/v1/admin_profiles?id=eq.${encodeURIComponent(user.id)}&select=id,role`,
    {
      headers: {
        Authorization: `Bearer ${serviceKey || token}`,
        apikey: serviceKey || anonKey,
      },
    }
  );
  const rows = await adminResp.json().catch(() => []);
  if (!Array.isArray(rows) || rows.length === 0) return { ok: false, status: 403, error: 'Admin access required.' };
  return { ok: true, user };
}

async function getGbpAccessToken() {
  const clientId = process.env.GOOGLE_GBP_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_GBP_CLIENT_SECRET;
  const refreshToken = process.env.GOOGLE_GBP_REFRESH_TOKEN;
  if (!clientId || !clientSecret || !refreshToken) return null;

  const resp = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      refresh_token: refreshToken,
      grant_type: 'refresh_token',
    }),
  });
  const data = await resp.json().catch(() => ({}));
  return resp.ok && data.access_token ? data.access_token : null;
}

export default async function handler(req, res) {
  if (req.method !== 'POST' && req.method !== 'DELETE') {
    res.setHeader('Allow', 'POST, DELETE');
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  const auth = await verifyAdmin(req);
  if (!auth.ok) return res.status(auth.status).json({ ok: false, error: auth.error });

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      body = {};
    }
  }

  const id = String(body?.id || '').trim();
  const googleReviewId = String(body?.google_review_id || '').trim();
  const replyText = String(body?.owner_reply || '').trim();
  const replySource = body?.reply_source === 'ai' ? 'ai' : 'manual';

  if (!id) return res.status(400).json({ ok: false, error: 'Review ID is required.' });

  const supabaseUrl = getSupabaseUrl();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  if (!supabaseUrl || !serviceKey) {
    return res.status(503).json({ ok: false, error: 'SUPABASE_SERVICE_ROLE_KEY not configured.' });
  }

  let gbpAccount = (process.env.GOOGLE_GBP_ACCOUNT_ID || '').replace(/^accounts\//, '').trim();
  let gbpLocation = (process.env.GOOGLE_GBP_LOCATION_ID || '').replace(/^locations\//, '').trim();
  let pushedToGoogle = false;
  let gbpNote = '';

  const hasOAuth = Boolean(
    process.env.GOOGLE_GBP_CLIENT_ID &&
      process.env.GOOGLE_GBP_CLIENT_SECRET &&
      process.env.GOOGLE_GBP_REFRESH_TOKEN
  );

  const canPushGbp = Boolean(
    hasOAuth &&
      googleReviewId &&
      !googleReviewId.startsWith('manual_') &&
      !googleReviewId.startsWith('places_')
  );

  if (canPushGbp) {
    const token = await getGbpAccessToken();
    if (token) {
      if (!gbpAccount) {
        const accResp = await fetch('https://mybusinessaccountmanagement.googleapis.com/v1/accounts', {
          headers: { Authorization: `Bearer ${token}` },
        });
        const accData = await accResp.json().catch(() => ({}));
        if (accData.accounts?.[0]?.name) gbpAccount = accData.accounts[0].name.replace(/^accounts\//, '');
      }
      if (gbpAccount && !gbpLocation) {
        const locResp = await fetch(
          `https://mybusinessbusinessinformation.googleapis.com/v1/accounts/${encodeURIComponent(gbpAccount)}/locations?readMask=name,title`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        const locData = await locResp.json().catch(() => ({}));
        const locs = Array.isArray(locData.locations) ? locData.locations : [];
        const matched = locs.find((l) => String(l.title || '').toLowerCase().includes('aadvik')) || locs[0];
        if (matched?.name) gbpLocation = matched.name.split('/').pop();
      }
      if (gbpAccount && gbpLocation) {
        const endpoint = `https://mybusiness.googleapis.com/v4/accounts/${encodeURIComponent(gbpAccount)}/locations/${encodeURIComponent(gbpLocation)}/reviews/${encodeURIComponent(googleReviewId)}/reply`;
        const gbpResp =
          req.method === 'DELETE'
            ? await fetch(endpoint, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } })
            : await fetch(endpoint, {
                method: 'PUT',
                headers: {
                  Authorization: `Bearer ${token}`,
                  'Content-Type': 'application/json',
                },
                body: JSON.stringify({ comment: replyText }),
              });
        if (gbpResp.ok) {
          pushedToGoogle = true;
        } else {
          const err = await gbpResp.text().catch(() => '');
          gbpNote = `Saved locally; Google GBP API returned ${gbpResp.status}: ${err.slice(0, 140)}`;
        }
      } else {
        gbpNote = 'Saved locally; could not auto-detect GBP Account/Location ID.';
      }
    }
  } else {
    gbpNote = 'Saved in website database. Add Google Business Profile OAuth credentials on Vercel to push replies directly to Google Maps.';
  }

  const patch =
    req.method === 'DELETE'
      ? { owner_reply: null, reply_status: 'pending', replied_at: null }
      : {
          owner_reply: replyText,
          reply_source: replySource,
          reply_status: pushedToGoogle ? 'posted' : 'local_only',
          replied_at: new Date().toISOString(),
        };

  const up = await fetch(`${supabaseUrl}/rest/v1/google_reviews?id=eq.${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${serviceKey}`,
      apikey: serviceKey,
      'Content-Type': 'application/json',
      Prefer: 'return=minimal',
    },
    body: JSON.stringify(patch),
  });

  if (!up.ok) {
    return res.status(502).json({ ok: false, error: 'Failed to update reply in Supabase.' });
  }

  return res.status(200).json({
    ok: true,
    pushed_to_google: pushedToGoogle,
    note: gbpNote,
  });
}
