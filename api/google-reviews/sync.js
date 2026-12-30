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
  const gbp_configured = {
    client_id: Boolean((process.env.GOOGLE_GBP_CLIENT_ID || '').trim()),
    client_secret: Boolean((process.env.GOOGLE_GBP_CLIENT_SECRET || '').trim()),
    refresh_token: Boolean((process.env.GOOGLE_GBP_REFRESH_TOKEN || '').trim()),
  };
  const hasGbpOAuth =
    gbp_configured.client_id &&
    gbp_configured.client_secret &&
    gbp_configured.refresh_token;
  return {
    live_places_connected: Boolean(process.env.GOOGLE_PLACES_API_KEY && process.env.GOOGLE_PLACE_ID),
    live_gbp_connected: hasGbpOAuth,
    gbp_configured,
    gemini_ai_enabled: Boolean(process.env.GEMINI_API_KEY),
  };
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

async function resolveAccountAndLocation(token) {
  let accountId = (process.env.GOOGLE_GBP_ACCOUNT_ID || '').replace(/^accounts\//, '').trim();
  let locationId = (process.env.GOOGLE_GBP_LOCATION_ID || '').replace(/^locations\//, '').trim();

  if (accountId && locationId) {
    return { accountId, locationId };
  }

  // Auto-discover via My Business Account Management API
  if (!accountId) {
    const accResp = await fetch('https://mybusinessaccountmanagement.googleapis.com/v1/accounts', {
      headers: { Authorization: `Bearer ${token}` },
    });
    const accData = await accResp.json().catch(() => ({}));
    const firstAcc = Array.isArray(accData.accounts) ? accData.accounts[0] : null;
    if (firstAcc?.name) {
      accountId = firstAcc.name.replace(/^accounts\//, '');
    }
  }
  if (!accountId) return null;

  // Auto-discover via My Business Business Information API
  if (!locationId) {
    const locResp = await fetch(
      `https://mybusinessbusinessinformation.googleapis.com/v1/accounts/${encodeURIComponent(accountId)}/locations?readMask=name,title,storeCode`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    const locData = await locResp.json().catch(() => ({}));
    const locs = Array.isArray(locData.locations) ? locData.locations : [];
    const matched = locs.find((l) => String(l.title || '').toLowerCase().includes('aadvik')) || locs[0];
    if (matched?.name) {
      locationId = matched.name.split('/').pop();
    }
  }
  if (!locationId) return null;
  return { accountId, locationId };
}

function starRatingToNumber(star) {
  const map = { ONE: 1, TWO: 2, THREE: 3, FOUR: 4, FIVE: 5 };
  return map[String(star || '').toUpperCase()] || Number(star) || 5;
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

  // Admin POST: Sync reviews (prefers FREE GBP API v4 with auto-discovery, falls back to Places API)
  if (req.method === 'POST') {
    const auth = await verifyAdmin(req);
    if (!auth.ok) return res.status(auth.status).json({ ok: false, error: auth.error });

    if (!supabaseUrl || !serviceKey) {
      return res.status(503).json({
        ok: false,
        error: 'SUPABASE_SERVICE_ROLE_KEY is required to store synced reviews.',
      });
    }

    // 1. Primary path: Google Business Profile API v4 (returns ALL reviews + real reviewIds for replies!)
    if (flags.live_gbp_connected) {
      try {
        const token = await getGbpAccessToken();
        if (!token) {
          return res.status(401).json({
            ok: false,
            error: 'Failed to refresh Google OAuth token. Check GOOGLE_GBP_CLIENT_ID, CLIENT_SECRET, and REFRESH_TOKEN.',
          });
        }
        const ids = await resolveAccountAndLocation(token);
        if (!ids) {
          return res.status(404).json({
            ok: false,
            error: 'Could not find your GBP Account/Location automatically. Ensure the OAuth account owns the listing.',
          });
        }
        const revResp = await fetch(
          `https://mybusiness.googleapis.com/v4/accounts/${encodeURIComponent(ids.accountId)}/locations/${encodeURIComponent(ids.locationId)}/reviews?pageSize=50`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        const revData = await revResp.json().catch(() => ({}));
        if (!revResp.ok) {
          return res.status(revResp.status || 502).json({
            ok: false,
            error: revData?.error?.message || `GBP Reviews API returned HTTP ${revResp.status}.`,
          });
        }

        const incoming = Array.isArray(revData.reviews) ? revData.reviews : [];
        let synced = 0;
        for (const r of incoming) {
          const reviewId = r.reviewId || String(r.name || '').split('/').pop();
          if (!reviewId) continue;
          const payload = {
            google_review_id: reviewId,
            reviewer_name: r.reviewer?.displayName || 'Google User',
            reviewer_photo_url: r.reviewer?.profilePhotoUrl || null,
            rating: starRatingToNumber(r.starRating),
            comment: r.comment || '',
            review_time: r.createTime || r.updateTime || new Date().toISOString(),
            owner_reply: r.reviewReply?.comment || null,
            reply_source: r.reviewReply?.comment ? 'google_synced' : 'manual',
            reply_status: r.reviewReply?.comment ? 'posted' : 'pending',
            replied_at: r.reviewReply?.updateTime || null,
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
          source: 'gbp_api_v4',
          synced,
          account_id: ids.accountId,
          location_id: ids.locationId,
          google_rating: revData.averageRating || null,
          google_total_reviews: revData.totalReviewCount || synced,
        });
      } catch (err) {
        return res.status(500).json({ ok: false, error: err?.message || 'GBP sync failed.' });
      }
    }

    // 2. Fallback path: Google Places API (New)
    if (!flags.live_places_connected) {
      return res.status(200).json({
        ok: false,
        needs_config: true,
        ...flags,
        message:
          'Add GOOGLE_GBP_CLIENT_ID, GOOGLE_GBP_CLIENT_SECRET, and GOOGLE_GBP_REFRESH_TOKEN on Vercel to sync all Google reviews & push replies directly.',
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
        source: 'places_api',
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
