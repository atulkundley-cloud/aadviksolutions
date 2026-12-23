import crypto from 'node:crypto';
import { db, logAudit } from './db.mjs';
import {
  publishWebsiteSnapshot,
  validateSubdomain,
  normalizeSubdomain,
} from './websiteBuilderDb.mjs';

const WEBHOOK_SECRET = process.env.BGI_WEBHOOK_SECRET || 'local_dev_mock_webhook_secret_change_in_prod';

function safeParse(str, fallback = {}) {
  try { return JSON.parse(str); } catch { return fallback; }
}

function hydrateWebsite(row) {
  if (!row) return null;
  return {
    ...row,
    draft_content: safeParse(row.draft_content_json, {}),
    design: safeParse(row.design_json, {}),
    social: safeParse(row.social_json, {}),
  };
}

export async function handleWebsiteBuilderRoutes({ pathname, method, user, readBody, sendJson, res, url, req }) {
  // -------------------------------------------------------------------------
  // PUBLIC ROUTES
  // -------------------------------------------------------------------------
  if (pathname === '/api/wb/public/catalog' && method === 'GET') {
    const templates = db.prepare('SELECT * FROM wb_templates WHERE is_active = 1 ORDER BY sort_order ASC').all().map((t) => ({
      ...t,
      sections: safeParse(t.sections_json, []),
    }));
    const plans = db.prepare('SELECT * FROM wb_plans WHERE is_active = 1 ORDER BY sort_order ASC').all().map((p) => ({
      ...p,
      features: safeParse(p.features_json, []),
    }));
    return sendJson(res, 200, { templates, plans });
  }

  if (pathname === '/api/wb/public/check-subdomain' && method === 'GET') {
    const raw = url.searchParams.get('subdomain') || '';
    const excludeId = url.searchParams.get('website_id') || '';
    const v = validateSubdomain(raw);
    if (!v.valid) return sendJson(res, 200, { available: false, subdomain: v.subdomain, reason: v.error });
    const existing = excludeId
      ? db.prepare('SELECT website_id FROM wb_website_domains WHERE subdomain = ? AND website_id != ?').get(v.subdomain, excludeId)
      : db.prepare('SELECT website_id FROM wb_website_domains WHERE subdomain = ?').get(v.subdomain);
    if (existing) return sendJson(res, 200, { available: false, subdomain: v.subdomain, reason: 'This subdomain is already taken.' });
    return sendJson(res, 200, { available: true, subdomain: v.subdomain, full_domain: `${v.subdomain}.aadvik.solutions` });
  }

  // Tenant resolution endpoint for published websites (businessname.aadvik.solutions or /site/:subdomain)
  const siteMatch = pathname.match(/^\/api\/wb\/public\/site\/([^/]+)$/);
  if (siteMatch && method === 'GET') {
    const sub = normalizeSubdomain(decodeURIComponent(siteMatch[1]));
    const domainRow = db.prepare('SELECT * FROM wb_website_domains WHERE subdomain = ?').get(sub);
    if (!domainRow) return sendJson(res, 404, { status: 'not_found', error: 'Website not found.' });

    const site = db.prepare('SELECT * FROM wb_websites WHERE id = ? AND is_deleted = 0').get(domainRow.website_id);
    if (!site) return sendJson(res, 404, { status: 'not_found', error: 'Website not found.' });
    if (site.status === 'suspended') return sendJson(res, 403, { status: 'suspended', error: 'This website is currently suspended.' });
    if (site.status === 'expired') return sendJson(res, 402, { status: 'expired', error: 'This website subscription has expired.' });
    if (site.status !== 'published' || !site.published_version_id) {
      return sendJson(res, 404, { status: 'unpublished', error: 'This website is not published yet.' });
    }

    const ver = db.prepare('SELECT snapshot_json FROM wb_website_published_versions WHERE id = ?').get(site.published_version_id);
    if (!ver) return sendJson(res, 404, { status: 'unpublished', error: 'Published snapshot unavailable.' });

    db.prepare('UPDATE wb_websites SET visits_count = visits_count + 1 WHERE id = ?').run(site.id);
    const tpl = db.prepare('SELECT * FROM wb_templates WHERE id = ?').get(site.template_id);
    return sendJson(res, 200, {
      status: 'published',
      snapshot: safeParse(ver.snapshot_json, {}),
      template: tpl ? { ...tpl, sections: safeParse(tpl.sections_json, []) } : null,
    });
  }

  // -------------------------------------------------------------------------
  // AUTH REQUIRED BELOW
  // -------------------------------------------------------------------------
  if (!user) return sendJson(res, 401, { error: 'Please sign in to save or publish your website.' });

  // Customer My Account snapshot
  if (pathname === '/api/wb/my-account' && method === 'GET') {
    const websites = db.prepare('SELECT * FROM wb_websites WHERE owner_id = ? AND is_deleted = 0 ORDER BY updated_at DESC').all(user.id).map(hydrateWebsite);
    const domains = db.prepare('SELECT * FROM wb_website_domains WHERE owner_id = ?').all(user.id);
    const subscriptions = db.prepare('SELECT * FROM wb_subscriptions WHERE owner_id = ? ORDER BY created_at DESC').all(user.id);
    const payments = db.prepare('SELECT * FROM wb_payments WHERE owner_id = ? ORDER BY created_at DESC').all(user.id);
    return sendJson(res, 200, { websites, domains, subscriptions, payments });
  }

  // Create new draft website
  if (pathname === '/api/wb/websites' && method === 'POST') {
    const b = await readBody(req);
    const tpl = db.prepare('SELECT * FROM wb_templates WHERE id = ? OR slug = ?').get(b.template_id || 'tpl-01', b.template_id || 'ember-bistro');
    if (!tpl) return sendJson(res, 400, { error: 'Invalid template selected.' });

    const id = `wb-${crypto.randomUUID().slice(0, 8)}`;
    const bizName = String(b.business_name || 'My New Business').trim();
    const candidateSub = normalizeSubdomain(b.subdomain || bizName);

    db.prepare(`
      INSERT INTO wb_websites (id, owner_id, template_id, template_version, business_name, category, subdomain, status, draft_content_json, design_json, social_json)
      VALUES (?, ?, ?, ?, ?, ?, ?, 'draft', ?, ?, ?)
    `).run(
      id,
      user.id,
      tpl.id,
      tpl.version,
      bizName,
      String(b.category || tpl.category),
      candidateSub || null,
      JSON.stringify(b.draft_content || {}),
      JSON.stringify(b.design || { primary: tpl.default_primary, secondary: tpl.default_secondary, font: tpl.default_font, visibleSections: safeParse(tpl.sections_json, []) }),
      JSON.stringify(b.social || {})
    );

    const created = db.prepare('SELECT * FROM wb_websites WHERE id = ?').get(id);
    return sendJson(res, 201, { website: hydrateWebsite(created) });
  }

  // Read / Update / Delete a specific website (STRICT owner isolation!)
  const siteIdMatch = pathname.match(/^\/api\/wb\/websites\/([^/]+)$/);
  if (siteIdMatch) {
    const id = decodeURIComponent(siteIdMatch[1]);
    const site = db.prepare('SELECT * FROM wb_websites WHERE id = ? AND is_deleted = 0').get(id);
    if (!site) return sendJson(res, 404, { error: 'Website not found.' });
    if (site.owner_id !== user.id && user.role !== 'admin') {
      return sendJson(res, 403, { error: 'You do not have permission to access this website.' });
    }

    if (method === 'GET') return sendJson(res, 200, { website: hydrateWebsite(site) });

    if (method === 'PUT') {
      const b = await readBody(req);
      // Editing draft NEVER destroys site.published_version_id!
      db.prepare(`
        UPDATE wb_websites
        SET template_id = ?, business_name = ?, category = ?, subdomain = ?,
            draft_content_json = ?, design_json = ?, social_json = ?, updated_at = datetime('now')
        WHERE id = ?
      `).run(
        b.template_id || site.template_id,
        String(b.business_name || site.business_name).trim(),
        String(b.category || site.category),
        b.subdomain ? normalizeSubdomain(b.subdomain) : site.subdomain,
        JSON.stringify(b.draft_content ?? safeParse(site.draft_content_json, {})),
        JSON.stringify(b.design ?? safeParse(site.design_json, {})),
        JSON.stringify(b.social ?? safeParse(site.social_json, {})),
        id
      );
      return sendJson(res, 200, { website: hydrateWebsite(db.prepare('SELECT * FROM wb_websites WHERE id = ?').get(id)) });
    }

    if (method === 'DELETE') {
      db.prepare("UPDATE wb_websites SET is_deleted = 1, status = 'unpublished', updated_at = datetime('now') WHERE id = ?").run(id);
      return sendJson(res, 200, { success: true });
    }
  }

  // Publish website (creates immutable versioned snapshot + domain mapping)
  const pubMatch = pathname.match(/^\/api\/wb\/websites\/([^/]+)\/publish$/);
  if (pubMatch && method === 'POST') {
    const id = decodeURIComponent(pubMatch[1]);
    const site = db.prepare('SELECT * FROM wb_websites WHERE id = ? AND is_deleted = 0').get(id);
    if (!site) return sendJson(res, 404, { error: 'Website not found.' });
    if (site.owner_id !== user.id && user.role !== 'admin') {
      return sendJson(res, 403, { error: 'Access denied.' });
    }

    const b = await readBody(req);
    // Require active subscription (admin bypasses for QA)
    if (user.role !== 'admin') {
      const activeSub = db.prepare("SELECT * FROM wb_subscriptions WHERE owner_id = ? AND status = 'active' LIMIT 1").get(user.id);
      if (!activeSub) {
        db.prepare("UPDATE wb_websites SET status = 'pending_payment' WHERE id = ? AND status != 'published'").run(id);
        return sendJson(res, 402, { error: 'Active subscription required to publish. Choose a plan first.' });
      }
    }

    const resPub = publishWebsiteSnapshot(id, user.id, b.subdomain);
    if (resPub.error) return sendJson(res, resPub.status || 400, { error: resPub.error });
    return sendJson(res, 200, resPub);
  }

  // Subscription Order & Verification (Razorpay-ready sandbox)
  if (pathname === '/api/wb/payments/create-order' && method === 'POST') {
    const b = await readBody(req);
    const plan = db.prepare('SELECT * FROM wb_plans WHERE id = ? OR slug = ?').get(b.plan_id, b.plan_id);
    if (!plan) return sendJson(res, 404, { error: 'Plan not found.' });

    const subId = `wbs-${crypto.randomUUID().slice(0, 8)}`;
    const orderId = `WB-ORD-${Date.now()}`;
    const receipt = `WB-REC-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 9000 + 1000))}`;
    db.prepare('INSERT INTO wb_subscriptions (id, owner_id, plan_id, plan_name, website_limit, amount, status) VALUES (?, ?, ?, ?, ?, ?, ?)')
      .run(subId, user.id, plan.id, plan.name, plan.website_limit, plan.price, 'pending');
    db.prepare('INSERT INTO wb_payments (id, owner_id, subscription_id, order_id, receipt_number, amount, status, is_sandbox) VALUES (?, ?, ?, ?, ?, ?, ?, 1)')
      .run(`wbpay-${crypto.randomUUID().slice(0, 8)}`, user.id, subId, orderId, receipt, plan.price, 'created');
    const sig = crypto.createHmac('sha256', WEBHOOK_SECRET).update(`${orderId}|${plan.price}`).digest('hex');
    return sendJson(res, 201, { order_id: orderId, receipt_number: receipt, amount: plan.price, plan_name: plan.name, mock_signature: sig, is_sandbox: true });
  }

  if (pathname === '/api/wb/payments/verify' && method === 'POST') {
    const b = await readBody(req);
    const pay = db.prepare('SELECT * FROM wb_payments WHERE order_id = ? AND owner_id = ?').get(b.order_id, user.id);
    if (!pay) return sendJson(res, 404, { error: 'Order not found.' });
    if (b.simulate === 'failed') {
      db.prepare("UPDATE wb_payments SET status = 'failed' WHERE id = ?").run(pay.id);
      return sendJson(res, 200, { status: 'failed' });
    }
    const expected = crypto.createHmac('sha256', WEBHOOK_SECRET).update(`${pay.order_id}|${pay.amount}`).digest('hex');
    if (b.mock_signature !== expected) return sendJson(res, 400, { error: 'Invalid payment signature.' });
    if (pay.status === 'paid') return sendJson(res, 200, { status: 'paid', already_processed: true });

    const sub = db.prepare('SELECT * FROM wb_subscriptions WHERE id = ?').get(pay.subscription_id);
    const plan = sub ? db.prepare('SELECT duration_days FROM wb_plans WHERE id = ?').get(sub.plan_id) : null;
    const expires = new Date(Date.now() + ((plan?.duration_days || 365) * 86400000)).toISOString();

    db.prepare("UPDATE wb_payments SET status = 'paid', payment_id = ? WHERE id = ?").run(`MOCK-WB-${Date.now()}`, pay.id);
    db.prepare("UPDATE wb_subscriptions SET status = 'active', starts_at = datetime('now'), expires_at = ? WHERE id = ?").run(expires, pay.subscription_id);
    return sendJson(res, 200, { status: 'paid', receipt_number: pay.receipt_number, expires_at: expires });
  }

  // -------------------------------------------------------------------------
  // SUPER ADMIN ROUTES
  // -------------------------------------------------------------------------
  if (pathname.startsWith('/api/wb/admin/')) {
    if (user.role !== 'admin') return sendJson(res, 403, { error: 'Admin privileges required.' });

    if (pathname === '/api/wb/admin/overview' && method === 'GET') {
      const websites = db.prepare(`
        SELECT w.*, u.email as owner_email, u.full_name as owner_name, t.name as template_name
        FROM wb_websites w
        JOIN users u ON u.id = w.owner_id
        LEFT JOIN wb_templates t ON t.id = w.template_id
        WHERE w.is_deleted = 0
        ORDER BY w.updated_at DESC
      `).all();
      const templates = db.prepare('SELECT * FROM wb_templates ORDER BY sort_order ASC').all();
      const plans = db.prepare('SELECT * FROM wb_plans ORDER BY sort_order ASC').all();
      const payments = db.prepare('SELECT p.*, u.email as owner_email FROM wb_payments p JOIN users u ON u.id = p.owner_id ORDER BY p.created_at DESC').all();
      const logs = db.prepare('SELECT * FROM wb_publish_logs ORDER BY created_at DESC LIMIT 30').all();
      const stats = {
        total_customers: db.prepare("SELECT COUNT(*) as c FROM users WHERE role = 'customer'").get().c,
        total_websites: websites.length,
        published_websites: websites.filter((w) => w.status === 'published').length,
        draft_websites: websites.filter((w) => w.status === 'draft').length,
        active_subscriptions: db.prepare("SELECT COUNT(*) as c FROM wb_subscriptions WHERE status = 'active'").get().c,
        total_revenue: db.prepare("SELECT COALESCE(SUM(amount), 0) as s FROM wb_payments WHERE status = 'paid'").get().s,
      };
      return sendJson(res, 200, { stats, websites, templates, plans, payments, logs });
    }

    const adminSiteStatus = pathname.match(/^\/api\/wb\/admin\/websites\/([^/]+)\/status$/);
    if (adminSiteStatus && method === 'PATCH') {
      const b = await readBody(req);
      if (!['published', 'unpublished', 'suspended', 'draft', 'expired'].includes(b.status)) {
        return sendJson(res, 400, { error: 'Invalid status.' });
      }
      const id = decodeURIComponent(adminSiteStatus[1]);
      db.prepare("UPDATE wb_websites SET status = ?, updated_at = datetime('now') WHERE id = ?").run(b.status, id);
      logAudit(user, 'wb_admin_status_change', 'wb_websites', id, { status: b.status });
      return sendJson(res, 200, { success: true });
    }

    const adminPlan = pathname.match(/^\/api\/wb\/admin\/plans\/([^/]+)$/);
    if (adminPlan && method === 'PUT') {
      const b = await readBody(req);
      db.prepare('UPDATE wb_plans SET price = ?, website_limit = ?, duration_days = ? WHERE id = ?')
        .run(Number(b.price) || 0, Number(b.website_limit) || 1, Number(b.duration_days) || 365, decodeURIComponent(adminPlan[1]));
      logAudit(user, 'wb_update_plan', 'wb_plans', adminPlan[1], b);
      return sendJson(res, 200, { success: true });
    }

    const adminTpl = pathname.match(/^\/api\/wb\/admin\/templates\/([^/]+)$/);
    if (adminTpl && method === 'PATCH') {
      const b = await readBody(req);
      db.prepare('UPDATE wb_templates SET is_active = ? WHERE id = ?').run(b.is_active ? 1 : 0, decodeURIComponent(adminTpl[1]));
      return sendJson(res, 200, { success: true });
    }
  }

  return null;
}
