import fs from 'node:fs';
import path from 'node:path';
import { OG_ROUTES, SITE_URL } from './og-routes.mjs';

const DIST_DIR = path.resolve(process.cwd(), 'dist');
const BASE_HTML_PATH = path.join(DIST_DIR, 'index.html');

if (!fs.existsSync(BASE_HTML_PATH)) {
  console.error('dist/index.html not found. Run vite build first.');
  process.exit(1);
}

const baseHtml = fs.readFileSync(BASE_HTML_PATH, 'utf8');

function escapeAttr(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function buildMetaBlock(route) {
  const canonical =
    route.path === '/' ? `${SITE_URL}/` : `${SITE_URL}${route.path}`;
  const imageUrl = `${SITE_URL}${route.image}`;
  const title = escapeAttr(route.title);
  const desc = escapeAttr(route.description);
  const imgAlt = escapeAttr(route.imageAlt || route.title);

  return `<!-- AADVIK_OG_START -->
    <title>${title}</title>
    <meta name="description" content="${desc}" />
    <link rel="canonical" href="${canonical}" />

    <!-- Open Graph / WhatsApp / Facebook / LinkedIn / Telegram -->
    <meta property="og:site_name" content="Aadvik Solutions" />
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
    <!-- AADVIK_OG_END -->`;
}

const MARKER_RE = /<!-- AADVIK_OG_START -->[\s\S]*?<!-- AADVIK_OG_END -->/;

if (!MARKER_RE.test(baseHtml)) {
  console.error('Markers AADVIK_OG_START / AADVIK_OG_END missing in dist/index.html');
  process.exit(1);
}

let generatedCount = 0;

for (const route of OG_ROUTES) {
  const html = baseHtml.replace(MARKER_RE, buildMetaBlock(route));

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

console.log(`Generated static OG HTML metadata for ${generatedCount} routes in dist/.`);
