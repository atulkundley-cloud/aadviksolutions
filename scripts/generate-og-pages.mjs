import fs from 'node:fs';
import path from 'node:path';
import { BUSINESS_INFO, OG_ROUTES, SITE_URL } from './og-routes.mjs';

const DIST_DIR = path.resolve(process.cwd(), 'dist');
const PUBLIC_DIR = path.resolve(process.cwd(), 'public');
const BASE_HTML_PATH = path.join(DIST_DIR, 'index.html');

if (!fs.existsSync(BASE_HTML_PATH)) {
  console.error('dist/index.html not found. Run vite build first.');
  process.exit(1);
}

const baseHtml = fs.readFileSync(BASE_HTML_PATH, 'utf8');
const BUILD_DATE = new Date().toISOString().slice(0, 10);

function escapeAttr(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function buildJsonLd(route, canonical) {
  const graph = [
    {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#organization`,
      name: BUSINESS_INFO.name,
      alternateName: BUSINESS_INFO.alternateName,
      url: BUSINESS_INFO.url,
      logo: BUSINESS_INFO.logo,
      email: BUSINESS_INFO.email,
      telephone: BUSINESS_INFO.telephone,
      sameAs: BUSINESS_INFO.sameAs,
      address: {
        '@type': 'PostalAddress',
        streetAddress: BUSINESS_INFO.streetAddress,
        addressLocality: BUSINESS_INFO.addressLocality,
        addressRegion: BUSINESS_INFO.addressRegion,
        postalCode: BUSINESS_INFO.postalCode,
        addressCountry: BUSINESS_INFO.addressCountry,
      },
    },
    {
      '@type': 'LocalBusiness',
      '@id': `${SITE_URL}/#localbusiness`,
      name: BUSINESS_INFO.name,
      image: `${SITE_URL}/og/aadvik-default.png`,
      url: BUSINESS_INFO.url,
      telephone: BUSINESS_INFO.telephone,
      email: BUSINESS_INFO.email,
      areaServed: [
        { '@type': 'City', name: 'Raipur' },
        { '@type': 'City', name: 'Bilaspur' },
        { '@type': 'City', name: 'Durg' },
        { '@type': 'City', name: 'Bhilai' },
        { '@type': 'City', name: 'Korba' },
        { '@type': 'City', name: 'Rajnandgaon' },
        { '@type': 'City', name: 'Jagdalpur' },
        { '@type': 'State', name: 'Chhattisgarh' },
        { '@type': 'Country', name: 'India' },
      ],
      address: {
        '@type': 'PostalAddress',
        streetAddress: BUSINESS_INFO.streetAddress,
        addressLocality: BUSINESS_INFO.addressLocality,
        addressRegion: BUSINESS_INFO.addressRegion,
        postalCode: BUSINESS_INFO.postalCode,
        addressCountry: BUSINESS_INFO.addressCountry,
      },
      hasOfferCatalog: {
        '@type': 'OfferCatalog',
        name: 'Aadvik Solutions Services & Products',
        itemListElement: [
          { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Website Design & Development' } },
          { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'WhatsApp Business API & Automation' } },
          { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'DIY Website Builder (Get Your Website)' } },
          { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Business Consulting & Health Check' } },
          { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Brand Identity & Logo Design' } },
          { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Social Media & Performance Marketing' } },
          { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Graphic Design & Commercial Printing' } },
          { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Event Management & Outdoor Advertising' } },
        ],
      },
      sameAs: BUSINESS_INFO.sameAs,
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: SITE_URL,
      name: BUSINESS_INFO.name,
      description: BUSINESS_INFO.tagline,
      publisher: { '@id': `${SITE_URL}/#organization` },
      inLanguage: 'en-IN',
    },
  ];

  if (route.breadcrumb) {
    const items = [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: `${SITE_URL}/`,
      },
    ];
    if (route.path.startsWith('/services/') && route.path !== '/services/whatsapp-automation/demo') {
      items.push({
        '@type': 'ListItem',
        position: 2,
        name: 'Services',
        item: `${SITE_URL}/services`,
      });
    } else if (route.path.startsWith('/blog/')) {
      items.push({
        '@type': 'ListItem',
        position: 2,
        name: 'Blog',
        item: `${SITE_URL}/blog`,
      });
    } else if (route.path.startsWith('/portfolio/')) {
      items.push({
        '@type': 'ListItem',
        position: 2,
        name: 'Portfolio',
        item: `${SITE_URL}/portfolio`,
      });
    }
    items.push({
      '@type': 'ListItem',
      position: items.length + 1,
      name: route.breadcrumb,
      item: canonical,
    });
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: items,
    });
  }

  if (route.schemaType === 'service' && route.serviceName) {
    graph.push({
      '@type': 'Service',
      name: route.serviceName,
      description: route.description,
      url: canonical,
      provider: { '@id': `${SITE_URL}/#organization` },
      areaServed: [
        { '@type': 'City', name: 'Raipur' },
        { '@type': 'City', name: 'Bilaspur' },
        { '@type': 'City', name: 'Durg' },
        { '@type': 'City', name: 'Bhilai' },
        { '@type': 'City', name: 'Korba' },
        { '@type': 'City', name: 'Rajnandgaon' },
        { '@type': 'City', name: 'Jagdalpur' },
        { '@type': 'State', name: 'Chhattisgarh' },
        { '@type': 'Country', name: 'India' },
      ],
    });
  }

  if (route.schemaType === 'product' && route.productName) {
    graph.push({
      '@type': 'SoftwareApplication',
      name: route.productName,
      description: route.description,
      url: canonical,
      image: `${SITE_URL}${route.image}`,
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Web',
      publisher: { '@id': `${SITE_URL}/#organization` },
      offers: {
        '@type': 'Offer',
        price: route.offerPrice ?? '0',
        priceCurrency: route.offerPriceCurrency || 'INR',
        availability: 'https://schema.org/InStock',
        url: canonical,
      },
    });
  }

  if (route.schemaType === 'article') {
    graph.push({
      '@type': 'Article',
      headline: route.title,
      description: route.description,
      image: `${SITE_URL}${route.image}`,
      datePublished: route.datePublished || BUILD_DATE,
      dateModified: route.datePublished || BUILD_DATE,
      author: {
        '@type': 'Organization',
        name: route.author || BUSINESS_INFO.name,
      },
      publisher: { '@id': `${SITE_URL}/#organization` },
      mainEntityOfPage: canonical,
    });
  }

  return JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': graph,
  }).replace(/</g, '\\u003c');
}

