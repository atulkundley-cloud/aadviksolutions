export interface WbTemplate {
  id: string;
  slug: string;
  name: string;
  category: string;
  layout_variant: string;
  description: string;
  default_primary: string;
  default_secondary: string;
  default_font: 'modern' | 'serif' | 'display';
  sections: string[];
  version: string;
  is_active: number;
}

export interface WbPlan {
  id: string;
  slug: string;
  name: string;
  price: number;
  duration_days: number;
  billing_label: string;
  website_limit: number;
  storage_mb: number;
  features: string[];
  is_popular: number;
}

export const WB_CATEGORIES = [
  'All',
  'Restaurant & Cafe',
  'Business & Corporate',
  'Travel & Tourism',
  'Real Estate',
  'Construction',
  'Education & Coaching',
  'Portfolio & Personal',
  'Salon & Beauty',
  'Hotel & Hospitality',
  'Event & Wedding',
];

export const WB_FONT_COMBOS = {
  modern: { label: 'Modern Clean (Jakarta Sans)', heading: 'font-sans tracking-tight', body: 'font-sans' },
  serif: { label: 'Editorial Classic (Georgia Serif)', heading: 'font-serif tracking-tight', body: 'font-sans' },
  display: { label: 'Bold Studio (Space Grotesk)', heading: 'font-display tracking-tight', body: 'font-sans' },
};

export const WB_COLOR_THEMES = [
  { name: 'Aadvik Orange', primary: '#FF6B00', secondary: '#0F172A' },
  { name: 'Royal Sapphire', primary: '#1D4ED8', secondary: '#0F172A' },
  { name: 'Emerald Craft', primary: '#059669', secondary: '#064E3B' },
  { name: 'Terracotta Warm', primary: '#C2410C', secondary: '#1C1917' },
  { name: 'Charcoal Gold', primary: '#B45309', secondary: '#18181B' },
  { name: 'Berry Boutique', primary: '#BE185D', secondary: '#1F2937' },
];

