/**
 * Client-side preview fallback for static Vercel deployments (when /api/* returns 404).
 * Uses browser localStorage ONLY so the full Business Health Check journey can be
 * demonstrated before Supabase / serverless backend is connected.
 *
 * Locally (when server/index.mjs is running), /api/* is always used instead.
 */
import { BGI_FALLBACK_CATALOG } from './bgiFallbackCatalog';
import { submitContactEnquiry } from './supabase';

const STORE_KEY = 'aadvik_bgi_preview_store_v2';
const SESSION_KEY = 'aadvik_bgi_preview_user_v1';

const CORE_QUESTIONS: any[] = [
  { id: 'q-str-1', section_id: 'sec-strategy', category_id: null, question_text: 'Do you have documented 12-month revenue and growth targets?', help_text: 'Written targets help align team execution.', question_type: 'multiple_choice', weight: 1, sort_order: 1, options: [
    { id: 'o1', label: 'No written targets', value: 'none', score: 1 },
    { id: 'o2', label: 'Informal goals in mind', value: 'informal', score: 4 },
    { id: 'o3', label: 'Annual targets written down', value: 'annual', score: 7 },
    { id: 'o4', label: 'Quarterly milestones reviewed regularly', value: 'quarterly', score: 10 },
  ]},
  { id: 'q-str-2', section_id: 'sec-strategy', category_id: null, question_text: 'How clearly differentiated is your business from local competitors?', help_text: '1 = Very similar, 5 = Clear unique positioning', question_type: 'rating_scale', weight: 1, sort_order: 2, numeric_min: 1, numeric_max: 5, options: [] },
  { id: 'q-sal-1', section_id: 'sec-sales', category_id: null, question_text: 'How do you currently track leads and sales follow-ups?', help_text: 'Visibility prevents lost enquiries.', question_type: 'multiple_choice', weight: 1, sort_order: 1, options: [
    { id: 's1', label: 'No formal tracking', value: 'none', score: 1 },
    { id: 's2', label: 'Diaries, notebooks or WhatsApp memory', value: 'manual', score: 3 },
    { id: 's3', label: 'Excel / Google Sheets', value: 'sheets', score: 6 },
    { id: 's4', label: 'Dedicated CRM with automated reminders', value: 'crm', score: 10 },
  ]},
  { id: 'q-sal-2', section_id: 'sec-sales', category_id: null, question_text: 'Do you review weekly or monthly sales conversion rates?', help_text: '', question_type: 'yes_no', weight: 1, sort_order: 2, options: [
    { id: 'sy', label: 'Yes', value: 'yes', score: 10 },
    { id: 'sn', label: 'No', value: 'no', score: 2 },
  ]},
  { id: 'q-mkt-1', section_id: 'sec-marketing', category_id: null, question_text: 'How consistently do you run marketing and lead-generation activities?', help_text: '', question_type: 'multiple_choice', weight: 1, sort_order: 1, options: [
    { id: 'm1', label: 'Mostly word-of-mouth only', value: 'wom', score: 2 },
    { id: 'm2', label: 'Occasional social posts or flyers', value: 'occasional', score: 4 },
    { id: 'm3', label: 'Regular content and local campaigns', value: 'regular', score: 7 },
    { id: 'm4', label: 'Planned multi-channel campaigns with ROI tracking', value: 'tracked', score: 10 },
  ]},
  { id: 'q-cus-1', section_id: 'sec-customer', category_id: null, question_text: 'How do you manage repeat customer relationships and feedback?', help_text: '', question_type: 'multiple_choice', weight: 1, sort_order: 1, options: [
    { id: 'c1', label: 'Rarely follow up after purchase', value: 'rarely', score: 2 },
    { id: 'c2', label: 'Manual phone/WhatsApp check-ins', value: 'manual', score: 5 },
    { id: 'c3', label: 'Structured database with periodic outreach', value: 'structured', score: 8 },
    { id: 'c4', label: 'Automated retention, loyalty & feedback flows', value: 'automated', score: 10 },
  ]},
  { id: 'q-ops-1', section_id: 'sec-ops', category_id: null, question_text: 'How dependent are daily operations on the owner being physically present?', help_text: '', question_type: 'multiple_choice', weight: 1, sort_order: 1, options: [
    { id: 'op1', label: 'Cannot run without owner', value: 'dependent', score: 2 },
    { id: 'op2', label: 'Runs briefly, major decisions wait', value: 'partial', score: 5 },
    { id: 'op3', label: 'Team handles routine work with SOPs', value: 'sops', score: 8 },
    { id: 'op4', label: 'System-driven with delegated leadership', value: 'delegated', score: 10 },
  ]},
  { id: 'q-fin-1', section_id: 'sec-finance', category_id: null, question_text: 'How do you generate invoices and maintain daily billing records?', help_text: '', question_type: 'multiple_choice', weight: 1, sort_order: 1, options: [
    { id: 'f1', label: 'Handwritten bills / paper books', value: 'paper', score: 2 },
    { id: 'f2', label: 'Basic spreadsheets or disconnected tools', value: 'sheets', score: 5 },
    { id: 'f3', label: 'Digital billing software (desktop only)', value: 'desktop', score: 7 },
    { id: 'f4', label: 'Cloud billing/accounting with real-time reports', value: 'cloud', score: 10 },
  ]},
  { id: 'q-inv-1', section_id: 'sec-inventory', category_id: null, question_text: 'How accurately do you track stock, raw materials, or key service resources?', help_text: '', question_type: 'multiple_choice', weight: 1, sort_order: 1, options: [
    { id: 'i1', label: 'Physical estimation only', value: 'estimate', score: 2 },
    { id: 'i2', label: 'Monthly manual stock counts', value: 'manual', score: 5 },
    { id: 'i3', label: 'Digital stock sheet updated periodically', value: 'sheets', score: 7 },
    { id: 'i4', label: 'Real-time inventory / resource management system', value: 'realtime', score: 10 },
  ]},
  { id: 'q-hr-1', section_id: 'sec-hr', category_id: null, question_text: 'How clear are team roles, KPIs, and accountability?', help_text: '', question_type: 'multiple_choice', weight: 1, sort_order: 1, options: [
    { id: 'h1', label: 'Informal, everyone does everything', value: 'informal', score: 2 },
    { id: 'h2', label: 'Basic job roles, no formal KPIs', value: 'basic', score: 5 },
    { id: 'h3', label: 'Written roles with periodic reviews', value: 'written', score: 8 },
    { id: 'h4', label: 'Clear KPIs, incentives & structured onboarding', value: 'kpi', score: 10 },
  ]},
  { id: 'q-tec-1', section_id: 'sec-tech', category_id: null, question_text: 'Do you have a single dashboard or report to monitor overall business health?', help_text: '', question_type: 'multiple_choice', weight: 1, sort_order: 1, options: [
    { id: 't1', label: 'No consolidated reporting', value: 'none', score: 1 },
    { id: 't2', label: 'Check multiple apps/notebooks manually', value: 'fragmented', score: 4 },
    { id: 't3', label: 'Monthly Excel summary prepared by staff', value: 'excel', score: 7 },
    { id: 't4', label: 'Live digital dashboard with automated insights', value: 'live', score: 10 },
  ]},
  { id: 'q-gro-1', section_id: 'sec-growth', category_id: null, question_text: 'How ready is your current model to expand into a new branch, city, or digital channel?', help_text: '1 = Not ready, 5 = Repeatable and ready', question_type: 'rating_scale', weight: 1, sort_order: 1, numeric_min: 1, numeric_max: 5, options: [] },
];

