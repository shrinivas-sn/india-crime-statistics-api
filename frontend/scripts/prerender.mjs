import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { GUIDES } from '../src/content/guidesData.js';
import { metaForPath } from '../src/content/pageMeta.js';
import { SITE_NAME } from '../src/content/site.js';
import { writeSeoAndGeoFiles } from './geo.mjs';
import { resolveSiteUrl } from './site-url.mjs';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const DIST = join(ROOT, 'frontend', 'dist');
const SSR_DIR = join(ROOT, 'frontend', 'dist-ssr');
const IDENTITY = JSON.parse(readFileSync(join(ROOT, 'frontend', 'src', 'content', 'identity.json'), 'utf8'));
const PERSON_REF = { '@type': 'Person', '@id': IDENTITY.person.id, name: IDENTITY.person.name, url: IDENTITY.person.url, sameAs: IDENTITY.person.sameAs };
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
function buildHeadTags(siteUrl, route, meta, isNotFound) {
  const canonicalUrl = `${siteUrl}${route === '/' ? '/' : route}`;
  const ogImage = `${siteUrl}/og-image.png`;
  const ld = meta.guide
    ? { '@context': 'https://schema.org', '@type': 'TechArticle', headline: meta.guide.title, description: meta.guide.summary, datePublished: meta.guide.date, dateModified: meta.guide.modified || meta.guide.date, image: ogImage, author: PERSON_REF, publisher: { '@type': 'Organization', name: SITE_NAME }, url: canonicalUrl }
    : { '@context': 'https://schema.org', '@type': 'WebAPI', name: SITE_NAME, description: meta.description, url: canonicalUrl, documentation: `${siteUrl}/docs`, creator: PERSON_REF, provider: PERSON_REF };
  return [
    `<title>${esc(meta.title)}</title>`,
    `<meta name="description" content="${esc(meta.description)}" />`,
    `<meta name="robots" content="${isNotFound ? 'noindex, follow' : 'index, follow'}" />`,
    ...(isNotFound ? [] : [`<link rel="canonical" href="${canonicalUrl}" />`]),
    `<meta property="og:type" content="${meta.guide ? 'article' : 'website'}" />`,
    `<meta property="og:title" content="${esc(meta.title)}" />`,
    `<meta property="og:description" content="${esc(meta.description)}" />`,
    `<meta property="og:url" content="${canonicalUrl}" />`,
    `<meta property="og:image" content="${ogImage}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(meta.title)}" />`,
    `<meta name="twitter:description" content="${esc(meta.description)}" />`,
    `<meta name="twitter:image" content="${ogImage}" />`,
    `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>`,
  ].join('\n    ');
}
async function main() {
  const siteUrl = resolveSiteUrl();
  const template = readFileSync(join(DIST, 'index.html'), 'utf8');
  const { render } = await import(pathToFileURL(join(SSR_DIR, 'entry-server.js')).href);
  const routes = ['/', '/docs', '/playground', '/guides', '/status', '/about', ...GUIDES.map((g) => `/guides/${g.id}`)];
  const inject = (appHtml, headTags) => template.replace(/<title>[\s\S]*?<\/title>/i, '').replace(/<meta\s+name="description"[^>]*>/i, '').replace('</head>', `    ${headTags}\n  </head>`).replace('<div id="root"></div>', `<div id="root">${appHtml}</div>`);
  for (const route of routes) {
    const html = inject(render(route, siteUrl), buildHeadTags(siteUrl, route, metaForPath(route), false));
    if (route === '/') writeFileSync(join(DIST, 'index.html'), html, 'utf8');
    else { const d = join(DIST, route.slice(1)); mkdirSync(d, { recursive: true }); writeFileSync(join(d, 'index.html'), html, 'utf8'); }
  }
  writeFileSync(join(DIST, '404.html'), inject(render('/404', siteUrl), buildHeadTags(siteUrl, '/404', metaForPath('/404'), true)), 'utf8');
  writeSeoAndGeoFiles(DIST, siteUrl, routes);
  console.log(`Prerendered ${routes.length} routes + 404.html for ${siteUrl}`);
}
main().catch((err) => { console.error(err); process.exit(1); });
