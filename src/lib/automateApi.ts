/**
 * Abstracted API client for Aadvik Automate (Self-Service WhatsApp Automation SaaS).
 * Uses the real Node + SQLite multi-tenant backend (/api/automate/*) locally,
 * and falls back gracefully to browser localStorage on static Vercel previews
 * where external Meta / OpenAI / Razorpay credentials & server aren't running.
 */
import { getBgiToken } from './bgiApi';

const FALLBACK_KEY = 'aadvik_automate_preview_v1';

export const DEFAULT_AUTOMATE_CATALOG = {
  services: [
    { id: 'aa-s1', slug: 'official-cloud-api', name: 'Official WhatsApp Cloud API Integration', short_description: 'Meta-verified business number onboarding & webhook setup.', setup_price: 2999, monthly_price: 999, annual_price: 9990, included_messages: 2000 },
    { id: 'aa-s2', slug: 'basic-chatbot', name: 'Basic Chatbot', short_description: 'Interactive button menus, welcome messages & instant FAQs.', setup_price: 1499, monthly_price: 499, annual_price: 4990, included_messages: 1000 },
    { id: 'aa-s3', slug: 'ai-chatbot', name: 'AI Chatbot', short_description: 'Hindi & English AI assistant trained on your business knowledge base.', setup_price: 3999, monthly_price: 1499, annual_price: 14990, included_messages: 2500 },
    { id: 'aa-s4', slug: 'lead-generation', name: 'Lead Generation', short_description: 'Capture & qualify leads from website, QR codes & ads automatically.', setup_price: 1999, monthly_price: 699, annual_price: 6990, included_messages: 1000 },
    { id: 'aa-s5', slug: 'automated-followups', name: 'Automated Follow-ups', short_description: 'Timed reminders for quotes, pending payments & visits.', setup_price: 1499, monthly_price: 599, annual_price: 5990, included_messages: 1000 },
    { id: 'aa-s6', slug: 'campaign-management', name: 'Campaign Management', short_description: 'Meta-approved template broadcasts to opted-in audiences.', setup_price: 1999, monthly_price: 799, annual_price: 7990, included_messages: 3000 },
    { id: 'aa-s7', slug: 'crm-integration', name: 'CRM Integration', short_description: 'Two-way sync with HubSpot, Zoho, Google Sheets or custom CRM.', setup_price: 3499, monthly_price: 999, annual_price: 9990, included_messages: 0 },
    { id: 'aa-s8', slug: 'multi-agent-inbox', name: 'Multi-Agent Inbox', short_description: 'Shared team inbox with agent assignment & private notes.', setup_price: 1499, monthly_price: 899, annual_price: 8990, included_messages: 0 },
    { id: 'aa-s9', slug: 'appointment-booking', name: 'Appointment Booking', short_description: 'Slot selection, instant confirmations & reschedule reminders.', setup_price: 2499, monthly_price: 699, annual_price: 6990, included_messages: 1000 },
    { id: 'aa-s10', slug: 'order-management', name: 'Order Management', short_description: 'Order status alerts, dispatch notifications & e-invoices.', setup_price: 2499, monthly_price: 799, annual_price: 7990, included_messages: 1500 },
    { id: 'aa-s11', slug: 'custom-workflows', name: 'Custom Workflow Automation', short_description: 'Tailored API webhooks, ERP triggers & approval alerts.', setup_price: 4999, monthly_price: 1499, annual_price: 14990, included_messages: 2000 },
  ],
  bundles: [
    { id: 'aa-b1', slug: 'starter-growth', name: 'Starter Growth Bundle', description: 'Best for shops, clinics & local businesses starting automation.', service_slugs: ['official-cloud-api', 'basic-chatbot', 'lead-generation'], setup_price: 3999, monthly_price: 1499, annual_price: 14990, message_limit: 3000, is_popular: 0 },
    { id: 'aa-b2', slug: 'ai-sales-engine', name: 'AI Sales Engine', description: 'Complete Hindi/English AI, follow-ups, campaigns & shared inbox.', service_slugs: ['official-cloud-api', 'ai-chatbot', 'lead-generation', 'automated-followups', 'campaign-management', 'multi-agent-inbox'], setup_price: 6999, monthly_price: 2999, annual_price: 29990, message_limit: 8000, is_popular: 1 },
    { id: 'aa-b3', slug: 'full-enterprise', name: 'Enterprise Automation Suite', description: 'All 11 services including CRM, booking, orders & custom workflows.', service_slugs: ['official-cloud-api', 'basic-chatbot', 'ai-chatbot', 'lead-generation', 'automated-followups', 'campaign-management', 'crm-integration', 'multi-agent-inbox', 'appointment-booking', 'order-management', 'custom-workflows'], setup_price: 11999, monthly_price: 4999, annual_price: 49990, message_limit: 20000, is_popular: 0 },
  ],
  trial_config: { duration_days: 7, max_messages: 1000, warning_threshold_1: 700, warning_threshold_2: 900 },
  integrations_status: { meta_cloud_api: false, openai: false, razorpay: false },
};