function buildMetaBlock(route) {
  const canonicalTarget = route.canonicalPath || route.path;
  const canonical =
    canonicalTarget === '/' ? `${SITE_URL}/` : `${SITE_URL}${canonicalTarget}`;
  const imageUrl = `${SITE_URL}${route.image}`;
  const title = escapeAttr(route.title);
  const desc = escapeAttr(route.description);
  const imgAlt = escapeAttr(route.imageAlt || route.title);
  const robots = route.indexable === false ? 'noindex, follow' : 'index, follow, max-image-preview:large, max-snippet:-1';
  const jsonLd = buildJsonLd(route, canonical);
  const pageKeywords = route.keywords
    ? `<meta name="keywords" content="${escapeAttr(route.keywords)}" />\n    `
    : '';

  return `<!-- AADVIK_OG_START -->
    <title>${title}</title>
    <meta name="description" content="${desc}" />
    ${pageKeywords}<meta name="robots" content="${robots}" />
    <meta name="geo.region" content="IN-CT" />
    <meta name="geo.placename" content="Raipur, Chhattisgarh" />
    <link rel="canonical" href="${canonical}" />
    <link rel="alternate" hreflang="en-IN" href="${canonical}" />
    <link rel="alternate" hreflang="x-default" href="${canonical}" />

    <!-- Open Graph / WhatsApp / Facebook / LinkedIn / Telegram -->
    <meta property="og:site_name" content="Aadvik Solutions" />
    <meta property="og:locale" content="en_IN" />
    <meta property="og:type" content="website" />
    <meta property="og:url" content="${canonical}" />
    <meta property="og:title" content="${title}" />
    <meta property="og:description" content="${desc}" />
    <meta property="og:image" content="${imageUrl}" />
    <meta property="og:image:secure_url" content="${imageUrl}" />
    <meta property="og:image:type" content="image/png" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="${imgAlt}" />

    <!-- Twitter Card -->
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:url" content="${canonical}" />
    <meta name="twitter:title" content="${title}" />
    <meta name="twitter:description" content="${desc}" />
    <meta name="twitter:image" content="${imageUrl}" />
    <meta name="twitter:image:alt" content="${imgAlt}" />

    <!-- Structured Data (JSON-LD) -->
    <script type="application/ld+json">${jsonLd}</script>
    <!-- AADVIK_OG_END -->`;
}

