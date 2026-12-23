import crypto from 'node:crypto';
import { db, logAudit } from './db.mjs';
import { retrieveKnowledge } from './aadvikAiDb.mjs';

const getGeminiKey = () => process.env.GEMINI_API_KEY || '';
const rateBuckets = new Map();

function checkRateLimit(key, maxPerMin = 20) {
  const now = Date.now();
  const b = rateBuckets.get(key) || { count: 0, resetAt: now + 60000 };
  if (now > b.resetAt) {
    b.count = 0;
    b.resetAt = now + 60000;
  }
  b.count += 1;
  rateBuckets.set(key, b);
  return b.count <= maxPerMin;
}

/**
 * Provider-abstracted Gemini API caller (strictly server-side).
 * Returns honest unconfigured state if GEMINI_API_KEY is absent.
 */
async function callGemini({ model, systemInstructions, kbContext, history, userMessage }) {
  const apiKey = getGeminiKey();
  if (!apiKey) {
    return { configured: false, text: null };
  }

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model || 'gemini-3.8-flash')}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const contents = [
    ...(history || []).slice(-8).map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: String(m.content || '') }],
    })),
    { role: 'user', parts: [{ text: userMessage }] },
  ];

  const payload = {
    system_instruction: {
      parts: [{ text: `${systemInstructions}\n\nVERIFIED AADVIK KNOWLEDGE BASE:\n${kbContext}` }],
    },
    contents,
    generationConfig: { temperature: 0.35, maxOutputTokens: 500 },
  };

  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        if (attempt === 1) return { configured: true, error: `Gemini HTTP ${res.status}`, text: null };
        continue;
      }
      const data = await res.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      return { configured: true, text: text.trim() };
    } catch (err) {
      if (attempt === 1) return { configured: true, error: err.message, text: null };
    }
  }
  return { configured: true, text: null };
}

/**
 * Authorized Server-Side Action Dispatcher.
 * AI never executes raw SQL or accesses DB directly.
 */
function executeAuthorizedAction(actionName, params, user) {
  if (actionName === 'searchTemplates') {
    const q = String(params?.query || '').toLowerCase();
    const rows = db.prepare('SELECT id, slug, name, category, description FROM wb_templates WHERE is_active = 1').all();
    return rows.filter((t) => !q || t.name.toLowerCase().includes(q) || t.category.toLowerCase().includes(q)).slice(0, 6);
  }
  if (actionName === 'getPricingPlans') {
    return {
      website_builder: db.prepare('SELECT name, price, billing_label, website_limit FROM wb_plans WHERE is_active = 1').all(),
      consulting: db.prepare('SELECT name, price, billing_label FROM consulting_plans WHERE is_active = 1').all(),
      whatsapp_bundles: db.prepare('SELECT name, setup_price, monthly_price, message_limit FROM aa_bundles WHERE is_active = 1').all(),
    };
  }
  if (actionName === 'getSubscriptionStatus') {
    if (!user) return { error: 'Please sign in to check subscription status.' };
    return {
      website_subs: db.prepare('SELECT plan_name, status, expires_at FROM wb_subscriptions WHERE owner_id = ?').all(user.id),
      automate_tenant: db.prepare('SELECT status, trial_messages_used, trial_ends_at FROM aa_tenants WHERE owner_user_id = ?').get(user.id) || null,
    };
  }
  if (actionName === 'getWhatsAppSetupStatus') {
    if (!user) return { error: 'Please sign in to check WhatsApp setup status.' };
    const ten = db.prepare('SELECT id, status, trial_messages_used FROM aa_tenants WHERE owner_user_id = ?').get(user.id);
    if (!ten) return { status: 'not_started' };
    const conn = db.prepare('SELECT connection_status, display_phone, waba_id FROM aa_whatsapp_connections WHERE tenant_id = ?').get(ten.id);
    return { tenant_status: ten.status, messages_used: ten.trial_messages_used, connection: conn || null };
  }
  return { error: 'Unknown or unauthorized action.' };
}

