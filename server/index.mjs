import http from 'node:http';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

// Load local env file (gitignored) without extra dependencies
const localEnvPath = path.resolve(process.cwd(), '.env.local');
if (fs.existsSync(localEnvPath) && typeof process.loadEnvFile === 'function') {
  try { process.loadEnvFile(localEnvPath); } catch {}
}
import { db, initSchema, hashPassword, verifyPassword, createNotification, logAudit } from './db.mjs';
import { seedIfEmpty } from './seed.mjs';
import { computeAssessmentResult, scoreAnswerValue } from './engine.mjs';
import { initAutomateSchema } from './automateDb.mjs';
import { handleAutomateRoutes } from './automateRoutes.mjs';
import { initWebsiteBuilderSchema } from './websiteBuilderDb.mjs';
import { handleWebsiteBuilderRoutes } from './websiteBuilderRoutes.mjs';
import { initAadvikAiSchema } from './aadvikAiDb.mjs';
import { handleAadvikAiRoutes } from './aadvikAiRoutes.mjs';

initSchema();
seedIfEmpty();
initAutomateSchema();
initWebsiteBuilderSchema();
initAadvikAiSchema();

const PORT = Number(process.env.BGI_SERVER_PORT || 3001);
const WEBHOOK_SECRET = process.env.BGI_WEBHOOK_SECRET || 'local_dev_mock_webhook_secret_change_in_prod';

// Simple in-memory rate limiter for local dev sensitive endpoints
const rateBuckets = new Map();
function isRateLimited(key, max = 60, windowMs = 60000) {
  const now = Date.now();
  const entry = rateBuckets.get(key) || { count: 0, resetAt: now + windowMs };
  if (now > entry.resetAt) {
    entry.count = 0;
    entry.resetAt = now + windowMs;
  }
  entry.count += 1;
  rateBuckets.set(key, entry);
  return entry.count > max;
}

function parseCookies(header = '') {
  const out = {};
  header.split(';').forEach(pair => {
    const idx = pair.indexOf('=');
    if (idx > 0) {
      out[pair.slice(0, idx).trim()] = decodeURIComponent(pair.slice(idx + 1).trim());
    }
  });
  return out;
}

function getAuthUser(req) {
  const auth = req.headers.authorization || '';
  let token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  if (!token) {
    const cookies = parseCookies(req.headers.cookie || '');
    token = cookies.bgi_session || '';
  }
  if (!token) return null;
  const row = db.prepare(`
    SELECT u.id, u.email, u.full_name, u.phone, u.role, u.is_demo, s.expires_at
    FROM sessions s JOIN users u ON u.id = s.user_id
    WHERE s.token = ?
  `).get(token);
  if (!row) return null;
  if (new Date(row.expires_at).getTime() < Date.now()) {
    db.prepare('DELETE FROM sessions WHERE token = ?').run(token);
    return null;
  }
  return { ...row, token };
}

function sendJson(res, status, data, headers = {}) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'SAMEORIGIN',
    'Access-Control-Allow-Origin': reqOriginAllowed,
    'Access-Control-Allow-Credentials': 'true',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Webhook-Signature',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
    ...headers,
  });
  res.end(JSON.stringify(data));
}

let reqOriginAllowed = 'http://localhost:3000';

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', chunk => {
      raw += chunk;
      if (raw.length > 2 * 1024 * 1024) reject(new Error('Payload too large'));
    });
    req.on('end', () => {
      if (!raw) return resolve({});
      try { resolve(JSON.parse(raw)); } catch { reject(new Error('Invalid JSON')); }
    });
    req.on('error', reject);
  });
}

function safeJsonParse(str, fallback = null) {
  try { return JSON.parse(str); } catch { return fallback; }
}

function createSession(userId) {
  const token = crypto.randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + 7 * 86400000).toISOString();
  db.prepare('INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)').run(token, userId, expiresAt);
  return token;
}

function hasDetailedReportAccess(userId, role) {
  if (role === 'admin' || role === 'consultant') return true;
  const active = db.prepare(`
    SELECT cp.id FROM customer_purchases cp
    JOIN consulting_plans p ON p.id = cp.plan_id
    WHERE cp.user_id = ? AND cp.status = 'active' AND p.includes_detailed_report = 1
    LIMIT 1
  `).get(userId);
  return Boolean(active);
}

function isConsultantAssigned(consultantId, customerId) {
  const row = db.prepare(`
    SELECT id FROM consultant_assignments
    WHERE consultant_id = ? AND customer_id = ? AND status = 'active'
  `).get(consultantId, customerId);
  return Boolean(row);
}

function formatResult(row, userId, role) {
  const canViewDetailed = hasDetailedReportAccess(row.user_id, role) || userId === row.user_id;
  const sub = db.prepare('SELECT * FROM assessment_submissions WHERE id = ?').get(row.submission_id);
  const cat = sub?.category_id ? db.prepare('SELECT name, slug FROM business_categories WHERE id = ?').get(sub.category_id) : null;
  const profile = db.prepare('SELECT business_name, owner_name, location, employee_count, turnover_range FROM business_profiles WHERE user_id = ?').get(row.user_id);
  const recs = db.prepare("SELECT * FROM business_recommendations WHERE submission_id = ? ORDER BY CASE priority WHEN 'high' THEN 1 WHEN 'medium' THEN 2 ELSE 3 END").all(row.submission_id).map(r => ({
    ...r,
    evidence: safeJsonParse(r.evidence_json, {}),
  }));
  const fullUnlocked = hasDetailedReportAccess(row.user_id, role);
  return {
    id: row.id,
    submission_id: row.submission_id,
    user_id: row.user_id,
    overall_score: row.overall_score,
    band_label: row.band_label,
    scoring_version: row.scoring_version,
    created_at: row.created_at,
    completed_at: sub?.completed_at || row.created_at,
    category_name: cat?.name || 'General Business',
    category_slug: cat?.slug || 'other',
    business_profile: profile || null,
    section_scores: safeJsonParse(row.section_scores_json, []),
    strengths: safeJsonParse(row.strengths_json, []),
    weaknesses: safeJsonParse(row.weaknesses_json, []),
    operational_gaps: safeJsonParse(row.gaps_json, []),
    high_priorities: safeJsonParse(row.priorities_json, []),
    opportunities: safeJsonParse(row.opportunities_json, []),
    recommendations: canViewDetailed ? recs : recs.slice(0, 2),
    detailed_unlocked: fullUnlocked,
    disclaimer: 'This report is generated from self-reported business assessment responses and is not an audited financial, legal, or professional certification.',
  };
}

function matchPath(pattern, pathname) {
  const pParts = pattern.split('/').filter(Boolean);
  const uParts = pathname.split('/').filter(Boolean);
  if (pParts.length !== uParts.length) return null;
  const params = {};
  for (let i = 0; i < pParts.length; i++) {
    if (pParts[i].startsWith(':')) params[pParts[i].slice(1)] = decodeURIComponent(uParts[i]);
    else if (pParts[i] !== uParts[i]) return null;
  }
  return params;
}

