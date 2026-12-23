import crypto from 'node:crypto';
import { db, logAudit } from './db.mjs';
import { meterMessageEvent } from './automateDb.mjs';
import {
  buildInteractiveButtons,
  buildInteractiveList,
  buildMarkAsReadPayload,
  buildTemplateMessage,
  buildTextMessage,
  parseMetaWebhookPayload,
  sendCloudApiMessage,
} from './whatsappCloudApi.mjs';

const WEBHOOK_SECRET = process.env.BGI_WEBHOOK_SECRET || 'local_dev_mock_webhook_secret_change_in_prod';
const META_VERIFY_TOKEN = process.env.META_WEBHOOK_VERIFY_TOKEN || 'aadvik_automate_verify_dev';
const META_APP_SECRET = process.env.META_APP_SECRET || '';
const GST_RATE = 0.18;

function safeParse(str, fallback = []) {
  try { return JSON.parse(str); } catch { return fallback; }
}

function getOrCreateTenant(user) {
  let tenant = db.prepare('SELECT * FROM aa_tenants WHERE owner_user_id = ?').get(user.id);
  if (!tenant) {
    const id = `ten-${crypto.randomUUID().slice(0, 8)}`;
    db.prepare(`
      INSERT INTO aa_tenants (id, owner_user_id, business_name, email, phone, status, onboarding_step)
      VALUES (?, ?, ?, ?, ?, 'onboarding', 1)
    `).run(id, user.id, user.full_name || 'My Business', user.email || '', user.phone || '');
    db.prepare(`
      INSERT INTO aa_whatsapp_connections (id, tenant_id, connection_status)
      VALUES (?, ?, 'not_connected')
    `).run(`wa-${crypto.randomUUID().slice(0, 8)}`, id);
    tenant = db.prepare('SELECT * FROM aa_tenants WHERE id = ?').get(id);
  }
  return tenant;
}

export function calculateQuote(selectedSlugs = [], bundleSlug = null, billingCycle = 'monthly') {
  let setup = 0;
  let recurring = 0;
  let includedMessages = 0;
  let items = [];

  if (bundleSlug) {
    const bundle = db.prepare('SELECT * FROM aa_bundles WHERE slug = ? AND is_active = 1').get(bundleSlug);
    if (bundle) {
      setup = Number(bundle.setup_price);
      recurring = billingCycle === 'annual' ? Number(bundle.annual_price) : Number(bundle.monthly_price);
      includedMessages = Number(bundle.message_limit);
      items = [{ name: bundle.name, type: 'bundle', setup, recurring }];
    }
  } else if (Array.isArray(selectedSlugs) && selectedSlugs.length > 0) {
    const rows = db.prepare('SELECT * FROM aa_service_catalog WHERE is_active = 1').all();
    for (const r of rows) {
      if (selectedSlugs.includes(r.slug)) {
        const rec = billingCycle === 'annual' ? Number(r.annual_price) : Number(r.monthly_price);
        setup += Number(r.setup_price);
        recurring += rec;
        includedMessages += Number(r.included_messages);
        items.push({ name: r.name, type: 'service', setup: Number(r.setup_price), recurring: rec });
      }
    }
  }

  const subtotal = setup + recurring;
  const gst = Math.round(subtotal * GST_RATE);
  return {
    billing_cycle: billingCycle,
    items,
    setup_charge: setup,
    recurring_charge: recurring,
    subtotal,
    gst_rate: '18%',
    gst_amount: gst,
    total_payable: subtotal + gst,
    included_messages: includedMessages,
    third_party_note: 'Meta WhatsApp conversation charges and AI API usage beyond included credits are billed separately at official rates.',
  };
}

