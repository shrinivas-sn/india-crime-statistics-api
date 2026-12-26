'use strict';

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { TABLES } = require('./tables');

const ROOT_DIR = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT_DIR, 'data');
const API_BASE = 'https://api.data.gov.in/resource';

const STATE_ALIASES = {
  'andaman & nicobar islands': 'Andaman and Nicobar Islands',
  'a & n islands': 'Andaman and Nicobar Islands',
  'a&n islands': 'Andaman and Nicobar Islands',
  'dadra & nagar haveli and daman & diu': 'Dadra and Nagar Haveli and Daman and Diu',
  'd & n haveli and daman & diu': 'Dadra and Nagar Haveli and Daman and Diu',
  'jammu & kashmir': 'Jammu and Kashmir',
  'nct of delhi': 'Delhi',
  'delhi ut': 'Delhi',
  'orissa': 'Odisha',
  'pondicherry': 'Puducherry',
  'uttaranchal': 'Uttarakhand',
  'total (states)': 'Total States',
  'total states': 'Total States',
  'total (ut(s))': 'Total UTs',
  'total uts': 'Total UTs',
  'total (all india)': 'Total All India',
  'total all india': 'Total All India',
};

function normalizeState(raw) {
  const original = String(raw ?? '').trim().replace(/\s+/g, ' ');
  if (!original) return { state: null, state_original: null };
  const key = original.toLowerCase().replace(/\*+/g, '').trim();
  const mapped = STATE_ALIASES[key];
  if (mapped) return { state: mapped, state_original: original };
  const cleaned = original.replace(/\*+/g, '').replace(/\s*&\s*/g, ' and ').trim();
  return { state: cleaned, state_original: original };
}

function loadEnvKey() {
  if (process.env.DATA_GOV_API_KEY) return process.env.DATA_GOV_API_KEY.trim();
  const envPath = path.join(ROOT_DIR, '.env');
  if (fs.existsSync(envPath)) {
    const content = fs.readFileSync(envPath, 'utf8');
    const m = content.match(/^DATA_GOV_API_KEY\s*=\s*(.+)$/m);
    if (m) return m[1].trim().replace(/^['"]|['"]$/g, '');
  }
  return '';
}

function extractStateOriginal(record) {
  for (const [k, v] of Object.entries(record)) {
    if (/state|ut|city/i.test(k) && typeof v === 'string' && v.trim()) {
      return v;
    }
  }
  return '';
}

function enrichRecord(record, table) {
  const rawState = extractStateOriginal(record);
  const { state, state_original } = normalizeState(rawState);
  const yr = table.year;
  return {
    ...record,
    state,
    state_original,
    resource_id: table.resource_id,
    source_url: table.source_url,
    ...(Number(yr) >= 2024 ? { new_criminal_codes: true } : {}),
  };
}

async function fetchResource(table, apiKey) {
  const url = `${API_BASE}/${encodeURIComponent(table.resource_id)}?api-key=${encodeURIComponent(apiKey)}&format=json&limit=500`;
  const res = await fetch(url, {
    redirect: 'error',
    signal: AbortSignal.timeout(20000),
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} for resource ${table.resource_id}`);
  const payload = await res.json();
  if (payload.status !== 'ok' || !Array.isArray(payload.records)) {
    throw new Error(`Unexpected response for ${table.resource_id}: ${payload.message || payload.status}`);
  }
  const fields = (payload.field || []).map((f) => f.id || f.name);
  return {
    title: payload.title || table.title,
    updated_date: payload.updated_date || null,
    total: payload.total ?? payload.records.length,
    fields,
    records: payload.records.map((r) => enrichRecord(r, table)),
  };
}

async function main() {
  const apiKey = loadEnvKey();
  if (!apiKey || apiKey === 'your_data_gov_in_api_key_here') {
    throw new Error('Missing DATA_GOV_API_KEY. Set it in environment or git-ignored .env (never commit it).');
  }

  fs.mkdirSync(DATA_DIR, { recursive: true });
  const fetchedAt = new Date().toISOString();
  const familiesMeta = {};
  const allStates = new Set();

  for (const table of TABLES) {
    const res = await fetchResource(table, apiKey);
    const out = {
      family: table.family,
      resource_id: table.resource_id,
      title: res.title,
      source_url: table.source_url,
      updated_date: res.updated_date,
      fields: res.fields,
      records: res.records,
    };
    const json = JSON.stringify(out, null, 2) + '\n';
    fs.writeFileSync(path.join(DATA_DIR, `${table.family}.json`), json, 'utf8');

    for (const r of res.records) {
      if (r.state && !/^Total\b/i.test(r.state)) allStates.add(r.state);
    }

    familiesMeta[table.family] = {
      resource_id: table.resource_id,
      title: res.title,
      source_url: table.source_url,
      updated_date: res.updated_date,
      count: res.records.length,
      year: table.year,
      sha256: crypto.createHash('sha256').update(json).digest('hex'),
    };
    console.log(`${table.family}: ${res.records.length} rows (${table.resource_id})`);
  }

  const states = [...allStates].sort();
  fs.writeFileSync(path.join(DATA_DIR, 'states.json'), JSON.stringify(states, null, 2) + '\n', 'utf8');

  const meta = {
    name: 'India Crime Statistics API',
    latest_fetched_at: fetchedAt,
    fetched_date: fetchedAt.slice(0, 10),
    states_count: states.length,
    families: familiesMeta,
    source: {
      name: 'National Crime Records Bureau (NCRB) via data.gov.in',
      url: 'https://www.data.gov.in/Godl',
      license: 'Government Open Data License - India (GODL)',
    },
    note: 'Recorded cases, not actual crime. Do not add figures across tables.',
  };
  fs.writeFileSync(path.join(DATA_DIR, 'meta.json'), JSON.stringify(meta, null, 2) + '\n', 'utf8');
}

if (require.main === module) {
  main().catch((err) => {
    console.error(err.message);
    process.exit(1);
  });
}

module.exports = { normalizeState, enrichRecord };
