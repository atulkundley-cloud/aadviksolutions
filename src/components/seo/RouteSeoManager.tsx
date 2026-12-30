import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const SITE_URL = 'https://www.aadvik.solutions';

interface RouteMeta {
  title: string;
  description: string;
  canonicalPath?: string;
  image?: string;
  robots?: string;
}

const ROUTE_META_MAP: Record<string, RouteMeta> = {
  '/': {
    title: 'Aadvik Solutions — Digital Solutions, Branding & Growth Studio in Raipur',
    description:
      'Aadvik Solutions in Raipur, Chhattisgarh helps businesses grow with website development, WhatsApp Business API automation, DIY website builder, branding, digital marketing, and business consulting.',
    image: '/og/aadvik-default.png',
  },
  '/services': {
    title: 'Digital, Branding, Website & Marketing Services in Raipur | Aadvik Solutions',
    description:
      'Explore Aadvik Solutions services: website development, WhatsApp API automation, brand identity, social media marketing, graphic design, performance ads, events, outdoor advertising, and printing.',
    image: '/og/services.png',
  },
  '/whatsapp-automation': {
    title: 'WhatsApp Business API & Automation Platform India | Aadvik Automate',
    description:
      'Turn WhatsApp into your business growth engine. Official Meta Cloud API integration, AI chatbots, automated follow-ups, lead capture, and multi-agent inbox with a 7-day / 1,000-message free trial.',
    image: '/og/whatsapp-automation.png',
  },
  '/services/whatsapp-automation': {
    title: 'WhatsApp Business API & Automation Platform India | Aadvik Automate',
    description:
      'Automate customer conversations, capture leads, and deliver 24/7 support using Official Meta WhatsApp Business API and AI chatbots.',
    canonicalPath: '/whatsapp-automation',
    image: '/og/whatsapp-automation.png',
    robots: 'noindex, follow',
  },
  '/whatsapp-api-automation': {
    title: 'WhatsApp Business API & Automation Platform India | Aadvik Automate',
    description:
      'Automate customer conversations, capture leads, and deliver 24/7 support using Official Meta WhatsApp Business API and AI chatbots.',
    canonicalPath: '/whatsapp-automation',
    image: '/og/whatsapp-automation.png',
    robots: 'noindex, follow',
  },
  '/aadvik-automate': {
    title: 'Aadvik Automate — Self-Service WhatsApp Automation Platform',
    description:
      'Automate conversations, capture leads, and grow your business with Official Meta WhatsApp Cloud API. Start your 7-day free trial.',
    canonicalPath: '/whatsapp-automation',
    image: '/og/whatsapp-automation.png',
    robots: 'noindex, follow',
  },
  '/services/whatsapp-automation/demo': {
    title: 'Interactive WhatsApp Automation Live Demo | Aadvik Solutions',
    description:
      'Experience the interactive WhatsApp Business automation vendor console demo across Restaurant, Real Estate, Education, Healthcare, and Retail workflows.',
    image: '/og/whatsapp-automation.png',
  },
  '/get-your-website': {
    title: 'Get Your Website — No-Code DIY Business Website Builder India | Aadvik Solutions',
    description:
      'Create your professional business website in minutes without coding. Pick an industry template, add business details, preview on mobile & desktop, and publish online.',
    image: '/og/get-your-website.png',
  },
  '/business-consulting': {
    title: 'Business Consulting & Free Business Health Check | Aadvik Solutions',
    description:
      'Understand your business performance, identify operational gaps, receive a self-reported Business Health Score, and get practical growth recommendations.',
    image: '/og/business-consulting.png',
  },
  '/business-consulting/products': {
    title: 'Business Software, ERP & SaaS Solutions | Aadvik Solutions',
    description:
      'Explore PakkaChittha, Construction ERP, Transport Management Software, Coaching Management, CRM, and custom business software solutions from Aadvik Solutions.',
    image: '/og/business-consulting.png',
  },
  '/business-consulting/register': {
    title: 'Start Your Free Business Health Check | Aadvik Solutions',
    description:
      'Register your business and complete the industry-specific Business Health Assessment to receive a scored report and 30/60/90-day improvement roadmap.',
    image: '/og/business-consulting.png',
  },
  '/portfolio': {
    title: 'Selected Works & Client Portfolio | Aadvik Solutions',
    description:
      'Ideas into experiences. Explore real client projects, brand identities, websites, digital campaigns, and large-scale events executed by Aadvik Solutions.',
    image: '/og/portfolio.png',
  },
  '/about': {
    title: 'About Aadvik Solutions — Raipur Branding, Tech & Growth Agency',
    description:
      'Learn about Aadvik Solutions, headquartered in Raipur, Chhattisgarh — bridging brand strategy, technology, digital marketing, and experiential execution.',
    image: '/og/about.png',
  },
  '/contact': {
    title: 'Contact Aadvik Solutions — Start Your Project in Raipur & India',
    description:
      'Connect with Aadvik Solutions for website development, WhatsApp automation, branding, performance marketing, custom software, or business consulting.',
    image: '/og/contact.png',
  },
  '/faq': {
    title: 'Frequently Asked Questions (FAQ) | Aadvik Solutions',
    description:
      'Easy, clear answers about all Aadvik Solutions services — website development, e-commerce, WhatsApp Business API, SEO, digital marketing, branding, custom software, events, printing, and consulting.',
    image: '/og/aadvik-default.png',
  },
  '/privacy-policy': {
    title: 'Privacy Policy | Aadvik Solutions',
    description:
      'Privacy Policy for Aadvik Solutions, Aadvik Automate, Business Consulting, and Get Your Website.',
    image: '/og/aadvik-default.png',
  },
  '/terms-of-service': {
    title: 'Terms of Service | Aadvik Solutions',
    description:
      'Terms of Service and Official Meta WhatsApp Business Platform compliance policies for Aadvik Solutions.',
    image: '/og/aadvik-default.png',
  },
  '/data-deletion': {
    title: 'User Data Deletion Instructions | Aadvik Solutions',
    description:
      'Instructions to request deletion of your contact or WhatsApp Business API data from Aadvik Solutions.',
    image: '/og/aadvik-default.png',
  },
  // Individual Service Pages
  '/services/brand-identity-strategy': {
    title: 'Brand Identity & Logo Design Agency in Raipur | Aadvik Solutions',
    description:
      'Visual identity systems, logo design, brand guidelines manuals, and packaging strategy crafted in Raipur, Chhattisgarh by Aadvik Solutions.',
    image: '/og/services.png',
  },
  '/services/social-media': {
    title: 'Social Media Marketing Agency in Raipur | Aadvik Solutions',
    description:
      '30-day content calendars, high-retention reels, motion graphics, and community management for growing brands in Raipur and across India.',
    image: '/og/services.png',
  },
  '/services/graphic-design': {
    title: 'Graphic Design Services in Raipur | Aadvik Solutions',
    description:
      'Investor pitch decks, product catalogues, editorial layouts, social creatives, and high-impact marketing collateral from Aadvik Solutions.',
    image: '/og/services.png',
  },
  '/services/performance-marketing': {
    title: 'Performance Marketing & Meta/Google Ads Agency Raipur | Aadvik Solutions',
    description:
      'ROI-focused Meta Ads, Google Search & Display campaigns, and conversion rate optimization for brands in Raipur and India.',
    image: '/og/services.png',
  },
  '/services/website-design-development': {
    title: 'Website Developer & Web Design Company in Raipur | Aadvik Solutions',
    description:
      'Hire Aadvik Solutions, a trusted website developer and web design company in Raipur, Chhattisgarh. Custom React websites, e-commerce stores, dynamic CMS panels, and SEO-ready business sites built for speed and leads.',
    image: '/og/get-your-website.png',
  },
  '/services/event-management': {
    title: 'Corporate Event Management Company in Raipur | Aadvik Solutions',
    description:
      'Corporate summits, product launches, truss stage design, LED walls, intelligent lighting, and acoustic engineering across Chhattisgarh.',
    image: '/og/services.png',
  },
  '/services/outdoor-advertising': {
    title: 'Outdoor Advertising & Hoardings in Raipur | Aadvik Solutions',
    description:
      'Prime urban billboards, gantries, digital outdoor LED walls, and city transit wrap advertising across Raipur and Chhattisgarh.',
    image: '/og/services.png',
  },
  '/services/printing-solutions': {
    title: 'Commercial Printing & Custom Packaging Solutions | Aadvik Solutions',
    description:
      'Offset and digital printing, specialty foil & spot UV finishes, rigid boxes, and retail packaging solutions by Aadvik Solutions.',
    image: '/og/services.png',
  },
  '/services/ecommerce-website-development': {
    title: 'E-commerce Website Development in Raipur | Aadvik Solutions',
    description:
      'Launch a fast, mobile-first online store with payment gateways, WhatsApp order alerts, inventory management, and SEO-friendly product pages in Raipur, Chhattisgarh.',
    image: '/og/get-your-website.png',
  },
  '/services/custom-software-development': {
    title: 'Custom Software Development Company in Raipur | Aadvik Solutions',
    description:
      'Tailored ERP, CRM, billing, inventory, and workflow automation software engineered for growing businesses in Raipur, Chhattisgarh and across India.',
    image: '/og/business-consulting.png',
  },
  '/services/web-application-development': {
    title: 'Web Application Development in Raipur | Aadvik Solutions',
    description:
      'Full-stack React, TypeScript, and cloud-backed web applications, SaaS dashboards, customer portals, and booking platforms built by Aadvik Solutions.',
    image: '/og/get-your-website.png',
  },
  '/services/seo-services-raipur': {
    title: 'SEO Services & Local SEO Company in Raipur | Aadvik Solutions',
    description:
      'Technical SEO, Google Business Profile optimization, on-page structure, content strategy, and local search visibility for businesses in Raipur and Chhattisgarh.',
    image: '/og/services.png',
  },
  '/services/digital-marketing': {
    title: 'Digital Marketing Agency in Raipur, Chhattisgarh | Aadvik Solutions',
    description:
      'Full-funnel digital marketing services in Raipur combining SEO, Meta & Google Ads, social media marketing, content strategy, and WhatsApp lead follow-up.',
    image: '/og/services.png',
  },
  '/services/corporate-sponsorship-solutions': {
    title: 'Corporate & Sponsorship Solutions in Raipur | Aadvik Solutions',
    description:
      'End-to-end corporate sponsorship strategy, brand activation decks, partner outreach, and on-ground visibility execution for events and institutions in Chhattisgarh.',
    image: '/og/services.png',
  },
  '/services/3d-printing-solutions': {
    title: '3D Printing Solutions & Prototyping in Raipur | Aadvik Solutions',
    description:
      'Rapid prototyping, architectural models, custom branded giveaways, and small-batch 3D printing services for businesses and creators in Raipur, Chhattisgarh.',
    image: '/og/services.png',
  },
  // Portfolio Case Studies
  '/portfolio/malhar-cafe-branding': {
    title: 'Malhar Café Identity — Brand Identity Case Study | Aadvik Solutions',
    description:
      'Explore how Aadvik Solutions crafted the visual identity, packaging, and brand experience for Malhar Café.',
    image: '/og/portfolio.png',
  },
  '/portfolio/nayak-motors-digital': {
    title: 'Nayak Motors Digital Surge — Digital Case Study | Aadvik Solutions',
    description:
      'Explore the digital marketing and campaign execution delivered for Nayak Motors by Aadvik Solutions.',
    image: '/og/portfolio.png',
  },
  '/portfolio/silver-springs-web': {
    title: 'Silver Springs Luxury Portal — Web Case Study | Aadvik Solutions',
    description:
      'Explore the digital web experience designed and engineered for Silver Springs by Aadvik Solutions.',
    image: '/og/portfolio.png',
  },
  '/portfolio/chhattisgarh-fest-event': {
    title: 'Chhattisgarh Fest Mega Event — Event Case Study | Aadvik Solutions',
    description:
      'Explore the stage production, branding, and on-ground execution for Chhattisgarh Fest by Aadvik Solutions.',
    image: '/og/portfolio.png',
  },
  // Blog
  '/blog': {
    title: 'Insights & Practical Guides | Aadvik Solutions Blog',
    description:
      'Practical guides on WhatsApp Business API automation, DIY websites, custom web development, SEO, and business health checks for Indian businesses.',
    image: '/og/aadvik-default.png',
  },
  '/blog/whatsapp-business-api-guide-india': {
    title: 'WhatsApp Business API Guide for Indian Businesses | Aadvik Solutions',
    description:
      'Learn how Official Meta WhatsApp Cloud API differs from the regular WhatsApp Business app, key capabilities, compliance, and setup steps.',
    image: '/og/whatsapp-automation.png',
  },
  '/blog/business-health-check-before-scaling': {
    title: 'How to Run a Business Health Check Before Scaling | Aadvik Solutions',
    description:
      'Use this practical 10-area business health diagnostic checklist to identify operational bottlenecks and build a 30/60/90-day improvement plan.',
    image: '/og/business-consulting.png',
  },
  '/blog/diy-website-vs-custom-website': {
    title: 'DIY Website Builder vs. Custom Website Development | Aadvik Solutions',
    description:
      'Compare a fast no-code template website builder with custom web development so you pick the right foundation for your business.',
    image: '/og/get-your-website.png',
  },
  '/blog/website-development-company-raipur-guide': {
    title: 'How to Choose a Website Development Company in Raipur | Aadvik Solutions',
    description:
      'Evaluating web development agencies in Raipur, Chhattisgarh? Check mobile speed, SEO architecture, CMS control, WhatsApp integration, and post-launch support.',
    image: '/og/get-your-website.png',
  },
  '/blog/digital-marketing-guide-raipur-businesses': {
    title: 'Digital Marketing Guide for Raipur Businesses | Aadvik Solutions',
    description:
      'Practical local growth framework combining Google Business Profile, local SEO, Meta & Google Ads, and fast WhatsApp lead follow-up for Raipur businesses.',
    image: '/og/services.png',
  },
  '/blog/whatsapp-chatbot-use-cases-restaurants-clinics-real-estate': {
    title: 'WhatsApp Chatbot Use Cases for Restaurants, Clinics & Real Estate | Aadvik Solutions',
    description:
      'Practical WhatsApp Business API chatbot workflows for restaurants, clinics, real estate developers, coaching institutes, and retail businesses in India.',
    image: '/og/whatsapp-automation.png',
  },
  '/blog/brand-identity-guide-for-growing-businesses': {
    title: 'Why Brand Identity Matters More Than Just a Logo | Aadvik Solutions',
    description:
      'Learn how typography, color systems, voice, packaging, and consistent digital presentation build lasting customer trust for growing businesses.',
    image: '/og/about.png',
  },
};