export const DEFAULT_WB_TEMPLATES: WbTemplate[] = [
  { id: 'tpl-01', slug: 'ember-bistro', name: 'Ember Bistro', category: 'Restaurant & Cafe', layout_variant: 'editorial-warm', description: 'Warm editorial layout crafted for cafes, fine dining, and cloud kitchens.', default_primary: '#C2410C', default_secondary: '#1C1917', default_font: 'serif', sections: ['hero', 'about', 'services', 'gallery', 'testimonials', 'faq', 'contact'], version: '1.0', is_active: 1 },
  { id: 'tpl-02', slug: 'artisan-roast', name: 'Artisan Roast', category: 'Restaurant & Cafe', layout_variant: 'split-minimal', description: 'Modern split-screen layout with menu spotlight and quick reservation CTA.', default_primary: '#0F766E', default_secondary: '#111827', default_font: 'modern', sections: ['hero', 'about', 'services', 'pricing', 'gallery', 'contact'], version: '1.0', is_active: 1 },
  { id: 'tpl-03', slug: 'apex-corporate', name: 'Apex Corporate', category: 'Business & Corporate', layout_variant: 'corporate-ledger', description: 'Structured enterprise layout with metrics strip and executive authority.', default_primary: '#1D4ED8', default_secondary: '#0F172A', default_font: 'modern', sections: ['hero', 'stats', 'about', 'services', 'testimonials', 'faq', 'contact'], version: '1.0', is_active: 1 },
  { id: 'tpl-04', slug: 'vertex-advisory', name: 'Vertex Advisory', category: 'Business & Corporate', layout_variant: 'bold-typographic', description: 'High-contrast consulting & CA firm layout focused on clarity and trust.', default_primary: '#FF6B00', default_secondary: '#0F172A', default_font: 'display', sections: ['hero', 'about', 'services', 'testimonials', 'faq', 'contact'], version: '1.0', is_active: 1 },
  { id: 'tpl-05', slug: 'horizon-voyages', name: 'Horizon Voyages', category: 'Travel & Tourism', layout_variant: 'panoramic-journal', description: 'Panoramic storytelling template for tour operators and travel agencies.', default_primary: '#0284C7', default_secondary: '#0C4A6E', default_font: 'modern', sections: ['hero', 'about', 'services', 'pricing', 'gallery', 'testimonials', 'contact'], version: '1.0', is_active: 1 },
  { id: 'tpl-06', slug: 'skyline-estates', name: 'Skyline Estates', category: 'Real Estate', layout_variant: 'architectural-grid', description: 'Architectural grid highlighting properties, floor plans, and site visits.', default_primary: '#B45309', default_secondary: '#18181B', default_font: 'serif', sections: ['hero', 'stats', 'about', 'services', 'gallery', 'contact'], version: '1.0', is_active: 1 },
  { id: 'tpl-07', slug: 'ironclad-build', name: 'Ironclad Build', category: 'Construction', layout_variant: 'industrial-bold', description: 'Bold geometric layout tailored for builders, civil contractors, and developers.', default_primary: '#EA580C', default_secondary: '#1E293B', default_font: 'display', sections: ['hero', 'stats', 'about', 'services', 'gallery', 'faq', 'contact'], version: '1.0', is_active: 1 },
  { id: 'tpl-08', slug: 'meridian-academy', name: 'Meridian Academy', category: 'Education & Coaching', layout_variant: 'academic-clean', description: 'Structured institute layout for courses, faculty, batches, and admissions.', default_primary: '#4338CA', default_secondary: '#0F172A', default_font: 'modern', sections: ['hero', 'stats', 'about', 'services', 'pricing', 'testimonials', 'faq', 'contact'], version: '1.0', is_active: 1 },
  { id: 'tpl-09', slug: 'monolith-studio', name: 'Monolith Studio', category: 'Portfolio & Personal', layout_variant: 'minimal-mono', description: 'Gallery-first minimalist personal portfolio for creators, architects, and consultants.', default_primary: '#18181B', default_secondary: '#52525B', default_font: 'display', sections: ['hero', 'about', 'gallery', 'services', 'contact'], version: '1.0', is_active: 1 },
  { id: 'tpl-10', slug: 'lumiere-salon', name: 'Lumiere Salon', category: 'Salon & Beauty', layout_variant: 'boutique-soft', description: 'Refined boutique aesthetic with treatment pricing menu and booking flow.', default_primary: '#BE185D', default_secondary: '#1F2937', default_font: 'serif', sections: ['hero', 'about', 'services', 'pricing', 'gallery', 'testimonials', 'contact'], version: '1.0', is_active: 1 },
  { id: 'tpl-11', slug: 'grand-haven', name: 'Grand Haven', category: 'Hotel & Hospitality', layout_variant: 'luxury-dark', description: 'High-contrast dark header sanctuary designed for resorts and boutique hotels.', default_primary: '#D97706', default_secondary: '#09090B', default_font: 'serif', sections: ['hero', 'about', 'services', 'gallery', 'testimonials', 'contact'], version: '1.0', is_active: 1 },
  { id: 'tpl-12', slug: 'atelier-events', name: 'Atelier Events', category: 'Event & Wedding', layout_variant: 'magazine-showcase', description: 'Showcase layout tailored for wedding planners, studios, and event houses.', default_primary: '#9333EA', default_secondary: '#1E1B4B', default_font: 'serif', sections: ['hero', 'about', 'services', 'gallery', 'testimonials', 'faq', 'contact'], version: '1.0', is_active: 1 },
];

