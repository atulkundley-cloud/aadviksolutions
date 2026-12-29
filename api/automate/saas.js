import { decryptSecret, encryptSecret } from '../_lib/crypto.js';
import { parseJsonBody, requireTenant, sbFetch, writeAuditLog } from '../_lib/tenantAuth.js';

const GRAPH_VERSION = process.env.META_GRAPH_VERSION || 'v21.0';

function safeConnView(conn) {
  if (!conn) {
    return {
      connection_status: 'not_connected',
      waba_id: '',
      phone_number_id: '',
      display_phone: '',
      verified_name: '',
      business_verification_status: 'unknown',
      quality_rating: 'UNKNOWN',
      webhook_subscribed: false,
      has_token: false,
      last_verified_at: null,
      last_error: '',
    };
  }
  return {
    id: conn.id,
    connection_status: conn.connection_status,
    connection_method: conn.connection_method,
    meta_business_id: conn.meta_business_id || '',
    waba_id: conn.waba_id || '',
    phone_number_id: conn.phone_number_id || '',
    display_phone: conn.display_phone || '',
    verified_name: conn.verified_name || '',
    business_verification_status: conn.business_verification_status || 'unknown',
    quality_rating: conn.quality_rating || 'UNKNOWN',
    webhook_subscribed: Boolean(conn.webhook_subscribed),
    has_token: Boolean(conn.encrypted_access_token),
    token_last_rotated_at: conn.token_last_rotated_at,
    last_verified_at: conn.last_verified_at,
    last_error: conn.last_error || '',
  };
}

async function getPlatformSettings() {
  const r = await sbFetch('aa_platform_settings?id=eq.global&select=*&limit=1').catch(() => null);
  if (r?.ok) {
    const rows = await r.json().catch(() => []);
    if (Array.isArray(rows) && rows[0]) return rows[0];
  }
  return {
    product_name: 'WhatsApp Business Automation',
    default_monthly_price: 2499,
    currency: 'INR',
    billing_cycle_days: 30,
    trial_enabled: true,
    trial_duration_days: 7,
    grace_period_days: 3,
    meta_charges_note:
      '₹2,499/month is Aadvik Solutions platform subscription fee. Meta WhatsApp Business API & template messaging charges are billed separately by Meta.',
    manual_upi_enabled: true,
    manual_upi_id: '',
    razorpay_enabled: false,
    webhook_url: 'https://www.aadvik.solutions/api/webhooks/whatsapp',
    support_whatsapp: '+91 75662 45566',
    support_email: 'aadviksolutionsraipur@gmail.com',
  };
}