function generateSitemapXml(routes) {
  const indexable = routes.filter(
    (r) => r.indexable !== false && (!r.canonicalPath || r.canonicalPath === r.path)
  );
  const urlEntries = indexable
    .map((r) => {
      const loc = r.path === '/' ? `${SITE_URL}/` : `${SITE_URL}${r.path}`;
      return `  <url>
    <loc>${loc}</loc>
    <lastmod>${BUILD_DATE}</lastmod>
    <changefreq>${r.changefreq || 'monthly'}</changefreq>
    <priority>${r.priority || '0.7'}</priority>
  </url>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlEntries}
</urlset>
`;
}

const MARKER_RE = /<!-- AADVIK_OG_START -->[\s\S]*?<!-- AADVIK_OG_END -->/;
const ROOT_RE = /<div id="root"><\/div>/;

function buildFallbackBody(route) {
  const heading = escapeAttr(route.title.replace(/\s*\|\s*Aadvik Solutions.*$/i, '').trim());
  const desc = escapeAttr(route.description);
  const isHome = route.path === '/';
  const bg = isHome
    ? 'background:radial-gradient(circle at 72% 40%,rgba(255,107,0,0.18) 0%,rgba(22,139,255,0.10) 35%,rgba(9,13,24,0) 70%),linear-gradient(135deg,#090d18 0%,#0f172a 55%,#111827 100%);color:#f8fafc;'
    : 'background:#FAFAFA;color:#0f172a;';
  const descColor = isHome ? '#cbd5e1' : '#334155';
  const metaColor = isHome ? '#94a3b8' : '#475569';
  const linkColor = isHome ? '#fdba74' : '#ea580c';
  return `<div id="root"><main style="min-height:100vh;padding:96px 24px 48px;font-family:'Plus Jakarta Sans',system-ui,-apple-system,sans-serif;line-height:1.6;${bg}"><div style="max-width:1280px;margin:0 auto"><header style="margin-bottom:32px"><a href="/" style="font-weight:800;color:#FF6B00;text-decoration:none;font-size:20px">Aadvik Solutions</a></header><article style="max-width:720px"><h1 style="font-size:clamp(32px,5vw,56px);line-height:1.08;margin:0 0 16px;font-weight:800">${heading}</h1><p style="font-size:16px;color:${descColor};margin:0 0 24px">${desc}</p><p style="font-size:13px;color:${metaColor}"><strong>Office:</strong> ${escapeAttr(BUSINESS_INFO.streetAddress)}, ${escapeAttr(BUSINESS_INFO.addressLocality)}, ${escapeAttr(BUSINESS_INFO.addressRegion)} ${escapeAttr(BUSINESS_INFO.postalCode)}, India | <strong>Phone:</strong> <a href="tel:${escapeAttr(BUSINESS_INFO.telephone)}" style="color:${linkColor}">${escapeAttr(BUSINESS_INFO.telephone)}</a></p></article><nav aria-label="Primary links" style="margin-top:32px;display:flex;flex-wrap:wrap;gap:14px;font-size:13px"><a href="/services/website-design-development" style="color:${linkColor}">Website Development in Raipur</a><a href="/get-your-website" style="color:${linkColor}">Get Your Website Builder</a><a href="/whatsapp-automation" style="color:${linkColor}">WhatsApp Business API</a><a href="/business-consulting" style="color:${linkColor}">Business Consulting</a><a href="/portfolio" style="color:${linkColor}">Portfolio</a><a href="/blog" style="color:${linkColor}">Blog</a><a href="/about" style="color:${linkColor}">About</a><a href="/contact" style="color:${linkColor}">Contact</a></nav></div></main></div>`;
}

if (!MARKER_RE.test(baseHtml)) {
  console.error('Markers AADVIK_OG_START / AADVIK_OG_END missing in dist/index.html');
  process.exit(1);
}

let generatedCount = 0;

for (const route of OG_ROUTES) {
  let html = baseHtml.replace(MARKER_RE, buildMetaBlock(route));
  if (ROOT_RE.test(html) && route.indexable !== false) {
    html = html.replace(ROOT_RE, buildFallbackBody(route));
  }

  if (route.path === '/') {
    fs.writeFileSync(BASE_HTML_PATH, html, 'utf8');
  } else {
    const cleanRel = route.path.replace(/^\/+/, '');
    const targetDir = path.join(DIST_DIR, cleanRel);
    fs.mkdirSync(targetDir, { recursive: true });
    fs.writeFileSync(path.join(targetDir, 'index.html'), html, 'utf8');
  }
  generatedCount += 1;
}

const sitemapXml = generateSitemapXml(OG_ROUTES);
fs.writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), sitemapXml, 'utf8');
if (fs.existsSync(PUBLIC_DIR)) {
  fs.writeFileSync(path.join(PUBLIC_DIR, 'sitemap.xml'), sitemapXml, 'utf8');
}

