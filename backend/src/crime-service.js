'use strict';

const fs = require('node:fs');
const path = require('node:path');

const SOURCE_NAME = 'National Crime Records Bureau (NCRB) via data.gov.in';
const NOTE = 'Recorded cases, not actual crime. Do not add figures across tables.';

class ApiError extends Error {
  constructor(status, code, message, extra = {}) {
    super(message);
    this.status = status;
    this.code = code;
    this.extra = extra;
  }
}

function readJsonSafe(filePath, fallback) {
  if (!fs.existsSync(filePath)) return fallback;
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function createCrimeService(options = {}) {
  const dataDir = options.dataDir ?? path.resolve(__dirname, '..', '..', 'data');
  const meta = readJsonSafe(path.join(dataDir, 'meta.json'), {
    name: 'India Crime Statistics API',
    latest_fetched_at: new Date().toISOString(),
    states_count: 0,
    families: {},
    source: { name: SOURCE_NAME, url: 'https://www.data.gov.in/Godl', license: 'Government Open Data License - India (GODL)' },
    note: NOTE,
  });

  const cache = new Map();
  const loadFamily = (family) => {
    if (!cache.has(family)) {
      cache.set(family, readJsonSafe(path.join(dataDir, `${family}.json`), null));
    }
    return cache.get(family);
  };
  const loadStates = () => {
    if (!cache.has('states')) {
      cache.set('states', readJsonSafe(path.join(dataDir, 'states.json'), []));
    }
    return cache.get('states');
  };

  function getStates() {
    const states = loadStates();
    return {
      data: states,
      meta: { count: states.length, note: NOTE },
    };
  }

  function queryFamily(family, query = {}) {
    const dataset = loadFamily(family);
    if (!dataset) {
      throw new ApiError(404, 'DATA_PENDING', `Table "${family}" has not been ingested yet (requires DATA_GOV_API_KEY).`);
    }
    let rows = dataset.records || [];
    const stateParam = query.state ? String(query.state).trim() : '';
    const yearParam = query.year ? String(query.year).trim() : '';

    if (stateParam) {
      const validStates = loadStates();
      const match = validStates.find((s) => s.toLowerCase() === stateParam.toLowerCase());
      if (!match) {
        throw new ApiError(
          404,
          'UNKNOWN_STATE',
          `Unknown state: "${stateParam}". Valid states: ${validStates.join(', ')}.`,
        );
      }
      rows = rows.filter((r) => (r.state || '').toLowerCase() === match.toLowerCase());
    }

    if (yearParam) {
      if (!/^\d{4}$/.test(yearParam)) {
        throw new ApiError(400, 'INVALID_PARAM', 'year must be a 4-digit year (for example 2023).');
      }
      const yrNum = Number(yearParam);
      rows = rows.filter((r) => {
        if (r.year && String(r.year) === yearParam) return true;
        return Object.keys(r).some((k) => k.includes(yearParam));
      });
      if (yrNum >= 2024) {
        rows = rows.map((r) => ({ ...r, new_criminal_codes: true }));
      }
    }

    return {
      data: rows,
      meta: {
        count: rows.length,
        family,
        resource_id: dataset.resource_id,
        table_title: dataset.title,
        source_url: dataset.source_url,
        updated_date: dataset.updated_date,
        state: stateParam || undefined,
        year: yearParam || undefined,
        note: NOTE,
      },
    };
  }

  return {
    meta,
    hasFamily: (f) => Boolean(loadFamily(f)),
    getStates,
    queryFamily,
  };
}

module.exports = {
  ApiError,
  SOURCE_NAME,
  NOTE,
  createCrimeService,
};