function readFallback() {
  try {
    const raw = localStorage.getItem(FALLBACK_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return {
    catalog: DEFAULT_AUTOMATE_CATALOG,
    tenant: {
      id: 'ten-preview',
      business_name: 'My Business',
      industry: 'Restaurant',
      phone: '',
      email: '',
      website: '',
      description: '',
      selected_services: ['official-cloud-api', 'ai-chatbot', 'lead-generation'],
      selected_bundle_slug: 'ai-sales-engine',
      onboarding_step: 1,
      onboarding_completed: 0,
      status: 'onboarding',
      trial_started_at: null,
      trial_ends_at: null,
      trial_messages_used: 0,
      trial_warning_sent_700: 0,
      trial_warning_sent_900: 0,
      billing_cycle: 'monthly',
    },
    whatsapp_connection: { connection_status: 'pending_meta_credentials', waba_id: '', phone_number_id: '', display_phone: '' },
    knowledge_base: [],
    contacts: [],
    workflows: [],
    campaigns: [],
    payments: [],
    tickets: [],
  };
}

function writeFallback(s: any) {
  try { localStorage.setItem(FALLBACK_KEY, JSON.stringify(s)); } catch {}
}

async function req<T = any>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getBgiToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  try {
    const res = await fetch(path, { ...options, headers, credentials: 'include' });
    const ct = res.headers.get('content-type') || '';
    if (res.status === 404 || (!res.ok && !ct.includes('application/json'))) {
      return fallbackHandler(path, options.method || 'GET', options.body ? JSON.parse(String(options.body)) : {}) as T;
    }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
    return data as T;
  } catch (err: any) {
    if (err.message && !err.message.includes('fetch')) throw err;
    return fallbackHandler(path, options.method || 'GET', options.body ? JSON.parse(String(options.body)) : {}) as T;
  }
}

function computeLocalQuote(catalog: any, selectedSlugs: string[], bundleSlug: string | null, cycle: string) {
  let setup = 0;
  let recurring = 0;
  let included_messages = 0;
  const items: any[] = [];
  if (bundleSlug) {
    const b = catalog.bundles.find((x: any) => x.slug === bundleSlug);
    if (b) {
      setup = b.setup_price;
      recurring = cycle === 'annual' ? b.annual_price : b.monthly_price;
      included_messages = b.message_limit;
      items.push({ name: b.name, setup, recurring });
    }
  } else {
    for (const s of catalog.services) {
      if ((selectedSlugs || []).includes(s.slug)) {
        const rec = cycle === 'annual' ? s.annual_price : s.monthly_price;
        setup += s.setup_price;
        recurring += rec;
        included_messages += s.included_messages;
        items.push({ name: s.name, setup: s.setup_price, recurring: rec });
      }
    }
  }
  const subtotal = setup + recurring;
  const gst_amount = Math.round(subtotal * 0.18);
  return { billing_cycle: cycle, items, setup_charge: setup, recurring_charge: recurring, subtotal, gst_rate: '18%', gst_amount, total_payable: subtotal + gst_amount, included_messages };
}

function fallbackHandler(path: string, method: string, body: any) {
  const s = readFallback();
  if (path === '/api/automate/public/catalog') return s.catalog;
  if (path === '/api/automate/public/quote') return computeLocalQuote(s.catalog, body.service_slugs, body.bundle_slug, body.billing_cycle || 'monthly');
  if (path === '/api/automate/auth/send-otp') return { sent: true, sandbox_mode: true, dev_otp_preview: '482910' };

  if (path === '/api/automate/dashboard') {
    const cfg = s.catalog.trial_config;
    const days = s.tenant.trial_ends_at ? Math.max(0, Math.ceil((new Date(s.tenant.trial_ends_at).getTime() - Date.now()) / 86400000)) : cfg.duration_days;
    return {
      tenant: s.tenant,
      whatsapp_connection: s.whatsapp_connection,
      trial_config: cfg,
      trial_summary: {
        days_remaining: days,
        messages_used: s.tenant.trial_messages_used,
        messages_limit: cfg.max_messages,
        messages_remaining: Math.max(0, cfg.max_messages - s.tenant.trial_messages_used),
        warning_700: s.tenant.trial_messages_used >= cfg.warning_threshold_1,
        warning_900: s.tenant.trial_messages_used >= cfg.warning_threshold_2,
        breakdown: [],
      },
      knowledge_base: s.knowledge_base,
      contacts: s.contacts,
      workflows: s.workflows,
      campaigns: s.campaigns,
      subscriptions: [],
      payments: s.payments,
      tickets: s.tickets,
      integrations_status: { meta_cloud_api: false, openai: false, razorpay: false },
    };
  }

  if (path === '/api/automate/onboarding' && method === 'PUT') {
    s.tenant = { ...s.tenant, ...body };
    if (body.waba_id !== undefined || body.display_phone !== undefined) {
      s.whatsapp_connection = { ...s.whatsapp_connection, waba_id: body.waba_id || '', phone_number_id: body.phone_number_id || '', display_phone: body.display_phone || '', connection_status: 'pending_meta_credentials' };
    }
    writeFallback(s);
    return { success: true };
  }

  if (path === '/api/automate/trial/activate') {
    s.tenant.status = 'trial';
    s.tenant.onboarding_completed = 1;
    s.tenant.trial_started_at = new Date().toISOString();
    s.tenant.trial_ends_at = new Date(Date.now() + s.catalog.trial_config.duration_days * 86400000).toISOString();
    writeFallback(s);
    return { success: true };
  }

  if (path === '/api/automate/messages/test-send') {
    const cfg = s.catalog.trial_config;
    if (s.tenant.status === 'trial_expired') return { result: { blocked: true, reason: 'Trial limit reached. Upgrade to resume.' } };
    const add = Math.min(200, Math.max(1, Number(body.count) || 1));
    s.tenant.trial_messages_used = Math.min(cfg.max_messages, s.tenant.trial_messages_used + add);
    if (s.tenant.trial_messages_used >= cfg.max_messages) s.tenant.status = 'trial_expired';
    writeFallback(s);
    return { result: { blocked: s.tenant.status === 'trial_expired', used: s.tenant.trial_messages_used } };
  }

  if (path === '/api/automate/knowledge-base' && method === 'POST') {
    s.knowledge_base.unshift({ id: `kb-${Date.now()}`, ...body });
    writeFallback(s);
    return { success: true };
  }
  if (path === '/api/automate/contacts' && method === 'POST') {
    s.contacts.unshift({ id: `ct-${Date.now()}`, ...body, opted_in: 1 });
    writeFallback(s);
    return { success: true };
  }
  if (path === '/api/automate/workflows' && method === 'POST') {
    s.workflows.unshift({ id: `wf-${Date.now()}`, ...body, is_active: 1, hit_count: 0 });
    writeFallback(s);
    return { success: true };
  }
  if (path === '/api/automate/campaigns' && method === 'POST') {
    s.campaigns.unshift({ id: `cmp-${Date.now()}`, ...body, status: 'sent_sandbox', recipient_count: s.contacts.length });
    writeFallback(s);
    return { success: true };
  }
  if (path === '/api/automate/support' && method === 'POST') {
    s.tickets.unshift({ id: `tk-${Date.now()}`, ...body, status: 'open' });
    writeFallback(s);
    return { success: true };
  }
  if (path === '/api/automate/payments/create-order') {
    const q = computeLocalQuote(s.catalog, s.tenant.selected_services, body.bundle_slug || s.tenant.selected_bundle_slug, body.billing_cycle || s.tenant.billing_cycle);
    return { order_id: `AA-ORD-${Date.now()}`, invoice_number: `AA-GST-${Math.floor(Math.random() * 9000 + 1000)}`, quote: q, mock_signature: 'preview', is_sandbox: true };
  }
  if (path === '/api/automate/payments/verify') {
    const paid = body.simulate !== 'failed';
    s.payments.unshift({ id: `pay-${Date.now()}`, order_id: body.order_id, invoice_number: `AA-GST-${Math.floor(Math.random() * 9000 + 1000)}`, total_amount: 0, status: paid ? 'paid' : 'failed', is_sandbox: 1, created_at: new Date().toISOString() });
    if (paid) s.tenant.status = 'active';
    writeFallback(s);
    return { status: paid ? 'paid' : 'failed' };
  }
  if (path === '/api/automate/account/export') return s;

  if (path === '/api/automate/admin/overview') {
    return {
      stats: { total_clients: 1, active_clients: s.tenant.status === 'active' ? 1 : 0, trial_clients: s.tenant.status === 'trial' ? 1 : 0, expired_trials: s.tenant.status === 'trial_expired' ? 1 : 0, suspended_clients: 0, total_revenue: 0, total_messages: s.tenant.trial_messages_used, ai_cost_usd: 0 },
      tenants: [{ ...s.tenant, owner_email: 'owner@business.in', owner_name: s.tenant.business_name, connection_status: s.whatsapp_connection.connection_status }],
      services: s.catalog.services,
      bundles: s.catalog.bundles,
      trial_config: s.catalog.trial_config,
      payments: s.payments,
      tickets: s.tickets,
      auditLogs: [],
    };
  }
  if (path === '/api/automate/admin/trial-config' && method === 'PUT') {
    s.catalog.trial_config = { ...s.catalog.trial_config, ...body };
    writeFallback(s);
    return { success: true };
  }
  const svcM = path.match(/^\/api\/automate\/admin\/services\/([^/]+)$/);
  if (svcM && method === 'PUT') {
    s.catalog.services = s.catalog.services.map((x: any) => (x.id === svcM[1] ? { ...x, ...body } : x));
    writeFallback(s);
    return { success: true };
  }
  return { success: true };
}

export const automateApi = {
  getCatalog: () => req('/api/automate/public/catalog'),
  getQuote: (payload: { service_slugs?: string[]; bundle_slug?: string | null; billing_cycle: 'monthly' | 'annual' }) =>
    req('/api/automate/public/quote', { method: 'POST', body: JSON.stringify(payload) }),
  sendOtp: (target: string, channel: 'email' | 'mobile') =>
    req('/api/automate/auth/send-otp', { method: 'POST', body: JSON.stringify({ target, channel }) }),
  getDashboard: () => req('/api/automate/dashboard'),
  saveOnboarding: (payload: any) => req('/api/automate/onboarding', { method: 'PUT', body: JSON.stringify(payload) }),
  activateTrial: () => req('/api/automate/trial/activate', { method: 'POST' }),
  sendTestMessages: (count: number, message_type = 'session') =>
    req('/api/automate/messages/test-send', { method: 'POST', body: JSON.stringify({ count, message_type }) }),
  addKnowledgeBase: (payload: any) => req('/api/automate/knowledge-base', { method: 'POST', body: JSON.stringify(payload) }),
  addContact: (payload: any) => req('/api/automate/contacts', { method: 'POST', body: JSON.stringify(payload) }),
  addWorkflow: (payload: any) => req('/api/automate/workflows', { method: 'POST', body: JSON.stringify(payload) }),
  launchCampaign: (payload: any) => req('/api/automate/campaigns', { method: 'POST', body: JSON.stringify(payload) }),
  createTicket: (payload: any) => req('/api/automate/support', { method: 'POST', body: JSON.stringify(payload) }),
  createOrder: (payload: any) => req('/api/automate/payments/create-order', { method: 'POST', body: JSON.stringify(payload) }),
  verifyPayment: (payload: any) => req('/api/automate/payments/verify', { method: 'POST', body: JSON.stringify(payload) }),
  exportAccount: () => req('/api/automate/account/export'),
  getAdminOverview: () => req('/api/automate/admin/overview'),
  updateTrialConfig: (payload: any) => req('/api/automate/admin/trial-config', { method: 'PUT', body: JSON.stringify(payload) }),
  updateServicePricing: (id: string, payload: any) =>
    req(`/api/automate/admin/services/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(payload) }),
  updateTenantStatus: (id: string, status: string) =>
    req(`/api/automate/admin/tenants/${encodeURIComponent(id)}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
};
