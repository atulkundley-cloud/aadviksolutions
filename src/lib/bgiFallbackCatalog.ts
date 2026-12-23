/**
 * Static fallback catalog for Business Growth Intelligence (BGI).
 * Used ONLY when /api/public/catalog is unreachable (e.g., static Vercel preview
 * before the Supabase/serverless backend is connected).
 */
export const BGI_FALLBACK_CATALOG = {
  categories: [
    { id: 'cat-retail', slug: 'retail-wholesale', name: 'Retail and Wholesale', description: 'Shops, supermarkets, distributors, traders and multi-branch retail chains.', icon: 'ShoppingBag', sort_order: 1 },
    { id: 'cat-mfg', slug: 'manufacturing', name: 'Manufacturing', description: 'Production units, factories, packaging, fabrication and industrial suppliers.', icon: 'Factory', sort_order: 2 },
    { id: 'cat-const', slug: 'construction', name: 'Construction', description: 'Builders, contractors, civil engineering, developers and site-based firms.', icon: 'HardHat', sort_order: 3 },
    { id: 'cat-food', slug: 'restaurant-cafe', name: 'Restaurant and Cafe', description: 'Restaurants, cafes, cloud kitchens, bakeries and food service businesses.', icon: 'UtensilsCrossed', sort_order: 4 },
    { id: 'cat-trans', slug: 'transport-logistics', name: 'Transport and Logistics', description: 'Fleet owners, freight transporters, courier, warehousing and supply chain firms.', icon: 'Truck', sort_order: 5 },
    { id: 'cat-edu', slug: 'coaching-education', name: 'Coaching and Education', description: 'Coaching institutes, schools, training centers and skill academies.', icon: 'GraduationCap', sort_order: 6 },
    { id: 'cat-prof', slug: 'professional-services', name: 'Professional Services', description: 'CA firms, legal, agencies, consultants, architects and B2B service providers.', icon: 'Briefcase', sort_order: 7 },
    { id: 'cat-health', slug: 'healthcare-clinics', name: 'Healthcare and Clinics', description: 'Clinics, dental practices, diagnostic labs, pharmacies and wellness centers.', icon: 'Stethoscope', sort_order: 8 },
    { id: 'cat-ecom', slug: 'e-commerce', name: 'E-commerce', description: 'D2C brands, marketplace sellers and online-first product businesses.', icon: 'ShoppingCart', sort_order: 9 },
    { id: 'cat-start', slug: 'startups', name: 'Startups', description: 'Early-stage ventures, tech startups and scalable new business models.', icon: 'Rocket', sort_order: 10 },
    { id: 'cat-other', slug: 'other', name: 'Other Businesses', description: 'General SMEs and emerging business categories not listed above.', icon: 'Building2', sort_order: 11 },
  ],
  sections: [
    { id: 'sec-strategy', slug: 'strategy', title: 'Business Strategy', description: 'Clarity of vision, target positioning, goals and competitive planning.', weight: 10, sort_order: 1 },
    { id: 'sec-sales', slug: 'sales', title: 'Sales and Revenue', description: 'Lead conversion, pipeline tracking, pricing discipline and revenue predictability.', weight: 12, sort_order: 2 },
    { id: 'sec-marketing', slug: 'marketing', title: 'Marketing and Branding', description: 'Brand visibility, digital presence, customer acquisition and campaign ROI.', weight: 10, sort_order: 3 },
    { id: 'sec-customer', slug: 'customer', title: 'Customer Management', description: 'CRM discipline, follow-ups, retention, feedback and repeat business.', weight: 10, sort_order: 4 },
    { id: 'sec-ops', slug: 'operations', title: 'Operations and Processes', description: 'Standard operating procedures, turnaround time, quality control and bottlenecks.', weight: 12, sort_order: 5 },
    { id: 'sec-finance', slug: 'finance', title: 'Financial Management', description: 'Billing accuracy, receivables, cash flow visibility and margin tracking.', weight: 12, sort_order: 6 },
    { id: 'sec-inventory', slug: 'inventory', title: 'Inventory and Resources', description: 'Stock visibility, vendor coordination, wastage control and resource planning.', weight: 8, sort_order: 7 },
    { id: 'sec-hr', slug: 'hr', title: 'Team and Human Resources', description: 'Role clarity, hiring, training, productivity tracking and retention.', weight: 8, sort_order: 8 },
    { id: 'sec-tech', slug: 'tech', title: 'Technology and Automation', description: 'Software adoption, automation, data centralization and reporting dashboards.', weight: 10, sort_order: 9 },
    { id: 'sec-growth', slug: 'growth', title: 'Growth and Expansion', description: 'Readiness to scale, branch repeatability, partnerships and new revenue streams.', weight: 8, sort_order: 10 },
  ],
  plans: [
    {
      id: 'plan-free', slug: 'free-basic', name: 'Free Basic Check', price: 0, price_prefix: '', billing_label: 'free', validity_days: 365,
      short_description: 'Quick online self-assessment to discover your overall Business Health Score.',
      features: ['Industry-specific questionnaire', 'Overall 0–100 Health Score', 'Top strengths & focus areas', 'Basic product recommendations'],
      includes_detailed_report: 0, includes_consultation: 0, consultation_sessions: 0, is_popular: 0,
    },
    {
      id: 'plan-insight', slug: 'business-insight', name: 'Business Insight', price: 499, price_prefix: '', billing_label: 'one-time', validity_days: 90,
      short_description: 'Detailed diagnostic breakdown with downloadable PDF report and prioritized roadmap.',
      features: ['Full section-wise score breakdown', 'Operational gap analysis', 'Downloadable branded PDF report', '30/60/90-day improvement roadmap', 'Rule-based software & process suggestions'],
      includes_detailed_report: 1, includes_consultation: 0, consultation_sessions: 0, is_popular: 0,
    },
    {
      id: 'plan-growth', slug: 'business-growth', name: 'Business Growth', price: 2999, price_prefix: '', billing_label: 'one-time', validity_days: 180,
      short_description: 'Everything in Insight plus dedicated 1-on-1 consulting and guided implementation plan.',
      features: ['Everything in Business Insight', 'Two 1-on-1 strategy consultations', 'Assigned business consultant', 'Custom action task tracking', '90-day reassessment comparison'],
      includes_detailed_report: 1, includes_consultation: 1, consultation_sessions: 2, is_popular: 1,
    },
    {
      id: 'plan-transform', slug: 'business-transformation', name: 'Business Transformation', price: 9999, price_prefix: 'Starting ', billing_label: 'engagement', validity_days: 365,
      short_description: 'Hands-on operational transformation, SOP setup, and software deployment support.',
      features: ['Everything in Business Growth', 'Process & SOP documentation support', 'SaaS implementation & team onboarding', 'Dedicated consultant follow-ups', 'Executive analytics dashboard setup'],
      includes_detailed_report: 1, includes_consultation: 1, consultation_sessions: 6, is_popular: 0,
    },
  ],
  products: [
    {
      id: 'prod-pakka', slug: 'pakkachittha', name: 'PakkaChittha', tagline: 'Business Billing and Management',
      description: 'Simple, GST-ready billing, party ledger, expense tracking, and daily business summaries tailored for Indian SMEs.',
      category_tags: 'Retail,Wholesale,General SME', price_label: 'Starting ₹499/mo', monthly_price: 499,
      features: ['GST & Non-GST Billing', 'Party Ledger & Outstanding Reminders', 'Stock & Low-Inventory Alerts', 'Daily Profit & Cashflow Summary'],
    },
    {
      id: 'prod-const', slug: 'construction-erp', name: 'Construction ERP', tagline: 'Site, Material & Contractor Control',
      description: 'Manage multiple construction sites, daily labour attendance, BOQ/material consumption, supplier bills, and project profitability.',
      category_tags: 'Construction,Real Estate', price_label: 'Custom / Starting ₹2,999/mo', monthly_price: 2999,
      features: ['Multi-Site Progress Tracking', 'Material Inward/Outward Logs', 'Labour & Sub-Contractor Billing', 'Budget vs Actual Cost Reports'],
    },
    {
      id: 'prod-tms', slug: 'transport-management', name: 'Transport Management Software', tagline: 'Fleet, Trips & Freight Profitability',
      description: 'Digitize trip sheets, LR/bilty generation, diesel logs, driver advances, maintenance schedules, and route-level profit analytics.',
      category_tags: 'Transport and Logistics,Supply Chain', price_label: 'Starting ₹1,999/mo', monthly_price: 1999,
      features: ['Trip & LR Management', 'Diesel & Expense Reconciliation', 'Vehicle Maintenance Alerts', 'Party & Driver Ledger'],
    },
    {
      id: 'prod-coach', slug: 'coaching-management', name: 'Coaching Management Software', tagline: 'Admissions, Batches & Fee Automation',
      description: 'Streamline student enquiries, batch scheduling, digital attendance, automated fee reminders, and test performance tracking.',
      category_tags: 'Coaching and Education', price_label: 'Starting ₹999/mo', monthly_price: 999,
      features: ['Enquiry & Admission Pipeline', 'Automated Fee Reminders', 'Batch Attendance & Timetables', 'Student & Parent Updates'],
    },
    {
      id: 'prod-crm', slug: 'crm-solutions', name: 'CRM Solutions', tagline: 'Sales Pipeline & WhatsApp Follow-ups',
      description: 'Capture leads from website, Meta ads, and WhatsApp in one place. Track every follow-up, quotation, and conversion metric.',
      category_tags: 'All Industries,B2B,Services', price_label: 'Starting ₹1,499/mo', monthly_price: 1499,
      features: ['Centralized Lead Inbox', 'Follow-up Reminders & Pipelines', 'WhatsApp API Integration', 'Sales Team Performance Reports'],
    },
    {
      id: 'prod-custom', slug: 'custom-software', name: 'Custom Business Software', tagline: 'Tailored Workflows & Executive Dashboards',
      description: 'When off-the-shelf tools fall short, we architect secure web and mobile applications built around your exact operations.',
      category_tags: 'Manufacturing,Enterprise,Startups', price_label: 'Project-based Quote', monthly_price: 0,
      features: ['Custom ERP / Operations Portals', 'Analytics & BI Dashboards', 'Third-Party API Integrations', 'Dedicated Implementation Support'],
    },
  ],
  testimonials: [
    { id: 't-1', client_name: 'Rajesh Agrawal (Demo)', business_name: 'Agrawal Mart', industry: 'Retail and Wholesale', quote: 'The Business Health Check immediately highlighted our stock aging and manual ledger bottlenecks. Moving to PakkaChittha brought daily clarity.', metric_highlight: 'Demo Case Study', rating: 5 },
    { id: 't-2', client_name: 'Ananya Deshmukh (Demo)', business_name: 'Apex Builders', industry: 'Construction', quote: 'Having site-specific recommendations gave our team a practical 90-day sequence instead of generic advice.', metric_highlight: 'Demo Case Study', rating: 5 },
    { id: 't-3', client_name: 'Vikram Tiwari (Demo)', business_name: 'BrightPath Academy', industry: 'Coaching and Education', quote: 'Fee reminders and enquiry follow-ups were leaking leads every month. A structured roadmap helped us organize admissions cleanly.', metric_highlight: 'Demo Case Study', rating: 5 },
  ],
};