const INDUSTRY_QUESTIONS: Record<string, any[]> = {
  'cat-food': [
    { id: 'q-fod-1', section_id: 'sec-ops', category_id: 'cat-food', question_text: '[Restaurant/Cafe] How do you manage table orders, KOTs, and delivery app reconciliations?', help_text: '', question_type: 'multiple_choice', weight: 1, sort_order: 10, options: [
      { id: 'fd1', label: 'Paper KOTs and manual totals', value: 'paper', score: 2 },
      { id: 'fd2', label: 'Basic billing machine without aggregator sync', value: 'basic', score: 5 },
      { id: 'fd3', label: 'POS with inventory & recipe mapping', value: 'pos', score: 8 },
      { id: 'fd4', label: 'Integrated POS, loyalty & automated food-cost tracking', value: 'integrated', score: 10 },
    ]},
    { id: 'q-fod-2', section_id: 'sec-marketing', category_id: 'cat-food', question_text: '[Restaurant/Cafe] Do you actively manage Google Reviews and local food discovery SEO?', help_text: '', question_type: 'yes_no', weight: 1, sort_order: 11, options: [
      { id: 'fdy', label: 'Yes', value: 'yes', score: 10 }, { id: 'fdn', label: 'No', value: 'no', score: 3 },
    ]},
  ],
  'cat-retail': [
    { id: 'q-ret-1', section_id: 'sec-inventory', category_id: 'cat-retail', question_text: '[Retail] How do you identify slow-moving or dead stock across shelves?', help_text: '', question_type: 'multiple_choice', weight: 1, sort_order: 10, options: [
      { id: 'r1', label: 'Notice only when shelf is dusty', value: 'none', score: 2 },
      { id: 'r2', label: 'Periodic manual checks', value: 'manual', score: 5 },
      { id: 'r3', label: 'Billing tool flags slow movers', value: 'software', score: 8 },
      { id: 'r4', label: 'Automated reorder & aging stock alerts', value: 'auto', score: 10 },
    ]},
  ],
  'cat-const': [
    { id: 'q-con-1', section_id: 'sec-ops', category_id: 'cat-const', question_text: '[Construction] How do you track daily site progress, labour attendance, and material consumption?', help_text: '', question_type: 'multiple_choice', weight: 1, sort_order: 10, options: [
      { id: 'co1', label: 'Phone calls & WhatsApp photos only', value: 'whatsapp', score: 2 },
      { id: 'co2', label: 'Site registers checked weekly', value: 'registers', score: 4 },
      { id: 'co3', label: 'Excel sheets updated by supervisors', value: 'excel', score: 7 },
      { id: 'co4', label: 'Dedicated Construction ERP with live site logs', value: 'erp', score: 10 },
    ]},
  ],
};