const server = http.createServer(async (req, res) => {
  const origin = req.headers.origin;
  if (origin && (origin.startsWith('http://localhost:') || origin.startsWith('http://127.0.0.1:'))) {
    reqOriginAllowed = origin;
  }

  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': reqOriginAllowed,
      'Access-Control-Allow-Credentials': 'true',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Webhook-Signature',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
    });
    return res.end();
  }

  const url = new URL(req.url || '/', `http://127.0.0.1:${PORT}`);
  const pathname = url.pathname;
  const method = req.method || 'GET';

  try {
    // Health Check
    if (pathname === '/api/health' && method === 'GET') {
      return sendJson(res, 200, { ok: true, mode: 'local_dev', db: 'sqlite', payment_mode: 'mock' });
    }

    // =========================================================================
    // PUBLIC CATALOG ENDPOINTS
    // =========================================================================
    if (pathname === '/api/public/catalog' && method === 'GET') {
      const categories = db.prepare('SELECT * FROM business_categories WHERE is_active = 1 ORDER BY sort_order ASC').all();
      const plans = db.prepare('SELECT * FROM consulting_plans WHERE is_active = 1 ORDER BY sort_order ASC').all().map(p => ({
        ...p,
        features: safeJsonParse(p.features_json, []),
      }));
      const products = db.prepare('SELECT * FROM software_products WHERE is_active = 1 ORDER BY sort_order ASC').all().map(p => ({
        ...p,
        features: safeJsonParse(p.features_json, []),
      }));
      const testimonials = db.prepare('SELECT * FROM bgi_testimonials WHERE is_published = 1 ORDER BY sort_order ASC').all();
      const sections = db.prepare('SELECT * FROM assessment_sections WHERE is_active = 1 ORDER BY sort_order ASC').all();
      return sendJson(res, 200, { categories, plans, products, testimonials, sections });
    }

    if (pathname === '/api/public/saas-enquiry' && method === 'POST') {
      const body = await readBody(req);
      if (!body.contact_name || !body.email || !body.product_name) {
        return sendJson(res, 400, { error: 'Name, email, and product are required.' });
      }
      const user = getAuthUser(req);
      const id = `senq-${crypto.randomUUID()}`;
      db.prepare(`
        INSERT INTO saas_enquiries (id, user_id, product_id, product_name, contact_name, email, phone, business_name, enquiry_type, message)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        id, user?.id || null, body.product_id || null, String(body.product_name),
        String(body.contact_name).trim(), String(body.email).trim(), String(body.phone || ''),
        String(body.business_name || ''), body.enquiry_type || 'demo', String(body.message || '')
      );
      return sendJson(res, 201, { success: true, id });
    }

    // =========================================================================
    // AUTHENTICATION (Local Dev Scrypt + Session Token)
    // =========================================================================
    if (pathname === '/api/auth/register' && method === 'POST') {
      if (isRateLimited(`reg:${req.socket.remoteAddress}`, 30, 60000)) {
        return sendJson(res, 429, { error: 'Too many requests. Please wait a moment.' });
      }
      const body = await readBody(req);
      const email = String(body.email || '').trim().toLowerCase();
      const password = String(body.password || '');
      const fullName = String(body.full_name || body.owner_name || '').trim();
      if (!email || !email.includes('@')) return sendJson(res, 400, { error: 'Valid email is required.' });
      if (password.length < 6) return sendJson(res, 400, { error: 'Password must be at least 6 characters.' });
      if (!fullName) return sendJson(res, 400, { error: 'Owner / full name is required.' });

      const exists = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
      if (exists) return sendJson(res, 409, { error: 'An account with this email already exists.' });

      const userId = `usr-${crypto.randomUUID()}`;
      db.prepare('INSERT INTO users (id, email, password_hash, full_name, phone, role) VALUES (?, ?, ?, ?, ?, ?)').run(
        userId, email, hashPassword(password), fullName, String(body.phone || body.mobile || ''), 'customer'
      );

      // Initialize business profile
      const catId = body.category_id || null;
      const catRow = catId ? db.prepare('SELECT name FROM business_categories WHERE id = ?').get(catId) : null;
      db.prepare(`
        INSERT INTO business_profiles (id, user_id, business_name, owner_name, email, mobile, category_id, industry_name, location)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        `bp-${crypto.randomUUID()}`, userId, String(body.business_name || ''), fullName, email,
        String(body.phone || body.mobile || ''), catId, catRow?.name || '', String(body.location || '')
      );

      createNotification(userId, 'registration', 'Welcome to Aadvik Business Growth Intelligence', 'Your account is created. Complete your business profile and start your free Business Health Assessment.');

      const token = createSession(userId);
      const userObj = { id: userId, email, full_name: fullName, phone: String(body.phone || body.mobile || ''), role: 'customer', is_demo: 0 };
      return sendJson(res, 201, { user: userObj, token }, {
        'Set-Cookie': `bgi_session=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${7 * 86400}`,
      });
    }

    if (pathname === '/api/auth/login' && method === 'POST') {
      if (isRateLimited(`login:${req.socket.remoteAddress}`, 40, 60000)) {
        return sendJson(res, 429, { error: 'Too many login attempts. Please wait a minute.' });
      }
      const body = await readBody(req);
      const email = String(body.email || '').trim().toLowerCase();
      const password = String(body.password || '');
      const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
      if (!user || !verifyPassword(password, user.password_hash)) {
        return sendJson(res, 401, { error: 'Invalid email or password.' });
      }
      const token = createSession(user.id);
      const safeUser = { id: user.id, email: user.email, full_name: user.full_name, phone: user.phone, role: user.role, is_demo: user.is_demo };
      return sendJson(res, 200, { user: safeUser, token }, {
        'Set-Cookie': `bgi_session=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${7 * 86400}`,
      });
    }

    if (pathname === '/api/auth/logout' && method === 'POST') {
      const user = getAuthUser(req);
      if (user?.token) db.prepare('DELETE FROM sessions WHERE token = ?').run(user.token);
      return sendJson(res, 200, { success: true }, {
        'Set-Cookie': 'bgi_session=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0',
      });
    }

    if (pathname === '/api/auth/me' && method === 'GET') {
      const user = getAuthUser(req);
      if (!user) return sendJson(res, 200, { user: null });
      return sendJson(res, 200, {
        user: { id: user.id, email: user.email, full_name: user.full_name, phone: user.phone, role: user.role, is_demo: user.is_demo },
      });
    }

    // Aadvik Automate SaaS Platform routes (handles public + authenticated + admin)
    if (pathname.startsWith('/api/automate/')) {
      const maybeUser = getAuthUser(req);
      await handleAutomateRoutes({ pathname, method, user: maybeUser, readBody, sendJson, res, url, req });
      return;
    }

    // Get Your Website Multi-Tenant Builder routes
    if (pathname.startsWith('/api/wb/')) {
      const maybeUser = getAuthUser(req);
      await handleWebsiteBuilderRoutes({ pathname, method, user: maybeUser, readBody, sendJson, res, url, req });
      return;
    }

    // Aadvik AI Intelligent Assistant routes
    if (pathname.startsWith('/api/ai/')) {
      const maybeUser = getAuthUser(req);
      await handleAadvikAiRoutes({ pathname, method, user: maybeUser, readBody, sendJson, res, req });
      return;
    }

    // Require auth below for all private routes
    const user = getAuthUser(req);
    if (!user) return sendJson(res, 401, { error: 'Authentication required.' });

    // =========================================================================
    // BUSINESS PROFILE
    // =========================================================================
    if (pathname === '/api/profile' && method === 'GET') {
      let profile = db.prepare('SELECT * FROM business_profiles WHERE user_id = ?').get(user.id);
      if (!profile) {
        const id = `bp-${crypto.randomUUID()}`;
        db.prepare('INSERT INTO business_profiles (id, user_id, owner_name, email, mobile) VALUES (?, ?, ?, ?, ?)').run(id, user.id, user.full_name, user.email, user.phone);
        profile = db.prepare('SELECT * FROM business_profiles WHERE id = ?').get(id);
      }
      return sendJson(res, 200, { profile });
    }

    if (pathname === '/api/profile' && method === 'PUT') {
      const body = await readBody(req);
      const cat = body.category_id ? db.prepare('SELECT name FROM business_categories WHERE id = ?').get(body.category_id) : null;
      const isComplete = body.business_name && body.owner_name && body.category_id && body.location ? 1 : 0;
      const existing = db.prepare('SELECT id FROM business_profiles WHERE user_id = ?').get(user.id);
      if (existing) {
        db.prepare(`
          UPDATE business_profiles
          SET business_name = ?, owner_name = ?, email = ?, mobile = ?, category_id = ?, industry_name = ?,
              location = ?, business_age = ?, employee_count = ?, turnover_range = ?, branch_count = ?,
              website = ?, existing_software = ?, primary_objectives = ?, is_complete = ?, updated_at = datetime('now')
          WHERE user_id = ?
        `).run(
          String(body.business_name || ''), String(body.owner_name || user.full_name), String(body.email || user.email),
          String(body.mobile || ''), body.category_id || null, cat?.name || String(body.industry_name || ''),
          String(body.location || ''), String(body.business_age || ''), String(body.employee_count || ''),
          String(body.turnover_range || ''), Math.max(1, Number(body.branch_count) || 1),
          String(body.website || ''), String(body.existing_software || ''), String(body.primary_objectives || ''),
          isComplete, user.id
        );
      } else {
        db.prepare(`
          INSERT INTO business_profiles
          (id, user_id, business_name, owner_name, email, mobile, category_id, industry_name, location, business_age, employee_count, turnover_range, branch_count, website, existing_software, primary_objectives, is_complete)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
          `bp-${crypto.randomUUID()}`, user.id, String(body.business_name || ''), String(body.owner_name || user.full_name),
          String(body.email || user.email), String(body.mobile || ''), body.category_id || null, cat?.name || '',
          String(body.location || ''), String(body.business_age || ''), String(body.employee_count || ''),
          String(body.turnover_range || ''), Math.max(1, Number(body.branch_count) || 1),
          String(body.website || ''), String(body.existing_software || ''), String(body.primary_objectives || ''), isComplete
        );
      }
      const profile = db.prepare('SELECT * FROM business_profiles WHERE user_id = ?').get(user.id);
      return sendJson(res, 200, { profile });
    }

    // =========================================================================
    // DYNAMIC INDUSTRY-SPECIFIC ASSESSMENT ENGINE
    // =========================================================================
    if (pathname === '/api/assessments/questionnaire' && method === 'GET') {
      const categoryId = url.searchParams.get('category_id') || '';
      const sections = db.prepare('SELECT * FROM assessment_sections WHERE is_active = 1 ORDER BY sort_order ASC').all();
      const questions = db.prepare(`
        SELECT * FROM assessment_questions
        WHERE is_active = 1 AND (category_id IS NULL OR category_id = ?)
        ORDER BY sort_order ASC
      `).all(categoryId);
      const qIds = questions.map(q => q.id);
      let options = [];
      if (qIds.length > 0) {
        const placeholders = qIds.map(() => '?').join(',');
        options = db.prepare(`SELECT * FROM assessment_options WHERE question_id IN (${placeholders}) ORDER BY sort_order ASC`).all(...qIds);
      }
      const optsByQ = {};
      for (const o of options) {
        if (!optsByQ[o.question_id]) optsByQ[o.question_id] = [];
        optsByQ[o.question_id].push(o);
      }
      const grouped = sections.map(sec => ({
        ...sec,
        questions: questions
          .filter(q => q.section_id === sec.id)
          .map(q => ({ ...q, options: optsByQ[q.id] || [] })),
      })).filter(s => s.questions.length > 0);
      return sendJson(res, 200, { sections: grouped, total_questions: questions.length });
    }

    if (pathname === '/api/assessments/submissions' && method === 'GET') {
      const subs = db.prepare(`
        SELECT s.*, c.name as category_name, r.id as result_id, r.overall_score, r.band_label
        FROM assessment_submissions s
        LEFT JOIN business_categories c ON c.id = s.category_id
        LEFT JOIN assessment_results r ON r.submission_id = s.id
        WHERE s.user_id = ?
        ORDER BY s.started_at DESC
      `).all(user.id);
      return sendJson(res, 200, { submissions: subs });
    }

    if (pathname === '/api/assessments/submissions' && method === 'POST') {
      const body = await readBody(req);
      const profile = db.prepare('SELECT id, category_id FROM business_profiles WHERE user_id = ?').get(user.id);
      const categoryId = body.category_id || profile?.category_id || 'cat-other';
      const id = `sub-${crypto.randomUUID()}`;
      db.prepare(`
        INSERT INTO assessment_submissions (id, user_id, business_profile_id, category_id, template_version, status, current_section_index)
        VALUES (?, ?, ?, ?, 'v1.0', 'in_progress', 0)
      `).run(id, user.id, profile?.id || null, categoryId);
      const sub = db.prepare('SELECT * FROM assessment_submissions WHERE id = ?').get(id);
      return sendJson(res, 201, { submission: sub });
    }

    let params = matchPath('/api/assessments/submissions/:id', pathname);
    if (params && method === 'GET') {
      const sub = db.prepare('SELECT * FROM assessment_submissions WHERE id = ?').get(params.id);
      if (!sub) return sendJson(res, 404, { error: 'Submission not found.' });
      if (sub.user_id !== user.id && user.role !== 'admin' && !(user.role === 'consultant' && isConsultantAssigned(user.id, sub.user_id))) {
        return sendJson(res, 403, { error: 'Access denied.' });
      }
      const answers = db.prepare('SELECT * FROM assessment_answers WHERE submission_id = ?').all(sub.id);
      const answerMap = {};
      for (const a of answers) answerMap[a.question_id] = a.answer_value;
      return sendJson(res, 200, { submission: sub, answers: answerMap });
    }

    params = matchPath('/api/assessments/submissions/:id/answers', pathname);
    if (params && method === 'PUT') {
      const sub = db.prepare('SELECT * FROM assessment_submissions WHERE id = ?').get(params.id);
      if (!sub || sub.user_id !== user.id) return sendJson(res, 403, { error: 'Submission not accessible.' });
      const body = await readBody(req);
      const entries = Object.entries(body.answers || {});
      const upsert = db.prepare(`
        INSERT INTO assessment_answers (id, submission_id, question_id, answer_value, score_awarded, max_score, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, datetime('now'))
        ON CONFLICT(submission_id, question_id) DO UPDATE SET
          answer_value = excluded.answer_value,
          score_awarded = excluded.score_awarded,
          max_score = excluded.max_score,
          updated_at = datetime('now')
      `);
      for (const [qId, val] of entries) {
        const q = db.prepare('SELECT * FROM assessment_questions WHERE id = ?').get(qId);
        if (!q) continue;
        const { scoreAwarded, maxScore } = scoreAnswerValue(q, val);
        upsert.run(`ans-${sub.id}-${qId}`, sub.id, qId, String(val), scoreAwarded, maxScore);
      }
      if (typeof body.current_section_index === 'number') {
        db.prepare("UPDATE assessment_submissions SET current_section_index = ?, updated_at = datetime('now') WHERE id = ?")
          .run(body.current_section_index, sub.id);
      }
      return sendJson(res, 200, { saved: entries.length });
    }

    params = matchPath('/api/assessments/submissions/:id/submit', pathname);
    if (params && method === 'POST') {
      const sub = db.prepare('SELECT * FROM assessment_submissions WHERE id = ?').get(params.id);
      if (!sub || sub.user_id !== user.id) return sendJson(res, 403, { error: 'Submission not accessible.' });
      const body = await readBody(req);
      if (body.answers && typeof body.answers === 'object') {
        const upsert = db.prepare(`
          INSERT INTO assessment_answers (id, submission_id, question_id, answer_value, score_awarded, max_score, updated_at)
          VALUES (?, ?, ?, ?, ?, ?, datetime('now'))
          ON CONFLICT(submission_id, question_id) DO UPDATE SET
            answer_value = excluded.answer_value,
            score_awarded = excluded.score_awarded,
            max_score = excluded.max_score,
            updated_at = datetime('now')
        `);
        for (const [qId, val] of Object.entries(body.answers)) {
          const q = db.prepare('SELECT * FROM assessment_questions WHERE id = ?').get(qId);
          if (!q) continue;
          const { scoreAwarded, maxScore } = scoreAnswerValue(q, val);
          upsert.run(`ans-${sub.id}-${qId}`, sub.id, qId, String(val), scoreAwarded, maxScore);
        }
      }
      db.prepare("UPDATE assessment_submissions SET status = 'completed', completed_at = datetime('now'), updated_at = datetime('now') WHERE id = ?").run(sub.id);
      const resultRow = computeAssessmentResult(sub.id);
      createNotification(user.id, 'report', 'Assessment Completed & Report Ready', `Your Business Health Score is ${resultRow.overall_score}/100 (${resultRow.band_label}). Review your report and 30/60/90-day roadmap.`);
      return sendJson(res, 200, { result: formatResult(resultRow, user.id, user.role) });
    }

    // =========================================================================
    // REPORTS & HISTORY
    // =========================================================================
    if (pathname === '/api/reports' && method === 'GET') {
      const targetUserId = url.searchParams.get('user_id') || user.id;
      if (targetUserId !== user.id && user.role !== 'admin' && !(user.role === 'consultant' && isConsultantAssigned(user.id, targetUserId))) {
        return sendJson(res, 403, { error: 'Access denied.' });
      }
      const rows = db.prepare('SELECT * FROM assessment_results WHERE user_id = ? ORDER BY created_at DESC').all(targetUserId);
      return sendJson(res, 200, { reports: rows.map(r => formatResult(r, user.id, user.role)) });
    }

    params = matchPath('/api/reports/:id', pathname);
    if (params && method === 'GET') {
      const row = db.prepare('SELECT * FROM assessment_results WHERE id = ? OR submission_id = ?').get(params.id, params.id);
      if (!row) return sendJson(res, 404, { error: 'Report not found.' });
      if (row.user_id !== user.id && user.role !== 'admin' && !(user.role === 'consultant' && isConsultantAssigned(user.id, row.user_id))) {
        return sendJson(res, 403, { error: 'Access denied to this private report.' });
      }
      return sendJson(res, 200, { report: formatResult(row, user.id, user.role) });
    }

    // =========================================================================
    // ROADMAP & TASKS
    // =========================================================================
    if (pathname === '/api/roadmap' && method === 'GET') {
      const targetUserId = url.searchParams.get('user_id') || user.id;
      if (targetUserId !== user.id && user.role !== 'admin' && !(user.role === 'consultant' && isConsultantAssigned(user.id, targetUserId))) {
        return sendJson(res, 403, { error: 'Access denied.' });
      }
      const roadmap = db.prepare('SELECT * FROM growth_roadmaps WHERE user_id = ? ORDER BY created_at DESC LIMIT 1').get(targetUserId);
      const tasks = roadmap ? db.prepare('SELECT * FROM roadmap_tasks WHERE roadmap_id = ? ORDER BY phase ASC, priority ASC, created_at ASC').all(roadmap.id) : [];
      return sendJson(res, 200, { roadmap: roadmap || null, tasks });
    }

    if (pathname === '/api/roadmap/tasks' && method === 'POST') {
      const body = await readBody(req);
      const targetUserId = body.user_id || user.id;
      if (targetUserId !== user.id && user.role !== 'admin' && !(user.role === 'consultant' && isConsultantAssigned(user.id, targetUserId))) {
        return sendJson(res, 403, { error: 'Access denied.' });
      }
      let roadmap = db.prepare('SELECT * FROM growth_roadmaps WHERE user_id = ? ORDER BY created_at DESC LIMIT 1').get(targetUserId);
      if (!roadmap) {
        const rmId = `rm-${crypto.randomUUID()}`;
        db.prepare('INSERT INTO growth_roadmaps (id, user_id, title, summary) VALUES (?, ?, ?, ?)').run(rmId, targetUserId, 'Business Growth Roadmap', 'Custom consultant & owner action plan.');
        roadmap = db.prepare('SELECT * FROM growth_roadmaps WHERE id = ?').get(rmId);
      }
      const id = `tsk-${crypto.randomUUID()}`;
      db.prepare(`
        INSERT INTO roadmap_tasks (id, roadmap_id, user_id, phase, title, description, category, priority, status, due_date)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'todo', ?)
      `).run(id, roadmap.id, targetUserId, body.phase || '30_days', String(body.title || '').trim(), String(body.description || ''), body.category || 'Operations', body.priority || 'medium', body.due_date || null);
      return sendJson(res, 201, { task: db.prepare('SELECT * FROM roadmap_tasks WHERE id = ?').get(id) });
    }

    params = matchPath('/api/roadmap/tasks/:id', pathname);
    if (params && method === 'PATCH') {
      const task = db.prepare('SELECT * FROM roadmap_tasks WHERE id = ?').get(params.id);
      if (!task) return sendJson(res, 404, { error: 'Task not found.' });
      if (task.user_id !== user.id && user.role !== 'admin' && !(user.role === 'consultant' && isConsultantAssigned(user.id, task.user_id))) {
        return sendJson(res, 403, { error: 'Access denied.' });
      }
      const body = await readBody(req);
      const nextStatus = ['todo', 'in_progress', 'completed'].includes(body.status) ? body.status : task.status;
      db.prepare("UPDATE roadmap_tasks SET status = ?, updated_at = datetime('now') WHERE id = ?").run(nextStatus, task.id);
      return sendJson(res, 200, { task: db.prepare('SELECT * FROM roadmap_tasks WHERE id = ?').get(task.id) });
    }

    // =========================================================================
    // PAYMENTS (MOCK RAZORPAY DEV GATEWAY + SERVER VERIFICATION + WEBHOOK)
    // =========================================================================
    if (pathname === '/api/payments/validate-coupon' && method === 'POST') {
      const body = await readBody(req);
      const code = String(body.code || '').trim().toUpperCase();
      const coupon = db.prepare('SELECT * FROM coupons WHERE code = ? AND is_active = 1').get(code);
      if (!coupon) return sendJson(res, 404, { error: 'Invalid or expired coupon code.' });
      if (coupon.used_count >= coupon.max_uses) return sendJson(res, 400, { error: 'Coupon usage limit reached.' });
      return sendJson(res, 200, { coupon });
    }

    if (pathname === '/api/payments/create-order' && method === 'POST') {
      if (isRateLimited(`pay:${user.id}`, 20, 60000)) {
        return sendJson(res, 429, { error: 'Too many payment requests.' });
      }
      const body = await readBody(req);
      const plan = db.prepare('SELECT * FROM consulting_plans WHERE id = ? OR slug = ?').get(body.plan_id, body.plan_id);
      if (!plan) return sendJson(res, 404, { error: 'Selected consulting plan not found.' });

      let discount = 0;
      let appliedCoupon = null;
      if (body.coupon_code) {
        const code = String(body.coupon_code).trim().toUpperCase();
        const coupon = db.prepare('SELECT * FROM coupons WHERE code = ? AND is_active = 1').get(code);
        if (coupon && coupon.used_count < coupon.max_uses) {
          discount = coupon.discount_type === 'percent' ? Math.round((plan.price * coupon.discount_value) / 100) : Math.min(plan.price, coupon.discount_value);
          appliedCoupon = code;
        }
      }

      const finalAmount = Math.max(0, Number(plan.price) - discount);
      const purchaseId = `pur-${crypto.randomUUID()}`;
      const orderId = `ORD-DEV-${Date.now()}-${Math.floor(Math.random() * 900 + 100)}`;
      const invoiceNo = `INV-DEV-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 90000 + 10000))}`;
      const validFrom = new Date().toISOString();
      const validUntil = new Date(Date.now() + plan.validity_days * 86400000).toISOString();

      db.prepare(`
        INSERT INTO customer_purchases (id, user_id, plan_id, plan_name, amount, discount_amount, final_amount, coupon_code, status, valid_from, valid_until, is_test_transaction)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
      `).run(purchaseId, user.id, plan.id, plan.name, plan.price, discount, finalAmount, appliedCoupon, finalAmount === 0 ? 'active' : 'pending', validFrom, validUntil);

      const txId = `pay-${crypto.randomUUID()}`;
      db.prepare(`
        INSERT INTO payment_transactions (id, purchase_id, user_id, order_id, invoice_number, amount, currency, gateway, status, is_test_transaction, metadata_json)
        VALUES (?, ?, ?, ?, ?, ?, 'INR', 'mock_razorpay_dev', ?, 1, ?)
      `).run(txId, purchaseId, user.id, orderId, invoiceNo, finalAmount, finalAmount === 0 ? 'paid' : 'created', JSON.stringify({ plan_name: plan.name, dev_mode: true }));

      // HMAC signature that simulates Razorpay order signing
      const expectedSig = crypto.createHmac('sha256', WEBHOOK_SECRET).update(`${orderId}|${finalAmount}`).digest('hex');

      return sendJson(res, 201, {
        is_test_mode: true,
        order_id: orderId,
        purchase_id: purchaseId,
        invoice_number: invoiceNo,
        amount: finalAmount,
        discount,
        coupon_code: appliedCoupon,
        plan_name: plan.name,
        mock_signature: expectedSig,
      });
    }

    if (pathname === '/api/payments/verify' && method === 'POST') {
      const body = await readBody(req);
      const tx = db.prepare('SELECT * FROM payment_transactions WHERE order_id = ?').get(body.order_id);
      if (!tx || tx.user_id !== user.id) return sendJson(res, 404, { error: 'Order not found.' });

      if (body.simulate === 'failed') {
        db.prepare("UPDATE payment_transactions SET status = 'failed', failure_reason = ?, updated_at = datetime('now') WHERE id = ?")
          .run(body.reason || 'Simulated bank/UPI decline (Development Test Mode)', tx.id);
        db.prepare("UPDATE customer_purchases SET status = 'cancelled' WHERE id = ?").run(tx.purchase_id);
        return sendJson(res, 200, { status: 'failed', is_test_mode: true, message: 'Simulated payment failure recorded.' });
      }

      // Verify HMAC signature server-side (never trust frontend success flag alone!)
      const expectedSig = crypto.createHmac('sha256', WEBHOOK_SECRET).update(`${tx.order_id}|${tx.amount}`).digest('hex');
      if (body.mock_signature !== expectedSig) {
        return sendJson(res, 400, { error: 'Invalid payment signature. Transaction rejected.' });
      }

      if (tx.status === 'paid') {
        return sendJson(res, 200, { status: 'paid', already_processed: true, invoice_number: tx.invoice_number });
      }

      const paymentId = `MOCK-PAY-${Date.now()}`;
      const eventId = `evt_mock_${crypto.randomUUID().slice(0, 12)}`;
      db.prepare("UPDATE payment_transactions SET status = 'paid', payment_id = ?, webhook_processed = 1, webhook_event_id = ?, updated_at = datetime('now') WHERE id = ?")
        .run(paymentId, eventId, tx.id);
      db.prepare("UPDATE customer_purchases SET status = 'active' WHERE id = ?").run(tx.purchase_id);

      const purchase = db.prepare('SELECT * FROM customer_purchases WHERE id = ?').get(tx.purchase_id);
      if (purchase?.coupon_code) {
        db.prepare('UPDATE coupons SET used_count = used_count + 1 WHERE code = ?').run(purchase.coupon_code);
      }

      createNotification(user.id, 'payment', 'Payment Confirmed (Test Mode)', `Simulated payment of ₹${tx.amount} for ${purchase?.plan_name} succeeded. Invoice: ${tx.invoice_number}`);
      return sendJson(res, 200, { status: 'paid', is_test_mode: true, payment_id: paymentId, invoice_number: tx.invoice_number });
    }

    if (pathname === '/api/payments/history' && method === 'GET') {
      const transactions = db.prepare(`
        SELECT pt.*, cp.plan_name, cp.discount_amount, cp.coupon_code, cp.status as purchase_status, cp.valid_until
        FROM payment_transactions pt
        LEFT JOIN customer_purchases cp ON cp.id = pt.purchase_id
        WHERE pt.user_id = ?
        ORDER BY pt.created_at DESC
      `).all(user.id);
      const purchases = db.prepare('SELECT * FROM customer_purchases WHERE user_id = ? ORDER BY created_at DESC').all(user.id);
      return sendJson(res, 200, { transactions, purchases });
    }

    // =========================================================================
    // CONSULTATION BOOKINGS, SUPPORT & NOTIFICATIONS
    // =========================================================================
    if (pathname === '/api/bookings' && method === 'GET') {
      const rows = db.prepare(`
        SELECT b.*, u.full_name as consultant_name
        FROM consultation_bookings b
        LEFT JOIN users u ON u.id = b.consultant_id
        WHERE b.user_id = ?
        ORDER BY b.created_at DESC
      `).all(user.id);
      return sendJson(res, 200, { bookings: rows });
    }

    if (pathname === '/api/bookings' && method === 'POST') {
      const body = await readBody(req);
      if (!body.topic || !body.preferred_date || !body.preferred_slot) {
        return sendJson(res, 400, { error: 'Topic, preferred date, and time slot are required.' });
      }
      const assigned = db.prepare("SELECT consultant_id FROM consultant_assignments WHERE customer_id = ? AND status = 'active' LIMIT 1").get(user.id);
      const defaultConsultant = db.prepare("SELECT id FROM users WHERE role = 'consultant' LIMIT 1").get();
      const consultantId = assigned?.consultant_id || defaultConsultant?.id || null;
      const id = `bkg-${crypto.randomUUID()}`;
      db.prepare(`
        INSERT INTO consultation_bookings (id, user_id, consultant_id, plan_id, topic, preferred_date, preferred_slot, mode, notes, status, meeting_link)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'scheduled', 'https://meet.example.com/aadvik-consultation-demo')
      `).run(id, user.id, consultantId, body.plan_id || null, String(body.topic), String(body.preferred_date), String(body.preferred_slot), body.mode || 'video', String(body.notes || ''));
      createNotification(user.id, 'booking', 'Consultation Booked', `Your ${body.mode || 'video'} consultation for "${body.topic}" is scheduled on ${body.preferred_date} at ${body.preferred_slot}.`);
      return sendJson(res, 201, { booking: db.prepare('SELECT * FROM consultation_bookings WHERE id = ?').get(id) });
    }

    if (pathname === '/api/support' && method === 'GET') {
      const rows = db.prepare('SELECT * FROM support_requests WHERE user_id = ? ORDER BY created_at DESC').all(user.id);
      return sendJson(res, 200, { requests: rows });
    }

    if (pathname === '/api/support' && method === 'POST') {
      const body = await readBody(req);
      if (!body.subject || !body.message) return sendJson(res, 400, { error: 'Subject and message are required.' });
      const id = `sup-${crypto.randomUUID()}`;
      db.prepare('INSERT INTO support_requests (id, user_id, subject, category, message) VALUES (?, ?, ?, ?, ?)').run(
        id, user.id, String(body.subject), body.category || 'General', String(body.message)
      );
      return sendJson(res, 201, { request: db.prepare('SELECT * FROM support_requests WHERE id = ?').get(id) });
    }

    if (pathname === '/api/notifications' && method === 'GET') {
      const rows = db.prepare('SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 30').all(user.id);
      return sendJson(res, 200, { notifications: rows });
    }

    if (pathname === '/api/notifications/read-all' && method === 'POST') {
      db.prepare('UPDATE notifications SET is_read = 1 WHERE user_id = ?').run(user.id);
      return sendJson(res, 200, { success: true });
    }

    if (pathname === '/api/dashboard/customer' && method === 'GET') {
      const profile = db.prepare('SELECT * FROM business_profiles WHERE user_id = ?').get(user.id);
      const results = db.prepare('SELECT * FROM assessment_results WHERE user_id = ? ORDER BY created_at DESC').all(user.id).map(r => formatResult(r, user.id, user.role));
      const submissions = db.prepare('SELECT * FROM assessment_submissions WHERE user_id = ? ORDER BY started_at DESC').all(user.id);
      const roadmap = db.prepare('SELECT * FROM growth_roadmaps WHERE user_id = ? ORDER BY created_at DESC LIMIT 1').get(user.id);
      const tasks = roadmap ? db.prepare('SELECT * FROM roadmap_tasks WHERE roadmap_id = ? ORDER BY phase ASC, created_at ASC').all(roadmap.id) : [];
      const purchases = db.prepare('SELECT * FROM customer_purchases WHERE user_id = ? ORDER BY created_at DESC').all(user.id);
      const transactions = db.prepare('SELECT * FROM payment_transactions WHERE user_id = ? ORDER BY created_at DESC').all(user.id);
      const bookings = db.prepare(`SELECT b.*, u.full_name as consultant_name FROM consultation_bookings b LEFT JOIN users u ON u.id = b.consultant_id WHERE b.user_id = ? ORDER BY b.created_at DESC`).all(user.id);
      const support = db.prepare('SELECT * FROM support_requests WHERE user_id = ? ORDER BY created_at DESC').all(user.id);
      const notifications = db.prepare('SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 20').all(user.id);
      const saasEnquiries = db.prepare('SELECT * FROM saas_enquiries WHERE user_id = ? ORDER BY created_at DESC').all(user.id);
      return sendJson(res, 200, {
        profile,
        latest_report: results[0] || null,
        previous_report: results[1] || null,
        reports: results,
        submissions,
        roadmap: roadmap || null,
        tasks,
        purchases,
        transactions,
        bookings,
        support,
        notifications,
        saas_enquiries: saasEnquiries,
      });
    }

    // =========================================================================
    // CONSULTANT DASHBOARD (Restricted to assigned customers!)
    // =========================================================================
    if (pathname.startsWith('/api/consultant/')) {
      if (user.role !== 'consultant' && user.role !== 'admin') {
        return sendJson(res, 403, { error: 'Consultant privileges required.' });
      }

      if (pathname === '/api/consultant/overview' && method === 'GET') {
        const customers = user.role === 'admin'
          ? db.prepare(`
              SELECT u.id, u.full_name, u.email, u.phone, bp.business_name, bp.industry_name, bp.location,
                     (SELECT overall_score FROM assessment_results WHERE user_id = u.id ORDER BY created_at DESC LIMIT 1) as latest_score,
                     (SELECT band_label FROM assessment_results WHERE user_id = u.id ORDER BY created_at DESC LIMIT 1) as latest_band
              FROM users u LEFT JOIN business_profiles bp ON bp.user_id = u.id WHERE u.role = 'customer'
            `).all()
          : db.prepare(`
              SELECT u.id, u.full_name, u.email, u.phone, bp.business_name, bp.industry_name, bp.location,
                     (SELECT overall_score FROM assessment_results WHERE user_id = u.id ORDER BY created_at DESC LIMIT 1) as latest_score,
                     (SELECT band_label FROM assessment_results WHERE user_id = u.id ORDER BY created_at DESC LIMIT 1) as latest_band
              FROM consultant_assignments ca
              JOIN users u ON u.id = ca.customer_id
              LEFT JOIN business_profiles bp ON bp.user_id = u.id
              WHERE ca.consultant_id = ? AND ca.status = 'active'
            `).all(user.id);

        const bookings = user.role === 'admin'
          ? db.prepare(`SELECT b.*, u.full_name as customer_name, bp.business_name FROM consultation_bookings b JOIN users u ON u.id = b.user_id LEFT JOIN business_profiles bp ON bp.user_id = b.user_id ORDER BY b.preferred_date ASC`).all()
          : db.prepare(`SELECT b.*, u.full_name as customer_name, bp.business_name FROM consultation_bookings b JOIN users u ON u.id = b.user_id LEFT JOIN business_profiles bp ON bp.user_id = b.user_id WHERE b.consultant_id = ? ORDER BY b.preferred_date ASC`).all(user.id);

        return sendJson(res, 200, { customers, bookings });
      }

      params = matchPath('/api/consultant/customers/:id', pathname);
      if (params && method === 'GET') {
        if (user.role === 'consultant' && !isConsultantAssigned(user.id, params.id)) {
          return sendJson(res, 403, { error: 'You are not assigned to this customer.' });
        }
        const customer = db.prepare('SELECT id, email, full_name, phone FROM users WHERE id = ?').get(params.id);
        const profile = db.prepare('SELECT * FROM business_profiles WHERE user_id = ?').get(params.id);
        const reports = db.prepare('SELECT * FROM assessment_results WHERE user_id = ? ORDER BY created_at DESC').all(params.id).map(r => formatResult(r, user.id, user.role));
        const notes = db.prepare('SELECT n.*, u.full_name as author_name FROM client_notes n JOIN users u ON u.id = n.author_id WHERE n.customer_id = ? ORDER BY n.created_at DESC').all(params.id);
        const roadmap = db.prepare('SELECT * FROM growth_roadmaps WHERE user_id = ? ORDER BY created_at DESC LIMIT 1').get(params.id);
        const tasks = roadmap ? db.prepare('SELECT * FROM roadmap_tasks WHERE roadmap_id = ? ORDER BY phase ASC').all(roadmap.id) : [];
        return sendJson(res, 200, { customer, profile, reports, notes, roadmap: roadmap || null, tasks });
      }

      params = matchPath('/api/consultant/customers/:id/notes', pathname);
      if (params && method === 'POST') {
        if (user.role === 'consultant' && !isConsultantAssigned(user.id, params.id)) {
          return sendJson(res, 403, { error: 'You are not assigned to this customer.' });
        }
        const body = await readBody(req);
        if (!body.note_text?.trim()) return sendJson(res, 400, { error: 'Note text is required.' });
        const id = `note-${crypto.randomUUID()}`;
        db.prepare('INSERT INTO client_notes (id, customer_id, author_id, author_role, note_text, note_type) VALUES (?, ?, ?, ?, ?, ?)').run(
          id, params.id, user.id, user.role, body.note_text.trim(), body.note_type || 'consultation'
        );
        return sendJson(res, 201, { note: db.prepare('SELECT * FROM client_notes WHERE id = ?').get(id) });
      }
    }

    // =========================================================================
    // ADMIN PANEL API
    // =========================================================================
    if (pathname.startsWith('/api/admin/')) {
      if (user.role !== 'admin') return sendJson(res, 403, { error: 'Administrator privileges required.' });

      if (pathname === '/api/admin/overview' && method === 'GET') {
        const stats = {
          total_customers: db.prepare("SELECT COUNT(*) as c FROM users WHERE role = 'customer'").get().c,
          registered_businesses: db.prepare('SELECT COUNT(*) as c FROM business_profiles WHERE length(trim(business_name)) > 0').get().c,
          total_submissions: db.prepare('SELECT COUNT(*) as c FROM assessment_submissions').get().c,
          completed_assessments: db.prepare("SELECT COUNT(*) as c FROM assessment_submissions WHERE status = 'completed'").get().c,
          avg_health_score: Math.round(db.prepare('SELECT COALESCE(AVG(overall_score), 0) as a FROM assessment_results').get().a),
          paid_plans: db.prepare("SELECT COUNT(*) as c FROM customer_purchases WHERE status = 'active' AND final_amount > 0").get().c,
          consulting_bookings: db.prepare('SELECT COUNT(*) as c FROM consultation_bookings').get().c,
          saas_enquiries: db.prepare('SELECT COUNT(*) as c FROM saas_enquiries').get().c,
          total_revenue: db.prepare("SELECT COALESCE(SUM(amount), 0) as s FROM payment_transactions WHERE status = 'paid'").get().s,
        };
        const industryDistribution = db.prepare(`
          SELECT c.name as industry, COUNT(bp.id) as count
          FROM business_categories c
          LEFT JOIN business_profiles bp ON bp.category_id = c.id
          GROUP BY c.id ORDER BY count DESC
        `).all();
        const customers = db.prepare(`
          SELECT u.id, u.full_name, u.email, u.phone, u.created_at, bp.business_name, bp.industry_name,
                 (SELECT overall_score FROM assessment_results WHERE user_id = u.id ORDER BY created_at DESC LIMIT 1) as latest_score
          FROM users u LEFT JOIN business_profiles bp ON bp.user_id = u.id WHERE u.role = 'customer' ORDER BY u.created_at DESC
        `).all();
        const consultants = db.prepare(`SELECT id, full_name, email, phone FROM users WHERE role = 'consultant'`).all();
        const assignments = db.prepare(`
          SELECT ca.*, c.full_name as customer_name, con.full_name as consultant_name
          FROM consultant_assignments ca
          JOIN users c ON c.id = ca.customer_id
          JOIN users con ON con.id = ca.consultant_id
        `).all();
        const categories = db.prepare('SELECT * FROM business_categories ORDER BY sort_order ASC').all();
        const sections = db.prepare('SELECT * FROM assessment_sections ORDER BY sort_order ASC').all();
        const questions = db.prepare(`
          SELECT q.*, s.title as section_title, c.name as category_name
          FROM assessment_questions q
          JOIN assessment_sections s ON s.id = q.section_id
          LEFT JOIN business_categories c ON c.id = q.category_id
          ORDER BY s.sort_order ASC, q.sort_order ASC
        `).all();
        const plans = db.prepare('SELECT * FROM consulting_plans ORDER BY sort_order ASC').all().map(p => ({ ...p, features: safeJsonParse(p.features_json, []) }));
        const products = db.prepare('SELECT * FROM software_products ORDER BY sort_order ASC').all().map(p => ({ ...p, features: safeJsonParse(p.features_json, []) }));
        const rules = db.prepare('SELECT * FROM recommendation_rules ORDER BY rowid DESC').all();
        const payments = db.prepare(`
          SELECT pt.*, u.full_name as customer_name, cp.plan_name
          FROM payment_transactions pt
          JOIN users u ON u.id = pt.user_id
          LEFT JOIN customer_purchases cp ON cp.id = pt.purchase_id
          ORDER BY pt.created_at DESC
        `).all();
        const bookings = db.prepare(`
          SELECT b.*, u.full_name as customer_name, con.full_name as consultant_name
          FROM consultation_bookings b
          JOIN users u ON u.id = b.user_id
          LEFT JOIN users con ON con.id = b.consultant_id
          ORDER BY b.created_at DESC
        `).all();
        const coupons = db.prepare('SELECT * FROM coupons ORDER BY rowid DESC').all();
        const saasEnquiries = db.prepare('SELECT * FROM saas_enquiries ORDER BY created_at DESC').all();
        const auditLogs = db.prepare('SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT 40').all();
        const testimonials = db.prepare('SELECT * FROM bgi_testimonials ORDER BY sort_order ASC').all();
        return sendJson(res, 200, {
          stats, industryDistribution, customers, consultants, assignments,
          categories, sections, questions, plans, products, rules,
          payments, bookings, coupons, saasEnquiries, auditLogs, testimonials,
        });
      }

      if (pathname === '/api/admin/categories' && method === 'POST') {
        const b = await readBody(req);
        if (!b.name) return sendJson(res, 400, { error: 'Category name is required.' });
        const slug = String(b.slug || b.name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
        const id = `cat-${crypto.randomUUID().slice(0, 8)}`;
        db.prepare('INSERT INTO business_categories (id, slug, name, description, sort_order) VALUES (?, ?, ?, ?, ?)').run(id, slug, b.name, b.description || '', Number(b.sort_order) || 99);
        logAudit(user, 'create_category', 'business_categories', id, { name: b.name });
        return sendJson(res, 201, { id });
      }

      if (pathname === '/api/admin/questions' && method === 'POST') {
        const b = await readBody(req);
        if (!b.section_id || !b.question_text || !b.question_type) {
          return sendJson(res, 400, { error: 'Section, text, and type are required.' });
        }
        const id = `q-${crypto.randomUUID().slice(0, 8)}`;
        db.prepare(`
          INSERT INTO assessment_questions (id, section_id, category_id, question_text, help_text, question_type, weight, sort_order)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `).run(id, b.section_id, b.category_id || null, b.question_text, b.help_text || '', b.question_type, Number(b.weight) || 1, Number(b.sort_order) || 50);
        if (b.question_type === 'yes_no') {
          db.prepare('INSERT INTO assessment_options (id, question_id, label, value, score, sort_order) VALUES (?, ?, ?, ?, ?, ?)').run(`${id}-yes`, id, 'Yes', 'yes', 10, 1);
          db.prepare('INSERT INTO assessment_options (id, question_id, label, value, score, sort_order) VALUES (?, ?, ?, ?, ?, ?)').run(`${id}-no`, id, 'No', 'no', 2, 2);
        } else if (Array.isArray(b.options)) {
          b.options.forEach((opt, i) => {
            db.prepare('INSERT INTO assessment_options (id, question_id, label, value, score, sort_order) VALUES (?, ?, ?, ?, ?, ?)')
              .run(`${id}-opt-${i}`, id, opt.label, opt.value || `opt_${i}`, Number(opt.score) || 0, i);
          });
        }
        logAudit(user, 'create_question', 'assessment_questions', id, { text: b.question_text });
        return sendJson(res, 201, { id });
      }

      params = matchPath('/api/admin/plans/:id', pathname);
      if (params && method === 'PUT') {
        const b = await readBody(req);
        db.prepare(`
          UPDATE consulting_plans SET name = ?, price = ?, price_prefix = ?, short_description = ?, validity_days = ?, is_active = ?
          WHERE id = ?
        `).run(String(b.name), Number(b.price) || 0, String(b.price_prefix || ''), String(b.short_description || ''), Number(b.validity_days) || 90, b.is_active ? 1 : 0, params.id);
        logAudit(user, 'update_plan', 'consulting_plans', params.id, { price: b.price, name: b.name });
        return sendJson(res, 200, { success: true });
      }

      params = matchPath('/api/admin/sections/:id', pathname);
      if (params && method === 'PUT') {
        const b = await readBody(req);
        db.prepare('UPDATE assessment_sections SET weight = ?, title = ? WHERE id = ?').run(Number(b.weight) || 10, String(b.title), params.id);
        logAudit(user, 'update_section_weight', 'assessment_sections', params.id, { weight: b.weight });
        return sendJson(res, 200, { success: true });
      }

      if (pathname === '/api/admin/assignments' && method === 'POST') {
        const b = await readBody(req);
        if (!b.consultant_id || !b.customer_id) return sendJson(res, 400, { error: 'Consultant and customer required.' });
        db.prepare(`
          INSERT INTO consultant_assignments (id, consultant_id, customer_id, assigned_by, status)
          VALUES (?, ?, ?, ?, 'active')
          ON CONFLICT(consultant_id, customer_id) DO UPDATE SET status = 'active'
        `).run(`asg-${crypto.randomUUID().slice(0, 8)}`, b.consultant_id, b.customer_id, user.id);
        logAudit(user, 'assign_consultant', 'consultant_assignments', b.customer_id, { consultant_id: b.consultant_id });
        return sendJson(res, 201, { success: true });
      }

      if (pathname === '/api/admin/coupons' && method === 'POST') {
        const b = await readBody(req);
        if (!b.code || !b.discount_value) return sendJson(res, 400, { error: 'Code and value required.' });
        const id = `cpn-${crypto.randomUUID().slice(0, 8)}`;
        db.prepare('INSERT INTO coupons (id, code, discount_type, discount_value, max_uses) VALUES (?, ?, ?, ?, ?)').run(
          id, String(b.code).trim().toUpperCase(), b.discount_type === 'fixed' ? 'fixed' : 'percent', Number(b.discount_value), Number(b.max_uses) || 100
        );
        logAudit(user, 'create_coupon', 'coupons', id, { code: b.code });
        return sendJson(res, 201, { id });
      }

      params = matchPath('/api/admin/payments/:id', pathname);
      if (params && method === 'PATCH') {
        const b = await readBody(req);
        if (!['paid', 'failed', 'refunded', 'cancelled'].includes(b.status)) {
          return sendJson(res, 400, { error: 'Invalid status.' });
        }
        db.prepare("UPDATE payment_transactions SET status = ?, updated_at = datetime('now') WHERE id = ?").run(b.status, params.id);
        const tx = db.prepare('SELECT purchase_id FROM payment_transactions WHERE id = ?').get(params.id);
        if (tx?.purchase_id && (b.status === 'refunded' || b.status === 'cancelled')) {
          db.prepare('UPDATE customer_purchases SET status = ? WHERE id = ?').run(b.status, tx.purchase_id);
        }
        logAudit(user, 'update_payment_status', 'payment_transactions', params.id, { status: b.status });
        return sendJson(res, 200, { success: true });
      }

      if (pathname === '/api/admin/rules' && method === 'POST') {
        const b = await readBody(req);
        if (!b.name || !b.title || !b.rationale || !b.action_step) return sendJson(res, 400, { error: 'Required rule fields missing.' });
        const id = `rr-${crypto.randomUUID().slice(0, 8)}`;
        db.prepare(`
          INSERT INTO recommendation_rules (id, name, section_slug, category_slug, trigger_operator, trigger_value, recommendation_type, title, rationale, action_step, priority, recommended_product_slug, timeline_phase)
          VALUES (?, ?, ?, ?, 'lt', ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(id, b.name, b.section_slug || null, b.category_slug || null, String(b.trigger_value || '65'), b.recommendation_type || 'consulting', b.title, b.rationale, b.action_step, b.priority || 'medium', b.recommended_product_slug || null, b.timeline_phase || '30_days');
        logAudit(user, 'create_recommendation_rule', 'recommendation_rules', id, { name: b.name });
        return sendJson(res, 201, { id });
      }
    }

    return sendJson(res, 404, { error: `API route not found: ${method} ${pathname}` });
  } catch (err) {
    console.error('[BGI API Error]', err);
    return sendJson(res, 500, { error: err.message || 'Internal server error' });
  }
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`[BGI API] Local SQLite API running at http://127.0.0.1:${PORT} (DEV/TEST MODE ONLY)`);
});
