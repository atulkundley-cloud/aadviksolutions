const GRAPH_VERSION = process.env.META_GRAPH_VERSION || 'v21.0';

function getSupabaseUrl() {
  return (process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL || '').replace(/\/+$/, '');
}

function normalizePhone(raw) {
  const digits = String(raw || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.length === 10 && /^[6-9]/.test(digits)) return `91${digits}`;
  if (digits.length === 11 && digits.startsWith('0')) return `91${digits.slice(1)}`;
  if (digits.length >= 10 && digits.length <= 15) return digits;
  return '';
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

  const userResp = await fetch(`${supabaseUrl}/auth/v1/user`, {
    headers: { Authorization: `Bearer ${token}`, apikey: anonKey },
  });
  if (!userResp.ok) {
    return { ok: false, status: 401, error: 'Invalid or expired admin session.' };
  }
  const user = await userResp.json();
  if (!user?.id) {
    return { ok: false, status: 401, error: 'Invalid user session.' };
  }

  const keyForCheck = serviceKey || anonKey;
  const authForCheck = serviceKey ? `Bearer ${serviceKey}` : `Bearer ${token}`;
  const adminResp = await fetch(
    `${supabaseUrl}/rest/v1/admin_profiles?id=eq.${encodeURIComponent(user.id)}&select=id,role`,
    { headers: { Authorization: authForCheck, apikey: keyForCheck } }
  );
  const rows = await adminResp.json().catch(() => []);
  if (!Array.isArray(rows) || rows.length === 0) {
    return { ok: false, status: 403, error: 'Admin privileges required.' };
  }

  return { ok: true, user };
}

async function rewriteMessageWithGemini(draftText) {
  const apiKey = process.env.GEMINI_API_KEY || '';
  if (!apiKey) {
    return { ok: false, error: 'GEMINI_API_KEY is not configured on Vercel.' };
  }
  try {
    const resp = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-lite-latest:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: {
            parts: [
              {
                text:
                  'You are a senior business copywriter for Aadvik Solutions (Raipur, India). ' +
                  'Rewrite the user’s rough WhatsApp draft into a warm, clear, polite, professional WhatsApp message. ' +
                  'Keep the SAME language (English, Hindi, or Hinglish). ' +
                  'Use clean short lines suitable for WhatsApp. Do NOT invent fake prices, discounts, links, or guarantees. ' +
                  'Return ONLY the final message text with no quotes or preamble.',
              },
            ],
          },
          contents: [{ role: 'user', parts: [{ text: String(draftText).slice(0, 1500) }] }],
          generationConfig: { maxOutputTokens: 450, temperature: 0.55 },
        }),
      }
    );
    const data = await resp.json().catch(() => ({}));
    const rewritten = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    if (!resp.ok || !rewritten) {
      return { ok: false, error: data?.error?.message || 'AI rewrite failed.' };
    }
    return { ok: true, rewritten };
  } catch (err) {
    return { ok: false, error: err?.message || 'AI rewrite error.' };
  }
}