function readStore() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return {
    users: [
      { id: 'usr-consultant', email: 'consultant@aadvik.solutions', password: 'Consultant@123', full_name: 'Rohan Mehta (Lead Consultant)', phone: '+91 98261 00112', role: 'consultant', is_demo: 0 },
      { id: 'usr-admin', email: 'admin@aadvik.solutions', password: 'Admin@123', full_name: 'Aadvik Admin', phone: '+91 75664 45566', role: 'admin', is_demo: 0 },
    ],
    profiles: {},
    submissions: [],
    reports: [],
    tasks: [],
    purchases: [],
    transactions: [],
    bookings: [],
    support: [],
    notifications: [],
    notes: [],
  };
}

function writeStore(s: any) {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(s)); } catch {}
}

function getSessionUser() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

function setSessionUser(u: any | null) {
  try {
    if (u) localStorage.setItem(SESSION_KEY, JSON.stringify(u));
    else localStorage.removeItem(SESSION_KEY);
  } catch {}
}

function getCatName(catId: string) {
  return BGI_FALLBACK_CATALOG.categories.find(c => c.id === catId)?.name || 'General Business';
}

function scoreSubmission(submission: any, answers: Record<string, string>, profile: any) {
  const qs = [...CORE_QUESTIONS, ...(INDUSTRY_QUESTIONS[submission.category_id] || [])];
  const sectionScores = BGI_FALLBACK_CATALOG.sections.map((sec) => {
    const secQs = qs.filter(q => q.section_id === sec.id);
    let earned = 0;
    let possible = 0;
    secQs.forEach(q => {
      const val = answers[q.id];
      if (val === undefined || val === '') return;
      possible += 10;
      if (q.question_type === 'rating_scale') {
        earned += Math.max(1, Math.min(5, Number(val) || 1)) * 2;
      } else {
        const opt = (q.options || []).find((o: any) => o.value === val);
        earned += opt ? opt.score : 4;
      }
    });
    const score = possible > 0 ? Math.round((earned / possible) * 100) : 50;
    return {
      section_id: sec.id,
      slug: sec.slug,
      title: sec.title,
      weight: sec.weight,
      score,
      answered_count: possible / 10,
      status: score >= 75 ? 'strong' : score >= 50 ? 'developing' : 'critical',
    };
  });

  const weightSum = sectionScores.reduce((a, s) => a + s.weight, 0) || 100;
  const overall = Math.round(sectionScores.reduce((a, s) => a + s.score * s.weight, 0) / weightSum);
  const band = overall >= 80 ? 'Growth Ready' : overall >= 60 ? 'Structured & Emerging' : overall >= 40 ? 'Developing' : 'Critical Foundation';

  const sortedAsc = [...sectionScores].sort((a, b) => a.score - b.score);
  const sortedDesc = [...sectionScores].sort((a, b) => b.score - a.score);

  const recs = sortedAsc.filter(s => s.score < 70).slice(0, 5).map((s, idx) => ({
    id: `rec-${Date.now()}-${idx}`,
    recommendation_type: ['finance', 'sales', 'inventory', 'tech'].includes(s.slug) ? 'software' : 'consulting',
    title: s.slug === 'finance' ? 'Digitize Billing & Ledgers with PakkaChittha'
      : s.slug === 'sales' ? 'Implement CRM & Lead Follow-up System'
      : s.slug === 'inventory' ? 'Standardize Stock & Resource Tracking'
      : s.slug === 'tech' ? 'Set Up a Business Analytics Dashboard'
      : `Strengthen ${s.title} Processes`,
    rationale: `${s.title} scored ${s.score}/100 based on your self-reported responses, indicating opportunity for structured improvement.`,
    action_step: `Standardize core ${s.title.toLowerCase()} workflows and review weekly KPIs over the next ${idx < 2 ? 30 : 60} days.`,
    priority: s.score < 45 ? 'high' : 'medium',
    timeline_phase: idx < 2 ? '30_days' : idx < 4 ? '60_days' : '90_days',
    recommended_product_slug: s.slug === 'finance' || s.slug === 'inventory' ? 'pakkachittha'
      : s.slug === 'sales' ? 'crm-solutions'
      : s.slug === 'tech' ? 'custom-software' : null,
    evidence: { section: s.title, section_score: `${s.score}/100`, threshold: '< 70' },
  }));

  const report = {
    id: `res-${Date.now()}`,
    submission_id: submission.id,
    user_id: submission.user_id,
    overall_score: overall,
    band_label: band,
    scoring_version: 'v1.0-preview',
    created_at: new Date().toISOString(),
    completed_at: new Date().toISOString(),
    category_name: getCatName(submission.category_id),
    category_slug: BGI_FALLBACK_CATALOG.categories.find(c => c.id === submission.category_id)?.slug || 'other',
    business_profile: profile,
    section_scores: sectionScores,
    strengths: sortedDesc.slice(0, 3).map(s => ({ dimension: s.title, score: s.score, note: `${s.title} scored ${s.score}/100 in your self-reported check.` })),
    weaknesses: sortedAsc.slice(0, 3).map(s => ({ dimension: s.title, score: s.score, note: `${s.title} scored ${s.score}/100 and is a priority improvement area.` })),
    operational_gaps: sortedAsc.filter(s => s.score < 55).map(s => ({ dimension: s.title, score: s.score, gap: `Gap in ${s.title} (${s.score}/100).`, urgency: s.score < 40 ? 'high' : 'medium' })),
    high_priorities: sortedAsc.slice(0, 3).map((s, i) => ({ rank: i + 1, dimension: s.title, score: s.score, focus: `Focus on ${s.title.toLowerCase()} discipline.` })),
    opportunities: sortedDesc.slice(0, 2).map(s => ({ dimension: s.title, opportunity: `Leverage your strength in ${s.title.toLowerCase()}.` })),
    recommendations: recs,
    detailed_unlocked: false,
    disclaimer: 'Browser Preview Mode: This self-reported assessment is stored locally in your browser. It is not an audited financial or professional certification.',
  };

  const tasks = recs.map((r, i) => ({
    id: `tsk-${Date.now()}-${i}`,
    user_id: submission.user_id,
    phase: r.timeline_phase,
    title: r.title,
    description: r.action_step,
    priority: r.priority,
    status: 'todo',
  }));

  return { report, tasks };
}

