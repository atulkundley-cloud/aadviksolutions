import { decryptSecret } from './crypto.js';
import { sbFetch, writeAuditLog } from './tenantAuth.js';

const GRAPH_VERSION = process.env.META_GRAPH_VERSION || 'v21.0';

export async function lookupTenantByPhoneId(phoneNumberId, aadvikDefaultPhoneId) {
  if (!phoneNumberId || phoneNumberId === aadvikDefaultPhoneId) return null;
  try {
    const resp = await sbFetch(
      `aa_whatsapp_connections?phone_number_id=eq.${encodeURIComponent(phoneNumberId)}&select=*&limit=1`
    );
    if (!resp.ok) return null;
    const rows = await resp.json().catch(() => []);
    if (!Array.isArray(rows) || rows.length === 0) return null;
    const conn = rows[0];

    const tResp = await sbFetch(
      `aa_tenants?id=eq.${encodeURIComponent(conn.tenant_id)}&select=*&limit=1`
    );
    const tRows = tResp.ok ? await tResp.json().catch(() => []) : [];
    const tenant = Array.isArray(tRows) && tRows[0] ? tRows[0] : null;
    if (!tenant) return null;

    return { connection: conn, tenant };
  } catch {
    return null;
  }
}

async function sendTenantMetaMessage(phoneNumberId, accessToken, payload) {
  const resp = await fetch(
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
  const data = await resp.json().catch(() => ({}));
  return { sent: resp.ok, status: resp.status, data };
}

function isWithinBusinessHours(bh) {
  if (!bh || !bh.enabled) return true;
  try {
    const now = new Date();
    const ist = new Date(now.toLocaleString('en-US', { timeZone: bh.timezone || 'Asia/Kolkata' }));
    const day = ist.getDay(); // 0=Sun..6=Sat
    if (Array.isArray(bh.days) && !bh.days.includes(day)) return false;
    const [sh, sm] = String(bh.start || '09:30').split(':').map(Number);
    const [eh, em] = String(bh.end || '20:00').split(':').map(Number);
    const mins = ist.getHours() * 60 + ist.getMinutes();
    return mins >= sh * 60 + (sm || 0) && mins <= eh * 60 + (em || 0);
  } catch {
    return true;
  }
}

function matchAutomationRule(rules, lowerText, isFirstContact, businessHours) {
  const active = (rules || []).filter((r) => r.is_active);

  // 1. Keyword / FAQ rules first (highest priority)
  for (const r of active) {
    if (r.type === 'keyword' || r.type === 'faq' || r.type === 'product' || r.type === 'appointment' || r.type === 'order') {
      const kws = Array.isArray(r.trigger_config?.keywords)
        ? r.trigger_config.keywords
        : String(r.trigger_config?.keyword || '')
            .split(',')
            .map((k) => k.trim().toLowerCase())
            .filter(Boolean);
      const matchType = r.trigger_config?.match_type || 'contains';
      if (kws.length > 0 && lowerText) {
        const hit = kws.some((kw) =>
          matchType === 'exact' ? lowerText === kw : lowerText.includes(kw)
        );
        if (hit) return r;
      }
    }
  }

  // 2. Away / Business hours check
  if (businessHours?.enabled && !isWithinBusinessHours(businessHours)) {
    const awayRule = active.find((r) => r.type === 'away' || r.type === 'business_hours');
    if (awayRule) return awayRule;
  }

  // 3. Welcome message on first contact or greeting
  if (isFirstContact || ['hi', 'hii', 'hello', 'hey', 'namaste', 'start', 'menu'].includes(lowerText)) {
    const welcome = active.find((r) => r.type === 'welcome');
    if (welcome) return welcome;
  }

  // 4. Default fallback reply
  return active.find((r) => r.type === 'default') || null;
}

export async function handleTenantStatuses(tenantId, statuses = []) {
  for (const st of statuses) {
    const waId = st.id;
    const status = st.status; // sent | delivered | read | failed
    if (!waId || !status) continue;
    const err = Array.isArray(st.errors) && st.errors[0] ? st.errors[0] : null;

    await sbFetch(`aa_messages?tenant_id=eq.${encodeURIComponent(tenantId)}&wa_message_id=eq.${encodeURIComponent(waId)}`, {
      method: 'PATCH',
      headers: { Prefer: 'return=minimal' },
      body: JSON.stringify({
        status,
        error_code: err?.code ? String(err.code) : '',
        error_message: err?.title || err?.message || '',
      }),
    }).catch(() => {});

    await sbFetch(`aa_campaign_recipients?tenant_id=eq.${encodeURIComponent(tenantId)}&wa_message_id=eq.${encodeURIComponent(waId)}`, {
      method: 'PATCH',
      headers: { Prefer: 'return=minimal' },
      body: JSON.stringify({
        status,
        error_message: err?.title || err?.message || '',
        updated_at: new Date().toISOString(),
      }),
    }).catch(() => {});
  }
}

export async function handleTenantMessages({ tenant, connection, value }) {
  const tenantId = tenant.id;

  // Sync delivery status updates first
  if (Array.isArray(value.statuses) && value.statuses.length > 0) {
    await handleTenantStatuses(tenantId, value.statuses);
  }

  const messages = Array.isArray(value.messages) ? value.messages : [];
  if (messages.length === 0) return;

  const contactNames = new Map();
  for (const c of value.contacts || []) {
    if (c.wa_id && c.profile?.name) contactNames.set(c.wa_id, c.profile.name);
  }

  // Decrypt THIS tenant's own Meta access token (never Aadvik's token!)
  let tenantAccessToken = '';
  try {
    tenantAccessToken = decryptSecret(
      connection.encrypted_access_token,
      connection.token_iv,
      connection.token_auth_tag
    );
  } catch (err) {
    await writeAuditLog({
      tenantId,
      action: 'webhook_token_decrypt_failed',
      level: 'error',
      details: { message: err?.message || 'decrypt failed' },
    });
  }

  const canAutoReply =
    Boolean(tenantAccessToken && connection.phone_number_id) &&
    (['active', 'trial'].includes(tenant.status) || tenant.is_internal_platform);

  // Load tenant's active automations once per webhook batch
  let rules = [];
  if (canAutoReply) {
    const rResp = await sbFetch(
      `aa_automations?tenant_id=eq.${encodeURIComponent(tenantId)}&is_active=eq.true&order=priority.asc`
    ).catch(() => null);
    if (rResp?.ok) rules = await rResp.json().catch(() => []);
  }

  for (const msg of messages) {
    const phone = String(msg.from || '').trim();
    if (!phone) continue;
    const contactName = contactNames.get(phone) || '';

    let textBody = '';
    if (msg.type === 'text') textBody = msg.text?.body || '';
    else if (msg.type === 'interactive') {
      textBody =
        msg.interactive?.button_reply?.title ||
        msg.interactive?.list_reply?.title ||
        '[Interactive reply]';
    } else if (msg.type === 'image') textBody = msg.image?.caption || '[Image received]';
    else if (msg.type === 'document') textBody = msg.document?.filename || '[Document received]';
    else textBody = `[${msg.type || 'message'}]`;

    const lower = textBody.trim().toLowerCase();

    // Upsert tenant contact & detect first interaction
    let contactId = null;
    let isFirstContact = false;
    const existingResp = await sbFetch(
      `aa_contacts?tenant_id=eq.${encodeURIComponent(tenantId)}&phone=eq.${encodeURIComponent(phone)}&select=id,opt_in_status&limit=1`
    ).catch(() => null);
    const existingRows = existingResp?.ok ? await existingResp.json().catch(() => []) : [];
    if (Array.isArray(existingRows) && existingRows[0]) {
      contactId = existingRows[0].id;
      await sbFetch(`aa_contacts?id=eq.${encodeURIComponent(contactId)}`, {
        method: 'PATCH',
        headers: { Prefer: 'return=minimal' },
        body: JSON.stringify({
          name: contactName || undefined,
          last_interaction_at: new Date().toISOString(),
          ...( ['stop', 'unsubscribe', 'optout', 'opt out'].includes(lower)
            ? { opt_in_status: false, opted_out_at: new Date().toISOString() }
            : lower === 'start'
            ? { opt_in_status: true, opted_out_at: null }
            : {}),
        }),
      }).catch(() => {});
    } else {
      isFirstContact = true;
      const cCreate = await sbFetch('aa_contacts', {
        method: 'POST',
        headers: { Prefer: 'return=representation' },
        body: JSON.stringify({
          tenant_id: tenantId,
          phone,
          name: contactName,
          lead_status: 'new',
          opt_in_status: !['stop', 'unsubscribe', 'optout', 'opt out'].includes(lower),
          last_interaction_at: new Date().toISOString(),
        }),
      }).catch(() => null);
      const created = cCreate?.ok ? await cCreate.json().catch(() => []) : [];
      if (Array.isArray(created) && created[0]) contactId = created[0].id;
    }

    // Save inbound message strictly inside this tenant's table
    await sbFetch('aa_messages', {
      method: 'POST',
      headers: { Prefer: 'resolution=ignore-duplicates,return=minimal' },
      body: JSON.stringify({
        tenant_id: tenantId,
        contact_id: contactId,
        contact_phone: phone,
        contact_name: contactName,
        wa_message_id: msg.id || null,
        direction: 'inbound',
        message_type: msg.type || 'text',
        body: String(textBody).slice(0, 4000),
        source: 'customer',
        status: 'received',
      }),
    }).catch(() => {});

    if (!canAutoReply) continue;

    // Handle STOP opt-out confirmation cleanly
    if (['stop', 'unsubscribe', 'optout', 'opt out'].includes(lower)) {
      const optText = `You have been opted out of promotional messages from ${tenant.business_name}. Reply START anytime to re-subscribe.`;
      const sendRes = await sendTenantMetaMessage(connection.phone_number_id, tenantAccessToken, {
        messaging_product: 'whatsapp',
        to: phone,
        type: 'text',
        text: { body: optText },
      });
      await sbFetch('aa_messages', {
        method: 'POST',
        headers: { Prefer: 'return=minimal' },
        body: JSON.stringify({
          tenant_id: tenantId,
          contact_id: contactId,
          contact_phone: phone,
          contact_name: contactName,
          wa_message_id: sendRes?.data?.messages?.[0]?.id || null,
          direction: 'outbound',
          message_type: 'text',
          body: optText,
          source: 'automation',
          status: sendRes.sent ? 'sent' : 'failed',
        }),
      }).catch(() => {});
      continue;
    }

    const matchedRule = matchAutomationRule(rules, lower, isFirstContact, tenant.business_hours);
    if (!matchedRule || !matchedRule.response_text) continue;

    const replyText = String(matchedRule.response_text)
      .replace(/\{\{name\}\}/gi, contactName || 'there')
      .replace(/\{\{business\}\}/gi, tenant.business_name || 'us')
      .slice(0, 4000);

    const sendRes = await sendTenantMetaMessage(connection.phone_number_id, tenantAccessToken, {
      messaging_product: 'whatsapp',
      to: phone,
      type: 'text',
      text: { preview_url: true, body: replyText },
    });

    await sbFetch('aa_messages', {
      method: 'POST',
      headers: { Prefer: 'return=minimal' },
      body: JSON.stringify({
        tenant_id: tenantId,
        contact_id: contactId,
        contact_phone: phone,
        contact_name: contactName,
        wa_message_id: sendRes?.data?.messages?.[0]?.id || null,
        direction: 'outbound',
        message_type: 'text',
        body: replyText,
        source: 'automation',
        status: sendRes.sent ? 'sent' : 'failed',
        error_message: sendRes.sent ? '' : sendRes?.data?.error?.message || '',
      }),
    }).catch(() => {});

    // Increment hit count
    await sbFetch(`aa_automations?id=eq.${encodeURIComponent(matchedRule.id)}`, {
      method: 'PATCH',
      headers: { Prefer: 'return=minimal' },
      body: JSON.stringify({ hit_count: (Number(matchedRule.hit_count) || 0) + 1 }),
    }).catch(() => {});
  }
}
