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

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  const auth = await verifyAdmin(req);
  if (!auth.ok) return res.status(auth.status).json({ ok: false, error: auth.error });

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({ ok: false, error: 'GEMINI_API_KEY is not configured on Vercel.' });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      body = {};
    }
  }

  const reviewerName = String(body?.reviewer_name || 'Valued Client').slice(0, 80);
  const rating = Math.max(1, Math.min(5, Number(body?.rating) || 5));
  const comment = String(body?.comment || '').slice(0, 1000);

  const prompt = comment
    ? `Write a warm, professional, concise Google Review reply (2–3 sentences max) from Aadvik Solutions, Raipur, Chhattisgarh.\nReviewer: ${reviewerName}\nRating: ${rating}/5 stars\nReview: "${comment}"\nRules: Sound genuinely human, thank them by name, match the sentiment (empathetic + invite to contact +91 75664 45566 / aadviksolutionsraipur@gmail.com if rating <= 3). Do NOT invent discounts, guarantees, or fake facts. Reply with ONLY the review reply text.`
    : `Write a warm, grateful, concise Google Review reply (2 sentences max) from Aadvik Solutions, Raipur, Chhattisgarh for a ${rating}-star rating with no written comment.\nReviewer: ${reviewerName}\nRules: Thank them sincerely by name, keep it natural and professional. If rating <= 3, invite them to share feedback at aadviksolutionsraipur@gmail.com. Reply with ONLY the review reply text.`;

  try {
    const resp = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-lite-latest:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          generationConfig: { maxOutputTokens: 200, temperature: 0.6 },
        }),
      }
    );
    const json = await resp.json().catch(() => ({}));
    const reply = json?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    if (!resp.ok || !reply) {
      return res.status(502).json({
        ok: false,
        error: json?.error?.message || 'Gemini AI did not return a reply.',
      });
    }

    return res.status(200).json({ ok: true, reply });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err?.message || 'Gemini AI error.' });
  }
}
