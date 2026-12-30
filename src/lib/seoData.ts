export type ContentStatus = 'Published' | 'Review' | 'Draft';

export interface ContentCalendarItem {
  id: number;
  title: string;
  category:
    | 'Website Development'
    | 'Digital Marketing'
    | 'Business Growth'
    | 'Technology'
    | 'Branding & Design'
    | 'Software Solutions'
    | 'Local Business Guides';
  targetKeyword: string;
  targetUrl: string;
  status: ContentStatus;
  slug?: string;
}

export const CONTENT_CALENDAR_30: ContentCalendarItem[] = [
  {
    id: 1,
    title: 'How to Choose a Website Development Company in Raipur',
    category: 'Website Development',
    targetKeyword: 'website development company in Raipur',
    targetUrl: '/services/website-design-development',
    status: 'Published',
    slug: 'website-development-company-raipur-guide',
  },
  {
    id: 2,
    title: 'DIY Website Builder vs. Custom Website Development',
    category: 'Website Development',
    targetKeyword: 'DIY website builder vs custom website',
    targetUrl: '/get-your-website',
    status: 'Published',
    slug: 'diy-website-vs-custom-website',
  },
  {
    id: 3,
    title: 'WhatsApp Business API Guide for Indian Businesses',
    category: 'Technology',
    targetKeyword: 'WhatsApp Business API guide India',
    targetUrl: '/whatsapp-automation',
    status: 'Published',
    slug: 'whatsapp-business-api-guide-india',
  },
  {
    id: 4,
    title: 'How to Run a Business Health Check Before Scaling',
    category: 'Business Growth',
    targetKeyword: 'business health check before scaling',
    targetUrl: '/business-consulting',
    status: 'Published',
    slug: 'business-health-check-before-scaling',
  },
  {
    id: 5,
    title: 'Digital Marketing Guide for Raipur Businesses',
    category: 'Digital Marketing',
    targetKeyword: 'digital marketing guide Raipur',
    targetUrl: '/services/digital-marketing',
    status: 'Published',
    slug: 'digital-marketing-guide-raipur-businesses',
  },
  {
    id: 6,
    title: 'WhatsApp Chatbot Use Cases for Restaurants, Clinics & Real Estate',
    category: 'Technology',
    targetKeyword: 'WhatsApp chatbot use cases India',
    targetUrl: '/whatsapp-automation',
    status: 'Published',
    slug: 'whatsapp-chatbot-use-cases-restaurants-clinics-real-estate',
  },
  {
    id: 7,
    title: 'Why Brand Identity Matters More Than Just a Logo',
    category: 'Branding & Design',
    targetKeyword: 'brand identity vs logo design',
    targetUrl: '/services/brand-identity-strategy',
    status: 'Published',
    slug: 'brand-identity-guide-for-growing-businesses',
  },
  {
    id: 8,
    title: 'Why Every Business in Raipur Needs a Professional Website',
    category: 'Website Development',
    targetKeyword: 'business website Raipur',
    targetUrl: '/services/website-design-development',
    status: 'Draft',
  },
  {
    id: 9,
    title: 'Website vs Social Media: What Does Your Business Need First?',
    category: 'Digital Marketing',
    targetKeyword: 'website vs social media for business',
    targetUrl: '/services/website-design-development',
    status: 'Draft',
  },
  {
    id: 10,
    title: 'How Much Does Website Development Cost in India?',
    category: 'Website Development',
    targetKeyword: 'website development cost in India',
    targetUrl: '/services/website-design-development',
    status: 'Draft',
  },
  {
    id: 11,
    title: 'Benefits of Custom Software for Small & Medium Businesses',
    category: 'Software Solutions',
    targetKeyword: 'custom software for small businesses',
    targetUrl: '/services/custom-software-development',
    status: 'Draft',
  },
  {
    id: 12,
    title: 'How Local SEO Helps Businesses in Raipur Get More Calls',
    category: 'Local Business Guides',
    targetKeyword: 'local SEO Raipur',
    targetUrl: '/services/seo-services-raipur',
    status: 'Draft',
  },
  {
    id: 13,
    title: 'How to Get More Customers Through Digital Marketing in Chhattisgarh',
    category: 'Digital Marketing',
    targetKeyword: 'digital marketing Chhattisgarh',
    targetUrl: '/services/digital-marketing',
    status: 'Draft',
  },
  {
    id: 14,
    title: 'E-commerce Website Checklist for Retail Shops Going Online',
    category: 'Website Development',
    targetKeyword: 'e-commerce website development Raipur',
    targetUrl: '/services/ecommerce-website-development',
    status: 'Draft',
  },
  {
    id: 15,
    title: 'Google Business Profile Optimization Guide for Raipur Shops & Offices',
    category: 'Local Business Guides',
    targetKeyword: 'Google Business Profile Raipur',
    targetUrl: '/services/seo-services-raipur',
    status: 'Draft',
  },
  {
    id: 16,
    title: 'Web Application vs Traditional Website: Which Should You Build?',
    category: 'Software Solutions',
    targetKeyword: 'web application development Raipur',
    targetUrl: '/services/web-application-development',
    status: 'Draft',
  },
  {
    id: 17,
    title: 'How to Plan a 30-Day Social Media Content Calendar',
    category: 'Digital Marketing',
    targetKeyword: 'social media marketing agency Raipur',
    targetUrl: '/services/social-media',
    status: 'Draft',
  },
  {
    id: 18,
    title: 'Meta Ads vs Google Ads: Choosing the Right Channel for Local Leads',
    category: 'Digital Marketing',
    targetKeyword: 'performance marketing Raipur',
    targetUrl: '/services/performance-marketing',
    status: 'Draft',
  },
  {
    id: 19,
    title: 'How Corporate Events & Sponsorships Build Regional Brand Authority',
    category: 'Business Growth',
    targetKeyword: 'corporate event management Raipur',
    targetUrl: '/services/event-management',
    status: 'Draft',
  },
  {
    id: 20,
    title: 'Custom Packaging & Print Design Tips That Elevate Retail Brands',
    category: 'Branding & Design',
    targetKeyword: 'printing and packaging Raipur',
    targetUrl: '/services/printing-solutions',
    status: 'Draft',
  },
  {
    id: 21,
    title: '3D Printing for Businesses: Prototyping, Models & Custom Displays',
    category: 'Technology',
    targetKeyword: '3D printing solutions Raipur',
    targetUrl: '/services/3d-printing-solutions',
    status: 'Draft',
  },
  {
    id: 22,
    title: 'Outdoor Advertising in Raipur: Choosing High-Visibility Locations',
    category: 'Local Business Guides',
    targetKeyword: 'outdoor advertising hoardings Raipur',
    targetUrl: '/services/outdoor-advertising',
    status: 'Draft',
  },
  {
    id: 23,
    title: 'How Fast Should Your Business Website Load on Mobile 4G?',
    category: 'Website Development',
    targetKeyword: 'Core Web Vitals mobile speed',
    targetUrl: '/services/seo-services-raipur',
    status: 'Draft',
  },
  {
    id: 24,
    title: 'Practical Guide to Turning Website Visitors into WhatsApp Enquiries',
    category: 'Business Growth',
    targetKeyword: 'WhatsApp lead capture website',
    targetUrl: '/whatsapp-automation',
    status: 'Draft',
  },
  {
    id: 25,
    title: 'ERP & CRM Basics for Growing Businesses in Chhattisgarh',
    category: 'Software Solutions',
    targetKeyword: 'software company in Chhattisgarh',
    targetUrl: '/services/custom-software-development',
    status: 'Draft',
  },
  {
    id: 26,
    title: 'Visual Branding Checklist for New Startups & Showrooms',
    category: 'Branding & Design',
    targetKeyword: 'graphic design company in Raipur',
    targetUrl: '/services/graphic-design',
    status: 'Draft',
  },
  {
    id: 27,
    title: 'SEO for Bilaspur, Durg & Bhilai Businesses: Reaching Nearby Cities',
    category: 'Local Business Guides',
    targetKeyword: 'website development in Bilaspur Bhilai Durg',
    targetUrl: '/services/seo-services-raipur',
    status: 'Draft',
  },
  {
    id: 28,
    title: 'How to Prepare a Sponsorship Deck That Attracts Corporate Partners',
    category: 'Business Growth',
    targetKeyword: 'corporate sponsorship solutions Raipur',
    targetUrl: '/services/corporate-sponsorship-solutions',
    status: 'Draft',
  },
  {
    id: 29,
    title: 'Security & Privacy Basics Every Business Website Owner Should Know',
    category: 'Technology',
    targetKeyword: 'HTTPS SSL website security India',
    targetUrl: '/services/website-design-development',
    status: 'Draft',
  },
  {
    id: 30,
    title: 'Monthly Digital Growth Review: Metrics That Actually Matter',
    category: 'Business Growth',
    targetKeyword: 'digital marketing reporting KPIs',
    targetUrl: '/business-consulting',
    status: 'Draft',
  },
];

