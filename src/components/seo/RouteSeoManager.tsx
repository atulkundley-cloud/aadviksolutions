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