const PRIVATE_PREFIXES = [
  '/admin',
  '/bgi-admin',
  '/dashboard',
  '/consultant',
  '/my-account',
  '/aadvik-ai/admin',
  '/aadvik-automate/admin',
  '/aadvik-automate/dashboard',
  '/aadvik-automate/onboarding',
  '/get-your-website/admin',
  '/get-your-website/builder',
  '/business-consulting/reports',
  '/business-consulting/assessment',
  '/business-consulting/checkout',
  '/business-consulting/login',
];

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href: string) {
  let el = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

export const RouteSeoManager: React.FC = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    const cleanPath = pathname !== '/' ? pathname.replace(/\/+$/, '') : '/';
    const isPrivate = PRIVATE_PREFIXES.some(
      (prefix) => cleanPath === prefix || cleanPath.startsWith(`${prefix}/`)
    );

    const meta = ROUTE_META_MAP[cleanPath];
    if (isPrivate) {
      upsertMeta('name', 'robots', 'noindex, nofollow');
      upsertCanonical(`${SITE_URL}${cleanPath}`);
      return;
    }

    if (!meta) return;

    const canonicalTarget = meta.canonicalPath || cleanPath;
    const canonical =
      canonicalTarget === '/' ? `${SITE_URL}/` : `${SITE_URL}${canonicalTarget}`;
    const imageUrl = `${SITE_URL}${meta.image || '/og/aadvik-default.png'}`;

    document.title = meta.title;
    upsertMeta('name', 'description', meta.description);
    upsertMeta('name', 'robots', meta.robots || 'index, follow, max-image-preview:large');
    upsertCanonical(canonical);

    upsertMeta('property', 'og:title', meta.title);
    upsertMeta('property', 'og:description', meta.description);
    upsertMeta('property', 'og:url', canonical);
    upsertMeta('property', 'og:image', imageUrl);
    upsertMeta('property', 'og:image:secure_url', imageUrl);

    upsertMeta('name', 'twitter:title', meta.title);
    upsertMeta('name', 'twitter:description', meta.description);
    upsertMeta('name', 'twitter:image', imageUrl);
    upsertMeta('name', 'twitter:url', canonical);
  }, [pathname]);

  return null;
};
