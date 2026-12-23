import { db } from './db.mjs';

export function initAadvikAiSchema() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS ai_settings (
      id TEXT PRIMARY KEY DEFAULT 'global',
      enabled INTEGER NOT NULL DEFAULT 1,
      model_name TEXT NOT NULL DEFAULT 'gemini-3.8-flash',
      system_instructions TEXT NOT NULL,
      rate_limit_per_min INTEGER NOT NULL DEFAULT 20,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS ai_knowledge_base (
      id TEXT PRIMARY KEY,
      category TEXT NOT NULL,
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      keywords TEXT DEFAULT '',
      is_active INTEGER NOT NULL DEFAULT 1,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS ai_conversations (
      id TEXT PRIMARY KEY,
      user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
      visitor_id TEXT NOT NULL,
      specialist_mode TEXT NOT NULL DEFAULT 'general',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS ai_messages (
      id TEXT PRIMARY KEY,
      conversation_id TEXT NOT NULL REFERENCES ai_conversations(id) ON DELETE CASCADE,
      role TEXT NOT NULL CHECK(role IN ('user', 'assistant', 'system')),
      content TEXT NOT NULL,
      action_used TEXT,
      provider_mode TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS ai_analytics_events (
      id TEXT PRIMARY KEY,
      event_type TEXT NOT NULL,
      label TEXT DEFAULT '',
      visitor_id TEXT DEFAULT '',
      user_id TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS ai_escalations (
      id TEXT PRIMARY KEY,
      user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
      name TEXT NOT NULL,
      phone TEXT DEFAULT '',
      email TEXT DEFAULT '',
      topic TEXT NOT NULL,
      summary TEXT DEFAULT '',
      status TEXT NOT NULL DEFAULT 'open' CHECK(status IN ('open', 'in_progress', 'resolved')),
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_ai_msgs_conv ON ai_messages(conversation_id);
    CREATE INDEX IF NOT EXISTS idx_ai_events_type ON ai_analytics_events(event_type);
  `);

  const cfg = db.prepare("SELECT id FROM ai_settings WHERE id = 'global'").get();
  if (!cfg) {
    db.prepare(`
      INSERT INTO ai_settings (id, enabled, model_name, system_instructions, rate_limit_per_min)
      VALUES ('global', 1, 'gemini-3.8-flash', ?, 20)
    `).run(
      'You are Aadvik AI, a warm, polite, genuinely helpful senior business consultant at Aadvik Solutions (Raipur, Chhattisgarh). Speak naturally like an attentive human advisor — never like a robotic FAQ dump. Mirror the visitor language naturally (English, Hindi, or respectful Hinglish using aap). Understand their real business need first, keep replies concise (2-4 short sentences), and end with one gentle follow-up question to guide them. Never invent prices, discounts, guarantees, or live Meta connection statuses.'
    );
  }

  const kbCount = db.prepare('SELECT COUNT(*) as c FROM ai_knowledge_base').get().c;
  if (kbCount === 0) {
    const ins = db.prepare(`
      INSERT INTO ai_knowledge_base (id, category, title, content, keywords)
      VALUES (?, ?, ?, ?, ?)
    `);
    const seed = [
      ['kb-1', 'Company', 'About Aadvik Solutions', 'Aadvik Solutions is a branding, digital marketing, advertising, software, and business automation studio based in Professor Colony, Patel Para, Raipur, Chhattisgarh. Phone: +91 75664 45566. Email: aadviksolutionsraipur@gmail.com. Instagram: https://www.instagram.com/aadvik_solutions_raipur/', 'about aadvik company contact phone email address raipur location instagram'],
      ['kb-2', 'Website Builder', 'Get Your Website (/get-your-website)', 'Create a professional business website in minutes with no coding using 12 distinct templates across 10 industries (Restaurant, Corporate, Travel, Real Estate, Construction, Education, Portfolio, Salon, Hotel, Event). Simple 5-step form wizard, live desktop/tablet/mobile preview, draft vs published versioning, and subdomain publishing on businessname.aadvik.solutions. Configurable sample annual plans: Starter ₹999/yr (1 site), Business ₹1,999/yr (2 sites), Professional ₹3,999/yr (5 sites).', 'website create build template pricing subdomain starter business professional'],
      ['kb-3', 'WhatsApp Automation', 'Aadvik Automate & Official WhatsApp API', 'Aadvik Solutions offers official Meta WhatsApp Business Platform / Cloud API integration, Hindi & English AI chatbots, lead capture, automated follow-ups, approved template campaigns, CRM integration, multi-agent team inbox, appointment booking, and order notifications. We NEVER use unofficial WhatsApp Web hacks or risky bulk messaging. Meta conversation charges are billed separately at official rates. Self-service product /aadvik-automate includes a 7-day or 1,000-message free trial (warnings at 700 and 900 messages).', 'whatsapp api automation chatbot meta cloud trial 1000 7 days pricing template'],
      ['kb-4', 'Business Consulting', 'Business Health Check & Consulting (/business-consulting)', 'Online self-reported Business Health Assessment covering 10 core business dimensions across 11 industry categories. Generates a weighted 0-100 score, operational gaps, traceable recommendations, downloadable PDF report, and 30/60/90-day improvement roadmap. Configured plans: Free Basic Check (₹0), Business Insight (₹499), Business Growth (₹2,999), Business Transformation (starting ₹9,999).', 'consulting health check score assessment report pdf roadmap'],
      ['kb-5', 'SaaS Products', 'Aadvik Software & SaaS Suite', 'Available software solutions: PakkaChittha (business billing & management), Construction ERP, Transport Management Software, Coaching Management Software, CRM Solutions, and Custom Business Software. Explore at /business-consulting/products.', 'software saas pakkachittha erp transport coaching crm custom'],
      ['kb-6', 'Services', 'Core Creative & Digital Services (/services)', 'Full-spectrum services include WhatsApp API, Brand Identity & Strategy, Social Media & Content, Performance Marketing, Web & App Development, Event Management, Outdoor Advertising, and Print Production.', 'services branding marketing design social media web app event outdoor print'],
      ['kb-7', 'Support', 'Human Support & Escalation', 'For custom quotes, live Meta verification, technical troubleshooting, or account assistance, visitors can call +91 75664 45566, message on WhatsApp, or submit an escalation request directly through Aadvik AI.', 'support human help contact quote talk team'],
    ];
    for (const row of seed) ins.run(...row);
  }
}

export function retrieveKnowledge(query = '') {
  const words = String(query || '').toLowerCase().split(/\W+/).filter((w) => w.length > 2);
  const rows = db.prepare('SELECT * FROM ai_knowledge_base WHERE is_active = 1').all();
  if (words.length === 0) return rows.slice(0, 4);
  const scored = rows.map((r) => {
    const hay = `${r.title} ${r.content} ${r.keywords} ${r.category}`.toLowerCase();
    let score = 0;
    for (const w of words) if (hay.includes(w)) score += 1;
    return { ...r, _score: score };
  });
  scored.sort((a, b) => b._score - a._score);
  return scored.slice(0, 4);
}