function buildMetaPayload({ to, text, mediaUrl, mediaType, mediaFilename, templateName, templateLanguage, templateParams }) {
  if (templateName) {
    const components = [];
    if (Array.isArray(templateParams) && templateParams.length > 0) {
      components.push({
        type: 'body',
        parameters: templateParams.map((p) => ({ type: 'text', text: String(p) })),
      });
    }
    return {
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to,
      type: 'template',
      template: {
        name: templateName,
        language: { code: templateLanguage || 'en_US' },
        ...(components.length > 0 ? { components } : {}),
      },
    };
  }
  const caption = text ? text.slice(0, 1024) : '';
  if (mediaUrl && mediaType === 'image') {
    return {
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to,
      type: 'image',
      image: { link: mediaUrl, ...(caption ? { caption } : {}) },
    };
  }
  if (mediaUrl && mediaType === 'document') {
    return {
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to,
      type: 'document',
      document: {
        link: mediaUrl,
        filename: mediaFilename || 'document.pdf',
        ...(caption ? { caption } : {}),
      },
    };
  }
  return {
    messaging_product: 'whatsapp',
    recipient_type: 'individual',
    to,
    type: 'text',
    text: { preview_url: true, body: String(text || '').slice(0, 4000) },
  };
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

  // Action 0: Fetch live Approved Meta Templates from Aadvik's WABA
  if (body?.action === 'list_templates') {
    const accessToken = process.env.META_ACCESS_TOKEN || '';
    const wabaId = process.env.META_WABA_ID || '';
    if (!accessToken || !wabaId) {
      return res.status(503).json({ ok: false, error: 'META_ACCESS_TOKEN or META_WABA_ID not configured.' });
    }
    const tResp = await fetch(
      `https://graph.facebook.com/${GRAPH_VERSION}/${encodeURIComponent(wabaId)}/message_templates?limit=100`,
      { headers: { Authorization: `Bearer ${accessToken}` } }
    );
    const tData = await tResp.json().catch(() => ({}));
    if (!tResp.ok) {
      return res.status(tResp.status || 502).json({
        ok: false,
        error: tData?.error?.message || 'Failed to load Meta templates.',
      });
    }
    const templates = (Array.isArray(tData.data) ? tData.data : [])
      .filter((t) => String(t.status || '').toUpperCase() === 'APPROVED')
      .map((t) => {
        const bodyComp = (t.components || []).find((c) => c.type === 'BODY');
        return {
          name: t.name,
          language: t.language || 'en_US',
          category: t.category || 'UTILITY',
          body_preview: bodyComp?.text || '',
        };
      });
    return res.status(200).json({ ok: true, templates });
  }

  // Action 1: AI Rewrite / Polish draft message
  if (body?.action === 'rewrite') {
    const draft = String(body?.text || '').trim();
    if (!draft) return res.status(400).json({ ok: false, error: 'Enter a draft message first.' });
    const out = await rewriteMessageWithGemini(draft);
    if (!out.ok) return res.status(502).json(out);
    return res.status(200).json({ ok: true, rewritten: out.rewritten });
  }

  // Action 2: Single or Bulk Send (supports text, image/PDF/document, or Approved Meta Template)
  const text = String(body?.text || '').trim();
  const contactName = body?.contact_name ? String(body.contact_name).slice(0, 120) : null;
  const mediaUrl = String(body?.media_url || '').trim();
  const mediaType = body?.media_type === 'image' ? 'image' : body?.media_type === 'document' ? 'document' : '';
  const mediaFilename = String(body?.media_filename || '').trim().slice(0, 120);
  const templateName = String(body?.template_name || '').trim();
  const templateLanguage = String(body?.template_language || 'en_US').trim();
  const templateParams = Array.isArray(body?.template_params)
    ? body.template_params.map((p) => String(p || '').trim()).filter(Boolean)
    : [];

  if (mediaUrl && !/^https:\/\//i.test(mediaUrl)) {
    return res.status(400).json({ ok: false, error: 'Attachment URL must be a public HTTPS link.' });
  }

  // Gather & deduplicate recipients (single `to` or bulk `recipients[]`)
  const rawList = Array.isArray(body?.recipients) && body.recipients.length > 0
    ? body.recipients
    : body?.to
    ? [body.to]
    : [];
  const recipients = Array.from(new Set(rawList.map(normalizePhone).filter(Boolean))).slice(0, 100);

  if (recipients.length === 0) {
    return res.status(400).json({ ok: false, error: 'At least one valid phone number is required.' });
  }
  if (!templateName && !text && !mediaUrl) {
    return res.status(400).json({ ok: false, error: 'Message text, attachment, or approved template is required.' });
  }

  const accessToken = process.env.META_ACCESS_TOKEN || '';
  const phoneNumberId = process.env.META_PHONE_NUMBER_ID || '';
  if (!accessToken || !phoneNumberId) {
    return res.status(503).json({
      ok: false,
      error: 'META_ACCESS_TOKEN or META_PHONE_NUMBER_ID is not configured on Vercel.',
    });
  }

  const supabaseUrl = getSupabaseUrl();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  const results = [];
  let sentCount = 0;
  let failedCount = 0;

  for (const to of recipients) {
    const payload = buildMetaPayload({
      to,
      text,
      mediaUrl,
      mediaType,
      mediaFilename,
      templateName,
      templateLanguage,
      templateParams,
    });
    try {
      const metaResp = await fetch(
        `https://graph.facebook.com/${GRAPH_VERSION}/${phoneNumberId}/messages`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(payload),
        }
      );
      const metaData = await metaResp.json().catch(() => ({}));
      const ok = metaResp.ok;
      const waMessageId = metaData?.messages?.[0]?.id || null;
      const errMsg = ok ? '' : metaData?.error?.message || `HTTP ${metaResp.status}`;

      if (ok) sentCount += 1;
      else failedCount += 1;

      results.push({ phone: to, ok, wa_message_id: waMessageId, error: errMsg });

      if (supabaseUrl && serviceKey) {
        const logBody = templateName
          ? `[Template: ${templateName}]${templateParams.length ? ` (${templateParams.join(', ')})` : ''}`
          : mediaUrl
          ? `[${mediaType === 'image' ? 'Image' : `File: ${mediaFilename || 'document'}`}] ${text || mediaUrl}`
          : text;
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
            contact_name: recipients.length === 1 ? contactName : null,
            direction: 'outbound',
            message_type: templateName ? 'template' : mediaUrl ? mediaType : 'text',
            body: logBody.slice(0, 4000),
            source: 'admin',
            status: ok
              ? 'sent'
              : `failed (${metaData?.error?.code || metaResp.status}: ${String(errMsg).slice(0, 75)})`,
          }),
        }).catch(() => {});
      }
    } catch (err) {
      failedCount += 1;
      results.push({ phone: to, ok: false, error: err?.message || 'Network error' });
    }
  }

  // Backward-compatible response for single inbox reply
  if (recipients.length === 1 && !Array.isArray(body?.recipients)) {
    const single = results[0];
    if (!single.ok) {
      return res.status(502).json({ ok: false, error: single.error || 'Meta Cloud API failed to send message.' });
    }
    return res.status(200).json({ ok: true, wa_message_id: single.wa_message_id });
  }

  return res.status(200).json({
    ok: sentCount > 0,
    sent_count: sentCount,
    failed_count: failedCount,
    results,
  });
}
