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
  preview_image?: string;
  hero_title?: string;
  hero_subtitle?: string;
  cta_text?: string;
  style_tag?: string;
  sample_services?: { title: string; description: string }[];
  sample_stats?: { value: string; label: string }[];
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
  { name: 'Midnight Violet', primary: '#7C3AED', secondary: '#1E1B4B' },
  { name: 'Ocean Slate', primary: '#0284C7', secondary: '#0C4A6E' },
];

export const DEFAULT_WB_TEMPLATES: WbTemplate[] = [
  {
    id: 'tpl-01',
    slug: 'ember-bistro',
    name: 'Ember Bistro',
    category: 'Restaurant & Cafe',
    layout_variant: 'editorial-warm',
    style_tag: 'Warm Editorial',
    description: 'Full-bleed moody food hero, menu highlights & instant WhatsApp table reservations for cafes and fine dining.',
    default_primary: '#C2410C',
    default_secondary: '#1C1917',
    default_font: 'serif',
    sections: ['hero', 'stats', 'about', 'services', 'gallery', 'testimonials', 'faq', 'contact'],
    version: '2.0',
    is_active: 1,
    preview_image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?q=80&w=1200&auto=format&fit=crop',
    hero_title: 'Wood-Fired Flavors & Unforgettable Evenings',
    hero_subtitle: 'Fresh local ingredients, handcrafted recipes, and warm hospitality right in the heart of your city.',
    cta_text: 'Book a Table',
    sample_services: [
      { title: 'Signature Dining', description: 'Seasonal chef specials prepared fresh daily.' },
      { title: 'Artisan Coffee & Desserts', description: 'Single-origin brews and house-baked treats.' },
      { title: 'Private Events & Catering', description: 'Custom menus for birthdays, parties & corporate meets.' },
    ],
    sample_stats: [
      { value: '4.9★', label: 'Guest Rating' },
      { value: '60+', label: 'Menu Specials' },
      { value: '7 Days', label: 'Open Weekly' },
    ],
  },
  {
    id: 'tpl-02',
    slug: 'artisan-roast',
    name: 'Artisan Roast',
    category: 'Restaurant & Cafe',
    layout_variant: 'split-minimal',
    style_tag: 'Split Minimal',
    description: 'Clean split-screen cafe layout with bright photography, specialty pricing menu & quick pickup orders.',
    default_primary: '#0F766E',
    default_secondary: '#111827',
    default_font: 'modern',
    sections: ['hero', 'about', 'services', 'pricing', 'gallery', 'contact'],
    version: '2.0',
    is_active: 1,
    preview_image: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?q=80&w=1200&auto=format&fit=crop',
    hero_title: 'Craft Coffee, Brewed to Perfection',
    hero_subtitle: 'Small-batch roasts, fresh sourdough bowls, and a calm corner designed for conversations.',
    cta_text: 'Order on WhatsApp',
    sample_services: [
      { title: 'Specialty Brew Bar', description: 'Pour-overs, espresso blends, and cold brews.' },
      { title: 'All-Day Breakfast', description: 'Healthy bowls, croissants, and freshly grilled paninis.' },
      { title: 'Bean Subscriptions', description: 'Freshly roasted packs delivered to your doorstep.' },
    ],
  },
  {
    id: 'tpl-03',
    slug: 'apex-corporate',
    name: 'Apex Corporate',
    category: 'Business & Corporate',
    layout_variant: 'corporate-ledger',
    style_tag: 'Executive Grid',
    description: 'Trust-first enterprise layout with bold KPI strip, structured service pillars & lead capture.',
    default_primary: '#1D4ED8',
    default_secondary: '#0F172A',
    default_font: 'modern',
    sections: ['hero', 'stats', 'about', 'services', 'testimonials', 'faq', 'contact'],
    version: '2.0',
    is_active: 1,
    preview_image: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=1200&auto=format&fit=crop',
    hero_title: 'Strategic Growth for Modern Enterprises',
    hero_subtitle: 'Helping ambitious businesses streamline operations, scale revenue, and build lasting market trust.',
    cta_text: 'Schedule Consultation',
    sample_services: [
      { title: 'Advisory & Strategy', description: 'Clear growth roadmaps built on real operational data.' },
      { title: 'Technology Integration', description: 'Modern software and automation tailored to your workflow.' },
      { title: 'Compliance & Support', description: 'Reliable ongoing partnership for seamless execution.' },
    ],
  },
  {
    id: 'tpl-04',
    slug: 'vertex-advisory',
    name: 'Vertex Advisory',
    category: 'Business & Corporate',
    layout_variant: 'bold-typographic',
    style_tag: 'Bold Studio',
    description: 'High-contrast dark studio layout ideal for consultants, CA firms, legal experts & digital agencies.',
    default_primary: '#FF6B00',
    default_secondary: '#0F172A',
    default_font: 'display',
    sections: ['hero', 'stats', 'about', 'services', 'testimonials', 'faq', 'contact'],
    version: '2.0',
    is_active: 1,
    preview_image: 'https://images.unsplash.com/photo-1552664730-d307ca884978?q=80&w=1200&auto=format&fit=crop',
    hero_title: 'Clarity, Strategy & Measurable Results',
    hero_subtitle: 'Independent advisory helping founders and leadership teams make confident decisions faster.',
    cta_text: 'Book Discovery Call',
    sample_services: [
      { title: 'Financial & Tax Advisory', description: 'Practical structuring, audits, and compliance clarity.' },
      { title: 'Business Transformation', description: 'Process optimization for leaner, faster teams.' },
      { title: 'Executive Coaching', description: 'One-on-one strategic mentorship for founders.' },
    ],
  },
  {
    id: 'tpl-05',
    slug: 'horizon-voyages',
    name: 'Horizon Voyages',
    category: 'Travel & Tourism',
    layout_variant: 'panoramic-journal',
    style_tag: 'Panoramic Travel',
    description: 'Vibrant destination storytelling template for tour operators, honeymoon planners & cab fleets.',
    default_primary: '#0284C7',
    default_secondary: '#0C4A6E',
    default_font: 'modern',
    sections: ['hero', 'about', 'services', 'pricing', 'gallery', 'testimonials', 'contact'],
    version: '2.0',
    is_active: 1,
    preview_image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=1200&auto=format&fit=crop',
    hero_title: 'Curated Journeys Across India & Beyond',
    hero_subtitle: 'Handcrafted holiday packages, verified stays, and seamless transport — all managed on WhatsApp.',
    cta_text: 'Plan My Trip',
    sample_services: [
      { title: 'Domestic Tour Packages', description: 'Goa, Kashmir, Kerala, Himachal & Rajasthan itineraries.' },
      { title: 'Cab & Tempo Traveller', description: 'Clean, AC fleet with experienced local drivers.' },
      { title: 'Corporate & Group Tours', description: 'End-to-end bookings for teams and family reunions.' },
    ],
  },
  {
    id: 'tpl-06',
    slug: 'skyline-estates',
    name: 'Skyline Estates',
    category: 'Real Estate',
    layout_variant: 'architectural-grid',
    style_tag: 'Luxury Grid',
    description: 'Architectural property showcase with gold accents, highlight metrics & instant site-visit booking.',
    default_primary: '#B45309',
    default_secondary: '#18181B',
    default_font: 'serif',
    sections: ['hero', 'stats', 'about', 'services', 'gallery', 'contact'],
    version: '2.0',
    is_active: 1,
    preview_image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=1200&auto=format&fit=crop',
    hero_title: 'Signature Residences Built for Tomorrow',
    hero_subtitle: 'Verified residential plots, luxury villas, and prime commercial spaces in fast-growing neighborhoods.',
    cta_text: 'Book Site Visit',
    sample_services: [
      { title: 'Residential Projects', description: 'RERA-approved villas, apartments, and gated plots.' },
      { title: 'Commercial Spaces', description: 'High-visibility retail shops and office floors.' },
      { title: 'Property Advisory', description: 'End-to-end paperwork, loan support, and ROI guidance.' },
    ],
  },
  {
    id: 'tpl-07',
    slug: 'ironclad-build',
    name: 'Ironclad Build',
    category: 'Construction',
    layout_variant: 'industrial-bold',
    style_tag: 'Industrial Bold',
    description: 'Strong geometric dark layout crafted for builders, civil contractors, architects & interior firms.',
    default_primary: '#EA580C',
    default_secondary: '#1E293B',
    default_font: 'display',
    sections: ['hero', 'stats', 'about', 'services', 'gallery', 'faq', 'contact'],
    version: '2.0',
    is_active: 1,
    preview_image: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?q=80&w=1200&auto=format&fit=crop',
    hero_title: 'Engineering Structures That Stand the Test of Time',
    hero_subtitle: 'Turnkey residential, industrial, and commercial construction delivered on budget and on schedule.',
    cta_text: 'Request Quote',
    sample_services: [
      { title: 'Turnkey Construction', description: 'From soil testing to handover under one accountable team.' },
      { title: 'Architectural Planning', description: '3D elevations, structural drawings, and Vastu layouts.' },
      { title: 'Interior & Renovation', description: 'Modern fit-outs built with durable branded materials.' },
    ],
  },
  {
    id: 'tpl-08',
    slug: 'meridian-academy',
    name: 'Meridian Academy',
    category: 'Education & Coaching',
    layout_variant: 'academic-clean',
    style_tag: 'Clean Academic',
    description: 'Structured coaching institute layout featuring batches, results strip, fee cards & admission enquiry.',
    default_primary: '#4338CA',
    default_secondary: '#0F172A',
    default_font: 'modern',
    sections: ['hero', 'stats', 'about', 'services', 'pricing', 'testimonials', 'faq', 'contact'],
    version: '2.0',
    is_active: 1,
    preview_image: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?q=80&w=1200&auto=format&fit=crop',
    hero_title: 'Learn Smarter. Build Your Future.',
    hero_subtitle: 'Experienced mentors, small focused batches, and structured mock tests designed for top results.',
    cta_text: 'Book Free Demo Class',
    sample_services: [
      { title: 'Foundation Batches', description: 'Concept clarity for Class 9–12 with regular testing.' },
      { title: 'Competitive Coaching', description: 'Targeted prep for JEE, NEET, CUET & State Exams.' },
      { title: 'Skill Bootcamps', description: 'Practical career-ready courses with live mentorship.' },
    ],
  },
  {
    id: 'tpl-09',
    slug: 'monolith-studio',
    name: 'Monolith Studio',
    category: 'Portfolio & Personal',
    layout_variant: 'minimal-mono',
    style_tag: 'Minimal Mono',
    description: 'Gallery-first monochrome portfolio designed for photographers, designers, freelancers & creators.',
    default_primary: '#18181B',
    default_secondary: '#27272A',
    default_font: 'display',
    sections: ['hero', 'about', 'gallery', 'services', 'contact'],
    version: '2.0',
    is_active: 1,
    preview_image: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?q=80&w=1200&auto=format&fit=crop',
    hero_title: 'Thoughtful Work. Built With Precision.',
    hero_subtitle: 'Independent designer, developer, and creative partner crafting modern digital experiences.',
    cta_text: 'Work With Me',
    sample_services: [
      { title: 'Creative Direction', description: 'Minimal visual identities and digital brand systems.' },
      { title: 'Product & Web Design', description: 'Clean responsive interfaces focused on user clarity.' },
      { title: 'Consulting & Audits', description: 'Rapid actionable feedback for growing teams.' },
    ],
  },
  {
    id: 'tpl-10',
    slug: 'lumiere-salon',
    name: 'Lumiere Salon',
    category: 'Salon & Beauty',
    layout_variant: 'boutique-soft',
    style_tag: 'Soft Boutique',
    description: 'Elegant blush-accented salon & spa design with treatment pricing cards and instant WhatsApp booking.',
    default_primary: '#BE185D',
    default_secondary: '#1F2937',
    default_font: 'serif',
    sections: ['hero', 'about', 'services', 'pricing', 'gallery', 'testimonials', 'contact'],
    version: '2.0',
    is_active: 1,
    preview_image: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?q=80&w=1200&auto=format&fit=crop',
    hero_title: 'Refined Hair, Skin & Bridal Rituals',
    hero_subtitle: 'Personalized styling and luxury treatments delivered by certified beauty artists.',
    cta_text: 'Book Appointment',
    sample_services: [
      { title: 'Hair Studio & Color', description: 'Precision cuts, balayage, keratin & nourishing spas.' },
      { title: 'Skin & Glow Facials', description: 'Dermatologist-curated clean skincare treatments.' },
      { title: 'Bridal & Party Makeup', description: 'Signature HD and airbrush looks tailored to you.' },
    ],
  },
  {
    id: 'tpl-11',
    slug: 'grand-haven',
    name: 'Grand Haven',
    category: 'Hotel & Hospitality',
    layout_variant: 'luxury-dark',
    style_tag: 'Dark Luxury',
    description: 'Opulent dark-gold resort showcase crafted for boutique hotels, villas & farmhouse stays.',
    default_primary: '#D97706',
    default_secondary: '#09090B',
    default_font: 'serif',
    sections: ['hero', 'stats', 'about', 'services', 'gallery', 'testimonials', 'contact'],
    version: '2.0',
    is_active: 1,
    preview_image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?q=80&w=1200&auto=format&fit=crop',
    hero_title: 'A Sanctuary of Calm & Timeless Comfort',
    hero_subtitle: 'Thoughtfully designed suites, poolside dining, and warm hospitality made for memorable stays.',
    cta_text: 'Reserve Your Stay',
    sample_services: [
      { title: 'Luxury Suites', description: 'Spacious rooms with private balconies and serene views.' },
      { title: 'In-House Dining', description: 'Authentic regional & global cuisine served fresh.' },
      { title: 'Destination Events', description: 'Banquet lawns for weddings, retreats & celebrations.' },
    ],
  },
  {
    id: 'tpl-12',
    slug: 'atelier-events',
    name: 'Atelier Events',
    category: 'Event & Wedding',
    layout_variant: 'magazine-showcase',
    style_tag: 'Magazine Luxe',
    description: 'Editorial celebration showcase tailored for wedding planners, decorators & photography studios.',
    default_primary: '#9333EA',
    default_secondary: '#1E1B4B',
    default_font: 'serif',
    sections: ['hero', 'about', 'services', 'gallery', 'testimonials', 'faq', 'contact'],
    version: '2.0',
    is_active: 1,
    preview_image: 'https://images.unsplash.com/photo-1519741497674-611481863552?q=80&w=1200&auto=format&fit=crop',
    hero_title: 'Unforgettable Celebrations, Effortlessly Crafted',
    hero_subtitle: 'Bespoke weddings, grand stage productions, and intimate gatherings styled with emotion.',
    cta_text: 'Check Availability',
    sample_services: [
      { title: 'Full Wedding Planning', description: 'Concept, decor, vendor coordination & guest hospitality.' },
      { title: 'Stage & Decor Styling', description: 'Custom floral mandaps, lighting & photo installations.' },
      { title: 'Corporate & Live Events', description: 'Product launches, summits & gala evenings.' },
    ],
  },
];

