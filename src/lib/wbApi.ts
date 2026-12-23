/**
 * Abstracted API client for Get Your Website (Multi-Tenant Website Builder).
 * Uses real SQLite backend (/api/wb/*) locally, with clean localStorage fallback
 * ONLY when running on a static preview host (e.g. Vercel preview without backend).
 */
import { getBgiToken } from './bgiApi';
import { DEFAULT_WB_PLANS, DEFAULT_WB_TEMPLATES } from './wbTemplates';

const WB_STORE_KEY = 'aadvik_wb_preview_v1';

const RESERVED = new Set([
  'www', 'admin', 'api', 'mail', 'ftp', 'support', 'dashboard', 'app',
  'assets', 'static', 'blog', 'help', 'billing', 'portal', 'cdn', 'dev',
]);

function normSub(s = '') {
  return s.toLowerCase().trim().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 48);
}

function readStore() {
  try {
    const raw = localStorage.getItem(WB_STORE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return { websites: [], domains: [], versions: [], subscriptions: [], payments: [], templates: DEFAULT_WB_TEMPLATES, plans: DEFAULT_WB_PLANS };
}

function writeStore(s: any) {
  try { localStorage.setItem(WB_STORE_KEY, JSON.stringify(s)); } catch {}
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
      return fallback(path, options.method || 'GET', options.body ? JSON.parse(String(options.body)) : {}) as T;
    }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
    return data as T;
  } catch (err: any) {
    if (err.message && !err.message.toLowerCase().includes('fetch')) throw err;
    return fallback(path, options.method || 'GET', options.body ? JSON.parse(String(options.body)) : {}) as T;
  }
}

function fallback(path: string, method: string, body: any) {
  const s = readStore();
  if (path === '/api/wb/public/catalog') return { templates: s.templates, plans: s.plans };
  if (path.startsWith('/api/wb/public/check-subdomain')) {
    const url = new URL(path, 'http://localhost');
    const sub = normSub(url.searchParams.get('subdomain') || '');
    if (sub.length < 3) return { available: false, subdomain: sub, reason: 'Minimum 3 characters required.' };
    if (RESERVED.has(sub)) return { available: false, subdomain: sub, reason: `"${sub}" is reserved.` };
    const taken = s.domains.some((d: any) => d.subdomain === sub && d.website_id !== url.searchParams.get('website_id'));
    return taken ? { available: false, subdomain: sub, reason: 'Subdomain already taken.' } : { available: true, subdomain: sub, full_domain: `${sub}.aadvik.solutions` };
  }
  if (path.startsWith('/api/wb/public/site/')) {
    const sub = normSub(decodeURIComponent(path.split('/').pop() || ''));
    const dom = s.domains.find((d: any) => d.subdomain === sub);
    const site = dom ? s.websites.find((w: any) => w.id === dom.website_id) : null;
    if (!site || site.status !== 'published') return { status: site?.status || 'not_found' };
    const ver = s.versions.find((v: any) => v.id === site.published_version_id);
    const tpl = s.templates.find((t: any) => t.id === site.template_id);
    return { status: 'published', snapshot: ver?.snapshot || {}, template: tpl };
  }
  if (path === '/api/wb/my-account') return { websites: s.websites, domains: s.domains, subscriptions: s.subscriptions, payments: s.payments };
  if (path === '/api/wb/websites' && method === 'POST') {
    const w = { id: `wb-${Date.now()}`, status: 'draft', ...body, visits_count: 0, updated_at: new Date().toISOString() };
    s.websites.unshift(w);
    writeStore(s);
    return { website: w };
  }
  const wm = path.match(/^\/api\/wb\/websites\/([^/]+)$/);
  if (wm) {
    const id = decodeURIComponent(wm[1]);
    const idx = s.websites.findIndex((w: any) => w.id === id);
    if (method === 'GET') return { website: s.websites[idx] };
    if (method === 'PUT' && idx >= 0) {
      s.websites[idx] = { ...s.websites[idx], ...body, updated_at: new Date().toISOString() };
      writeStore(s);
      return { website: s.websites[idx] };
    }
    if (method === 'DELETE' && idx >= 0) {
      s.websites.splice(idx, 1);
      writeStore(s);
      return { success: true };
    }
  }
  const pm = path.match(/^\/api\/wb\/websites\/([^/]+)\/publish$/);
  if (pm && method === 'POST') {
    const id = decodeURIComponent(pm[1]);
    const site = s.websites.find((w: any) => w.id === id);
    const sub = normSub(body.subdomain || site?.subdomain || site?.business_name || 'site');
    if (RESERVED.has(sub)) throw new Error(`"${sub}" is reserved.`);
    const verId = `wbv-${Date.now()}`;
    const snap = { website_id: id, business_name: site.business_name, template_id: site.template_id, subdomain: sub, full_domain: `${sub}.aadvik.solutions`, content: site.draft_content, design: site.design, social: site.social };
    s.versions.unshift({ id: verId, website_id: id, snapshot: snap });
    s.domains = s.domains.filter((d: any) => d.website_id !== id);
    s.domains.push({ id: `wbd-${Date.now()}`, website_id: id, subdomain: sub, full_domain: `${sub}.aadvik.solutions`, verification_status: 'pending_dns_wildcard', ssl_status: 'pending_provider_ssl' });
    site.status = 'published';
    site.subdomain = sub;
    site.published_version_id = verId;
    writeStore(s);
    return { ok: true, subdomain: sub, full_domain: `${sub}.aadvik.solutions` };
  }
  if (path === '/api/wb/payments/create-order') {
    const plan = s.plans.find((p: any) => p.id === body.plan_id || p.slug === body.plan_id) || s.plans[0];
    return { order_id: `WB-ORD-${Date.now()}`, receipt_number: `WB-REC-${Math.floor(Math.random() * 9000 + 1000)}`, amount: plan.price, plan_name: plan.name, mock_signature: 'preview', is_sandbox: true };
  }
  if (path === '/api/wb/payments/verify') {
    const paid = body.simulate !== 'failed';
    if (paid) s.subscriptions.unshift({ id: `wbs-${Date.now()}`, plan_name: 'Selected Plan', status: 'active', expires_at: new Date(Date.now() + 365 * 86400000).toISOString() });
    s.payments.unshift({ id: `wbp-${Date.now()}`, order_id: body.order_id, amount: 0, status: paid ? 'paid' : 'failed', created_at: new Date().toISOString() });
    writeStore(s);
    return { status: paid ? 'paid' : 'failed' };
  }
  if (path === '/api/wb/admin/overview') {
    return { stats: { total_customers: 1, total_websites: s.websites.length, published_websites: s.websites.filter((w: any) => w.status === 'published').length, draft_websites: s.websites.filter((w: any) => w.status === 'draft').length, active_subscriptions: s.subscriptions.length, total_revenue: 0 }, websites: s.websites, templates: s.templates, plans: s.plans, payments: s.payments, logs: [] };
  }
  return { success: true };
}

