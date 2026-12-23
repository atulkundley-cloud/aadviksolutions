import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const dbPath = process.env.BGI_DB_PATH || path.resolve(process.cwd(), 'data', 'local-dev.db');
const dbDir = path.dirname(dbPath);
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

export const db = new DatabaseSync(dbPath);
db.exec('PRAGMA foreign_keys = ON;');
db.exec('PRAGMA journal_mode = WAL;');

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

export function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, keyHex] = storedHash.split(':');
  const derived = crypto.scryptSync(password, salt, 64);
  const stored = Buffer.from(keyHex, 'hex');
  if (derived.length !== stored.length) return false;
  return crypto.timingSafeEqual(derived, stored);
}

export function initSchema() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      full_name TEXT NOT NULL,
      phone TEXT DEFAULT '',
      role TEXT NOT NULL DEFAULT 'customer' CHECK(role IN ('customer', 'consultant', 'admin')),
      is_demo INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS business_categories (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      description TEXT DEFAULT '',
      icon TEXT DEFAULT 'Building2',
      sort_order INTEGER NOT NULL DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS business_profiles (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
      business_name TEXT NOT NULL DEFAULT '',
      owner_name TEXT NOT NULL DEFAULT '',
      email TEXT NOT NULL DEFAULT '',
      mobile TEXT DEFAULT '',
      category_id TEXT REFERENCES business_categories(id),
      industry_name TEXT DEFAULT '',
      location TEXT DEFAULT '',
      business_age TEXT DEFAULT '',
      employee_count TEXT DEFAULT '',
      turnover_range TEXT DEFAULT '',
      branch_count INTEGER NOT NULL DEFAULT 1,
      website TEXT DEFAULT '',
      existing_software TEXT DEFAULT '',
      primary_objectives TEXT DEFAULT '',
      is_complete INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS assessment_templates (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      version TEXT NOT NULL DEFAULT '1.0',
      category_id TEXT REFERENCES business_categories(id),
      description TEXT DEFAULT '',
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS assessment_sections (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      description TEXT DEFAULT '',
      weight REAL NOT NULL DEFAULT 10,
      sort_order INTEGER NOT NULL DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS assessment_questions (
      id TEXT PRIMARY KEY,
      section_id TEXT NOT NULL REFERENCES assessment_sections(id) ON DELETE CASCADE,
      category_id TEXT REFERENCES business_categories(id) ON DELETE SET NULL,
      question_text TEXT NOT NULL,
      help_text TEXT DEFAULT '',
      question_type TEXT NOT NULL CHECK(question_type IN ('multiple_choice', 'yes_no', 'rating_scale', 'numeric')),
      weight REAL NOT NULL DEFAULT 1,
      required INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0,
      depends_on_question_id TEXT,
      depends_on_value TEXT,
      numeric_min REAL,
      numeric_max REAL,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS assessment_options (
      id TEXT PRIMARY KEY,
      question_id TEXT NOT NULL REFERENCES assessment_questions(id) ON DELETE CASCADE,
      label TEXT NOT NULL,
      value TEXT NOT NULL,
      score REAL NOT NULL DEFAULT 0,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS scoring_rules (
      id TEXT PRIMARY KEY,
      version TEXT NOT NULL DEFAULT 'v1.0',
      name TEXT NOT NULL,
      min_score REAL NOT NULL,
      max_score REAL NOT NULL,
      band_label TEXT NOT NULL,
      summary TEXT NOT NULL,
      priority_level TEXT NOT NULL DEFAULT 'medium',
      is_active INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS assessment_submissions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      business_profile_id TEXT REFERENCES business_profiles(id),
      category_id TEXT REFERENCES business_categories(id),
      template_version TEXT NOT NULL DEFAULT 'v1.0',
      status TEXT NOT NULL DEFAULT 'in_progress' CHECK(status IN ('in_progress', 'completed')),
      current_section_index INTEGER NOT NULL DEFAULT 0,
      is_demo INTEGER NOT NULL DEFAULT 0,
      started_at TEXT NOT NULL DEFAULT (datetime('now')),
      completed_at TEXT,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS assessment_answers (
      id TEXT PRIMARY KEY,
      submission_id TEXT NOT NULL REFERENCES assessment_submissions(id) ON DELETE CASCADE,
      question_id TEXT NOT NULL REFERENCES assessment_questions(id) ON DELETE CASCADE,
      answer_value TEXT NOT NULL,
      score_awarded REAL NOT NULL DEFAULT 0,
      max_score REAL NOT NULL DEFAULT 10,
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(submission_id, question_id)
    );

    CREATE TABLE IF NOT EXISTS assessment_results (
      id TEXT PRIMARY KEY,
      submission_id TEXT NOT NULL UNIQUE REFERENCES assessment_submissions(id) ON DELETE CASCADE,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      overall_score REAL NOT NULL,
      band_label TEXT NOT NULL,
      section_scores_json TEXT NOT NULL,
      strengths_json TEXT NOT NULL,
      weaknesses_json TEXT NOT NULL,
      gaps_json TEXT NOT NULL,
      priorities_json TEXT NOT NULL,
      opportunities_json TEXT NOT NULL,
      scoring_version TEXT NOT NULL DEFAULT 'v1.0',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS software_products (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      tagline TEXT DEFAULT '',
      description TEXT NOT NULL,
      category_tags TEXT DEFAULT '',
      price_label TEXT DEFAULT 'Contact for pricing',
      monthly_price REAL DEFAULT 0,
      features_json TEXT NOT NULL DEFAULT '[]',
      is_featured INTEGER NOT NULL DEFAULT 1,
      is_active INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS consulting_plans (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      price REAL NOT NULL DEFAULT 0,
      price_prefix TEXT DEFAULT '',
      billing_label TEXT DEFAULT 'one-time',
      validity_days INTEGER NOT NULL DEFAULT 90,
      short_description TEXT DEFAULT '',
      features_json TEXT NOT NULL DEFAULT '[]',
      includes_detailed_report INTEGER NOT NULL DEFAULT 0,
      includes_consultation INTEGER NOT NULL DEFAULT 0,
      consultation_sessions INTEGER NOT NULL DEFAULT 0,
      is_popular INTEGER NOT NULL DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS recommendation_rules (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      section_slug TEXT,
      category_slug TEXT,
      question_id TEXT,
      trigger_operator TEXT NOT NULL DEFAULT 'lt' CHECK(trigger_operator IN ('lt', 'lte', 'eq', 'neq')),
      trigger_value TEXT NOT NULL,
      recommendation_type TEXT NOT NULL DEFAULT 'software' CHECK(recommendation_type IN ('software', 'consulting', 'process')),
      title TEXT NOT NULL,
      rationale TEXT NOT NULL,
      action_step TEXT NOT NULL,
      priority TEXT NOT NULL DEFAULT 'high' CHECK(priority IN ('high', 'medium', 'low')),
      recommended_product_slug TEXT,
      recommended_plan_slug TEXT,
      timeline_phase TEXT NOT NULL DEFAULT '30_days' CHECK(timeline_phase IN ('30_days', '60_days', '90_days')),
      is_active INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS business_recommendations (
      id TEXT PRIMARY KEY,
      result_id TEXT NOT NULL REFERENCES assessment_results(id) ON DELETE CASCADE,
      submission_id TEXT NOT NULL REFERENCES assessment_submissions(id) ON DELETE CASCADE,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      rule_id TEXT REFERENCES recommendation_rules(id) ON DELETE SET NULL,
      recommendation_type TEXT NOT NULL,
      title TEXT NOT NULL,
      rationale TEXT NOT NULL,
      action_step TEXT NOT NULL,
      priority TEXT NOT NULL,
      evidence_json TEXT NOT NULL DEFAULT '{}',
      recommended_product_slug TEXT,
      recommended_plan_slug TEXT,
      timeline_phase TEXT NOT NULL DEFAULT '30_days',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS growth_roadmaps (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      submission_id TEXT REFERENCES assessment_submissions(id) ON DELETE SET NULL,
      title TEXT NOT NULL,
      summary TEXT DEFAULT '',
      status TEXT NOT NULL DEFAULT 'active',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS roadmap_tasks (
      id TEXT PRIMARY KEY,
      roadmap_id TEXT NOT NULL REFERENCES growth_roadmaps(id) ON DELETE CASCADE,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      phase TEXT NOT NULL CHECK(phase IN ('30_days', '60_days', '90_days')),
      title TEXT NOT NULL,
      description TEXT DEFAULT '',
      category TEXT DEFAULT 'Operations',
      priority TEXT NOT NULL DEFAULT 'medium' CHECK(priority IN ('high', 'medium', 'low')),
      status TEXT NOT NULL DEFAULT 'todo' CHECK(status IN ('todo', 'in_progress', 'completed')),
      due_date TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS coupons (
      id TEXT PRIMARY KEY,
      code TEXT NOT NULL UNIQUE,
      discount_type TEXT NOT NULL CHECK(discount_type IN ('percent', 'fixed')),
      discount_value REAL NOT NULL,
      max_uses INTEGER NOT NULL DEFAULT 100,
      used_count INTEGER NOT NULL DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 1,
      expires_at TEXT
    );

    CREATE TABLE IF NOT EXISTS customer_purchases (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      plan_id TEXT REFERENCES consulting_plans(id),
      plan_name TEXT NOT NULL,
      amount REAL NOT NULL,
      discount_amount REAL NOT NULL DEFAULT 0,
      final_amount REAL NOT NULL,
      coupon_code TEXT,
      status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending', 'active', 'expired', 'cancelled', 'refunded')),
      valid_from TEXT,
      valid_until TEXT,
      is_test_transaction INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS payment_transactions (
      id TEXT PRIMARY KEY,
      purchase_id TEXT REFERENCES customer_purchases(id) ON DELETE SET NULL,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      order_id TEXT NOT NULL UNIQUE,
      payment_id TEXT,
      invoice_number TEXT NOT NULL UNIQUE,
      amount REAL NOT NULL,
      currency TEXT NOT NULL DEFAULT 'INR',
      gateway TEXT NOT NULL DEFAULT 'mock_razorpay_dev',
      status TEXT NOT NULL DEFAULT 'created' CHECK(status IN ('created', 'paid', 'failed', 'refunded', 'cancelled')),
      failure_reason TEXT,
      webhook_processed INTEGER NOT NULL DEFAULT 0,
      webhook_event_id TEXT,
      is_test_transaction INTEGER NOT NULL DEFAULT 1,
      metadata_json TEXT NOT NULL DEFAULT '{}',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS consultation_bookings (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      consultant_id TEXT REFERENCES users(id) ON DELETE SET NULL,
      plan_id TEXT REFERENCES consulting_plans(id) ON DELETE SET NULL,
      topic TEXT NOT NULL,
      preferred_date TEXT NOT NULL,
      preferred_slot TEXT NOT NULL,
      mode TEXT NOT NULL DEFAULT 'video' CHECK(mode IN ('video', 'phone', 'in_person')),
      notes TEXT DEFAULT '',
      status TEXT NOT NULL DEFAULT 'scheduled' CHECK(status IN ('scheduled', 'completed', 'cancelled', 'rescheduled')),
      meeting_link TEXT DEFAULT '',
      follow_up_date TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS consultant_profiles (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
      specialization TEXT DEFAULT 'General Business Consulting',
      bio TEXT DEFAULT '',
      availability_notes TEXT DEFAULT 'Mon-Sat, 10:00 AM - 6:00 PM IST',
      is_active INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS consultant_assignments (
      id TEXT PRIMARY KEY,
      consultant_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      customer_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      assigned_by TEXT REFERENCES users(id),
      status TEXT NOT NULL DEFAULT 'active',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(consultant_id, customer_id)
    );

    CREATE TABLE IF NOT EXISTS client_notes (
      id TEXT PRIMARY KEY,
      customer_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      author_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      author_role TEXT NOT NULL,
      note_text TEXT NOT NULL,
      note_type TEXT NOT NULL DEFAULT 'consultation',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS saas_enquiries (
      id TEXT PRIMARY KEY,
      user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
      product_id TEXT REFERENCES software_products(id) ON DELETE SET NULL,
      product_name TEXT NOT NULL,
      contact_name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT DEFAULT '',
      business_name TEXT DEFAULT '',
      enquiry_type TEXT NOT NULL DEFAULT 'demo' CHECK(enquiry_type IN ('demo', 'purchase', 'enquiry')),
      message TEXT DEFAULT '',
      status TEXT NOT NULL DEFAULT 'new' CHECK(status IN ('new', 'contacted', 'demo_scheduled', 'subscribed', 'closed')),
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS support_requests (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      subject TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'General',
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'open' CHECK(status IN ('open', 'in_progress', 'resolved')),
      response TEXT DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      type TEXT NOT NULL,
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      is_read INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS bgi_testimonials (
      id TEXT PRIMARY KEY,
      client_name TEXT NOT NULL,
      business_name TEXT NOT NULL,
      industry TEXT NOT NULL,
      quote TEXT NOT NULL,
      metric_highlight TEXT DEFAULT '',
      rating INTEGER NOT NULL DEFAULT 5,
      is_published INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS audit_logs (
      id TEXT PRIMARY KEY,
      actor_id TEXT,
      actor_email TEXT,
      action TEXT NOT NULL,
      entity_type TEXT NOT NULL,
      entity_id TEXT,
      details_json TEXT NOT NULL DEFAULT '{}',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  // Helpful indexes
  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_submissions_user ON assessment_submissions(user_id);
    CREATE INDEX IF NOT EXISTS idx_results_user ON assessment_results(user_id);
    CREATE INDEX IF NOT EXISTS idx_questions_section ON assessment_questions(section_id);
    CREATE INDEX IF NOT EXISTS idx_questions_category ON assessment_questions(category_id);
    CREATE INDEX IF NOT EXISTS idx_tasks_roadmap ON roadmap_tasks(roadmap_id);
    CREATE INDEX IF NOT EXISTS idx_bookings_user ON consultation_bookings(user_id);
    CREATE INDEX IF NOT EXISTS idx_bookings_consultant ON consultation_bookings(consultant_id);
    CREATE INDEX IF NOT EXISTS idx_payments_user ON payment_transactions(user_id);
    CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id);
  `);
}

export function createNotification(userId, type, title, message) {
  const id = `ntf-${crypto.randomUUID()}`;
  db.prepare(
    'INSERT INTO notifications (id, user_id, type, title, message) VALUES (?, ?, ?, ?, ?)'
  ).run(id, userId, type, title, message);
  return id;
}

export function logAudit(actor, action, entityType, entityId, details = {}) {
  const id = `aud-${crypto.randomUUID()}`;
  db.prepare(
    'INSERT INTO audit_logs (id, actor_id, actor_email, action, entity_type, entity_id, details_json) VALUES (?, ?, ?, ?, ?, ?, ?)'
  ).run(id, actor?.id || null, actor?.email || null, action, entityType, entityId || null, JSON.stringify(details));
}