export const DEFAULT_WB_PLANS: WbPlan[] = [
  {
    id: 'wbp-free-trial',
    slug: 'free-trial',
    name: '7-Day Free Trial',
    price: 0,
    duration_days: 7,
    billing_label: '7 days free',
    website_limit: 1,
    storage_mb: 500,
    features: [
      'ALL 12+ Category Templates Unlocked',
      'Live businessname.aadvik.solutions Link',
      'Instant Preview & Easy Step-by-Step Editor',
      'Mobile-First Responsive Design',
      'WhatsApp & Google Maps Integration',
      'No Upfront Payment Required',
    ],
    is_popular: 0,
  },
  {
    id: 'wbp-monthly',
    slug: 'monthly-pro',
    name: 'All-Access Monthly Plan',
    price: 499,
    duration_days: 30,
    billing_label: 'month (after 7-day trial)',
    website_limit: 1,
    storage_mb: 1000,
    features: [
      'Keep Your Website Live 24/7',
      'ALL Categories & Future Templates Included',
      'Unlimited Content, Color & Font Edits',
      'SEO Meta Title, Description & Sitemap',
      'Gallery, Testimonials, Pricing & FAQs',
      'Priority WhatsApp Support from Aadvik',
    ],
    is_popular: 1,
  },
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

export function getTemplatePresetContent(tpl?: WbTemplate) {
  if (!tpl) return { ...SAMPLE_WEBSITE_CONTENT };
  return {
    ...SAMPLE_WEBSITE_CONTENT,
    heroTitle: tpl.hero_title || SAMPLE_WEBSITE_CONTENT.heroTitle,
    heroSubtitle: tpl.hero_subtitle || SAMPLE_WEBSITE_CONTENT.heroSubtitle,
    ctaText: tpl.cta_text || SAMPLE_WEBSITE_CONTENT.ctaText,
    services: tpl.sample_services?.length ? tpl.sample_services : SAMPLE_WEBSITE_CONTENT.services,
    stats: tpl.sample_stats?.length ? tpl.sample_stats : SAMPLE_WEBSITE_CONTENT.stats,
    gallery: tpl.preview_image
      ? [tpl.preview_image, ...SAMPLE_WEBSITE_CONTENT.gallery.slice(1)]
      : SAMPLE_WEBSITE_CONTENT.gallery,
  };
}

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
