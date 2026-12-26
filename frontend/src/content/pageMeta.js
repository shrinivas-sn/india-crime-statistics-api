import { GUIDES } from './guidesData.js';
import { SITE_NAME } from './site.js';

const PAGES = {
  '/': { title: 'India Crime Statistics API — Checked NCRB Tables', description: 'Free, keyless REST API serving checked official National Crime Records Bureau (NCRB) tables from data.gov.in with row-level provenance.' },
  '/docs': { title: 'API Docs — India Crime Statistics API', description: 'Endpoints, provenance fields, filters, and error codes for the India Crime Statistics API.' },
  '/playground': { title: 'Playground — India Crime Statistics API', description: 'Query checked NCRB cybercrime and missing-persons tables with provenance in your browser.' },
  '/guides': { title: 'Guides — India Crime Statistics API', description: 'Neutral reference guides on reading NCRB recorded-case tables, provenance, and the 2024 criminal-code break.' },
  '/status': { title: 'Status — India Crime Statistics API', description: 'Checked NCRB table inventory, resource IDs, and current ingest status.' },
  '/about': { title: 'About — India Crime Statistics API', description: 'Why the India Crime Statistics API exists, how NCRB tables are checked, who built it, and how to report issues.' },
  '/404': { title: `Page Not Found — ${SITE_NAME}`, description: 'The requested page does not exist on the India Crime Statistics API portal.' },
};

export function metaForPath(pathname) {
  if (PAGES[pathname]) return PAGES[pathname];
  const m = pathname.match(/^\/guides\/([a-z0-9-]+)$/);
  if (m) {
    const guide = GUIDES.find((g) => g.id === m[1]);
    if (guide) return { title: `${guide.title} — ${SITE_NAME}`, description: guide.summary, guide };
  }
  return PAGES['/404'];
}