export default async function handler(req, res) {
  const action = String(req.query?.action || '').trim();
  const body = req.method === 'GET' ? {} : parseJsonBody(req);

  // Public pricing & disclosure (no auth required)
  if (action === 'public_settings') {
    const settings = await getPlatformSettings();
    return res.status(200).json({ ok: true, settings });
  }

  // Every other endpoint requires a verified Supabase user & resolves tenant_id server-side
  const auth = await requireTenant(req, { autoCreate: true });
  if (!auth.ok) return res.status(auth.status).json({ ok: false, error: auth.error });

  const { tenant, user } = auth;
  const tenantId = tenant.id;

  try {
    // --- DASHBOARD OVERVIEW ---
    if (action === 'dashboard') {
      const [settings, connR, contactsR, msgsR, rulesR, campR, subR] = await Promise.all([
        getPlatformSettings(),
        sbFetch(`aa_whatsapp_connections?tenant_id=eq.${tenantId}&select=*&limit=1`),
        sbFetch(`aa_contacts?tenant_id=eq.${tenantId}&select=id`, { headers: { Prefer: 'count=exact' } }),
        sbFetch(`aa_messages?tenant_id=eq.${tenantId}&select=direction,source,status&order=created_at.desc&limit=1000`),
        sbFetch(`aa_automations?tenant_id=eq.${tenantId}&select=id,is_active`),
        sbFetch(`aa_campaigns?tenant_id=eq.${tenantId}&select=id,status,sent_count,delivered_count,read_count,failed_count`),
        sbFetch(`aa_subscriptions?tenant_id=eq.${tenantId}&order=created_at.desc&limit=1`),
      ]);

      const connRows = connR.ok ? await connR.json().catch(() => []) : [];
      const msgs = msgsR.ok ? await msgsR.json().catch(() => []) : [];
      const rules = rulesR.ok ? await rulesR.json().catch(() => []) : [];
      const campaigns = campR.ok ? await campR.json().catch(() => []) : [];
      const subs = subR.ok ? await subR.json().catch(() => []) : [];
      const contactCountHeader = contactsR.headers.get('content-range') || '';
      const totalContacts = Number(contactCountHeader.split('/')[1]) || 0;

      const stats = {
        total_contacts: totalContacts,
        incoming_messages: msgs.filter((m) => m.direction === 'inbound').length,
        outgoing_messages: msgs.filter((m) => m.direction === 'outbound').length,
        automated_replies: msgs.filter((m) => m.direction === 'outbound' && ['automation', 'chatbot', 'ai'].includes(m.source)).length,
        failed_messages: msgs.filter((m) => m.status === 'failed').length,
        delivered_messages: msgs.filter((m) => ['delivered', 'read'].includes(m.status)).length,
        active_automations: rules.filter((r) => r.is_active).length,
        total_automations: rules.length,
        total_campaigns: campaigns.length,
      };

      return res.status(200).json({
        ok: true,
        tenant,
        settings,
        whatsapp_connection: safeConnView(connRows[0]),
        subscription: subs[0] || null,
        stats,
      });
    }

    // --- ONBOARDING / BUSINESS SETTINGS ---
    if (action === 'onboarding_save') {
      const patch = {
        ...(body.business_name !== undefined ? { business_name: String(body.business_name).trim().slice(0, 120) } : {}),
        ...(body.owner_name !== undefined ? { owner_name: String(body.owner_name).trim().slice(0, 120) } : {}),
        ...(body.industry !== undefined ? { industry: String(body.industry).trim().slice(0, 80) } : {}),
        ...(body.phone !== undefined ? { phone: String(body.phone).trim().slice(0, 24) } : {}),
        ...(body.email !== undefined ? { email: String(body.email).trim().slice(0, 120) } : {}),
        ...(body.website !== undefined ? { website: String(body.website).trim().slice(0, 200) } : {}),
        ...(body.description !== undefined ? { description: String(body.description).trim().slice(0, 500) } : {}),
        ...(body.business_hours ? { business_hours: body.business_hours } : {}),
        ...(body.onboarding_step !== undefined ? { onboarding_step: Number(body.onboarding_step) || 1 } : {}),
        ...(body.onboarding_completed !== undefined ? { onboarding_completed: Boolean(body.onboarding_completed) } : {}),
        updated_at: new Date().toISOString(),
      };
      const uResp = await sbFetch(`aa_tenants?id=eq.${tenantId}`, {
        method: 'PATCH',
        headers: { Prefer: 'return=representation' },
        body: JSON.stringify(patch),
      });
      const updated = uResp.ok ? await uResp.json().catch(() => []) : [];
      return res.status(200).json({ ok: true, tenant: updated[0] || tenant });
    }

    // --- WHATSAPP CONNECTION (AES-256-GCM Encrypted Per-Tenant Token) ---
    if (action === 'whatsapp_connect') {
      const wabaId = String(body.waba_id || '').trim();
      const phoneNumberId = String(body.phone_number_id || '').trim();
      const accessToken = String(body.access_token || '').trim();
      const metaBusinessId = String(body.meta_business_id || '').trim();
      const method = body.connection_method === 'embedded_signup' ? 'embedded_signup' : 'manual_api';

      if (!phoneNumberId || !wabaId || !accessToken) {
        return res.status(400).json({
          ok: false,
          error: 'WABA ID, Phone Number ID, and Meta Access Token are required.',
        });
      }

      // Prevent binding Aadvik's own platform number to a third-party client tenant
      if (phoneNumberId === process.env.META_PHONE_NUMBER_ID && !tenant.is_internal_platform) {
        return res.status(403).json({
          ok: false,
          error: 'This Phone Number ID belongs to the Aadvik Solutions platform workspace.',
        });
      }

      // Verify credentials directly against Meta Graph API
      const metaResp = await fetch(
        `https://graph.facebook.com/${GRAPH_VERSION}/${encodeURIComponent(phoneNumberId)}?fields=display_phone_number,verified_name,quality_rating`,
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
      const metaData = await metaResp.json().catch(() => ({}));
      if (!metaResp.ok) {
        return res.status(400).json({
          ok: false,
          error: metaData?.error?.message || 'Meta verification failed. Check your Phone Number ID & Access Token.',
        });
      }

      const enc = encryptSecret(accessToken);
      const payload = {
        tenant_id: tenantId,
        connection_status: 'connected',
        connection_method: method,
        meta_business_id: metaBusinessId,
        waba_id: wabaId,
        phone_number_id: phoneNumberId,
        display_phone: metaData.display_phone_number || '',
        verified_name: metaData.verified_name || '',
        quality_rating: metaData.quality_rating || 'UNKNOWN',
        encrypted_access_token: enc.ciphertext,
        token_iv: enc.iv,
        token_auth_tag: enc.authTag,
        token_last_rotated_at: new Date().toISOString(),
        last_verified_at: new Date().toISOString(),
        last_error: '',
        updated_at: new Date().toISOString(),
      };

      const saveResp = await sbFetch('aa_whatsapp_connections?on_conflict=tenant_id', {
        method: 'POST',
        headers: { Prefer: 'resolution=merge-duplicates,return=representation' },
        body: JSON.stringify(payload),
      });
      if (!saveResp.ok) {
        const err = await saveResp.text().catch(() => '');
        return res.status(409).json({ ok: false, error: `Could not save connection: ${err.slice(0, 140)}` });
      }
      const savedRows = await saveResp.json().catch(() => []);
      await writeAuditLog({
        actorUserId: user.id,
        tenantId,
        action: 'whatsapp_connected',
        details: { phone_number_id: phoneNumberId, waba_id: wabaId, method },
      });
      return res.status(200).json({ ok: true, whatsapp_connection: safeConnView(savedRows[0]) });
    }

    if (action === 'whatsapp_verify') {
      const cResp = await sbFetch(`aa_whatsapp_connections?tenant_id=eq.${tenantId}&select=*&limit=1`);
      const rows = cResp.ok ? await cResp.json().catch(() => []) : [];
      const conn = rows[0];
      if (!conn || !conn.encrypted_access_token) {
        return res.status(404).json({ ok: false, error: 'No WhatsApp connection configured yet.' });
      }
      const token = decryptSecret(conn.encrypted_access_token, conn.token_iv, conn.token_auth_tag);
      const metaResp = await fetch(
        `https://graph.facebook.com/${GRAPH_VERSION}/${encodeURIComponent(conn.phone_number_id)}?fields=display_phone_number,verified_name,quality_rating`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const metaData = await metaResp.json().catch(() => ({}));
      const ok = metaResp.ok;
      const patch = {
        connection_status: ok ? 'connected' : 'error',
        display_phone: ok ? metaData.display_phone_number || conn.display_phone : conn.display_phone,
        verified_name: ok ? metaData.verified_name || conn.verified_name : conn.verified_name,
        quality_rating: ok ? metaData.quality_rating || 'UNKNOWN' : conn.quality_rating,
        last_verified_at: new Date().toISOString(),
        last_error: ok ? '' : metaData?.error?.message || 'Verification failed',
      };
      const uResp = await sbFetch(`aa_whatsapp_connections?tenant_id=eq.${tenantId}`, {
        method: 'PATCH',
        headers: { Prefer: 'return=representation' },
        body: JSON.stringify(patch),
      });
      const updated = uResp.ok ? await uResp.json().catch(() => []) : [];
      return res.status(ok ? 200 : 400).json({
        ok,
        whatsapp_connection: safeConnView(updated[0] || { ...conn, ...patch }),
        error: ok ? undefined : patch.last_error,
      });
    }

    // --- CONTACTS CRM ---
    if (action === 'contacts') {
      if (req.method === 'GET') {
        const r = await sbFetch(`aa_contacts?tenant_id=eq.${tenantId}&order=last_interaction_at.desc.nullslast,created_at.desc&limit=500`);
        return res.status(200).json({ ok: true, contacts: r.ok ? await r.json() : [] });
      }
      if (req.method === 'POST') {
        const phone = String(body.phone || '').replace(/\D/g, '');
        if (phone.length < 8) return res.status(400).json({ ok: false, error: 'Valid WhatsApp number required.' });
        const r = await sbFetch('aa_contacts?on_conflict=tenant_id,phone', {
          method: 'POST',
          headers: { Prefer: 'resolution=merge-duplicates,return=representation' },
          body: JSON.stringify({
            tenant_id: tenantId,
            phone,
            name: String(body.name || '').trim(),
            email: String(body.email || '').trim(),
            tags: Array.isArray(body.tags) ? body.tags : [],
            lead_status: body.lead_status || 'new',
            notes: String(body.notes || ''),
            opt_in_status: body.opt_in_status !== false,
          }),
        });
        const rows = r.ok ? await r.json().catch(() => []) : [];
        return res.status(r.ok ? 200 : 400).json({ ok: r.ok, contact: rows[0] || null });
      }
      if (req.method === 'PATCH' && body.id) {
        await sbFetch(`aa_contacts?tenant_id=eq.${tenantId}&id=eq.${encodeURIComponent(body.id)}`, {
          method: 'PATCH',
          body: JSON.stringify({
            ...(body.name !== undefined ? { name: body.name } : {}),
            ...(body.email !== undefined ? { email: body.email } : {}),
            ...(body.tags !== undefined ? { tags: body.tags } : {}),
            ...(body.lead_status !== undefined ? { lead_status: body.lead_status } : {}),
            ...(body.notes !== undefined ? { notes: body.notes } : {}),
            ...(body.opt_in_status !== undefined
              ? {
                  opt_in_status: Boolean(body.opt_in_status),
                  opted_out_at: body.opt_in_status ? null : new Date().toISOString(),
                }
              : {}),
            updated_at: new Date().toISOString(),
          }),
        });
        return res.status(200).json({ ok: true });
      }
      if (req.method === 'DELETE' && body.id) {
        await sbFetch(`aa_contacts?tenant_id=eq.${tenantId}&id=eq.${encodeURIComponent(body.id)}`, { method: 'DELETE' });
        return res.status(200).json({ ok: true });
      }
    }

    if (action === 'contacts_import' && req.method === 'POST') {
      const list = Array.isArray(body.contacts) ? body.contacts.slice(0, 500) : [];
      const rows = list
        .map((c) => ({
          tenant_id: tenantId,
          phone: String(c.phone || '').replace(/\D/g, ''),
          name: String(c.name || '').trim(),
          email: String(c.email || '').trim(),
          tags: Array.isArray(c.tags) ? c.tags : String(c.tags || '').split(',').map((t) => t.trim()).filter(Boolean),
          opt_in_status: true,
        }))
        .filter((c) => c.phone.length >= 8);
      if (rows.length === 0) return res.status(400).json({ ok: false, error: 'No valid contacts found in CSV.' });
      await sbFetch('aa_contacts?on_conflict=tenant_id,phone', {
        method: 'POST',
        headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
        body: JSON.stringify(rows),
      });
      return res.status(200).json({ ok: true, imported: rows.length });
    }

    // --- LIVE MESSAGES & SEND (Tenant's own token only!) ---
    if (action === 'messages') {
      const r = await sbFetch(`aa_messages?tenant_id=eq.${tenantId}&order=created_at.desc&limit=500`);
      return res.status(200).json({ ok: true, messages: r.ok ? await r.json() : [] });
    }

    if (action === 'messages_send' && req.method === 'POST') {
      const to = String(body.to || '').replace(/\D/g, '');
      const text = String(body.body || '').trim();
      if (!to || !text) return res.status(400).json({ ok: false, error: 'Recipient and message text are required.' });

      const cResp = await sbFetch(`aa_whatsapp_connections?tenant_id=eq.${tenantId}&select=*&limit=1`);
      const connRows = cResp.ok ? await cResp.json().catch(() => []) : [];
      const conn = connRows[0];
      if (!conn || !conn.encrypted_access_token) {
        return res.status(400).json({ ok: false, error: 'Connect your WhatsApp Business Account first.' });
      }
      const token = decryptSecret(conn.encrypted_access_token, conn.token_iv, conn.token_auth_tag);
      const sendRes = await fetch(`https://graph.facebook.com/${GRAPH_VERSION}/${encodeURIComponent(conn.phone_number_id)}/messages`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ messaging_product: 'whatsapp', to, type: 'text', text: { preview_url: true, body: text } }),
      });
      const data = await sendRes.json().catch(() => ({}));
      await sbFetch('aa_messages', {
        method: 'POST',
        headers: { Prefer: 'return=minimal' },
        body: JSON.stringify({
          tenant_id: tenantId,
          contact_phone: to,
          wa_message_id: data?.messages?.[0]?.id || null,
          direction: 'outbound',
          message_type: 'text',
          body: text,
          source: 'agent',
          status: sendRes.ok ? 'sent' : 'failed',
          error_message: sendRes.ok ? '' : data?.error?.message || '',
        }),
      });
      if (!sendRes.ok) return res.status(400).json({ ok: false, error: data?.error?.message || 'Send failed.' });
      return res.status(200).json({ ok: true, wa_message_id: data?.messages?.[0]?.id || null });
    }

    // --- AUTOMATIONS CRUD ---
    if (action === 'automations') {
      if (req.method === 'GET') {
        const r = await sbFetch(`aa_automations?tenant_id=eq.${tenantId}&order=priority.asc,created_at.desc`);
        return res.status(200).json({ ok: true, automations: r.ok ? await r.json() : [] });
      }
      if (req.method === 'POST') {
        const r = await sbFetch('aa_automations', {
          method: 'POST',
          headers: { Prefer: 'return=representation' },
          body: JSON.stringify({
            tenant_id: tenantId,
            name: String(body.name || 'New Automation').trim(),
            type: body.type || 'keyword',
            description: String(body.description || ''),
            trigger_config: body.trigger_config || {},
            conditions: body.conditions || [],
            actions: body.actions || [],
            response_text: String(body.response_text || '').trim(),
            priority: Number(body.priority) || 10,
            is_active: body.is_active !== false,
          }),
        });
        const rows = r.ok ? await r.json().catch(() => []) : [];
        return res.status(r.ok ? 200 : 400).json({ ok: r.ok, automation: rows[0] || null });
      }
      if (req.method === 'PATCH' && body.id) {
        await sbFetch(`aa_automations?tenant_id=eq.${tenantId}&id=eq.${encodeURIComponent(body.id)}`, {
          method: 'PATCH',
          body: JSON.stringify({
            ...(body.name !== undefined ? { name: body.name } : {}),
            ...(body.type !== undefined ? { type: body.type } : {}),
            ...(body.trigger_config !== undefined ? { trigger_config: body.trigger_config } : {}),
            ...(body.conditions !== undefined ? { conditions: body.conditions } : {}),
            ...(body.actions !== undefined ? { actions: body.actions } : {}),
            ...(body.response_text !== undefined ? { response_text: body.response_text } : {}),
            ...(body.priority !== undefined ? { priority: Number(body.priority) } : {}),
            ...(body.is_active !== undefined ? { is_active: Boolean(body.is_active) } : {}),
            updated_at: new Date().toISOString(),
          }),
        });
        return res.status(200).json({ ok: true });
      }
      if (req.method === 'DELETE' && body.id) {
        await sbFetch(`aa_automations?tenant_id=eq.${tenantId}&id=eq.${encodeURIComponent(body.id)}`, { method: 'DELETE' });
        return res.status(200).json({ ok: true });
      }
    }

    // --- CHATBOT FLOWS CRUD ---
    if (action === 'chatbot_flows') {
      if (req.method === 'GET') {
        const r = await sbFetch(`aa_chatbot_flows?tenant_id=eq.${tenantId}&order=updated_at.desc`);
        return res.status(200).json({ ok: true, flows: r.ok ? await r.json() : [] });
      }
      if (req.method === 'POST') {
        const r = await sbFetch('aa_chatbot_flows', {
          method: 'POST',
          headers: { Prefer: 'return=representation' },
          body: JSON.stringify({
            tenant_id: tenantId,
            name: String(body.name || 'New Chatbot Flow').trim(),
            trigger_keyword: String(body.trigger_keyword || '').trim(),
            nodes: Array.isArray(body.nodes) ? body.nodes : [],
            edges: Array.isArray(body.edges) ? body.edges : [],
            handover_enabled: body.handover_enabled !== false,
            is_active: Boolean(body.is_active),
          }),
        });
        const rows = r.ok ? await r.json().catch(() => []) : [];
        return res.status(r.ok ? 200 : 400).json({ ok: r.ok, flow: rows[0] || null });
      }
      if (req.method === 'PATCH' && body.id) {
        await sbFetch(`aa_chatbot_flows?tenant_id=eq.${tenantId}&id=eq.${encodeURIComponent(body.id)}`, {
          method: 'PATCH',
          body: JSON.stringify({ ...body, id: undefined, tenant_id: undefined, updated_at: new Date().toISOString() }),
        });
        return res.status(200).json({ ok: true });
      }
      if (req.method === 'DELETE' && body.id) {
        await sbFetch(`aa_chatbot_flows?tenant_id=eq.${tenantId}&id=eq.${encodeURIComponent(body.id)}`, { method: 'DELETE' });
        return res.status(200).json({ ok: true });
      }
    }

    // --- TEMPLATES SYNC ---
    if (action === 'templates') {
      const r = await sbFetch(`aa_templates?tenant_id=eq.${tenantId}&order=name.asc`);
      return res.status(200).json({ ok: true, templates: r.ok ? await r.json() : [] });
    }

    if (action === 'templates_sync' && req.method === 'POST') {
      const cResp = await sbFetch(`aa_whatsapp_connections?tenant_id=eq.${tenantId}&select=*&limit=1`);
      const conn = (cResp.ok ? await cResp.json().catch(() => []) : [])[0];
      if (!conn || !conn.encrypted_access_token || !conn.waba_id) {
        return res.status(400).json({ ok: false, error: 'Connect your WABA first to sync Meta templates.' });
      }
      const token = decryptSecret(conn.encrypted_access_token, conn.token_iv, conn.token_auth_tag);
      const tResp = await fetch(`https://graph.facebook.com/${GRAPH_VERSION}/${encodeURIComponent(conn.waba_id)}/message_templates?limit=100`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await tResp.json().catch(() => ({}));
      if (!tResp.ok) return res.status(400).json({ ok: false, error: data?.error?.message || 'Failed to sync templates.' });
      const rows = (data.data || []).map((t) => ({
        tenant_id: tenantId,
        meta_template_id: String(t.id || ''),
        name: t.name,
        category: t.category || 'UTILITY',
        language: t.language || 'en',
        status: t.status || 'PENDING',
        components: t.components || [],
        last_synced_at: new Date().toISOString(),
      }));
      if (rows.length > 0) {
        await sbFetch('aa_templates?on_conflict=tenant_id,name,language', {
          method: 'POST',
          headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
          body: JSON.stringify(rows),
        });
      }
      return res.status(200).json({ ok: true, synced: rows.length });
    }

    // --- CAMPAIGNS (Policy-compliant: Approved templates + opted-in contacts only) ---
    if (action === 'campaigns') {
      if (req.method === 'GET') {
        const r = await sbFetch(`aa_campaigns?tenant_id=eq.${tenantId}&order=created_at.desc`);
        return res.status(200).json({ ok: true, campaigns: r.ok ? await r.json() : [] });
      }
      if (req.method === 'POST') {
        const name = String(body.name || '').trim();
        const templateName = String(body.template_name || '').trim();
        if (!name || !templateName) {
          return res.status(400).json({ ok: false, error: 'Campaign name and approved Meta template are required.' });
        }
        const r = await sbFetch('aa_campaigns', {
          method: 'POST',
          headers: { Prefer: 'return=representation' },
          body: JSON.stringify({
            tenant_id: tenantId,
            name,
            template_id: body.template_id || null,
            template_name: templateName,
            template_language: body.template_language || 'en',
            target_tags: Array.isArray(body.target_tags) ? body.target_tags : [],
            scheduled_at: body.scheduled_at || null,
            status: body.scheduled_at ? 'scheduled' : 'draft',
          }),
        });
        const rows = r.ok ? await r.json().catch(() => []) : [];
        return res.status(r.ok ? 200 : 400).json({ ok: r.ok, campaign: rows[0] || null });
      }
    }

    // --- BILLING & INVOICES ---
    if (action === 'billing') {
      const [settings, subsR, payR, invR] = await Promise.all([
        getPlatformSettings(),
        sbFetch(`aa_subscriptions?tenant_id=eq.${tenantId}&order=created_at.desc`),
        sbFetch(`aa_payments?tenant_id=eq.${tenantId}&order=created_at.desc`),
        sbFetch(`aa_invoices?tenant_id=eq.${tenantId}&order=issued_at.desc`),
      ]);
      return res.status(200).json({
        ok: true,
        settings,
        tenant_status: tenant.status,
        monthly_price_inr: tenant.monthly_price_inr || settings.default_monthly_price || 2499,
        subscriptions: subsR.ok ? await subsR.json() : [],
        payments: payR.ok ? await payR.json() : [],
        invoices: invR.ok ? await invR.json() : [],
      });
    }

    if (action === 'billing_request_manual' && req.method === 'POST') {
      const settings = await getPlatformSettings();
      const amount = Number(tenant.monthly_price_inr || settings.default_monthly_price || 2499);
      const gst = 0; // Configurable later if GST billing applied
      const total = amount + gst;
      const pResp = await sbFetch('aa_payments', {
        method: 'POST',
        headers: { Prefer: 'return=representation' },
        body: JSON.stringify({
          tenant_id: tenantId,
          amount_inr: amount,
          gst_inr: gst,
          total_inr: total,
          provider: 'manual',
          status: 'pending',
          reference_note: String(body.reference_note || '').slice(0, 140),
        }),
      });
      const rows = pResp.ok ? await pResp.json().catch(() => []) : [];
      await writeAuditLog({
        actorUserId: user.id,
        tenantId,
        action: 'manual_payment_submitted',
        details: { amount, reference_note: body.reference_note || '' },
      });
      return res.status(200).json({ ok: true, payment: rows[0] || null });
    }

    // --- SUPPORT TICKETS ---
    if (action === 'support') {
      if (req.method === 'GET') {
        const r = await sbFetch(`aa_support_tickets?tenant_id=eq.${tenantId}&order=created_at.desc`);
        return res.status(200).json({ ok: true, tickets: r.ok ? await r.json() : [] });
      }
      if (req.method === 'POST') {
        const subject = String(body.subject || '').trim();
        const message = String(body.message || '').trim();
        if (!subject || !message) return res.status(400).json({ ok: false, error: 'Subject and message are required.' });
        const r = await sbFetch('aa_support_tickets', {
          method: 'POST',
          headers: { Prefer: 'return=representation' },
          body: JSON.stringify({ tenant_id: tenantId, subject, message }),
        });
        const rows = r.ok ? await r.json().catch(() => []) : [];
        return res.status(r.ok ? 200 : 400).json({ ok: r.ok, ticket: rows[0] || null });
      }
    }

    return res.status(400).json({ ok: false, error: `Unknown action: ${action}` });
  } catch (err) {
    await writeAuditLog({
      actorUserId: user?.id || null,
      tenantId,
      action: `saas_api_error:${action}`,
      level: 'error',
      details: { message: err?.message || String(err) },
    });
    return res.status(500).json({ ok: false, error: err?.message || 'Server error.' });
  }
}
