import { withMoreApis } from './more-apis.mjs';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { API_ENDPOINTS } from '../src/content/apiReference.js';
import { ATTRIBUTION, SITE_NAME } from '../src/content/site.js';
const CONTENT_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'content');
const IDENTITY = JSON.parse(readFileSync(join(CONTENT_DIR, 'identity.json'), 'utf8'));
const MANIFEST = JSON.parse(readFileSync(join(CONTENT_DIR, '..', '..', '..', 'api.json'), 'utf8'));
const metaPath = join(CONTENT_DIR, '..', '..', '..', 'data', 'meta.json');
const DATA_DATE = existsSync(metaPath) ? JSON.parse(readFileSync(metaPath, 'utf8')).latest_fetched_at.slice(0, 10) : '2026-12-26';

export function writeSeoAndGeoFiles(distDir, siteUrl, routes) {
  const llms = [
    `# ${SITE_NAME}`,
    '',
    `> Free, keyless REST API serving checked official NCRB tables from data.gov.in with row-level provenance.`,
    '',
    `Base URL: ${siteUrl}`,
    `Attribution: ${ATTRIBUTION}`,
    '',
    '## Endpoints',
    ...API_ENDPOINTS.map((ep) => `- \`${ep.method} ${ep.path}\` — ${ep.summary}`),
    '',
    '## Example requests',
    ...MANIFEST.routes.filter((r) => r.kind === 'api').map((r) => `- ${siteUrl}${r.path}`),
    '',
    `Maintainer: ${IDENTITY.person.name} (${IDENTITY.person.url})`,
    `Source code: ${IDENTITY.project.repo}`,
    `About: ${siteUrl}/about`,
    '',
  ].join('\n');
  const full = [withMoreApis(llms), '## Detailed Reference', ...API_ENDPOINTS.map((ep) => `### ${ep.method} ${ep.path}\n${ep.summary}\n${ep.query}`)].join('\n\n') + '\n';
  const paths = {};
  for (const ep of API_ENDPOINTS) {
    paths[ep.path] = { get: { summary: ep.summary, responses: { 200: { description: 'OK' }, 400: { description: 'Bad Request' }, 404: { description: 'Not Found' } } } };
  }
  const openapi = { openapi: '3.1.0', info: { title: SITE_NAME, version: '1.0.0', contact: { name: IDENTITY.person.name, url: `${siteUrl}/about#contact`, email: IDENTITY.contact.primaryEmail } }, servers: [{ url: siteUrl }], paths };
  const urls = routes.map((r) => `  <url>\n    <loc>${siteUrl}${r === '/' ? '/' : r}</loc>\n    <lastmod>${DATA_DATE}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>${r === '/' ? '1.0' : '0.8'}</priority>\n  </url>`).join('\n');
  writeFileSync(join(distDir, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${siteUrl}/sitemap.xml\n`, 'utf8');
  writeFileSync(join(distDir, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`, 'utf8');
  writeFileSync(join(distDir, 'llms.txt'), withMoreApis(llms), 'utf8');
  writeFileSync(join(distDir, 'llms-full.txt'), full, 'utf8');
  writeFileSync(join(distDir, 'openapi.json'), `${JSON.stringify(openapi, null, 2)}\n`, 'utf8');
}