export interface GbpChecklistItem {
  id: string;
  section: string;
  item: string;
  guidance: string;
}

export const GBP_OPTIMIZATION_CHECKLIST: GbpChecklistItem[] = [
  {
    id: 'gbp-1',
    section: 'Categories',
    item: 'Verify Primary Category',
    guidance: 'Set primary category to "Website designer" or "Marketing agency" matching your top commercial priority. Add relevant secondary categories: Software company, Graphic designer, Advertising agency, Event management company.',
  },
  {
    id: 'gbp-2',
    section: 'Business Name & NAP',
    item: 'Exact Consistent NAP',
    guidance: 'Name: Aadvik Solutions | Address: Professor Colony, Patel Para, Raipur, Chhattisgarh 492001 | Phone: +91 75662 45566 (must match website footer and LocalBusiness schema exactly).',
  },
  {
    id: 'gbp-3',
    section: 'Website Link',
    item: 'Add UTM Tracking URL',
    guidance: 'Use: https://www.aadvik.solutions/?utm_source=google&utm_medium=organic&utm_campaign=gbp so Google Analytics separates GBP clicks from standard organic search.',
  },
  {
    id: 'gbp-4',
    section: 'Business Description',
    item: 'Clear 750-char Service Description',
    guidance: 'Describe your real Raipur services (Website Development, E-commerce, Custom Software, Digital Marketing, SEO, Branding, Events, Printing & 3D Printing) naturally without keyword stuffing.',
  },
  {
    id: 'gbp-5',
    section: 'Services List',
    item: 'Add All 12+ Core Services',
    guidance: 'List every service individually inside GBP Services with concise customer-focused descriptions matching your dedicated website service pages.',
  },
  {
    id: 'gbp-6',
    section: 'Business Hours',
    item: 'Verify Accurate Hours & Holidays',
    guidance: 'Keep weekday, Saturday, and public holiday hours strictly accurate. Do not claim 24-hour office availability unless staffed.',
  },
  {
    id: 'gbp-7',
    section: 'Photos & Portfolio',
    item: 'Upload Real Business & Project Photos',
    guidance: 'Add genuine office/workspace photos, team photos, and real completed client work (logo, branding, website screenshots, events, print output). Avoid stock photos.',
  },
  {
    id: 'gbp-8',
    section: 'Customer Reviews',
    item: 'Request Genuine Client Reviews',
    guidance: 'Share your verified GBP review link after completed projects. Never buy reviews, offer incentives, or fabricate testimonials. Respond professionally after owner approval.',
  },
  {
    id: 'gbp-9',
    section: 'Posts & Updates',
    item: 'Publish Weekly Updates',
    guidance: 'Share new published blog guides, newly launched client projects, and seasonal service updates weekly (requires owner approval before posting).',
  },
  {
    id: 'gbp-10',
    section: 'Q&A Section',
    item: 'Seed Helpful Frequently Asked Questions',
    guidance: 'Add accurate answers covering services offered in Raipur/Chhattisgarh, project enquiry process, and contact details.',
  },
];

