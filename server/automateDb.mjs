import crypto from 'node:crypto';
import { db } from './db.mjs';

export function initAutomateSchema() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS aa_service_catalog (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      short_description TEXT NOT NULL,
      setup_price REAL NOT NULL DEFAULT 0,
      monthly_price REAL NOT NULL DEFAULT 0,
      annual_price REAL NOT NULL DEFAULT 0,
      included_messages INTEGER NOT NULL DEFAULT 0,
      third_party_note TEXT DEFAULT 'Meta conversation charges billed separately at official rates.',
      is_active INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS aa_bundles (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      description TEXT NOT NULL,
      service_slugs_json TEXT NOT NULL,
      setup_price REAL NOT NULL DEFAULT 0,
      monthly_price REAL NOT NULL DEFAULT 0,
      annual_price REAL NOT NULL DEFAULT 0,
      message_limit INTEGER NOT NULL DEFAULT 5000,
      is_popular INTEGER NOT NULL DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS aa_trial_config (
      id TEXT PRIMARY KEY DEFAULT 'global',
      duration_days INTEGER NOT NULL DEFAULT 7,
      max_messages INTEGER NOT NULL DEFAULT 1000,
      warning_threshold_1 INTEGER NOT NULL DEFAULT 700,
      warning_threshold_2 INTEGER NOT NULL DEFAULT 900,
      count_inbound INTEGER NOT NULL DEFAULT 0,
      count_outbound INTEGER NOT NULL DEFAULT 1,
      count_template INTEGER NOT NULL DEFAULT 1,
      count_session INTEGER NOT NULL DEFAULT 1,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS aa_tenants (
      id TEXT PRIMARY KEY,
      owner_user_id TEXT NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
      business_name TEXT NOT NULL,
      industry TEXT NOT NULL DEFAULT 'Other',
      phone TEXT DEFAULT '',
      email TEXT DEFAULT '',
      website TEXT DEFAULT '',
      description TEXT DEFAULT '',
      selected_services_json TEXT NOT NULL DEFAULT '[]',
      selected_bundle_slug TEXT,
      onboarding_step INTEGER NOT NULL DEFAULT 1,
      onboarding_completed INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'onboarding' CHECK(status IN ('onboarding', 'trial', 'trial_expired', 'active', 'suspended')),
      trial_started_at TEXT,
      trial_ends_at TEXT,
      trial_messages_used INTEGER NOT NULL DEFAULT 0,
      trial_warning_sent_700 INTEGER NOT NULL DEFAULT 0,
      trial_warning_sent_900 INTEGER NOT NULL DEFAULT 0,
      billing_cycle TEXT NOT NULL DEFAULT 'monthly' CHECK(billing_cycle IN ('monthly', 'annual')),
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS aa_whatsapp_connections (
      id TEXT PRIMARY KEY,
      tenant_id TEXT NOT NULL UNIQUE REFERENCES aa_tenants(id) ON DELETE CASCADE,
      connection_status TEXT NOT NULL DEFAULT 'not_connected' CHECK(connection_status IN ('not_connected', 'pending_meta_credentials', 'connected', 'disconnected')),
      waba_id TEXT DEFAULT '',
      phone_number_id TEXT DEFAULT '',
      display_phone TEXT DEFAULT '',
      business_profile_name TEXT DEFAULT '',
      quality_rating TEXT DEFAULT 'UNKNOWN',
      token_configured INTEGER NOT NULL DEFAULT 0,
      token_fingerprint TEXT DEFAULT '',
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS aa_knowledge_base (
      id TEXT PRIMARY KEY,
      tenant_id TEXT NOT NULL REFERENCES aa_tenants(id) ON DELETE CASCADE,
      entry_type TEXT NOT NULL DEFAULT 'faq' CHECK(entry_type IN ('faq', 'product', 'service', 'policy')),
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS aa_message_usage_events (
      id TEXT PRIMARY KEY,
      tenant_id TEXT NOT NULL REFERENCES aa_tenants(id) ON DELETE CASCADE,
      webhook_event_id TEXT NOT NULL UNIQUE,
      direction TEXT NOT NULL CHECK(direction IN ('inbound', 'outbound')),
      message_type TEXT NOT NULL CHECK(message_type IN ('session', 'template', 'ai_reply', 'campaign')),
      is_billable INTEGER NOT NULL DEFAULT 1,
      funding_source TEXT NOT NULL DEFAULT 'aadvik_trial' CHECK(funding_source IN ('aadvik_trial', 'meta_free_tier', 'paid_subscription')),
      ai_cost_usd REAL NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS aa_contacts (
      id TEXT PRIMARY KEY,
      tenant_id TEXT NOT NULL REFERENCES aa_tenants(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      tag TEXT DEFAULT 'Lead',
      opted_in INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS aa_workflows (
      id TEXT PRIMARY KEY,
      tenant_id TEXT NOT NULL REFERENCES aa_tenants(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      trigger_keyword TEXT NOT NULL,
      response_text TEXT NOT NULL,
      is_active INTEGER NOT NULL DEFAULT 1,
      hit_count INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS aa_campaigns (
      id TEXT PRIMARY KEY,
      tenant_id TEXT NOT NULL REFERENCES aa_tenants(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      template_name TEXT NOT NULL,
      audience_tag TEXT DEFAULT 'All Opted-in',
      status TEXT NOT NULL DEFAULT 'draft' CHECK(status IN ('draft', 'scheduled', 'paused_trial_limit', 'sent_sandbox')),
      recipient_count INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS aa_subscriptions (
      id TEXT PRIMARY KEY,
      tenant_id TEXT NOT NULL REFERENCES aa_tenants(id) ON DELETE CASCADE,
      plan_name TEXT NOT NULL,
      billing_cycle TEXT NOT NULL CHECK(billing_cycle IN ('monthly', 'annual')),
      setup_amount REAL NOT NULL DEFAULT 0,
      recurring_amount REAL NOT NULL DEFAULT 0,
      gst_amount REAL NOT NULL DEFAULT 0,
      total_amount REAL NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending', 'active', 'past_due', 'cancelled')),
      current_period_start TEXT,
      current_period_end TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS aa_payments (
      id TEXT PRIMARY KEY,
      tenant_id TEXT NOT NULL REFERENCES aa_tenants(id) ON DELETE CASCADE,
      subscription_id TEXT REFERENCES aa_subscriptions(id),
      order_id TEXT NOT NULL UNIQUE,
      payment_id TEXT,
      invoice_number TEXT NOT NULL UNIQUE,
      subtotal REAL NOT NULL,
      gst_amount REAL NOT NULL,
      total_amount REAL NOT NULL,
      payment_method TEXT DEFAULT 'razorpay_sandbox',
      status TEXT NOT NULL DEFAULT 'created' CHECK(status IN ('created', 'paid', 'failed', 'refunded')),
      is_sandbox INTEGER NOT NULL DEFAULT 1,
      webhook_event_id TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS aa_support_tickets (
      id TEXT PRIMARY KEY,
      tenant_id TEXT NOT NULL REFERENCES aa_tenants(id) ON DELETE CASCADE,
      subject TEXT NOT NULL,
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'open' CHECK(status IN ('open', 'in_progress', 'resolved')),
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS aa_otp_codes (
      id TEXT PRIMARY KEY,
      target TEXT NOT NULL,
      channel TEXT NOT NULL CHECK(channel IN ('email', 'mobile')),
      code TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      verified INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_aa_usage_tenant ON aa_message_usage_events(tenant_id);
    CREATE INDEX IF NOT EXISTS idx_aa_kb_tenant ON aa_knowledge_base(tenant_id);
    CREATE INDEX IF NOT EXISTS idx_aa_contacts_tenant ON aa_contacts(tenant_id);
    CREATE INDEX IF NOT EXISTS idx_aa_workflows_tenant ON aa_workflows(tenant_id);
    CREATE INDEX IF NOT EXISTS idx_aa_payments_tenant ON aa_payments(tenant_id);
  `);

  seedAutomateCatalogIfEmpty();
}

function seedAutomateCatalogIfEmpty() {
  const count = db.prepare('SELECT COUNT(*) as c FROM aa_service_catalog').get().c;
  if (count > 0) return;

  db.prepare(`
    INSERT INTO aa_trial_config (id, duration_days, max_messages, warning_threshold_1, warning_threshold_2)
    VALUES ('global', 7, 1000, 700, 900)
  `).run();

  const insSvc = db.prepare(`
    INSERT INTO aa_service_catalog (id, slug, name, short_description, setup_price, monthly_price, annual_price, included_messages, sort_order)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const services = [
    ['aa-s1', 'official-cloud-api', 'Official WhatsApp Cloud API Integration', 'Meta-verified business number onboarding & webhook setup.', 2999, 999, 9990, 2000, 1],
    ['aa-s2', 'basic-chatbot', 'Basic Chatbot', 'Interactive button menus, welcome messages & instant FAQs.', 1499, 499, 4990, 1000, 2],
    ['aa-s3', 'ai-chatbot', 'AI Chatbot', 'Hindi & English AI assistant trained on your business knowledge base.', 3999, 1499, 14990, 2500, 3],
    ['aa-s4', 'lead-generation', 'Lead Generation', 'Capture & qualify leads from website, QR codes & ads automatically.', 1999, 699, 6990, 1000, 4],
    ['aa-s5', 'automated-followups', 'Automated Follow-ups', 'Timed reminders for quotes, pending payments & visits.', 1499, 599, 5990, 1000, 5],
    ['aa-s6', 'campaign-management', 'Campaign Management', 'Meta-approved template broadcasts to opted-in audiences.', 1999, 799, 7990, 3000, 6],
    ['aa-s7', 'crm-integration', 'CRM Integration', 'Two-way sync with HubSpot, Zoho, Google Sheets or custom CRM.', 3499, 999, 9990, 0, 7],
    ['aa-s8', 'multi-agent-inbox', 'Multi-Agent Inbox', 'Shared team inbox with agent assignment & private notes.', 1499, 899, 8990, 0, 8],
    ['aa-s9', 'appointment-booking', 'Appointment Booking', 'Slot selection, instant confirmations & reschedule reminders.', 2499, 699, 6990, 1000, 9],
    ['aa-s10', 'order-management', 'Order Management', 'Order status alerts, dispatch notifications & e-invoices.', 2499, 799, 7990, 1500, 10],
    ['aa-s11', 'custom-workflows', 'Custom Workflow Automation', 'Tailored API webhooks, ERP triggers & approval alerts.', 4999, 1499, 14990, 2000, 11],
  ];
  for (const s of services) insSvc.run(...s);

  const insBundle = db.prepare(`
    INSERT INTO aa_bundles (id, slug, name, description, service_slugs_json, setup_price, monthly_price, annual_price, message_limit, is_popular)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insBundle.run('aa-b1', 'starter-growth', 'Starter Growth Bundle', 'Best for shops, clinics & local businesses starting automation.', JSON.stringify(['official-cloud-api', 'basic-chatbot', 'lead-generation']), 3999, 1499, 14990, 3000, 0);
  insBundle.run('aa-b2', 'ai-sales-engine', 'AI Sales Engine', 'Complete Hindi/English AI, follow-ups, campaigns & shared inbox.', JSON.stringify(['official-cloud-api', 'ai-chatbot', 'lead-generation', 'automated-followups', 'campaign-management', 'multi-agent-inbox']), 6999, 2999, 29990, 8000, 1);
  insBundle.run('aa-b3', 'full-enterprise', 'Enterprise Automation Suite', 'All 11 services including CRM, booking, orders & custom workflows.', JSON.stringify(services.map(s => s[1])), 11999, 4999, 49990, 20000, 0);
}

/**
 * Real Trial Metering Engine.
 * - Deduplicates duplicate webhook events via UNIQUE webhook_event_id.
 * - Respects configurable trial limits (7 days OR 1,000 eligible messages, whichever comes first).
 * - Automatically transitions tenant to 'trial_expired' without deleting any data.
 */
export function meterMessageEvent({ tenantId, webhookEventId, direction, messageType, aiCostUsd = 0 }) {
  const existing = db.prepare('SELECT id FROM aa_message_usage_events WHERE webhook_event_id = ?').get(webhookEventId);
  if (existing) return { duplicate: true, blocked: false };

  const tenant = db.prepare('SELECT * FROM aa_tenants WHERE id = ?').get(tenantId);
  if (!tenant) return { error: 'Tenant not found', blocked: true };

  if (tenant.status === 'suspended') {
    return { blocked: true, reason: 'Account suspended by administrator.' };
  }

  const config = db.prepare("SELECT * FROM aa_trial_config WHERE id = 'global'").get();
  const isBillable =
    (direction === 'outbound' && config.count_outbound) ||
    (direction === 'inbound' && config.count_inbound) ||
    (messageType === 'template' && config.count_template) ||
    (messageType === 'session' && config.count_session)
      ? 1
      : 0;

  // Enforce 7-day / 1,000-message trial ceiling
  if (tenant.status === 'trial') {
    const expiredByDate = tenant.trial_ends_at && Date.now() > new Date(tenant.trial_ends_at).getTime();
    const expiredByQuota = tenant.trial_messages_used >= config.max_messages;
    if (expiredByDate || expiredByQuota) {
      db.prepare("UPDATE aa_tenants SET status = 'trial_expired', updated_at = datetime('now') WHERE id = ?").run(tenantId);
      return { blocked: true, reason: expiredByDate ? 'Trial expired (7 days reached).' : `Trial limit reached (${config.max_messages} messages).` };
    }
  } else if (tenant.status === 'trial_expired') {
    return { blocked: true, reason: 'Trial has expired. Please upgrade to resume automated messaging.' };
  }

  const fundingSource = tenant.status === 'active' ? 'paid_subscription' : 'aadvik_trial';
  db.prepare(`
    INSERT INTO aa_message_usage_events (id, tenant_id, webhook_event_id, direction, message_type, is_billable, funding_source, ai_cost_usd)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(`me-${crypto.randomUUID()}`, tenantId, webhookEventId, direction, messageType, isBillable, fundingSource, aiCostUsd);

  let warning = null;
  if (tenant.status === 'trial' && isBillable) {
    const nextUsed = tenant.trial_messages_used + 1;
    let w700 = tenant.trial_warning_sent_700;
    let w900 = tenant.trial_warning_sent_900;
    let nextStatus = tenant.status;
    if (nextUsed >= config.warning_threshold_1 && !w700) {
      w700 = 1;
      warning = `Trial warning: ${nextUsed}/${config.max_messages} messages used.`;
    }
    if (nextUsed >= config.warning_threshold_2 && !w900) {
      w900 = 1;
      warning = `Urgent trial warning: ${nextUsed}/${config.max_messages} messages used.`;
    }
    if (nextUsed >= config.max_messages) {
      nextStatus = 'trial_expired';
      warning = `Trial paused: ${config.max_messages} message limit reached. Data preserved.`;
    }
    db.prepare(`
      UPDATE aa_tenants
      SET trial_messages_used = ?, trial_warning_sent_700 = ?, trial_warning_sent_900 = ?, status = ?, updated_at = datetime('now')
      WHERE id = ?
    `).run(nextUsed, w700, w900, nextStatus, tenantId);
  }

  return { duplicate: false, blocked: false, is_billable: Boolean(isBillable), warning };
}
