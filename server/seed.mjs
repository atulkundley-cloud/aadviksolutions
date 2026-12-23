import { db, hashPassword } from './db.mjs';
import { computeAssessmentResult, scoreAnswerValue } from './engine.mjs';

export function seedIfEmpty() {
  const catCount = db.prepare('SELECT COUNT(*) as c FROM business_categories').get().c;
  if (catCount > 0) return;

  console.log('[BGI Seed] Seeding local SQLite database with demo data...');

  // 1. 11 Business Categories
  const categories = [
    ['cat-retail', 'retail-wholesale', 'Retail and Wholesale', 'Shops, supermarkets, distributors, traders and multi-branch retail chains.', 'ShoppingBag', 1],
    ['cat-mfg', 'manufacturing', 'Manufacturing', 'Production units, factories, packaging, fabrication and industrial suppliers.', 'Factory', 2],
    ['cat-const', 'construction', 'Construction', 'Builders, contractors, civil engineering, developers and site-based firms.', 'HardHat', 3],
    ['cat-food', 'restaurant-cafe', 'Restaurant and Cafe', 'Restaurants, cafes, cloud kitchens, bakeries and food service businesses.', 'UtensilsCrossed', 4],
    ['cat-trans', 'transport-logistics', 'Transport and Logistics', 'Fleet owners, freight transporters, courier, warehousing and supply chain firms.', 'Truck', 5],
    ['cat-edu', 'coaching-education', 'Coaching and Education', 'Coaching institutes, schools, training centers and skill academies.', 'GraduationCap', 6],
    ['cat-prof', 'professional-services', 'Professional Services', 'CA firms, legal, agencies, consultants, architects and B2B service providers.', 'Briefcase', 7],
    ['cat-health', 'healthcare-clinics', 'Healthcare and Clinics', 'Clinics, dental practices, diagnostic labs, pharmacies and wellness centers.', 'Stethoscope', 8],
    ['cat-ecom', 'e-commerce', 'E-commerce', 'D2C brands, marketplace sellers and online-first product businesses.', 'ShoppingCart', 9],
    ['cat-start', 'startups', 'Startups', 'Early-stage ventures, tech startups and scalable new business models.', 'Rocket', 10],
    ['cat-other', 'other', 'Other Businesses', 'General SMEs and emerging business categories not listed above.', 'Building2', 11],
  ];
  const insCat = db.prepare('INSERT INTO business_categories (id, slug, name, description, icon, sort_order) VALUES (?, ?, ?, ?, ?, ?)');
  for (const c of categories) insCat.run(...c);

  // 2. 10 Core Assessment Dimensions (weights sum to 100)
  const sections = [
    ['sec-strategy', 'strategy', 'Business Strategy', 'Clarity of vision, target positioning, goals and competitive planning.', 10, 1],
    ['sec-sales', 'sales', 'Sales and Revenue', 'Lead conversion, pipeline tracking, pricing discipline and revenue predictability.', 12, 2],
    ['sec-marketing', 'marketing', 'Marketing and Branding', 'Brand visibility, digital presence, customer acquisition and campaign ROI.', 10, 3],
    ['sec-customer', 'customer', 'Customer Management', 'CRM discipline, follow-ups, retention, feedback and repeat business.', 10, 4],
    ['sec-ops', 'operations', 'Operations and Processes', 'Standard operating procedures, turnaround time, quality control and bottlenecks.', 12, 5],
    ['sec-finance', 'finance', 'Financial Management', 'Billing accuracy, receivables, cash flow visibility and margin tracking.', 12, 6],
    ['sec-inventory', 'inventory', 'Inventory and Resources', 'Stock visibility, vendor coordination, wastage control and resource planning.', 8, 7],
    ['sec-hr', 'hr', 'Team and Human Resources', 'Role clarity, hiring, training, productivity tracking and retention.', 8, 8],
    ['sec-tech', 'tech', 'Technology and Automation', 'Software adoption, automation, data centralization and reporting dashboards.', 10, 9],
    ['sec-growth', 'growth', 'Growth and Expansion', 'Readiness to scale, branch repeatability, partnerships and new revenue streams.', 8, 10],
  ];
  const insSec = db.prepare('INSERT INTO assessment_sections (id, slug, title, description, weight, sort_order) VALUES (?, ?, ?, ?, ?, ?)');
  for (const s of sections) insSec.run(...s);

  // 3. Scoring Rules (version-controlled v1.0)
  const insRule = db.prepare('INSERT INTO scoring_rules (id, version, name, min_score, max_score, band_label, summary, priority_level) VALUES (?, ?, ?, ?, ?, ?, ?, ?)');
  insRule.run('sr-1', 'v1.0', 'Critical Foundation', 0, 39.99, 'Critical Foundation', 'Core systems and visibility require immediate stabilization before scaling.', 'high');
  insRule.run('sr-2', 'v1.0', 'Developing', 40, 59.99, 'Developing', 'The business operates actively but faces manual bottlenecks and inconsistent tracking.', 'high');
  insRule.run('sr-3', 'v1.0', 'Structured & Emerging', 60, 79.99, 'Structured & Emerging', 'Solid operational habits are in place; targeted automation can accelerate growth.', 'medium');
  insRule.run('sr-4', 'v1.0', 'Growth Ready', 80, 100, 'Growth Ready', 'Strong self-reported systems across core functions; ready for strategic expansion.', 'low');

  // 4. Shared + Industry-Specific Assessment Questions
  const insQ = db.prepare(`
    INSERT INTO assessment_questions
    (id, section_id, category_id, question_text, help_text, question_type, weight, required, sort_order, depends_on_question_id, depends_on_value, numeric_min, numeric_max)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insOpt = db.prepare('INSERT INTO assessment_options (id, question_id, label, value, score, sort_order) VALUES (?, ?, ?, ?, ?, ?)');

  const addMCQ = (id, sec, cat, text, help, opts, order = 1, depQ = null, depVal = null, weight = 1) => {
    insQ.run(id, sec, cat, text, help, 'multiple_choice', weight, 1, order, depQ, depVal, null, null);
    opts.forEach(([label, value, score], i) => insOpt.run(`${id}-opt-${i}`, id, label, value, score, i));
  };
  const addYN = (id, sec, cat, text, help, yesScore = 10, noScore = 2, order = 2, depQ = null, depVal = null) => {
    insQ.run(id, sec, cat, text, help, 'yes_no', 1, 1, order, depQ, depVal, null, null);
    insOpt.run(`${id}-yes`, id, 'Yes', 'yes', yesScore, 1);
    insOpt.run(`${id}-no`, id, 'No', 'no', noScore, 2);
  };
  const addRating = (id, sec, cat, text, help, order = 3, depQ = null, depVal = null) => {
    insQ.run(id, sec, cat, text, help, 'rating_scale', 1, 1, order, depQ, depVal, 1, 5);
  };
  const addNumeric = (id, sec, cat, text, help, min = 0, max = 100, order = 4, depQ = null, depVal = null) => {
    insQ.run(id, sec, cat, text, help, 'numeric', 1, 0, order, depQ, depVal, min, max);
  };

  // Core shared questions across all 10 dimensions
  addMCQ('q-str-1', 'sec-strategy', null, 'Do you have documented 12-month revenue and growth targets?', 'Written targets help align team execution.', [
    ['No written targets', 'none', 1],
    ['Informal goals in mind', 'informal', 4],
    ['Annual targets written down', 'annual', 7],
    ['Quarterly milestones reviewed regularly', 'quarterly', 10],
  ], 1);
  addRating('q-str-2', 'sec-strategy', null, 'How clearly differentiated is your business from local competitors?', '1 = Very similar, 5 = Clear unique positioning', 2);

  addMCQ('q-sal-1', 'sec-sales', null, 'How do you currently track leads and sales follow-ups?', 'Visibility prevents lost enquiries.', [
    ['No formal tracking', 'none', 1],
    ['Diaries, notebooks or WhatsApp memory', 'manual', 3],
    ['Excel / Google Sheets', 'sheets', 6],
    ['Dedicated CRM with automated reminders', 'crm', 10],
  ], 1);
  addYN('q-sal-2', 'sec-sales', null, 'Do you review weekly or monthly sales conversion rates?', 'Measures how many enquiries become paying customers.', 10, 2, 2);

  addMCQ('q-mkt-1', 'sec-marketing', null, 'How consistently do you run marketing and lead-generation activities?', 'Steady visibility stabilizes revenue.', [
    ['Mostly word-of-mouth only', 'wom', 2],
    ['Occasional social posts or flyers', 'occasional', 4],
    ['Regular content and local campaigns', 'regular', 7],
    ['Planned multi-channel campaigns with ROI tracking', 'tracked', 10],
  ], 1);
  addYN('q-mkt-2', 'sec-marketing', null, 'Do you measure cost per lead or campaign return on ad spend?', 'Only shown/relevant if running campaigns.', 10, 3, 2, 'q-mkt-1', 'regular');

  addMCQ('q-cus-1', 'sec-customer', null, 'How do you manage repeat customer relationships and feedback?', '', [
    ['Rarely follow up after purchase', 'rarely', 2],
    ['Manual phone/WhatsApp check-ins', 'manual', 5],
    ['Structured database with periodic outreach', 'structured', 8],
    ['Automated retention, loyalty & feedback flows', 'automated', 10],
  ], 1);
  addNumeric('q-cus-2', 'sec-customer', null, 'Approximately what percentage of your revenue comes from repeat customers? (0-100)', 'Leave at 0 if unknown.', 0, 100, 2);

  addMCQ('q-ops-1', 'sec-ops', null, 'How dependent are daily operations on the owner being physically present?', '', [
    ['Cannot run without owner', 'dependent', 2],
    ['Runs briefly, major decisions wait', 'partial', 5],
    ['Team handles routine work with SOPs', 'sops', 8],
    ['System-driven with delegated leadership', 'delegated', 10],
  ], 1);
  addRating('q-ops-2', 'sec-ops', null, 'Rate your consistency in meeting delivery or service timelines.', '1 = Frequent delays, 5 = Consistently on time', 2);

  addMCQ('q-fin-1', 'sec-finance', null, 'How do you generate invoices and maintain daily billing records?', '', [
    ['Handwritten bills / paper books', 'paper', 2],
    ['Basic spreadsheets or disconnected tools', 'sheets', 5],
    ['Digital billing software (desktop only)', 'desktop', 7],
    ['Cloud billing/accounting with real-time reports', 'cloud', 10],
  ], 1);
  addYN('q-fin-2', 'sec-finance', null, 'Do you track profit margins by product, project, or service line?', 'Helps prevent hidden losses.', 10, 2, 2);

  addMCQ('q-inv-1', 'sec-inventory', null, 'How accurately do you track stock, raw materials, or key service resources?', '', [
    ['Physical estimation only', 'estimate', 2],
    ['Monthly manual stock counts', 'manual', 5],
    ['Digital stock sheet updated periodically', 'sheets', 7],
    ['Real-time inventory / resource management system', 'realtime', 10],
  ], 1);

  addMCQ('q-hr-1', 'sec-hr', null, 'How clear are team roles, KPIs, and accountability?', '', [
    ['Informal, everyone does everything', 'informal', 2],
    ['Basic job roles, no formal KPIs', 'basic', 5],
    ['Written roles with periodic reviews', 'written', 8],
    ['Clear KPIs, incentives & structured onboarding', 'kpi', 10],
  ], 1);

  addMCQ('q-tec-1', 'sec-tech', null, 'Do you have a single dashboard or report to monitor overall business health?', '', [
    ['No consolidated reporting', 'none', 1],
    ['Check multiple apps/notebooks manually', 'fragmented', 4],
    ['Monthly Excel summary prepared by staff', 'excel', 7],
    ['Live digital dashboard with automated insights', 'live', 10],
  ], 1);
  addYN('q-tec-2', 'sec-tech', null, 'Do you use WhatsApp Business API or automated customer notifications?', 'Reduces manual follow-up effort.', 10, 3, 2);

  addRating('q-gro-1', 'sec-growth', null, 'How ready is your current model to expand into a new branch, city, or digital channel?', '1 = Not ready, 5 = Repeatable and ready', 1);
  addYN('q-gro-2', 'sec-growth', null, 'Do you have a documented expansion or new-revenue roadmap for the next 12 months?', '', 10, 3, 2);

  // Industry-SPECIFIC tailored questions (so each industry loads unique questions!)
  addMCQ('q-ret-1', 'sec-inventory', 'cat-retail', '[Retail] How do you identify slow-moving or dead stock across shelves?', '', [
    ['Notice only when shelf is dusty', 'none', 2],
    ['Periodic manual checks', 'manual', 5],
    ['Billing tool flags slow movers', 'software', 8],
    ['Automated reorder & aging stock alerts', 'auto', 10],
  ], 10);
  addYN('q-ret-2', 'sec-finance', 'cat-retail', '[Retail] Do you reconcile daily cash, UPI, and card settlements accurately?', '', 10, 2, 11);

  addMCQ('q-mfg-1', 'sec-ops', 'cat-mfg', '[Manufacturing] How do you track production batch efficiency and raw material wastage?', '', [
    ['No formal wastage tracking', 'none', 2],
    ['Paper shift logs', 'paper', 4],
    ['Spreadsheet reconciliation', 'sheets', 7],
    ['Digital ERP batch & BOM tracking', 'erp', 10],
  ], 10);
  addRating('q-mfg-2', 'sec-inventory', 'cat-mfg', '[Manufacturing] Rate your supplier on-time raw material delivery reliability.', '1 = Frequent shortages, 5 = Highly reliable', 11);

  addMCQ('q-con-1', 'sec-ops', 'cat-const', '[Construction] How do you track daily site progress, labour attendance, and material consumption?', '', [
    ['Phone calls & WhatsApp photos only', 'whatsapp', 2],
    ['Site registers checked weekly', 'registers', 4],
    ['Excel sheets updated by supervisors', 'excel', 7],
    ['Dedicated Construction ERP with live site logs', 'erp', 10],
  ], 10);
  addYN('q-con-2', 'sec-finance', 'cat-const', '[Construction] Do you monitor project-wise budget vs actual cost in real time?', '', 10, 2, 11);

  addMCQ('q-fod-1', 'sec-ops', 'cat-food', '[Restaurant/Cafe] How do you manage table orders, KOTs, and delivery app reconciliations?', '', [
    ['Paper KOTs and manual totals', 'paper', 2],
    ['Basic billing machine without aggregator sync', 'basic', 5],
    ['POS with inventory & recipe mapping', 'pos', 8],
    ['Integrated POS, loyalty & automated food-cost tracking', 'integrated', 10],
  ], 10);
  addYN('q-fod-2', 'sec-marketing', 'cat-food', '[Restaurant/Cafe] Do you actively manage Google Reviews and local food discovery SEO?', '', 10, 3, 11);

  addMCQ('q-trn-1', 'sec-ops', 'cat-trans', '[Transport/Logistics] How do you manage fleet trips, diesel expenses, and driver advances?', '', [
    ['Paper trip sheets and cash diaries', 'paper', 2],
    ['Excel trackers updated post-trip', 'excel', 5],
    ['Basic GPS without expense integration', 'gps', 7],
    ['Integrated Transport Management Software (TMS)', 'tms', 10],
  ], 10);
  addYN('q-trn-2', 'sec-finance', 'cat-trans', '[Transport/Logistics] Do you track profitability per vehicle and per route?', '', 10, 2, 11);

  addMCQ('q-edu-1', 'sec-customer', 'cat-edu', '[Coaching/Education] How do you manage student admissions, fee reminders, and batch attendance?', '', [
    ['Paper registers and manual calls', 'paper', 2],
    ['Spreadsheets & broadcast lists', 'sheets', 5],
    ['Basic fee software', 'basic', 7],
    ['Dedicated Coaching Management Software & parent app', 'cms', 10],
  ], 10);
  addYN('q-edu-2', 'sec-sales', 'cat-edu', '[Coaching/Education] Do you systematically follow up on enquiry walk-ins and demo classes?', '', 10, 2, 11);

  addMCQ('q-pro-1', 'sec-ops', 'cat-prof', '[Professional Services] How do you track billable hours, project milestones, and client retainers?', '', [
    ['Memory and ad-hoc invoices', 'adhoc', 2],
    ['Manual spreadsheets', 'sheets', 5],
    ['Task tool without billing link', 'task', 7],
    ['Unified CRM, project tracking & automated retainer billing', 'unified', 10],
  ], 10);

  addMCQ('q-hea-1', 'sec-customer', 'cat-health', '[Healthcare/Clinics] How do you manage patient appointments, follow-up reminders, and records?', '', [
    ['Paper slips & front-desk register', 'paper', 2],
    ['Calendar app without patient history', 'calendar', 5],
    ['Clinic software for billing only', 'billing', 7],
    ['Digital EMR with automated WhatsApp reminders', 'emr', 10],
  ], 10);

  addMCQ('q-eco-1', 'sec-inventory', 'cat-ecom', '[E-commerce] How do you manage multi-channel orders, RTO returns, and SKU profitability?', '', [
    ['Manual portal downloads', 'manual', 2],
    ['Spreadsheets per marketplace', 'sheets', 5],
    ['Order sync tool without profit analytics', 'sync', 7],
    ['Automated OMS with RTO & SKU margin dashboard', 'oms', 10],
  ], 10);

  addMCQ('q-sta-1', 'sec-growth', 'cat-start', '[Startups] Do you actively track unit economics (CAC, LTV, burn rate, runway)?', '', [
    ['Not tracked yet', 'none', 2],
    ['Rough monthly estimates', 'rough', 5],
    ['Tracked in monthly finance deck', 'deck', 8],
    ['Live KPI dashboard reviewed weekly', 'live', 10],
  ], 10);

  addRating('q-oth-1', 'sec-ops', 'cat-other', '[General SME] How documented are your key repeatable workflows for new staff?', '1 = Undocumented, 5 = Clear playbooks', 10);

  // 5. Software & SaaS Products
  const insProd = db.prepare(`
    INSERT INTO software_products
    (id, slug, name, tagline, description, category_tags, price_label, monthly_price, features_json, is_featured, sort_order)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)
  `);
  const products = [
    ['prod-pakka', 'pakkachittha', 'PakkaChittha', 'Business Billing and Management', 'Simple, GST-ready billing, party ledger, expense tracking, and daily business summaries tailored for Indian SMEs.', 'Retail,Wholesale,General SME', 'Starting ₹499/mo', 499, ['GST & Non-GST Billing', 'Party Ledger & Outstanding Reminders', 'Stock & Low-Inventory Alerts', 'Daily Profit & Cashflow Summary'], 1],
    ['prod-const', 'construction-erp', 'Construction ERP', 'Site, Material & Contractor Control', 'Manage multiple construction sites, daily labour attendance, BOQ/material consumption, supplier bills, and project profitability.', 'Construction,Real Estate', 'Custom / Starting ₹2,999/mo', 2999, ['Multi-Site Progress Tracking', 'Material Inward/Outward Logs', 'Labour & Sub-Contractor Billing', 'Budget vs Actual Cost Reports'], 2],
    ['prod-tms', 'transport-management', 'Transport Management Software', 'Fleet, Trips & Freight Profitability', 'Digitize trip sheets, LR/bilty generation, diesel logs, driver advances, maintenance schedules, and route-level profit analytics.', 'Transport and Logistics,Supply Chain', 'Starting ₹1,999/mo', 1999, ['Trip & LR Management', 'Diesel & Expense Reconciliation', 'Vehicle Maintenance Alerts', 'Party & Driver Ledger'], 3],
    ['prod-coach', 'coaching-management', 'Coaching Management Software', 'Admissions, Batches & Fee Automation', 'Streamline student enquiries, batch scheduling, digital attendance, automated fee reminders, and test performance tracking.', 'Coaching and Education', 'Starting ₹999/mo', 999, ['Enquiry & Admission Pipeline', 'Automated Fee Reminders', 'Batch Attendance & Timetables', 'Student & Parent Updates'], 4],
    ['prod-crm', 'crm-solutions', 'CRM Solutions', 'Sales Pipeline & WhatsApp Follow-ups', 'Capture leads from website, Meta ads, and WhatsApp in one place. Track every follow-up, quotation, and conversion metric.', 'All Industries,B2B,Services', 'Starting ₹1,499/mo', 1499, ['Centralized Lead Inbox', 'Follow-up Reminders & Pipelines', 'WhatsApp API Integration', 'Sales Team Performance Reports'], 5],
    ['prod-custom', 'custom-software', 'Custom Business Software', 'Tailored Workflows & Executive Dashboards', 'When off-the-shelf tools fall short, we architect secure web and mobile applications built around your exact operations.', 'Manufacturing,Enterprise,Startups', 'Project-based Quote', 0, ['Custom ERP / Operations Portals', 'Analytics & BI Dashboards', 'Third-Party API Integrations', 'Dedicated Implementation Support'], 6],
  ];
  for (const p of products) {
    insProd.run(p[0], p[1], p[2], p[3], p[4], p[5], p[6], p[7], JSON.stringify(p[8]), p[9]);
  }

  // 6. Consulting Plans (editable by admin)
  const insPlan = db.prepare(`
    INSERT INTO consulting_plans
    (id, slug, name, price, price_prefix, billing_label, validity_days, short_description, features_json, includes_detailed_report, includes_consultation, consultation_sessions, is_popular, sort_order)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insPlan.run('plan-free', 'free-basic', 'Free Basic Check', 0, '', 'free', 365, 'Quick online self-assessment to discover your overall Business Health Score.', JSON.stringify(['Industry-specific questionnaire', 'Overall 0–100 Health Score', 'Top strengths & focus areas', 'Basic product recommendations']), 0, 0, 0, 0, 1);
  insPlan.run('plan-insight', 'business-insight', 'Business Insight', 499, '', 'one-time', 90, 'Detailed diagnostic breakdown with downloadable PDF report and prioritized roadmap.', JSON.stringify(['Full section-wise score breakdown', 'Operational gap analysis', 'Downloadable branded PDF report', '30/60/90-day improvement roadmap', 'Rule-based software & process suggestions']), 1, 0, 0, 0, 2);
  insPlan.run('plan-growth', 'business-growth', 'Business Growth', 2999, '', 'one-time', 180, 'Everything in Insight plus dedicated 1-on-1 consulting and guided implementation plan.', JSON.stringify(['Everything in Business Insight', 'Two 1-on-1 strategy consultations', 'Assigned business consultant', 'Custom action task tracking', '90-day reassessment comparison']), 1, 1, 2, 1, 3);
  insPlan.run('plan-transform', 'business-transformation', 'Business Transformation', 9999, 'Starting ', 'engagement', 365, 'Hands-on operational transformation, SOP setup, and software deployment support.', JSON.stringify(['Everything in Business Growth', 'Process & SOP documentation support', 'SaaS implementation & team onboarding', 'Dedicated consultant follow-ups', 'Executive analytics dashboard setup']), 1, 1, 6, 0, 4);

  // 7. Recommendation Rules (traceable & grounded — zero fabricated financial outcomes)
  const insRecRule = db.prepare(`
    INSERT INTO recommendation_rules
    (id, name, section_slug, category_slug, question_id, trigger_operator, trigger_value, recommendation_type, title, rationale, action_step, priority, recommended_product_slug, recommended_plan_slug, timeline_phase)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insRecRule.run('rr-1', 'Manual Billing → PakkaChittha', 'finance', null, null, 'lt', '65', 'software', 'Digitize Billing & Ledgers with PakkaChittha', 'Your financial management score indicates manual or fragmented billing/margin tracking. Digital billing improves record accuracy and cashflow visibility.', 'Migrate daily invoicing, party ledgers, and outstanding payment reminders to PakkaChittha.', 'high', 'pakkachittha', 'business-insight', '30_days');
  insRecRule.run('rr-2', 'Weak Sales Tracking → CRM', 'sales', null, null, 'lt', '65', 'software', 'Implement CRM & Sales Follow-up System', 'Without centralized lead tracking, enquiries can slip through without timely follow-up.', 'Set up a central CRM pipeline with WhatsApp lead capture and weekly conversion reviews.', 'high', 'crm-solutions', 'business-growth', '30_days');
  insRecRule.run('rr-3', 'Weak Marketing → Strategy Consulting', 'marketing', null, null, 'lt', '65', 'consulting', 'Structured Marketing Strategy Consulting', 'Irregular marketing activity limits predictable customer inflow and brand recall.', 'Build a 90-day local + digital campaign calendar with measurable lead tracking.', 'medium', null, 'business-growth', '60_days');
  insRecRule.run('rr-4', 'Poor Inventory Control → Inventory System', 'inventory', null, null, 'lt', '65', 'software', 'Standardize Inventory & Resource Tracking', 'Manual stock estimation increases the risk of stockouts, dead inventory, or pilferage.', 'Enable SKU-level stock tracking and reorder alerts using a digital inventory module.', 'high', 'pakkachittha', 'business-insight', '30_days');
  insRecRule.run('rr-5', 'Construction Site Gaps → Construction ERP', 'operations', 'construction', null, 'lt', '75', 'software', 'Deploy Construction ERP for Site Control', 'Site-based projects benefit from centralized tracking of labour, materials, and project budgets.', 'Adopt daily digital site logs for material inward/outward and contractor billing.', 'high', 'construction-erp', 'business-transformation', '30_days');
  insRecRule.run('rr-6', 'Transport Fleet Gaps → TMS', 'operations', 'transport-logistics', null, 'lt', '75', 'software', 'Adopt Transport Management Software (TMS)', 'Manual trip sheets make it difficult to reconcile diesel expenses and route-level profitability.', 'Move trip logging, LR generation, and driver advances to a digital TMS workflow.', 'high', 'transport-management', 'business-transformation', '30_days');
  insRecRule.run('rr-7', 'Coaching Admin Gaps → Coaching Software', 'customer', 'coaching-education', null, 'lt', '75', 'software', 'Streamline Batches with Coaching Management Software', 'Managing admissions, attendance, and fee follow-ups manually consumes staff time.', 'Digitize student records, batch attendance, and automated fee reminders.', 'high', 'coaching-management', 'business-growth', '30_days');
  insRecRule.run('rr-8', 'No Reporting → Analytics Dashboard', 'tech', null, null, 'lt', '65', 'software', 'Build a Business Analytics Dashboard', 'Lack of consolidated reporting slows decision-making across sales, operations, and finance.', 'Unify core KPIs (sales, receivables, tasks, customer retention) into one live dashboard.', 'medium', 'custom-software', 'business-growth', '60_days');
  insRecRule.run('rr-9', 'Owner Dependency → SOP & Process Audit', 'operations', null, null, 'lt', '60', 'consulting', 'Document Core SOPs & Reduce Owner Dependency', 'High dependency on the owner restricts delegation and makes multi-branch scaling harder.', 'Create repeatable checklists for top 5 daily workflows and assign clear owners.', 'high', null, 'business-transformation', '60_days');
  insRecRule.run('rr-10', 'Weak HR Clarity → Role & KPI Framework', 'hr', null, null, 'lt', '60', 'process', 'Define Team Roles, KPIs & Weekly Reviews', 'Clear accountability helps staff deliver consistently without constant supervision.', 'Write 1-page role scorecards for key positions and run a 20-minute weekly review.', 'medium', null, 'business-growth', '90_days');
  insRecRule.run('rr-11', 'Strategy Clarity → 12-Month Growth Plan', 'strategy', null, null, 'lt', '60', 'consulting', 'Draft a 12-Month Strategic Growth Plan', 'Documented quarterly milestones keep sales, marketing, and operations aligned.', 'Facilitate a strategy workshop covering target segments, pricing, and expansion priorities.', 'medium', null, 'business-growth', '90_days');
  insRecRule.run('rr-12', 'Retention Gaps → Customer Follow-up Flow', 'customer', null, null, 'lt', '60', 'process', 'Launch Structured Customer Retention Workflow', 'Regular post-sale check-ins and feedback collection help improve repeat business.', 'Automate thank-you messages, feedback forms, and reorder reminders on WhatsApp.', 'medium', 'crm-solutions', 'business-growth', '60_days');

  // 8. Coupons
  const insCoupon = db.prepare('INSERT INTO coupons (id, code, discount_type, discount_value, max_uses, expires_at) VALUES (?, ?, ?, ?, ?, ?)');
  insCoupon.run('cpn-1', 'AADVIK10', 'percent', 10, 500, '2027-12-31');
  insCoupon.run('cpn-2', 'GROWTH200', 'fixed', 200, 200, '2027-12-31');

  // 9. Testimonials (labeled demo / illustrative client feedback)
  const insTest = db.prepare('INSERT INTO bgi_testimonials (id, client_name, business_name, industry, quote, metric_highlight, rating, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?)');
  insTest.run('t-1', 'Rajesh Agrawal (Demo)', 'Agrawal Mart', 'Retail and Wholesale', 'The Business Health Check immediately highlighted our stock aging and manual ledger bottlenecks. Moving to PakkaChittha brought daily clarity.', 'Demo Case Study', 5, 1);
  insTest.run('t-2', 'Ananya Deshmukh (Demo)', 'Apex Builders', 'Construction', 'Having site-specific recommendations gave our team a practical 90-day sequence instead of generic advice.', 'Demo Case Study', 5, 2);
  insTest.run('t-3', 'Vikram Tiwari (Demo)', 'BrightPath Academy', 'Coaching and Education', 'Fee reminders and enquiry follow-ups were leaking leads every month. A structured roadmap helped us organize admissions cleanly.', 'Demo Case Study', 5, 3);

  // 10. Local Dev Users (Admin, Consultant, Demo Customer)
  const insUser = db.prepare('INSERT INTO users (id, email, password_hash, full_name, phone, role, is_demo) VALUES (?, ?, ?, ?, ?, ?, ?)');
  insUser.run('usr-admin', 'admin@aadvik.solutions', hashPassword('Admin@123'), 'Aadvik Admin', '+91 75664 45566', 'admin', 1);
  insUser.run('usr-consultant', 'consultant@aadvik.solutions', hashPassword('Consultant@123'), 'Rohan Mehta (Lead Consultant)', '+91 98261 00112', 'consultant', 1);
  insUser.run('usr-demo', 'demo@retailbusiness.in', hashPassword('Demo@123'), 'Suresh Patel', '+91 98261 44556', 'customer', 1);

  db.prepare('INSERT INTO consultant_profiles (id, user_id, specialization, bio) VALUES (?, ?, ?, ?)').run(
    'cp-1', 'usr-consultant', 'Retail, SME Operations & Digital Transformation',
    'Senior business advisor specializing in structured growth roadmaps, ERP adoption, and revenue process design.'
  );

  db.prepare('INSERT INTO consultant_assignments (id, consultant_id, customer_id, assigned_by) VALUES (?, ?, ?, ?)').run(
    'asg-1', 'usr-consultant', 'usr-demo', 'usr-admin'
  );

  // Demo Business Profile
  db.prepare(`
    INSERT INTO business_profiles
    (id, user_id, business_name, owner_name, email, mobile, category_id, industry_name, location, business_age, employee_count, turnover_range, branch_count, website, existing_software, primary_objectives, is_complete)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
  `).run(
    'bp-demo', 'usr-demo', 'Patel Supermart & Traders (Demo)', 'Suresh Patel', 'demo@retailbusiness.in', '+91 98261 44556',
    'cat-retail', 'Retail and Wholesale', 'Raipur, Chhattisgarh', '5-10 years', '11-25 employees', '₹1 Cr - ₹5 Cr', 2,
    'https://example-retail.in', 'Excel, basic desktop billing', 'Reduce stock leakage, automate billing, and expand to a 3rd branch.',
  );

  // Seed one historical completed assessment (90 days ago) and one recent assessment so comparison works immediately!
  const seedSubmission = (subId, daysAgo, answerMap) => {
    const completedIso = new Date(Date.now() - daysAgo * 86400000).toISOString().replace('T', ' ').slice(0, 19);
    db.prepare(`
      INSERT INTO assessment_submissions (id, user_id, business_profile_id, category_id, template_version, status, current_section_index, is_demo, started_at, completed_at, updated_at)
      VALUES (?, 'usr-demo', 'bp-demo', 'cat-retail', 'v1.0', 'completed', 9, 1, ?, ?, ?)
    `).run(subId, completedIso, completedIso, completedIso);

    const insAns = db.prepare(`
      INSERT INTO assessment_answers (id, submission_id, question_id, answer_value, score_awarded, max_score)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    for (const [qId, val] of Object.entries(answerMap)) {
      const q = db.prepare('SELECT * FROM assessment_questions WHERE id = ?').get(qId);
      if (!q) continue;
      const { scoreAwarded, maxScore } = scoreAnswerValue(q, val);
      insAns.run(`ans-${subId}-${qId}`, subId, qId, String(val), scoreAwarded, maxScore);
    }
    computeAssessmentResult(subId);
  };

  seedSubmission('sub-demo-old', 92, {
    'q-str-1': 'informal', 'q-str-2': '3',
    'q-sal-1': 'manual', 'q-sal-2': 'no',
    'q-mkt-1': 'wom', 'q-cus-1': 'manual', 'q-cus-2': '30',
    'q-ops-1': 'dependent', 'q-ops-2': '3',
    'q-fin-1': 'paper', 'q-fin-2': 'no',
    'q-inv-1': 'estimate', 'q-ret-1': 'none', 'q-ret-2': 'no',
    'q-hr-1': 'informal', 'q-tec-1': 'none', 'q-tec-2': 'no',
    'q-gro-1': '2', 'q-gro-2': 'no',
  });

  seedSubmission('sub-demo-latest', 3, {
    'q-str-1': 'annual', 'q-str-2': '4',
    'q-sal-1': 'sheets', 'q-sal-2': 'yes',
    'q-mkt-1': 'occasional', 'q-cus-1': 'structured', 'q-cus-2': '45',
    'q-ops-1': 'partial', 'q-ops-2': '4',
    'q-fin-1': 'desktop', 'q-fin-2': 'yes',
    'q-inv-1': 'manual', 'q-ret-1': 'manual', 'q-ret-2': 'yes',
    'q-hr-1': 'basic', 'q-tec-1': 'fragmented', 'q-tec-2': 'no',
    'q-gro-1': '3', 'q-gro-2': 'yes',
  });

  // Seed demo purchase & mock test payment transaction
  db.prepare(`
    INSERT INTO customer_purchases (id, user_id, plan_id, plan_name, amount, discount_amount, final_amount, status, valid_from, valid_until, is_test_transaction)
    VALUES ('pur-demo-1', 'usr-demo', 'plan-growth', 'Business Growth', 2999, 0, 2999, 'active', datetime('now', '-2 days'), datetime('now', '+178 days'), 1)
  `).run();

  db.prepare(`
    INSERT INTO payment_transactions (id, purchase_id, user_id, order_id, payment_id, invoice_number, amount, currency, gateway, status, webhook_processed, webhook_event_id, is_test_transaction, metadata_json)
    VALUES ('pay-demo-1', 'pur-demo-1', 'usr-demo', 'ORD-DEMO-001', 'MOCK-PAY-001', 'INV-DEV-2026-0001', 2999, 'INR', 'mock_razorpay_dev', 'paid', 1, 'evt_demo_001', 1, '{"note":"Demo simulated transaction"}')
  `).run();

  db.prepare(`
    INSERT INTO consultation_bookings (id, user_id, consultant_id, plan_id, topic, preferred_date, preferred_slot, mode, notes, status, meeting_link)
    VALUES ('bkg-demo-1', 'usr-demo', 'usr-consultant', 'plan-growth', 'Review Q1 inventory & CRM implementation plan', date('now', '+3 days'), '11:00 AM', 'video', 'Focus on multi-branch stock tracking and GST billing migration.', 'scheduled', 'https://meet.example.com/aadvik-demo-room')
  `).run();

  db.prepare(`
    INSERT INTO client_notes (id, customer_id, author_id, author_role, note_text, note_type)
    VALUES ('note-demo-1', 'usr-demo', 'usr-consultant', 'consultant', 'Initial review completed. Business shows solid improvement (+20 pts over 90 days). Next priority: standardize inventory tracking with PakkaChittha before branch 3.', 'consultation')
  `).run();

  db.prepare(`
    INSERT INTO notifications (id, user_id, type, title, message)
    VALUES
    ('ntf-demo-1', 'usr-demo', 'report', 'Your Business Health Report is Ready', 'Your latest self-reported assessment has been scored. View your strengths, gaps, and 30/60/90-day roadmap.'),
    ('ntf-demo-2', 'usr-demo', 'booking', 'Consultation Confirmed', 'Your video session with Rohan Mehta is scheduled in 3 days at 11:00 AM.')
  `).run();

  console.log('[BGI Seed] Demo data seeded successfully.');
}