export interface SeoRouteAuditEntry {
  path: string;
  title: string;
  description: string;
  focusKeyword: string;
  canonical: string;
  indexable: boolean;
  inSitemap: boolean;
  schemaType: string;
}

export const SEO_ROUTE_INVENTORY: SeoRouteAuditEntry[] = [
  { path: '/', title: 'Aadvik Solutions — Digital Solutions, Branding & Growth Studio in Raipur', description: 'Aadvik Solutions in Raipur, Chhattisgarh helps businesses grow with website development, WhatsApp Business API automation, DIY website builder, branding, digital marketing, SEO, and business consulting.', focusKeyword: 'website development company in Raipur', canonical: 'https://www.aadvik.solutions/', indexable: true, inSitemap: true, schemaType: 'Organization, LocalBusiness, WebSite' },
  { path: '/services', title: 'Digital, Branding, Website & Marketing Services in Raipur | Aadvik Solutions', description: 'Explore Aadvik Solutions services: website development, WhatsApp API automation, brand identity, social media marketing, graphic design, performance ads, events, outdoor advertising, and printing.', focusKeyword: 'digital marketing agency Raipur', canonical: 'https://www.aadvik.solutions/services', indexable: true, inSitemap: true, schemaType: 'Service, BreadcrumbList' },
  { path: '/services/website-design-development', title: 'Website Developer & Web Design Company in Raipur | Aadvik Solutions', description: 'Hire Aadvik Solutions, a trusted website developer and web design company in Raipur, Chhattisgarh. Custom React websites, e-commerce stores, dynamic CMS panels, and SEO-ready business sites built for speed and leads.', focusKeyword: 'website designer in Raipur', canonical: 'https://www.aadvik.solutions/services/website-design-development', indexable: true, inSitemap: true, schemaType: 'Service, BreadcrumbList' },
  { path: '/services/ecommerce-website-development', title: 'E-commerce Website Development in Raipur | Aadvik Solutions', description: 'Launch a fast, mobile-first online store with payment gateways, WhatsApp order alerts, inventory management, and SEO-friendly product pages in Raipur, Chhattisgarh.', focusKeyword: 'e-commerce website development Raipur', canonical: 'https://www.aadvik.solutions/services/ecommerce-website-development', indexable: true, inSitemap: true, schemaType: 'Service, BreadcrumbList' },
  { path: '/services/custom-software-development', title: 'Custom Software Development Company in Raipur | Aadvik Solutions', description: 'Tailored ERP, CRM, billing, inventory, and workflow automation software engineered for growing businesses in Raipur, Chhattisgarh and across India.', focusKeyword: 'software development company in Raipur', canonical: 'https://www.aadvik.solutions/services/custom-software-development', indexable: true, inSitemap: true, schemaType: 'Service, BreadcrumbList' },
  { path: '/services/web-application-development', title: 'Web Application Development in Raipur | Aadvik Solutions', description: 'Full-stack React, TypeScript, and cloud-backed web applications, SaaS dashboards, customer portals, and booking platforms built by Aadvik Solutions.', focusKeyword: 'web application development Raipur', canonical: 'https://www.aadvik.solutions/services/web-application-development', indexable: true, inSitemap: true, schemaType: 'Service, BreadcrumbList' },
  { path: '/services/seo-services-raipur', title: 'SEO Services & Local SEO Company in Raipur | Aadvik Solutions', description: 'Technical SEO, Google Business Profile optimization, on-page structure, content strategy, and local search visibility for businesses in Raipur and Chhattisgarh.', focusKeyword: 'SEO services in Raipur', canonical: 'https://www.aadvik.solutions/services/seo-services-raipur', indexable: true, inSitemap: true, schemaType: 'Service, BreadcrumbList' },
  { path: '/services/digital-marketing', title: 'Digital Marketing Agency in Raipur, Chhattisgarh | Aadvik Solutions', description: 'Full-funnel digital marketing services in Raipur combining SEO, Meta & Google Ads, social media marketing, content strategy, and WhatsApp lead follow-up.', focusKeyword: 'digital marketing agency in Raipur', canonical: 'https://www.aadvik.solutions/services/digital-marketing', indexable: true, inSitemap: true, schemaType: 'Service, BreadcrumbList' },
  { path: '/services/social-media', title: 'Social Media Marketing Agency in Raipur | Aadvik Solutions', description: '30-day content calendars, high-retention reels, motion graphics, and community management for growing brands in Raipur and across India.', focusKeyword: 'social media marketing agency Raipur', canonical: 'https://www.aadvik.solutions/services/social-media', indexable: true, inSitemap: true, schemaType: 'Service, BreadcrumbList' },
  { path: '/services/brand-identity-strategy', title: 'Brand Identity & Logo Design Agency in Raipur | Aadvik Solutions', description: 'Visual identity systems, logo design, brand guidelines manuals, and packaging strategy crafted in Raipur, Chhattisgarh by Aadvik Solutions.', focusKeyword: 'branding agency Raipur', canonical: 'https://www.aadvik.solutions/services/brand-identity-strategy', indexable: true, inSitemap: true, schemaType: 'Service, BreadcrumbList' },
  { path: '/services/graphic-design', title: 'Graphic Design Services in Raipur | Aadvik Solutions', description: 'Investor pitch decks, product catalogues, editorial layouts, social creatives, and high-impact marketing collateral from Aadvik Solutions.', focusKeyword: 'graphic design company in Raipur', canonical: 'https://www.aadvik.solutions/services/graphic-design', indexable: true, inSitemap: true, schemaType: 'Service, BreadcrumbList' },
  { path: '/services/performance-marketing', title: 'Performance Marketing & Meta/Google Ads Agency Raipur | Aadvik Solutions', description: 'ROI-focused Meta Ads, Google Search & Display campaigns, and conversion rate optimization for brands in Raipur and India.', focusKeyword: 'performance marketing Raipur', canonical: 'https://www.aadvik.solutions/services/performance-marketing', indexable: true, inSitemap: true, schemaType: 'Service, BreadcrumbList' },
  { path: '/services/event-management', title: 'Corporate Event Management Company in Raipur | Aadvik Solutions', description: 'Corporate summits, product launches, truss stage design, LED walls, intelligent lighting, and acoustic engineering across Chhattisgarh.', focusKeyword: 'event management company Raipur', canonical: 'https://www.aadvik.solutions/services/event-management', indexable: true, inSitemap: true, schemaType: 'Service, BreadcrumbList' },
  { path: '/services/corporate-sponsorship-solutions', title: 'Corporate & Sponsorship Solutions in Raipur | Aadvik Solutions', description: 'End-to-end corporate sponsorship strategy, brand activation decks, partner outreach, and on-ground visibility execution for events and institutions in Chhattisgarh.', focusKeyword: 'corporate sponsorship Raipur', canonical: 'https://www.aadvik.solutions/services/corporate-sponsorship-solutions', indexable: true, inSitemap: true, schemaType: 'Service, BreadcrumbList' },
  { path: '/services/outdoor-advertising', title: 'Outdoor Advertising & Hoardings in Raipur | Aadvik Solutions', description: 'Prime urban billboards, gantries, digital outdoor LED walls, and city transit wrap advertising across Raipur and Chhattisgarh.', focusKeyword: 'outdoor advertising Raipur', canonical: 'https://www.aadvik.solutions/services/outdoor-advertising', indexable: true, inSitemap: true, schemaType: 'Service, BreadcrumbList' },
  { path: '/services/printing-solutions', title: 'Commercial Printing & Custom Packaging Solutions | Aadvik Solutions', description: 'Offset and digital printing, specialty foil & spot UV finishes, rigid boxes, and retail packaging solutions by Aadvik Solutions.', focusKeyword: 'printing services Raipur', canonical: 'https://www.aadvik.solutions/services/printing-solutions', indexable: true, inSitemap: true, schemaType: 'Service, BreadcrumbList' },
  { path: '/services/3d-printing-solutions', title: '3D Printing Solutions & Prototyping in Raipur | Aadvik Solutions', description: 'Rapid prototyping, architectural models, custom branded giveaways, and small-batch 3D printing services for businesses and creators in Raipur, Chhattisgarh.', focusKeyword: '3D printing solutions Raipur', canonical: 'https://www.aadvik.solutions/services/3d-printing-solutions', indexable: true, inSitemap: true, schemaType: 'Service, BreadcrumbList' },
  { path: '/whatsapp-automation', title: 'WhatsApp Business API Provider & Automation India | Aadvik Automate', description: 'Official Meta WhatsApp Cloud API provider in India. AI chatbots in Hindi & English, interactive menus, shared team inbox, broadcast campaigns, and 7-day / 1,000-message free trial.', focusKeyword: 'WhatsApp Business API India', canonical: 'https://www.aadvik.solutions/whatsapp-automation', indexable: true, inSitemap: true, schemaType: 'SoftwareApplication, BreadcrumbList' },
  { path: '/get-your-website', title: 'Get Your Website — Free 7-Day Trial Website Builder India | Aadvik Solutions', description: 'Create your own professional business website in minutes without coding. Try ALL category templates FREE for 7 days, then just ₹499/month. Mobile-first, WhatsApp button & SEO ready.', focusKeyword: 'no-code website builder India', canonical: 'https://www.aadvik.solutions/get-your-website', indexable: true, inSitemap: true, schemaType: 'SoftwareApplication, BreadcrumbList' },
  { path: '/business-consulting', title: 'Business Consulting & Free Business Health Check | Aadvik Solutions', description: 'Growth advisory and free self-reported Business Health Check for Indian SMEs. Identify operational gaps across 10 areas and get a 30/60/90-day improvement roadmap.', focusKeyword: 'business consulting Raipur', canonical: 'https://www.aadvik.solutions/business-consulting', indexable: true, inSitemap: true, schemaType: 'Service, BreadcrumbList' },
  { path: '/portfolio', title: 'Selected Works & Client Portfolio | Aadvik Solutions', description: 'Ideas into experiences. Explore real client projects, brand identities, websites, digital campaigns, and large-scale events executed by Aadvik Solutions.', focusKeyword: 'Aadvik Solutions portfolio', canonical: 'https://www.aadvik.solutions/portfolio', indexable: true, inSitemap: true, schemaType: 'BreadcrumbList' },
  { path: '/blog', title: 'Insights & Practical Guides | Aadvik Solutions Blog', description: 'Practical guides on WhatsApp Business API automation, DIY websites, custom web development, SEO, and business health checks for Indian businesses.', focusKeyword: 'Aadvik Solutions blog', canonical: 'https://www.aadvik.solutions/blog', indexable: true, inSitemap: true, schemaType: 'BreadcrumbList' },
  { path: '/about', title: 'About Aadvik Solutions — Raipur Branding, Tech & Growth Agency', description: 'Learn about Aadvik Solutions, headquartered in Raipur, Chhattisgarh — bridging brand strategy, technology, digital marketing, and experiential execution.', focusKeyword: 'about Aadvik Solutions Raipur', canonical: 'https://www.aadvik.solutions/about', indexable: true, inSitemap: true, schemaType: 'BreadcrumbList' },
  { path: '/contact', title: 'Contact Aadvik Solutions — Start Your Project in Raipur & India', description: 'Connect with Aadvik Solutions for website development, WhatsApp automation, branding, performance marketing, custom software, or business consulting.', focusKeyword: 'contact Aadvik Solutions Raipur', canonical: 'https://www.aadvik.solutions/contact', indexable: true, inSitemap: true, schemaType: 'BreadcrumbList' },
  { path: '/services/whatsapp-automation', title: 'WhatsApp Automation Alias', description: 'Duplicate alias route canonicalized to /whatsapp-automation.', focusKeyword: 'N/A (alias)', canonical: 'https://www.aadvik.solutions/whatsapp-automation', indexable: false, inSitemap: false, schemaType: 'None' },
  { path: '/aadvik-automate', title: 'Aadvik Automate Alias', description: 'Duplicate alias route canonicalized to /whatsapp-automation.', focusKeyword: 'N/A (alias)', canonical: 'https://www.aadvik.solutions/whatsapp-automation', indexable: false, inSitemap: false, schemaType: 'None' },
  { path: '/whatsapp-api-automation', title: 'WhatsApp API Automation Alias', description: 'Duplicate alias route canonicalized to /whatsapp-automation.', focusKeyword: 'N/A (alias)', canonical: 'https://www.aadvik.solutions/whatsapp-automation', indexable: false, inSitemap: false, schemaType: 'None' },
];