// Generate dedicated standalone PWA HTML shell for /whatsapp-app (manifest + theme-color + noindex)
const waAppDir = path.join(DIST_DIR, 'whatsapp-app');
fs.mkdirSync(waAppDir, { recursive: true });
const waAppMeta = `<!-- AADVIK_OG_START -->
    <title>Aadvik Solutions WhatsApp</title>
    <meta name="description" content="Live WhatsApp Business inbox for Aadvik Solutions (+91 75662 45566)." />
    <meta name="robots" content="noindex, nofollow" />
    <meta name="theme-color" content="#FF6B00" />
    <link rel="manifest" href="/manifest-whatsapp.json" />
    <link rel="apple-touch-icon" href="/pwa/wa-icon-192.png" />
    <!-- AADVIK_OG_END -->`;
fs.writeFileSync(path.join(waAppDir, 'index.html'), baseHtml.replace(MARKER_RE, waAppMeta), 'utf8');

// Generate dedicated standalone PWA & OG preview HTML shell for /spicestar (noindex, NOT in sitemap!)
const spiceStarDir = path.join(DIST_DIR, 'spicestar');
fs.mkdirSync(spiceStarDir, { recursive: true });
const spiceStarMeta = `<!-- AADVIK_OG_START -->
    <title>Spice Star Family Dhaba — Tech Partner: Aadvik Solutions</title>
    <meta name="description" content="Spice Star Family Dhaba — Come Hungry, Leave Happy! Tech Partner: Aadvik Solutions" />
    <meta name="robots" content="noindex, nofollow" />
    <meta name="theme-color" content="#0F3A22" />
    <link rel="manifest" href="/restaurant/manifest.webmanifest" />
    <link rel="icon" type="image/jpeg" href="/restaurant/spice-star-logo.jpg" />
    <link rel="apple-touch-icon" href="/restaurant/spice-star-logo.jpg" />
    <meta property="og:type" content="website" />
    <meta property="og:url" content="${SITE_URL}/spicestar" />
    <meta property="og:site_name" content="Spice Star Family Dhaba" />
    <meta property="og:title" content="Spice Star Family Dhaba" />
    <meta property="og:description" content="Spice Star Family Dhaba — Come Hungry, Leave Happy! Tech Partner: Aadvik Solutions" />
    <meta property="og:image" content="${SITE_URL}/restaurant/spice-star-logo.jpg" />
    <meta property="og:image:secure_url" content="${SITE_URL}/restaurant/spice-star-logo.jpg" />
    <meta property="og:image:alt" content="Spice Star Family Dhaba Logo" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="Spice Star Family Dhaba" />
    <meta name="twitter:description" content="Spice Star Family Dhaba — Come Hungry, Leave Happy! Tech Partner: Aadvik Solutions" />
    <meta name="twitter:image" content="${SITE_URL}/restaurant/spice-star-logo.jpg" />
    <!-- AADVIK_OG_END -->`;
fs.writeFileSync(path.join(spiceStarDir, 'index.html'), baseHtml.replace(MARKER_RE, spiceStarMeta), 'utf8');

const indexableCount = OG_ROUTES.filter(
  (r) => r.indexable !== false && (!r.canonicalPath || r.canonicalPath === r.path)
).length;

console.log(
  `Generated static SEO/OG/JSON-LD HTML for ${generatedCount} routes and sitemap.xml with ${indexableCount} canonical URLs.`
);
