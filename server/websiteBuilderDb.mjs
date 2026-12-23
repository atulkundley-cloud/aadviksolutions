import crypto from 'node:crypto';
import { db } from './db.mjs';

export const RESERVED_SUBDOMAINS = new Set([
  'www', 'admin', 'api', 'mail', 'ftp', 'support', 'dashboard', 'app',
  'assets', 'static', 'blog', 'help', 'billing', 'portal', 'cdn', 'dev',
  'staging', 'test', 'localhost', 'root', 'aadvik', 'automate', 'consulting',
  'my-account', 'login', 'register', 'auth', 'status', 'docs', 'media',
]);

export function normalizeSubdomain(raw = '') {
  return String(raw)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
}

export function validateSubdomain(raw) {
  const sub = normalizeSubdomain(raw);
  if (sub.length < 3) return { valid: false, subdomain: sub, error: 'Subdomain must be at least 3 characters.' };
  if (!/^[a-z0-9][a-z0-9-]*[a-z0-9]$/.test(sub)) {
    return { valid: false, subdomain: sub, error: 'Use only lowercase letters, numbers, and hyphens.' };
  }
  if (RESERVED_SUBDOMAINS.has(sub)) {
    return { valid: false, subdomain: sub, error: `"${sub}" is a reserved system subdomain.` };
  }
  return { valid: true, subdomain: sub };
}