export async function handleFallbackRequest(path: string, method: string, body: any): Promise<any> {
  const store = readStore();
  const user = getSessionUser();

  if (path === '/api/auth/me') return { user };

  if (path === '/api/auth/register' && method === 'POST') {
    const email = String(body.email || '').trim().toLowerCase();
    const newUser = {
      id: `usr-${Date.now()}`,
      email,
      password: String(body.password || ''),
      full_name: String(body.owner_name || body.full_name || 'Business Owner').trim(),
      phone: String(body.mobile || body.phone || ''),
      role: 'customer',
      is_demo: 1,
    };
    store.users = store.users.filter((u: any) => u.email !== email);
    store.users.push(newUser);
    store.profiles[newUser.id] = {
      id: `bp-${Date.now()}`,
      user_id: newUser.id,
      business_name: String(body.business_name || ''),
      owner_name: newUser.full_name,
      email,
      mobile: newUser.phone,
      category_id: body.category_id || 'cat-other',
      industry_name: getCatName(body.category_id || 'cat-other'),
      location: String(body.location || ''),
      branch_count: 1,
    };
    store.notifications.unshift({
      id: `ntf-${Date.now()}`, user_id: newUser.id, type: 'registration',
      title: 'Welcome to Aadvik Growth Preview',
      message: 'Your business profile is saved in browser preview mode. Complete your Business Health Assessment to get your report.',
      is_read: 0, created_at: new Date().toISOString(),
    });
    writeStore(store);
    // Sync every real Business Consulting registration straight to Admin (/admin/enquiries)
    submitContactEnquiry({
      name: newUser.full_name || String(body.business_name || 'Business Owner'),
      email: email || 'no-email@aadvik.solutions',
      phone: newUser.phone || undefined,
      service: 'Business Health Check — Registration',
      message: [
        `Business: ${String(body.business_name || '—')}`,
        `Industry: ${getCatName(body.category_id || 'cat-other')}`,
        `Location: ${String(body.location || '—')}`,
        `Owner: ${newUser.full_name || '—'}`,
        `Mobile: ${newUser.phone || '—'}`,
        `Email: ${email || '—'}`,
      ].join('\n'),
    }).catch(() => {});
    const safeUser = { id: newUser.id, email: newUser.email, full_name: newUser.full_name, phone: newUser.phone, role: newUser.role, is_demo: 1 };
    setSessionUser(safeUser);
    return { user: safeUser, token: `preview-${newUser.id}` };
  }

  if (path === '/api/auth/login' && method === 'POST') {
    const email = String(body.email || '').trim().toLowerCase();
    const found = store.users.find((u: any) => u.email === email && u.password === body.password);
    if (!found) throw new Error('Invalid email or password.');
    const safeUser = { id: found.id, email: found.email, full_name: found.full_name, phone: found.phone, role: found.role, is_demo: 1 };
    setSessionUser(safeUser);
    return { user: safeUser, token: `preview-${found.id}` };
  }

  if (path === '/api/auth/logout') {
    setSessionUser(null);
    return { success: true };
  }

  if (path === '/api/public/saas-enquiry') return { success: true };

  if (!user) throw new Error('Please sign in first.');

  if (path === '/api/profile' && method === 'GET') {
    return { profile: store.profiles[user.id] || { owner_name: user.full_name, email: user.email, mobile: user.phone, category_id: 'cat-retail' } };
  }
  if (path === '/api/profile' && method === 'PUT') {
    store.profiles[user.id] = { ...(store.profiles[user.id] || {}), ...body, industry_name: getCatName(body.category_id) };
    writeStore(store);
    return { profile: store.profiles[user.id] };
  }

  if (path.startsWith('/api/assessments/questionnaire')) {
    const url = new URL(path, 'http://localhost');
    const catId = url.searchParams.get('category_id') || 'cat-retail';
    const qs = [...CORE_QUESTIONS, ...(INDUSTRY_QUESTIONS[catId] || [])];
    const sections = BGI_FALLBACK_CATALOG.sections
      .map(sec => ({ ...sec, questions: qs.filter(q => q.section_id === sec.id) }))
      .filter(s => s.questions.length > 0);
    return { sections, total_questions: qs.length };
  }

  if (path === '/api/assessments/submissions' && method === 'POST') {
    const sub = {
      id: `sub-${Date.now()}`,
      user_id: user.id,
      category_id: body.category_id || store.profiles[user.id]?.category_id || 'cat-retail',
      status: 'in_progress',
      current_section_index: 0,
      answers: {},
      started_at: new Date().toISOString(),
    };
    store.submissions.unshift(sub);
    writeStore(store);
    return { submission: sub };
  }

  const subMatch = path.match(/^\/api\/assessments\/submissions\/([^/]+)(\/answers|\/submit)?$/);
  if (subMatch) {
    const sub = store.submissions.find((s: any) => s.id === decodeURIComponent(subMatch[1]));
    if (!sub) throw new Error('Submission not found.');
    if (subMatch[2] === '/answers') {
      sub.answers = { ...(sub.answers || {}), ...(body.answers || {}) };
      sub.current_section_index = body.current_section_index ?? sub.current_section_index;
      writeStore(store);
      return { saved: Object.keys(body.answers || {}).length };
    }
    if (subMatch[2] === '/submit') {
      sub.answers = { ...(sub.answers || {}), ...(body.answers || {}) };
      sub.status = 'completed';
      const profile = store.profiles[user.id] || {};
      const { report, tasks } = scoreSubmission(sub, sub.answers, profile);
      store.reports.unshift(report);
      store.tasks = [...tasks, ...store.tasks.filter((t: any) => t.user_id !== user.id)];
      writeStore(store);

      // Sync completed assessment + short growth review directly to Admin (/admin/enquiries)
      const strengthsTxt = (report.strengths || []).map((s: any) => `${s.dimension} (${s.score}/100)`).join(', ');
      const gapsTxt = (report.weaknesses || []).map((w: any) => `${w.dimension} (${w.score}/100)`).join(', ');
      const recTxt = (report.recommendations || []).slice(0, 3).map((r: any, i: number) => `${i + 1}. ${r.title}`).join('\n');
      submitContactEnquiry({
        name: profile.owner_name || user.full_name || profile.business_name || 'Business Owner',
        email: profile.email || user.email || 'no-email@aadvik.solutions',
        phone: profile.mobile || user.phone || undefined,
        service: `Business Health Check — ${report.overall_score}/100 (${report.band_label})`,
        message: [
          `Business: ${profile.business_name || '—'}`,
          `Industry: ${report.category_name || '—'}`,
          `Location: ${profile.location || '—'}`,
          `Overall Score: ${report.overall_score}/100 (${report.band_label})`,
          `Strengths: ${strengthsTxt || '—'}`,
          `Priority Gaps: ${gapsTxt || '—'}`,
          `Top Suggestions:\n${recTxt || '—'}`,
          `Total Questions Answered: ${Object.keys(sub.answers || {}).length}`,
        ].join('\n'),
      }).catch(() => {});

      return { result: report };
    }
    return { submission: sub, answers: sub.answers || {} };
  }

  if (path.startsWith('/api/reports/')) {
    const id = decodeURIComponent(path.split('/').pop() || '');
    const report = store.reports.find((r: any) => r.id === id || r.submission_id === id);
    if (!report) throw new Error('Report not found.');
    return { report };
  }
  if (path.startsWith('/api/reports')) {
    return { reports: store.reports.filter((r: any) => r.user_id === user.id) };
  }

  if (path.startsWith('/api/roadmap/tasks/') && method === 'PATCH') {
    const id = decodeURIComponent(path.split('/').pop() || '');
    const task = store.tasks.find((t: any) => t.id === id);
    if (task) { task.status = body.status; writeStore(store); }
    return { task };
  }

  if (path === '/api/bookings' && method === 'POST') {
    const b = { id: `bkg-${Date.now()}`, user_id: user.id, ...body, status: 'scheduled', consultant_name: 'Rohan Mehta (Preview)', created_at: new Date().toISOString() };
    store.bookings.unshift(b);
    writeStore(store);
    return { booking: b };
  }

  if (path === '/api/support' && method === 'POST') {
    const s = { id: `sup-${Date.now()}`, user_id: user.id, ...body, status: 'open', created_at: new Date().toISOString() };
    store.support.unshift(s);
    writeStore(store);
    return { request: s };
  }

  if (path === '/api/payments/validate-coupon') {
    const code = String(body.code || '').toUpperCase();
    if (code === 'AADVIK10') return { coupon: { code, discount_type: 'percent', discount_value: 10 } };
    if (code === 'GROWTH200') return { coupon: { code, discount_type: 'fixed', discount_value: 200 } };
    throw new Error('Invalid coupon. Try AADVIK10 or GROWTH200.');
  }
  if (path === '/api/payments/create-order') {
    const plan = BGI_FALLBACK_CATALOG.plans.find(p => p.id === body.plan_id || p.slug === body.plan_id);
    return { is_test_mode: true, order_id: `ORD-PREVIEW-${Date.now()}`, invoice_number: `INV-PREVIEW-${Math.floor(Math.random() * 9000 + 1000)}`, amount: plan?.price || 0, plan_name: plan?.name || 'Plan', mock_signature: 'preview_sig' };
  }
  if (path === '/api/payments/verify') {
    const paid = body.simulate !== 'failed';
    store.transactions.unshift({ id: `tx-${Date.now()}`, user_id: user.id, order_id: body.order_id, invoice_number: `INV-PREVIEW-${Math.floor(Math.random() * 9000 + 1000)}`, amount: 0, status: paid ? 'paid' : 'failed', created_at: new Date().toISOString() });
    writeStore(store);
    return paid
      ? { status: 'paid', is_test_mode: true, payment_id: `MOCK-PREVIEW-${Date.now()}`, invoice_number: store.transactions[0].invoice_number }
      : { status: 'failed', is_test_mode: true, message: 'Simulated payment failure recorded (preview mode).' };
  }

  if (path === '/api/notifications/read-all') {
    store.notifications.forEach((n: any) => { if (n.user_id === user.id) n.is_read = 1; });
    writeStore(store);
    return { success: true };
  }

  if (path === '/api/dashboard/customer') {
    const userReports = store.reports.filter((r: any) => r.user_id === user.id);
    return {
      profile: store.profiles[user.id] || { owner_name: user.full_name, email: user.email, mobile: user.phone },
      latest_report: userReports[0] || null,
      previous_report: userReports[1] || null,
      reports: userReports,
      submissions: store.submissions.filter((s: any) => s.user_id === user.id),
      tasks: store.tasks.filter((t: any) => t.user_id === user.id),
      purchases: store.purchases.filter((p: any) => p.user_id === user.id),
      transactions: store.transactions.filter((t: any) => t.user_id === user.id),
      bookings: store.bookings.filter((b: any) => b.user_id === user.id),
      support: store.support.filter((s: any) => s.user_id === user.id),
      notifications: store.notifications.filter((n: any) => n.user_id === user.id),
      saas_enquiries: [],
    };
  }

  if (path === '/api/consultant/overview') {
    return { customers: store.users.filter((u: any) => u.role === 'customer').map((u: any) => ({ ...u, business_name: store.profiles[u.id]?.business_name, industry_name: store.profiles[u.id]?.industry_name, latest_score: store.reports.find((r: any) => r.user_id === u.id)?.overall_score })), bookings: store.bookings };
  }
  if (path.startsWith('/api/consultant/customers/')) {
    const cid = decodeURIComponent(path.split('/')[4]);
    const cust = store.users.find((u: any) => u.id === cid);
    return { customer: cust, profile: store.profiles[cid] || {}, reports: store.reports.filter((r: any) => r.user_id === cid), notes: store.notes.filter((n: any) => n.customer_id === cid), tasks: store.tasks.filter((t: any) => t.user_id === cid) };
  }

  if (path === '/api/admin/overview') {
    return {
      stats: {
        total_customers: store.users.filter((u: any) => u.role === 'customer').length,
        registered_businesses: Object.keys(store.profiles).length,
        total_submissions: store.submissions.length,
        completed_assessments: store.reports.length,
        avg_health_score: store.reports.length ? Math.round(store.reports.reduce((a: number, r: any) => a + r.overall_score, 0) / store.reports.length) : 0,
        paid_plans: store.transactions.filter((t: any) => t.status === 'paid').length,
        consulting_bookings: store.bookings.length,
        saas_enquiries: 0,
        total_revenue: 0,
      },
      industryDistribution: BGI_FALLBACK_CATALOG.categories.map(c => ({ industry: c.name, count: Object.values(store.profiles).filter((p: any) => p.category_id === c.id).length })),
      customers: store.users.filter((u: any) => u.role === 'customer'),
      consultants: store.users.filter((u: any) => u.role === 'consultant'),
      assignments: [],
      categories: BGI_FALLBACK_CATALOG.categories,
      sections: BGI_FALLBACK_CATALOG.sections,
      questions: CORE_QUESTIONS.map(q => ({ ...q, section_title: BGI_FALLBACK_CATALOG.sections.find(s => s.id === q.section_id)?.title })),
      plans: BGI_FALLBACK_CATALOG.plans,
      products: BGI_FALLBACK_CATALOG.products,
      rules: [],
      payments: store.transactions,
      bookings: store.bookings,
      coupons: [{ id: 'cpn-1', code: 'AADVIK10', discount_type: 'percent', discount_value: 10, used_count: 0, max_uses: 500 }],
      saasEnquiries: [],
      auditLogs: [],
      testimonials: BGI_FALLBACK_CATALOG.testimonials,
    };
  }

  return { success: true };
}
