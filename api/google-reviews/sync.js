const REVIEW_SHARE_URL = 'https://g.page/r/CVVx0MWMTtM-EBM/review';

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

function getConfigFlags() {
  return {
    live_places_connected: Boolean(process.env.GOOGLE_PLACES_API_KEY && process.env.GOOGLE_PLACE_ID),
    live_gbp_connected: Boolean(
      process.env.GOOGLE_GBP_CLIENT_ID &&
        process.env.GOOGLE_GBP_CLIENT_SECRET &&
        process.env.GOOGLE_GBP_REFRESH_TOKEN &&
        process.env.GOOGLE_GBP_ACCOUNT_ID &&
        process.env.GOOGLE_GBP_LOCATION_ID
    ),
    gemini_ai_enabled: Boolean(process.env.GEMINI_API_KEY),
  };
}

export default async function handler(req, res) {
  const supabaseUrl = getSupabaseUrl();
  const anonKey = process.env.VITE_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY || '';
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  const flags = getConfigFlags();

  // Public GET: status flags + published reviews from Supabase
  if (req.method === 'GET') {
    let reviews = [];
    let tableReady = true;
    if (supabaseUrl && anonKey) {
      try {
        const resp = await fetch(
          `${supabaseUrl}/rest/v1/google_reviews?published=eq.true&order=review_time.desc&limit=50`,
          {
            headers: { apikey: anonKey, Authorization: `Bearer ${anonKey}` },
          }
        );
        if (resp.ok) {
          const data = await resp.json();
          if (Array.isArray(data)) reviews = data;
        } else if (resp.status === 404) {
          tableReady = false;
        }
      } catch {
        // Non-fatal fallback
      }
    }

    const total = reviews.length;
    const avgRating =
      total > 0
        ? Number((reviews.reduce((sum, r) => sum + (Number(r.rating) || 5), 0) / total).toFixed(1))
        : null;

    return res.status(200).json({
      ok: true,
      review_share_url: REVIEW_SHARE_URL,
      table_ready: tableReady,
      ...flags,
      count: total,
      average_rating: avgRating,
      reviews,
    });
  }

  // Admin POST: Sync reviews from Google Places API (when configured)
  if (req.method === 'POST') {
    const auth = await verifyAdmin(req);
    if (!auth.ok) return res.status(auth.status).json({ ok: false, error: auth.error });

    if (!flags.live_places_connected) {
      return res.status(200).json({
        ok: false,
        needs_config: true,
        ...flags,
        message:
          'Google Places API is not configured yet. Add GOOGLE_PLACES_API_KEY and GOOGLE_PLACE_ID in Vercel Environment Variables to enable automatic live sync.',
      });
    }

    if (!supabaseUrl || !serviceKey) {
      return res.status(503).json({
        ok: false,
        error: 'SUPABASE_SERVICE_ROLE_KEY is required to store synced reviews.',
      });
    }

    try {
      const apiKey = process.env.GOOGLE_PLACES_API_KEY;
      const placeId = process.env.GOOGLE_PLACE_ID;
      const placesResp = await fetch(
        `https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}?fields=reviews,rating,userRatingCount`,
        { headers: { 'X-Goog-Api-Key': apiKey } }
      );
      const placesData = await placesResp.json().catch(() => ({}));
      if (!placesResp.ok) {
        return res.status(placesResp.status || 502).json({
          ok: false,
          error: placesData?.error?.message || 'Google Places API error.',
        });
      }

      const incoming = Array.isArray(placesData.reviews) ? placesData.reviews : [];
      let synced = 0;

      for (const r of incoming) {
        const googleId = r.name || `places_${r.publishTime || Date.now()}_${r.authorAttribution?.displayName || 'user'}`;
        const payload = {
          google_review_id: googleId,
          reviewer_name: r.authorAttribution?.displayName || 'Google User',
          reviewer_photo_url: r.authorAttribution?.photoUri || null,
          rating: Math.max(1, Math.min(5, Number(r.rating) || 5)),
          comment: r.text?.text || r.originalText?.text || '',
          review_time: r.publishTime || new Date().toISOString(),
          published: true,
        };

        const up = await fetch(`${supabaseUrl}/rest/v1/google_reviews?on_conflict=google_review_id`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${serviceKey}`,
            apikey: serviceKey,
            'Content-Type': 'application/json',
            Prefer: 'resolution=merge-duplicates,return=minimal',
          },
          body: JSON.stringify(payload),
        });
        if (up.ok) synced += 1;
      }

      return res.status(200).json({
        ok: true,
        synced,
        google_rating: placesData.rating || null,
        google_total_reviews: placesData.userRatingCount || null,
      });
    } catch (err) {
      return res.status(500).json({ ok: false, error: err?.message || 'Sync failed.' });
    }
  }

  res.setHeader('Allow', 'GET, POST');
  return res.status(405).json({ ok: false, error: 'Method not allowed' });
}