export function initWebsiteBuilderSchema() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS wb_templates (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      layout_variant TEXT NOT NULL,
      description TEXT NOT NULL,
      thumbnail_url TEXT DEFAULT '',
      default_primary TEXT NOT NULL DEFAULT '#FF6B00',
      default_secondary TEXT NOT NULL DEFAULT '#0F172A',
      default_font TEXT NOT NULL DEFAULT 'modern',
      sections_json TEXT NOT NULL DEFAULT '[]',
      version TEXT NOT NULL DEFAULT '1.0',
      is_active INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS wb_plans (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      price REAL NOT NULL,
      duration_days INTEGER NOT NULL DEFAULT 365,
      billing_label TEXT NOT NULL DEFAULT 'year',
      website_limit INTEGER NOT NULL DEFAULT 1,
      storage_mb INTEGER NOT NULL DEFAULT 100,
      trial_days INTEGER NOT NULL DEFAULT 0,
      features_json TEXT NOT NULL DEFAULT '[]',
      is_popular INTEGER NOT NULL DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS wb_websites (
      id TEXT PRIMARY KEY,
      owner_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      template_id TEXT NOT NULL REFERENCES wb_templates(id),
      template_version TEXT NOT NULL DEFAULT '1.0',
      business_name TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'Business & Corporate',
      subdomain TEXT,
      status TEXT NOT NULL DEFAULT 'draft' CHECK(status IN ('draft', 'preview', 'pending_payment', 'published', 'unpublished', 'suspended', 'expired')),
      draft_content_json TEXT NOT NULL DEFAULT '{}',
      design_json TEXT NOT NULL DEFAULT '{}',
      social_json TEXT NOT NULL DEFAULT '{}',
      published_version_id TEXT,
      visits_count INTEGER NOT NULL DEFAULT 0,
      is_deleted INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS wb_website_domains (
      id TEXT PRIMARY KEY,
      website_id TEXT NOT NULL UNIQUE REFERENCES wb_websites(id) ON DELETE CASCADE,
      owner_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      subdomain TEXT NOT NULL UNIQUE,
      full_domain TEXT NOT NULL UNIQUE,
      verification_status TEXT NOT NULL DEFAULT 'pending_dns_wildcard',
      ssl_status TEXT NOT NULL DEFAULT 'pending_provider_ssl',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS wb_website_published_versions (
      id TEXT PRIMARY KEY,
      website_id TEXT NOT NULL REFERENCES wb_websites(id) ON DELETE CASCADE,
      version_number INTEGER NOT NULL,
      template_id TEXT NOT NULL,
      snapshot_json TEXT NOT NULL,
      published_by TEXT REFERENCES users(id),
      published_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS wb_subscriptions (
      id TEXT PRIMARY KEY,
      owner_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      plan_id TEXT NOT NULL REFERENCES wb_plans(id),
      plan_name TEXT NOT NULL,
      website_limit INTEGER NOT NULL DEFAULT 1,
      amount REAL NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending', 'active', 'expired', 'cancelled')),
      starts_at TEXT,
      expires_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS wb_payments (
      id TEXT PRIMARY KEY,
      owner_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      subscription_id TEXT REFERENCES wb_subscriptions(id),
      order_id TEXT NOT NULL UNIQUE,
      payment_id TEXT,
      receipt_number TEXT NOT NULL UNIQUE,
      amount REAL NOT NULL,
      currency TEXT NOT NULL DEFAULT 'INR',
      status TEXT NOT NULL DEFAULT 'created' CHECK(status IN ('created', 'paid', 'failed', 'refunded')),
      is_sandbox INTEGER NOT NULL DEFAULT 1,
      webhook_event_id TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS wb_publish_logs (
      id TEXT PRIMARY KEY,
      website_id TEXT NOT NULL REFERENCES wb_websites(id) ON DELETE CASCADE,
      actor_id TEXT REFERENCES users(id),
      action TEXT NOT NULL,
      subdomain TEXT DEFAULT '',
      details TEXT DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_wb_websites_owner ON wb_websites(owner_id);
    CREATE INDEX IF NOT EXISTS idx_wb_domains_sub ON wb_website_domains(subdomain);
    CREATE INDEX IF NOT EXISTS idx_wb_versions_site ON wb_website_published_versions(website_id);
    CREATE INDEX IF NOT EXISTS idx_wb_subs_owner ON wb_subscriptions(owner_id);
  `);

  seedWebsiteBuilderIfEmpty();
}

function seedWebsiteBuilderIfEmpty() {
  const planCount = db.prepare('SELECT COUNT(*) as c FROM wb_plans').get().c;
  if (planCount === 0) {
    const insPlan = db.prepare(`
      INSERT INTO wb_plans (id, slug, name, price, duration_days, billing_label, website_limit, storage_mb, trial_days, features_json, is_popular, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insPlan.run('wbp-starter', 'starter', 'Starter', 999, 365, 'year', 1, 100, 0, JSON.stringify(['1 Published Website', 'businessname.aadvik.solutions', 'Core Business Sections', 'Mobile Responsive Design', 'Contact & WhatsApp Button']), 0, 1);
    insPlan.run('wbp-business', 'business', 'Business', 1999, 365, 'year', 2, 500, 0, JSON.stringify(['Up to 2 Published Websites', 'All 12 Industry Templates', 'Gallery, Testimonials & FAQs', 'SEO Meta & Sitemap Support', 'Priority Email Support']), 1, 2);
    insPlan.run('wbp-pro', 'professional', 'Professional', 3999, 365, 'year', 5, 2000, 0, JSON.stringify(['Up to 5 Published Websites', 'All Premium & Future Templates', 'Custom Design Themes & Fonts', 'Draft vs Live Versioning', 'Dedicated Onboarding Support']), 0, 3);
  }

  const tplCount = db.prepare('SELECT COUNT(*) as c FROM wb_templates').get().c;
  if (tplCount === 0) {
    const insTpl = db.prepare(`
      INSERT INTO wb_templates (id, slug, name, category, layout_variant, description, default_primary, default_secondary, default_font, sections_json, version, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '1.0', ?)
    `);
    const baseSections = ['hero', 'about', 'services', 'gallery', 'testimonials', 'faq', 'contact'];
    const templates = [
      ['tpl-01', 'ember-bistro', 'Ember Bistro', 'Restaurant & Cafe', 'editorial-warm', 'Warm editorial layout crafted for cafes, fine dining, and cloud kitchens.', '#C2410C', '#1C1917', 'serif', baseSections, 1],
      ['tpl-02', 'artisan-roast', 'Artisan Roast', 'Restaurant & Cafe', 'split-minimal', 'Modern split-screen layout with menu spotlight and quick reservation CTA.', '#0F766E', '#111827', 'modern', ['hero', 'about', 'services', 'pricing', 'gallery', 'contact'], 2],
      ['tpl-03', 'apex-corporate', 'Apex Corporate', 'Business & Corporate', 'corporate-ledger', 'Structured enterprise layout with metrics strip and executive authority.', '#1D4ED8', '#0F172A', 'modern', ['hero', 'stats', 'about', 'services', 'testimonials', 'faq', 'contact'], 3],
      ['tpl-04', 'vertex-advisory', 'Vertex Advisory', 'Business & Corporate', 'bold-typographic', 'High-contrast consulting & CA firm layout focused on clarity and trust.', '#FF6B00', '#0F172A', 'display', baseSections, 4],
      ['tpl-05', 'horizon-voyages', 'Horizon Voyages', 'Travel & Tourism', 'panoramic-journal', 'Full-bleed visual storytelling template for tour operators and agencies.', '#0284C7', '#0C4A6E', 'modern', ['hero', 'about', 'services', 'pricing', 'gallery', 'testimonials', 'contact'], 5],
      ['tpl-06', 'skyline-estates', 'Skyline Estates', 'Real Estate', 'architectural-grid', 'Clean architectural grid highlighting properties, floor plans, and site visits.', '#B45309', '#18181B', 'serif', ['hero', 'stats', 'about', 'services', 'gallery', 'contact'], 6],
      ['tpl-07', 'ironclad-build', 'Ironclad Build', 'Construction', 'industrial-bold', 'Bold geometric layout tailored for builders, civil contractors, and developers.', '#EA580C', '#1E293B', 'display', ['hero', 'stats', 'about', 'services', 'gallery', 'faq', 'contact'], 7],
      ['tpl-08', 'meridian-academy', 'Meridian Academy', 'Education & Coaching', 'academic-clean', 'Structured institute layout for courses, faculty, batches, and admissions.', '#4338CA', '#0F172A', 'modern', ['hero', 'stats', 'about', 'services', 'pricing', 'testimonials', 'faq', 'contact'], 8],
      ['tpl-09', 'monolith-studio', 'Monolith Studio', 'Portfolio & Personal', 'minimal-mono', 'Gallery-first minimalist personal portfolio for creators, architects, and consultants.', '#18181B', '#52525B', 'display', ['hero', 'about', 'gallery', 'services', 'contact'], 9],
      ['tpl-10', 'lumiere-salon', 'Lumiere Salon', 'Salon & Beauty', 'boutique-soft', 'Refined boutique aesthetic with treatment pricing menu and booking flow.', '#BE185D', '#1F2937', 'serif', ['hero', 'about', 'services', 'pricing', 'gallery', 'testimonials', 'contact'], 10],
      ['tpl-11', 'grand-haven', 'Grand Haven', 'Hotel & Hospitality', 'luxury-dark', 'High-contrast dark header sanctuary designed for resorts and boutique hotels.', '#D97706', '#09090B', 'serif', ['hero', 'about', 'services', 'gallery', 'testimonials', 'contact'], 11],
      ['tpl-12', 'atelier-events', 'Atelier Events', 'Event & Wedding', 'magazine-showcase', 'Showcase layout tailored for wedding planners, studios, and event houses.', '#9333EA', '#1E1B4B', 'serif', ['hero', 'about', 'services', 'gallery', 'testimonials', 'faq', 'contact'], 12],
    ];
    for (const t of templates) {
      insTpl.run(t[0], t[1], t[2], t[3], t[4], t[5], t[6], t[7], t[8], JSON.stringify(t[9]), t[10]);
    }
  }
}

export function publishWebsiteSnapshot(websiteId, actorId, requestedSubdomain) {
  const site = db.prepare('SELECT * FROM wb_websites WHERE id = ? AND is_deleted = 0').get(websiteId);
  if (!site) return { error: 'Website not found', status: 404 };

  const validation = validateSubdomain(requestedSubdomain || site.subdomain || site.business_name);
  if (!validation.valid) return { error: validation.error, status: 400 };
  const sub = validation.subdomain;

  // Enforce uniqueness across other websites
  const conflict = db.prepare('SELECT website_id FROM wb_website_domains WHERE subdomain = ? AND website_id != ?').get(sub, websiteId);
  if (conflict) return { error: `Subdomain "${sub}.aadvik.solutions" is already taken.`, status: 409 };

  const fullDomain = `${sub}.aadvik.solutions`;
  const lastVer = db.prepare('SELECT COALESCE(MAX(version_number), 0) as v FROM wb_website_published_versions WHERE website_id = ?').get(websiteId).v;
  const nextVer = lastVer + 1;
  const versionId = `wbv-${crypto.randomUUID().slice(0, 8)}`;

  const snapshot = {
    website_id: site.id,
    business_name: site.business_name,
    category: site.category,
    template_id: site.template_id,
    template_version: site.template_version,
    subdomain: sub,
    full_domain: fullDomain,
    content: JSON.parse(site.draft_content_json || '{}'),
    design: JSON.parse(site.design_json || '{}'),
    social: JSON.parse(site.social_json || '{}'),
    version_number: nextVer,
    published_at: new Date().toISOString(),
  };

  db.prepare(`
    INSERT INTO wb_website_published_versions (id, website_id, version_number, template_id, snapshot_json, published_by)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(versionId, websiteId, nextVer, site.template_id, JSON.stringify(snapshot), actorId || null);

  db.prepare(`
    INSERT INTO wb_website_domains (id, website_id, owner_id, subdomain, full_domain)
    VALUES (?, ?, ?, ?, ?)
    ON CONFLICT(website_id) DO UPDATE SET subdomain = excluded.subdomain, full_domain = excluded.full_domain
  `).run(`wbd-${crypto.randomUUID().slice(0, 8)}`, websiteId, site.owner_id, sub, fullDomain);

  db.prepare(`
    UPDATE wb_websites
    SET subdomain = ?, status = 'published', published_version_id = ?, updated_at = datetime('now')
    WHERE id = ?
  `).run(sub, versionId, websiteId);

  db.prepare(`
    INSERT INTO wb_publish_logs (id, website_id, actor_id, action, subdomain, details)
    VALUES (?, ?, ?, 'publish', ?, ?)
  `).run(`wbl-${crypto.randomUUID().slice(0, 8)}`, websiteId, actorId || null, sub, `Published snapshot v${nextVer}`);

  return { ok: true, subdomain: sub, full_domain: fullDomain, version_number: nextVer, version_id: versionId };
}