export async function handleAadvikAiRoutes({ pathname, method, user, readBody, sendJson, res, req }) {
  // Public widget config (NEVER returns secret API keys!)
  if (pathname === '/api/ai/config' && method === 'GET') {
    const s = db.prepare("SELECT enabled, model_name, rate_limit_per_min FROM ai_settings WHERE id = 'global'").get();
    return sendJson(res, 200, {
      enabled: Boolean(s?.enabled),
      model_name: s?.model_name || 'gemini-3.8-flash',
      gemini_configured: Boolean(getGeminiKey()),
    });
  }

  // Main chat endpoint
  if (pathname === '/api/ai/chat' && method === 'POST') {
    const settings = db.prepare("SELECT * FROM ai_settings WHERE id = 'global'").get();
    if (!settings?.enabled) return sendJson(res, 503, { error: 'Aadvik AI is temporarily disabled.' });

    const body = await readBody(req);
    const visitorId = String(body.visitor_id || req.socket.remoteAddress || 'anon').slice(0, 64);
    if (!checkRateLimit(visitorId, settings.rate_limit_per_min || 20)) {
      return sendJson(res, 429, { error: 'Too many messages. Please wait a moment.' });
    }

    const message = String(body.message || '').trim().slice(0, 1500);
    if (!message) return sendJson(res, 400, { error: 'Message cannot be empty.' });

    const mode = String(body.specialist_mode || 'general');
    let convId = body.conversation_id;
    if (!convId || !db.prepare('SELECT id FROM ai_conversations WHERE id = ?').get(convId)) {
      convId = `aic-${crypto.randomUUID().slice(0, 10)}`;
      db.prepare('INSERT INTO ai_conversations (id, user_id, visitor_id, specialist_mode) VALUES (?, ?, ?, ?)')
        .run(convId, user?.id || null, visitorId, mode);
      db.prepare('INSERT INTO ai_analytics_events (id, event_type, label, visitor_id, user_id) VALUES (?, ?, ?, ?, ?)')
        .run(`aie-${crypto.randomUUID().slice(0, 8)}`, 'conversation_started', mode, visitorId, user?.id || null);
    }

    db.prepare('INSERT INTO ai_messages (id, conversation_id, role, content) VALUES (?, ?, ?, ?)')
      .run(`aim-${crypto.randomUUID().slice(0, 10)}`, convId, 'user', message);

    const history = db.prepare('SELECT role, content FROM ai_messages WHERE conversation_id = ? ORDER BY created_at ASC LIMIT 12').all(convId);
    const relevantKb = retrieveKnowledge(message);
    const kbContext = relevantKb.map((k) => `[${k.category}] ${k.title}: ${k.content}`).join('\n');

    // Authorized read-only action detection
    let actionUsed = null;
    let actionData = null;
    const lower = message.toLowerCase();
    if (lower.includes('template')) {
      actionUsed = 'searchTemplates';
      actionData = executeAuthorizedAction('searchTemplates', { query: '' }, user);
    } else if (lower.includes('price') || lower.includes('pricing') || lower.includes('plan')) {
      actionUsed = 'getPricingPlans';
      actionData = executeAuthorizedAction('getPricingPlans', {}, user);
    }

    const geminiRes = await callGemini({
      model: settings.model_name,
      systemInstructions: `${settings.system_instructions}\nCurrent Specialist Mode: ${mode}`,
      kbContext,
      history,
      userMessage: message,
    });

    let replyText = geminiRes.text;
    let providerMode = 'gemini_live';

    if (!replyText) {
      providerMode = geminiRes.configured ? 'gemini_error_fallback' : 'knowledge_base_fallback';
      const top = relevantKb[0];
      replyText = top
        ? `${top.content}\n\n(Note: Live Gemini API key is not configured yet — showing verified Aadvik Knowledge Base info.)`
        : 'I do not have confirmed information for that request right now. Please connect with our team at +91 75664 45566 or click "Talk to Our Team".';
    }

    db.prepare('INSERT INTO ai_messages (id, conversation_id, role, content, action_used, provider_mode) VALUES (?, ?, ?, ?, ?, ?)')
      .run(`aim-${crypto.randomUUID().slice(0, 10)}`, convId, 'assistant', replyText, actionUsed, providerMode);

    db.prepare('INSERT INTO ai_analytics_events (id, event_type, label, visitor_id, user_id) VALUES (?, ?, ?, ?, ?)')
      .run(`aie-${crypto.randomUUID().slice(0, 8)}`, 'message_sent', mode, visitorId, user?.id || null);

    return sendJson(res, 200, {
      conversation_id: convId,
      reply: replyText,
      provider_mode: providerMode,
      gemini_configured: Boolean(getGeminiKey()),
      action_used: actionUsed,
      action_data: actionData,
      sources: relevantKb.map((k) => k.title),
    });
  }

  // Authorized Action Endpoint
  if (pathname === '/api/ai/action' && method === 'POST') {
    const body = await readBody(req);
    const out = executeAuthorizedAction(body.action, body.params || {}, user);
    return sendJson(res, 200, { result: out });
  }

  // Human support escalation
  if (pathname === '/api/ai/escalate' && method === 'POST') {
    const body = await readBody(req);
    if (!body.name || !body.topic) return sendJson(res, 400, { error: 'Name and topic are required.' });
    const id = `esc-${crypto.randomUUID().slice(0, 8)}`;
    db.prepare('INSERT INTO ai_escalations (id, user_id, name, phone, email, topic, summary) VALUES (?, ?, ?, ?, ?, ?, ?)')
      .run(id, user?.id || null, String(body.name).trim(), String(body.phone || ''), String(body.email || ''), String(body.topic).trim(), String(body.summary || ''));
    db.prepare('INSERT INTO ai_analytics_events (id, event_type, label, user_id) VALUES (?, ?, ?, ?)')
      .run(`aie-${crypto.randomUUID().slice(0, 8)}`, 'human_escalation', String(body.topic), user?.id || null);
    return sendJson(res, 201, { id, status: 'open' });
  }

  // Authenticated conversation history
  if (pathname === '/api/ai/history' && method === 'GET') {
    if (!user) return sendJson(res, 401, { error: 'Authentication required.' });
    const convs = db.prepare('SELECT * FROM ai_conversations WHERE user_id = ? ORDER BY updated_at DESC LIMIT 10').all(user.id);
    return sendJson(res, 200, { conversations: convs });
  }

  // -------------------------------------------------------------------------
  // ADMIN PANEL
  // -------------------------------------------------------------------------
  if (pathname.startsWith('/api/ai/admin/')) {
    if (!user || user.role !== 'admin') return sendJson(res, 403, { error: 'Admin privileges required.' });

    if (pathname === '/api/ai/admin/overview' && method === 'GET') {
      const settings = db.prepare("SELECT * FROM ai_settings WHERE id = 'global'").get();
      const kb = db.prepare('SELECT * FROM ai_knowledge_base ORDER BY updated_at DESC').all();
      const escalations = db.prepare('SELECT * FROM ai_escalations ORDER BY created_at DESC LIMIT 50').all();
      const stats = {
        total_conversations: db.prepare('SELECT COUNT(*) as c FROM ai_conversations').get().c,
        total_messages: db.prepare('SELECT COUNT(*) as c FROM ai_messages').get().c,
        human_escalations: db.prepare('SELECT COUNT(*) as c FROM ai_escalations').get().c,
        gemini_configured: Boolean(getGeminiKey()),
      };
      return sendJson(res, 200, { settings, kb, escalations, stats });
    }

    if (pathname === '/api/ai/admin/settings' && method === 'PUT') {
      const b = await readBody(req);
      db.prepare("UPDATE ai_settings SET enabled = ?, model_name = ?, system_instructions = ?, rate_limit_per_min = ?, updated_at = datetime('now') WHERE id = 'global'")
        .run(b.enabled ? 1 : 0, String(b.model_name || 'gemini-3.8-flash'), String(b.system_instructions || ''), Math.max(5, Number(b.rate_limit_per_min) || 20));
      logAudit(user, 'ai_update_settings', 'ai_settings', 'global', { model_name: b.model_name });
      return sendJson(res, 200, { success: true });
    }

    if (pathname === '/api/ai/admin/kb' && method === 'POST') {
      const b = await readBody(req);
      if (!b.title || !b.content) return sendJson(res, 400, { error: 'Title and content required.' });
      const id = `kb-${crypto.randomUUID().slice(0, 8)}`;
      db.prepare('INSERT INTO ai_knowledge_base (id, category, title, content, keywords) VALUES (?, ?, ?, ?, ?)')
        .run(id, String(b.category || 'General'), String(b.title).trim(), String(b.content).trim(), String(b.keywords || ''));
      logAudit(user, 'ai_kb_add', 'ai_knowledge_base', id, { title: b.title });
      return sendJson(res, 201, { id });
    }
  }

  return null;
}