export const DEFAULT_WB_PLANS: WbPlan[] = [
  { id: 'wbp-starter', slug: 'starter', name: 'Starter', price: 999, duration_days: 365, billing_label: 'year', website_limit: 1, storage_mb: 100, features: ['1 Published Website', 'businessname.aadvik.solutions', 'Core Business Sections', 'Mobile Responsive Design', 'Contact & WhatsApp Button'], is_popular: 0 },
  { id: 'wbp-business', slug: 'business', name: 'Business', price: 1999, duration_days: 365, billing_label: 'year', website_limit: 2, storage_mb: 500, features: ['Up to 2 Published Websites', 'All 12 Industry Templates', 'Gallery, Testimonials & FAQs', 'SEO Meta & Sitemap Support', 'Priority Email Support'], is_popular: 1 },
  { id: 'wbp-pro', slug: 'professional', name: 'Professional', price: 3999, duration_days: 365, billing_label: 'year', website_limit: 5, storage_mb: 2000, features: ['Up to 5 Published Websites', 'All Premium & Future Templates', 'Custom Design Themes & Fonts', 'Draft vs Live Versioning', 'Dedicated Onboarding Support'], is_popular: 0 },
];

export const SAMPLE_WEBSITE_CONTENT = {
  heroTitle: 'Quality Service You Can Trust',
  heroSubtitle: 'Serving customers with professionalism, care, and transparent pricing every single day.',
  ctaText: 'Contact Us',
  shortDescription: 'Trusted local business delivering modern solutions tailored to your needs.',
  fullDescription: 'We started with a simple mission: deliver honest value, consistent quality, and fast customer support. Over the years, our team has helped hundreds of happy clients across the city achieve better results.',
  contactPerson: 'Owner Name',
  phone: '+91 98261 00000',
  email: 'hello@yourbusiness.com',
  whatsapp: '919826100000',
  address: 'Main Road, City Centre',
  city: 'Raipur',
  mapsUrl: 'https://maps.google.com',
  stats: [
    { value: '500+', label: 'Happy Clients' },
    { value: '8+ Yrs', label: 'Experience' },
    { value: '4.9/5', label: 'Avg Rating' },
  ],
  services: [
    { title: 'Signature Service One', description: 'Tailored delivery with clear timelines and dedicated support.' },
    { title: 'Core Offering Two', description: 'High-quality execution backed by transparent pricing.' },
    { title: 'Premium Package Three', description: 'Complete end-to-end handling for discerning customers.' },
  ],
  pricing: [
    { name: 'Basic', price: '₹999', detail: 'Essential package for individuals.' },
    { name: 'Standard', price: '₹2,499', detail: 'Our most popular choice.' },
    { name: 'Premium', price: '₹4,999', detail: 'Priority support & full scope.' },
  ],
  testimonials: [
    { name: 'R. Agrawal', text: 'Prompt service, great quality, and super easy to deal with.' },
    { name: 'P. Deshmukh', text: 'Highly recommend their team for transparent communication.' },
  ],
  faqs: [
    { q: 'What are your working hours?', a: 'Monday to Saturday, 10:00 AM to 8:00 PM.' },
    { q: 'How can I book or enquire?', a: 'Click the Contact or WhatsApp button to message us directly.' },
  ],
  gallery: [
    'https://images.unsplash.com/photo-1497366216548-37526070297c?q=80&w=800&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1556761175-b413da4baf72?q=80&w=800&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1522071820081-009f0129c71c?q=80&w=800&auto=format&fit=crop',
  ],
};

/**
 * Extracts tenant subdomain when accessed on `businessname.aadvik.solutions`.
 * Returns null on main domain, localhost, or Vercel preview hosts.
 */
export function getTenantSubdomainFromHost(hostname: string): string | null {
  const host = (hostname || '').toLowerCase().split(':')[0];
  if (host.endsWith('.aadvik.solutions')) {
    const sub = host.replace('.aadvik.solutions', '');
    if (sub && sub !== 'www' && sub !== 'admin' && sub !== 'api' && !sub.includes('.')) {
      return sub;
    }
  }
  return null;
}