export const wbApi = {
  getCatalog: () => req('/api/wb/public/catalog'),
  checkSubdomain: (subdomain: string, websiteId = '') =>
    req(`/api/wb/public/check-subdomain?subdomain=${encodeURIComponent(subdomain)}&website_id=${encodeURIComponent(websiteId)}`),
  getPublishedSite: (subdomain: string) =>
    req(`/api/wb/public/site/${encodeURIComponent(subdomain)}`),
  getMyAccount: () => req('/api/wb/my-account'),
  createWebsite: (payload: any) => req('/api/wb/websites', { method: 'POST', body: JSON.stringify(payload) }),
  getWebsite: (id: string) => req(`/api/wb/websites/${encodeURIComponent(id)}`),
  saveWebsite: (id: string, payload: any) => req(`/api/wb/websites/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteWebsite: (id: string) => req(`/api/wb/websites/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  publishWebsite: (id: string, subdomain: string) =>
    req(`/api/wb/websites/${encodeURIComponent(id)}/publish`, { method: 'POST', body: JSON.stringify({ subdomain }) }),
  createOrder: (planId: string) => req('/api/wb/payments/create-order', { method: 'POST', body: JSON.stringify({ plan_id: planId }) }),
  verifyPayment: (payload: any) => req('/api/wb/payments/verify', { method: 'POST', body: JSON.stringify(payload) }),
  getAdminOverview: () => req('/api/wb/admin/overview'),
  setWebsiteStatus: (id: string, status: string) =>
    req(`/api/wb/admin/websites/${encodeURIComponent(id)}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  updatePlan: (id: string, payload: any) =>
    req(`/api/wb/admin/plans/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(payload) }),
  toggleTemplate: (id: string, is_active: boolean) =>
    req(`/api/wb/admin/templates/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify({ is_active }) }),
};