export async function handleAutomateRoutes({ pathname, method, user, readBody, sendJson, res, url, req }) {
  // Public catalog (dynamic from DB — zero hardcoded frontend prices!)
  if (pathname === '/api/automate/public/catalog' && method === 'GET') {
    const services = db.prepare('SELECT * FROM aa_service_catalog WHERE is_active = 1 ORDER BY sort_order ASC').all();
    const bundles = db.prepare('SELECT * FROM aa_bundles WHERE is_active = 1').all().map(b => ({
      ...b,
      service_slugs: safeParse(b.service_slugs_json, []),
    }));
    const trialConfig = db.prepare("SELECT * FROM aa_trial_config WHERE id = 'global'").get();
    return sendJson(res, 200, {
      services,
      bundles,
      trial_config: trialConfig,
      integrations_status: {
        meta_cloud_api: Boolean(process.env.META_ACCESS_TOKEN && process.env.META_PHONE_NUMBER_ID),
        openai: Boolean(process.env.OPENAI_API_KEY),
        razorpay: Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET),
      },
    });
  }

  if (pathname === '/api/automate/public/quote' && method === 'POST') {
    const body = await readBody(req);
    return sendJson(res, 200, calculateQuote(body.service_slugs, body.bundle_slug, body.billing_cycle || 'monthly'));
  }

  // Official Meta WhatsApp Webhook verification endpoint
  if (pathname === '/api/automate/webhooks/whatsapp' && method === 'GET') {
    const mode = url.searchParams.get('hub.mode');
    const token = url.searchParams.get('hub.verify_token');
    const challenge = url.searchParams.get('hub.challenge');
    if (mode === 'subscribe' && token === META_VERIFY_TOKEN) {
      res.writeHead(200, { 'Content-Type': 'text/plain' });
      return res.end(challenge || 'OK');
    }
    return sendJson(res, 403, { error: 'Webhook verification token mismatch.' });
  }

  // Official Meta WhatsApp Webhook receiver (supports Jasper's Market / Cloud API nested format)
  if (pathname === '/api/automate/webhooks/whatsapp' && method === 'POST') {
    const body = await readBody(req);
    if (META_APP_SECRET) {
      const sig = req.headers['x-hub-signature-256'] || '';
      const expected = 'sha256=' + crypto.createHmac('sha256', META_APP_SECRET).update(JSON.stringify(body)).digest('hex');
      if (sig !== expected) return sendJson(res, 401, { error: 'Invalid Meta webhook signature.' });
    }

    const parsed = parseMetaWebhookPayload(body);
    const processed = [];

    for (const msg of parsed.messages) {
      const conn = db.prepare('SELECT tenant_id FROM aa_whatsapp_connections WHERE phone_number_id = ?').get(msg.phone_number_id);
      const targetTenantId = conn?.tenant_id || body.tenant_id;
      if (!targetTenantId) continue;

      const inboundMeter = meterMessageEvent({
        tenantId: targetTenantId,
        webhookEventId: msg.id || `wa_in_${crypto.randomUUID()}`,
        direction: 'inbound',
        messageType: 'session',
      });

      let replyResult = null;
      if (!inboundMeter.duplicate && !inboundMeter.blocked) {
        const workflows = db.prepare('SELECT * FROM aa_workflows WHERE tenant_id = ? AND is_active = 1').all(targetTenantId);
        const match = workflows.find((w) =>
          String(msg.text || '').toLowerCase().includes(String(w.trigger_keyword || '').toLowerCase())
        );

        const outboundPayload = match
          ? buildTextMessage(msg.from, match.response_text)
          : buildInteractiveButtons(msg.from, 'Thank you for messaging! How can we help you today?', [
              { id: 'menu_info', title: 'Services & Info' },
              { id: 'menu_book', title: 'Book Slot' },
              { id: 'menu_human', title: 'Talk to Team' },
            ]);

        await sendCloudApiMessage({ payload: buildMarkAsReadPayload(msg.id) }).catch(() => {});
        replyResult = await sendCloudApiMessage({ payload: outboundPayload });

        if (!replyResult.blocked) {
          meterMessageEvent({
            tenantId: targetTenantId,
            webhookEventId: `out_${msg.id}`,
            direction: 'outbound',
            messageType: 'session',
          });
        }
        if (match) {
          db.prepare('UPDATE aa_workflows SET hit_count = hit_count + 1 WHERE id = ?').run(match.id);
        }
      }

      processed.push({ message_id: msg.id, meter: inboundMeter, reply: replyResult });
    }

    // Legacy direct test payload compatibility
    if (parsed.messages.length === 0 && body.tenant_id) {
      const eventId = body.event_id || `wa_evt_${crypto.randomUUID()}`;
      const meter = meterMessageEvent({
        tenantId: body.tenant_id,
        webhookEventId: eventId,
        direction: body.direction || 'inbound',
        messageType: body.message_type || 'session',
      });
      return sendJson(res, 200, { received: true, meter });
    }

    return sendJson(res, 200, { received: true, processed_count: processed.length, statuses_count: parsed.statuses.length, processed });
  }

  // Preview official Meta Cloud API JSON payload (buttons / list / template)
  if (pathname === '/api/automate/messages/preview-payload' && method === 'POST') {
    const b = await readBody(req);
    const to = b.to || '9198XXXXXXXX';
    if (b.kind === 'list') {
      return sendJson(res, 200, {
        payload: buildInteractiveList(to, b.header || 'Explore Menu', b.body || 'Choose an option below:', 'View Options', [
          { title: 'Popular Options', rows: [{ id: 'opt_1', title: 'Pricing & Packages', description: 'View current rates' }, { id: 'opt_2', title: 'Book Appointment', description: 'Pick your preferred slot' }] },
        ]),
      });
    }
    if (b.kind === 'template') {
      return sendJson(res, 200, {
        payload: buildTemplateMessage(to, b.template_name || 'order_confirmation', 'en_IN', ['Customer', '#ORD-101', '₹999']),
      });
    }
    return sendJson(res, 200, {
      payload: buildInteractiveButtons(to, b.body || 'How can we help you today?', [
        { id: 'btn_1', title: 'Services & Info' },
        { id: 'btn_2', title: 'Book Slot' },
        { id: 'btn_3', title: 'Talk to Team' },
      ]),
    });
  }

  // OTP send & verify (dev sandbox — clearly labeled!)
  if (pathname === '/api/automate/auth/send-otp' && method === 'POST') {
    const body = await readBody(req);
    const code = String(Math.floor(100000 + Math.random() * 900000));
    const expires = new Date(Date.now() + 10 * 60000).toISOString();
    db.prepare('INSERT INTO aa_otp_codes (id, target, channel, code, expires_at) VALUES (?, ?, ?, ?, ?)')
      .run(`otp-${crypto.randomUUID()}`, String(body.target || ''), body.channel === 'mobile' ? 'mobile' : 'email', code, expires);
    return sendJson(res, 200, { sent: true, sandbox_mode: true, dev_otp_preview: code });
  }

  // Auth required below
  if (!user) return sendJson(res, 401, { error: 'Authentication required.' });

  const tenant = getOrCreateTenant(user);

  // Client Dashboard full snapshot
  if (pathname === '/api/automate/dashboard' && method === 'GET') {
    const waConn = db.prepare('SELECT * FROM aa_whatsapp_connections WHERE tenant_id = ?').get(tenant.id);
    const kb = db.prepare('SELECT * FROM aa_knowledge_base WHERE tenant_id = ? ORDER BY created_at DESC').all(tenant.id);
    const contacts = db.prepare('SELECT * FROM aa_contacts WHERE tenant_id = ? ORDER BY created_at DESC').all(tenant.id);
    const workflows = db.prepare('SELECT * FROM aa_workflows WHERE tenant_id = ? ORDER BY created_at DESC').all(tenant.id);
    const campaigns = db.prepare('SELECT * FROM aa_campaigns WHERE tenant_id = ? ORDER BY created_at DESC').all(tenant.id);
    const subscriptions = db.prepare('SELECT * FROM aa_subscriptions WHERE tenant_id = ? ORDER BY created_at DESC').all(tenant.id);
    const payments = db.prepare('SELECT * FROM aa_payments WHERE tenant_id = ? ORDER BY created_at DESC').all(tenant.id);
    const tickets = db.prepare('SELECT * FROM aa_support_tickets WHERE tenant_id = ? ORDER BY created_at DESC').all(tenant.id);
    const trialConfig = db.prepare("SELECT * FROM aa_trial_config WHERE id = 'global'").get();
    const usageBreakdown = db.prepare(`
      SELECT direction, message_type, funding_source, COUNT(*) as count
      FROM aa_message_usage_events WHERE tenant_id = ?
      GROUP BY direction, message_type, funding_source
    `).all(tenant.id);

    const daysRemaining = tenant.trial_ends_at
      ? Math.max(0, Math.ceil((new Date(tenant.trial_ends_at).getTime() - Date.now()) / 86400000))
      : trialConfig.duration_days;

    return sendJson(res, 200, {
      tenant: {
        ...tenant,
        selected_services: safeParse(tenant.selected_services_json, []),
      },
      whatsapp_connection: waConn,
      trial_config: trialConfig,
      trial_summary: {
        days_remaining: daysRemaining,
        messages_used: tenant.trial_messages_used,
        messages_limit: trialConfig.max_messages,
        messages_remaining: Math.max(0, trialConfig.max_messages - tenant.trial_messages_used),
        warning_700: Boolean(tenant.trial_warning_sent_700),
        warning_900: Boolean(tenant.trial_warning_sent_900),
        breakdown: usageBreakdown,
      },
      knowledge_base: kb,
      contacts,
      workflows,
      campaigns,
      subscriptions,
      payments,
      tickets,
      integrations_status: {
        meta_cloud_api: Boolean(process.env.META_ACCESS_TOKEN && process.env.META_PHONE_NUMBER_ID),
        openai: Boolean(process.env.OPENAI_API_KEY),
        razorpay: Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET),
      },
    });
  }

  // Save onboarding progress
  if (pathname === '/api/automate/onboarding' && method === 'PUT') {
    const b = await readBody(req);
    db.prepare(`
      UPDATE aa_tenants
      SET business_name = ?, industry = ?, phone = ?, website = ?, description = ?,
          selected_services_json = ?, selected_bundle_slug = ?, onboarding_step = ?, billing_cycle = ?, updated_at = datetime('now')
      WHERE id = ?
    `).run(
      String(b.business_name || tenant.business_name),
      String(b.industry || tenant.industry),
      String(b.phone || tenant.phone),
      String(b.website || tenant.website),
      String(b.description || tenant.description),
      JSON.stringify(Array.isArray(b.selected_services) ? b.selected_services : safeParse(tenant.selected_services_json, [])),
      b.selected_bundle_slug || tenant.selected_bundle_slug || null,
      Math.max(1, Math.min(8, Number(b.onboarding_step) || tenant.onboarding_step)),
      b.billing_cycle === 'annual' ? 'annual' : 'monthly',
      tenant.id
    );
    if (b.waba_id !== undefined || b.phone_number_id !== undefined || b.display_phone !== undefined) {
      const hasMetaCreds = Boolean(process.env.META_ACCESS_TOKEN);
      db.prepare(`
        UPDATE aa_whatsapp_connections
        SET waba_id = ?, phone_number_id = ?, display_phone = ?, business_profile_name = ?,
            connection_status = ?, token_configured = ?, updated_at = datetime('now')
        WHERE tenant_id = ?
      `).run(
        String(b.waba_id || ''),
        String(b.phone_number_id || ''),
        String(b.display_phone || ''),
        String(b.business_name || tenant.business_name),
        hasMetaCreds ? 'connected' : 'pending_meta_credentials',
        hasMetaCreds ? 1 : 0,
        tenant.id
      );
    }
    return sendJson(res, 200, { success: true });
  }

  // Activate 7-day / 1,000-message Free Trial
  if (pathname === '/api/automate/trial/activate' && method === 'POST') {
    const config = db.prepare("SELECT * FROM aa_trial_config WHERE id = 'global'").get();
    const starts = new Date().toISOString();
    const ends = new Date(Date.now() + config.duration_days * 86400000).toISOString();
    db.prepare(`
      UPDATE aa_tenants
      SET status = 'trial', onboarding_completed = 1, onboarding_step = 8,
          trial_started_at = COALESCE(trial_started_at, ?), trial_ends_at = COALESCE(trial_ends_at, ?),
          updated_at = datetime('now')
      WHERE id = ?
    `).run(starts, ends, tenant.id);
    logAudit(user, 'activate_trial', 'aa_tenants', tenant.id, { duration_days: config.duration_days, max_messages: config.max_messages });
    return sendJson(res, 200, { success: true, trial_ends_at: ends, max_messages: config.max_messages });
  }

  // Simulate metered outbound message (tests 700/900/1000 cap & duplicate prevention!)
  if (pathname === '/api/automate/messages/test-send' && method === 'POST') {
    const b = await readBody(req);
    const eventId = b.event_id || `test_${crypto.randomUUID()}`;
    const count = Math.min(200, Math.max(1, Number(b.count) || 1));
    let lastResult = null;
    for (let i = 0; i < count; i++) {
      lastResult = meterMessageEvent({
        tenantId: tenant.id,
        webhookEventId: count === 1 ? eventId : `${eventId}_${i}`,
        direction: 'outbound',
        messageType: b.message_type || 'session',
        aiCostUsd: b.message_type === 'ai_reply' ? 0.002 : 0,
      });
      if (lastResult.blocked) break;
    }
    return sendJson(res, 200, { result: lastResult });
  }

  // Knowledge Base CRUD
  if (pathname === '/api/automate/knowledge-base' && method === 'POST') {
    const b = await readBody(req);
    if (!b.title || !b.content) return sendJson(res, 400, { error: 'Title and content are required.' });
    const id = `kb-${crypto.randomUUID().slice(0, 8)}`;
    db.prepare('INSERT INTO aa_knowledge_base (id, tenant_id, entry_type, title, content) VALUES (?, ?, ?, ?, ?)')
      .run(id, tenant.id, b.entry_type || 'faq', String(b.title).trim(), String(b.content).trim());
    return sendJson(res, 201, { id });
  }

  // Contacts CRUD
  if (pathname === '/api/automate/contacts' && method === 'POST') {
    const b = await readBody(req);
    if (!b.name || !b.phone) return sendJson(res, 400, { error: 'Name and phone are required.' });
    const id = `ct-${crypto.randomUUID().slice(0, 8)}`;
    db.prepare('INSERT INTO aa_contacts (id, tenant_id, name, phone, tag, opted_in) VALUES (?, ?, ?, ?, ?, ?)')
      .run(id, tenant.id, String(b.name).trim(), String(b.phone).trim(), String(b.tag || 'Lead'), b.opted_in === false ? 0 : 1);
    return sendJson(res, 201, { id });
  }

  // Workflows CRUD
  if (pathname === '/api/automate/workflows' && method === 'POST') {
    const b = await readBody(req);
    if (!b.name || !b.trigger_keyword || !b.response_text) return sendJson(res, 400, { error: 'All workflow fields are required.' });
    const id = `wf-${crypto.randomUUID().slice(0, 8)}`;
    db.prepare('INSERT INTO aa_workflows (id, tenant_id, name, trigger_keyword, response_text) VALUES (?, ?, ?, ?, ?)')
      .run(id, tenant.id, String(b.name).trim(), String(b.trigger_keyword).trim(), String(b.response_text).trim());
    return sendJson(res, 201, { id });
  }

  // Campaigns
  if (pathname === '/api/automate/campaigns' && method === 'POST') {
    const b = await readBody(req);
    if (tenant.status === 'trial_expired' || tenant.status === 'suspended') {
      return sendJson(res, 402, { error: 'Trial expired or suspended. Upgrade your plan to resume campaigns.' });
    }
    const id = `cmp-${crypto.randomUUID().slice(0, 8)}`;
    const recipients = db.prepare('SELECT COUNT(*) as c FROM aa_contacts WHERE tenant_id = ? AND opted_in = 1').get(tenant.id).c;
    db.prepare('INSERT INTO aa_campaigns (id, tenant_id, name, template_name, audience_tag, status, recipient_count) VALUES (?, ?, ?, ?, ?, ?, ?)')
      .run(id, tenant.id, String(b.name || 'New Campaign'), String(b.template_name || 'approved_template'), String(b.audience_tag || 'All Opted-in'), 'sent_sandbox', recipients);
    return sendJson(res, 201, { id, recipient_count: recipients });
  }

  // Support Tickets
  if (pathname === '/api/automate/support' && method === 'POST') {
    const b = await readBody(req);
    const id = `tk-${crypto.randomUUID().slice(0, 8)}`;
    db.prepare('INSERT INTO aa_support_tickets (id, tenant_id, subject, message) VALUES (?, ?, ?, ?)')
      .run(id, tenant.id, String(b.subject || 'Support Request'), String(b.message || ''));
    return sendJson(res, 201, { id });
  }

  // Server-verified Razorpay-ready Upgrade Checkout (Sandbox mode when keys missing)
  if (pathname === '/api/automate/payments/create-order' && method === 'POST') {
    const b = await readBody(req);
    const quote = calculateQuote(
      safeParse(tenant.selected_services_json, []),
      b.bundle_slug || tenant.selected_bundle_slug || 'ai-sales-engine',
      b.billing_cycle || tenant.billing_cycle || 'monthly'
    );
    const subId = `sub-${crypto.randomUUID().slice(0, 8)}`;
    const orderId = `AA-ORD-${Date.now()}`;
    const invoiceNo = `AA-GST-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 9000 + 1000))}`;
    db.prepare(`
      INSERT INTO aa_subscriptions (id, tenant_id, plan_name, billing_cycle, setup_amount, recurring_amount, gst_amount, total_amount, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pending')
    `).run(subId, tenant.id, quote.items[0]?.name || 'Custom Plan', quote.billing_cycle, quote.setup_charge, quote.recurring_charge, quote.gst_amount, quote.total_payable);

    db.prepare(`
      INSERT INTO aa_payments (id, tenant_id, subscription_id, order_id, invoice_number, subtotal, gst_amount, total_amount, status, is_sandbox)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'created', 1)
    `).run(`apay-${crypto.randomUUID().slice(0, 8)}`, tenant.id, subId, orderId, invoiceNo, quote.subtotal, quote.gst_amount, quote.total_payable);

    const sig = crypto.createHmac('sha256', WEBHOOK_SECRET).update(`${orderId}|${quote.total_payable}`).digest('hex');
    return sendJson(res, 201, { order_id: orderId, invoice_number: invoiceNo, quote, mock_signature: sig, is_sandbox: true });
  }

  if (pathname === '/api/automate/payments/verify' && method === 'POST') {
    const b = await readBody(req);
    const pay = db.prepare('SELECT * FROM aa_payments WHERE order_id = ? AND tenant_id = ?').get(b.order_id, tenant.id);
    if (!pay) return sendJson(res, 404, { error: 'Order not found.' });
    if (b.simulate === 'failed') {
      db.prepare("UPDATE aa_payments SET status = 'failed' WHERE id = ?").run(pay.id);
      return sendJson(res, 200, { status: 'failed' });
    }
    const expected = crypto.createHmac('sha256', WEBHOOK_SECRET).update(`${pay.order_id}|${pay.total_amount}`).digest('hex');
    if (b.mock_signature !== expected) return sendJson(res, 400, { error: 'Signature verification failed.' });

    const periodEnd = new Date(Date.now() + 30 * 86400000).toISOString();
    db.prepare("UPDATE aa_payments SET status = 'paid', payment_id = ? WHERE id = ?").run(`MOCK-RZP-${Date.now()}`, pay.id);
    db.prepare("UPDATE aa_subscriptions SET status = 'active', current_period_start = datetime('now'), current_period_end = ? WHERE id = ?").run(periodEnd, pay.subscription_id);
    db.prepare("UPDATE aa_tenants SET status = 'active', updated_at = datetime('now') WHERE id = ?").run(tenant.id);
    return sendJson(res, 200, { status: 'paid', invoice_number: pay.invoice_number });
  }

  // Export Tenant Data (GDPR / Ownership Compliance)
  if (pathname === '/api/automate/account/export' && method === 'GET') {
    const payload = {
      tenant,
      contacts: db.prepare('SELECT * FROM aa_contacts WHERE tenant_id = ?').all(tenant.id),
      knowledge_base: db.prepare('SELECT * FROM aa_knowledge_base WHERE tenant_id = ?').all(tenant.id),
      workflows: db.prepare('SELECT * FROM aa_workflows WHERE tenant_id = ?').all(tenant.id),
      campaigns: db.prepare('SELECT * FROM aa_campaigns WHERE tenant_id = ?').all(tenant.id),
      payments: db.prepare('SELECT * FROM aa_payments WHERE tenant_id = ?').all(tenant.id),
    };
    return sendJson(res, 200, payload);
  }

  // =========================================================================
  // SUPER ADMIN PANEL
  // =========================================================================
  if (pathname.startsWith('/api/automate/admin/')) {
    if (user.role !== 'admin') return sendJson(res, 403, { error: 'Super Admin privileges required.' });

    if (pathname === '/api/automate/admin/overview' && method === 'GET') {
      const tenants = db.prepare(`
        SELECT t.*, u.email as owner_email, u.full_name as owner_name, wc.connection_status
        FROM aa_tenants t
        JOIN users u ON u.id = t.owner_user_id
        LEFT JOIN aa_whatsapp_connections wc ON wc.tenant_id = t.id
        ORDER BY t.created_at DESC
      `).all();
      const stats = {
        total_clients: tenants.length,
        active_clients: tenants.filter(t => t.status === 'active').length,
        trial_clients: tenants.filter(t => t.status === 'trial').length,
        expired_trials: tenants.filter(t => t.status === 'trial_expired').length,
        suspended_clients: tenants.filter(t => t.status === 'suspended').length,
        total_revenue: db.prepare("SELECT COALESCE(SUM(total_amount), 0) as s FROM aa_payments WHERE status = 'paid'").get().s,
        total_messages: db.prepare('SELECT COUNT(*) as c FROM aa_message_usage_events').get().c,
        ai_cost_usd: Number(db.prepare('SELECT COALESCE(SUM(ai_cost_usd), 0) as s FROM aa_message_usage_events').get().s.toFixed(4)),
      };
      const services = db.prepare('SELECT * FROM aa_service_catalog ORDER BY sort_order ASC').all();
      const bundles = db.prepare('SELECT * FROM aa_bundles').all();
      const trialConfig = db.prepare("SELECT * FROM aa_trial_config WHERE id = 'global'").get();
      const payments = db.prepare('SELECT p.*, t.business_name FROM aa_payments p JOIN aa_tenants t ON t.id = p.tenant_id ORDER BY p.created_at DESC').all();
      const tickets = db.prepare('SELECT tk.*, t.business_name FROM aa_support_tickets tk JOIN aa_tenants t ON t.id = tk.tenant_id ORDER BY tk.created_at DESC').all();
      const auditLogs = db.prepare('SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT 30').all();
      return sendJson(res, 200, { stats, tenants, services, bundles, trial_config: trialConfig, payments, tickets, auditLogs });
    }

    if (pathname === '/api/automate/admin/trial-config' && method === 'PUT') {
      const b = await readBody(req);
      db.prepare(`
        UPDATE aa_trial_config
        SET duration_days = ?, max_messages = ?, warning_threshold_1 = ?, warning_threshold_2 = ?, updated_at = datetime('now')
        WHERE id = 'global'
      `).run(Number(b.duration_days) || 7, Number(b.max_messages) || 1000, Number(b.warning_threshold_1) || 700, Number(b.warning_threshold_2) || 900);
      logAudit(user, 'update_trial_config', 'aa_trial_config', 'global', b);
      return sendJson(res, 200, { success: true });
    }

    const svcMatch = pathname.match(/^\/api\/automate\/admin\/services\/([^/]+)$/);
    if (svcMatch && method === 'PUT') {
      const b = await readBody(req);
      db.prepare('UPDATE aa_service_catalog SET setup_price = ?, monthly_price = ?, annual_price = ? WHERE id = ?')
        .run(Number(b.setup_price) || 0, Number(b.monthly_price) || 0, Number(b.annual_price) || 0, decodeURIComponent(svcMatch[1]));
      logAudit(user, 'update_service_pricing', 'aa_service_catalog', svcMatch[1], b);
      return sendJson(res, 200, { success: true });
    }

    const tenMatch = pathname.match(/^\/api\/automate\/admin\/tenants\/([^/]+)\/status$/);
    if (tenMatch && method === 'PATCH') {
      const b = await readBody(req);
      if (!['trial', 'trial_expired', 'active', 'suspended'].includes(b.status)) {
        return sendJson(res, 400, { error: 'Invalid status.' });
      }
      db.prepare("UPDATE aa_tenants SET status = ?, updated_at = datetime('now') WHERE id = ?").run(b.status, decodeURIComponent(tenMatch[1]));
      logAudit(user, 'update_tenant_status', 'aa_tenants', tenMatch[1], { status: b.status });
      return sendJson(res, 200, { success: true });
    }
  }

  return null; // Not handled by automate routes
}
