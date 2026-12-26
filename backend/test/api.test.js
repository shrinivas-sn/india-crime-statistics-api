'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createApp } = require('../src/app');

function makeFixtureDir() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'india-crime-test-'));
  fs.writeFileSync(path.join(dir, 'states.json'), JSON.stringify(['Andhra Pradesh', 'Arunachal Pradesh']));
  fs.writeFileSync(
    path.join(dir, 'cybercrime.json'),
    JSON.stringify({
      family: 'cybercrime',
      resource_id: '2565c1b6-f729-48f6-a67b-55d83a2a166c',
      title: 'State/UT-wise Cyber Crime Cases Classified by Motives during 2023',
      source_url: 'https://api.data.gov.in/resource/2565c1b6-f729-48f6-a67b-55d83a2a166c',
      updated_date: '2026-07-14',
      records: [
        { state: 'Andhra Pradesh', state_original: 'Andhra Pradesh', fraud: 1334, total: 2341, resource_id: '2565c1b6-f729-48f6-a67b-55d83a2a166c' },
        { state: 'Arunachal Pradesh', state_original: 'Arunachal Pradesh', fraud: 20, total: 40, resource_id: '2565c1b6-f729-48f6-a67b-55d83a2a166c' },
      ],
    }),
  );
  fs.writeFileSync(
    path.join(dir, 'missing-persons.json'),
    JSON.stringify({
      family: 'missing-persons',
      resource_id: '416c7682-95d1-4a64-b997-26d131d154aa',
      title: 'Women Reported Missing and Traced during 2020 to 2023',
      source_url: 'https://api.data.gov.in/resource/416c7682-95d1-4a64-b997-26d131d154aa',
      updated_date: '2026-07-14',
      records: [
        { state: 'Andhra Pradesh', state_original: 'Andhra Pradesh', missing_2020: 5484, traced_2020: 5193, resource_id: '416c7682-95d1-4a64-b997-26d131d154aa' },
      ],
    }),
  );
  fs.writeFileSync(
    path.join(dir, 'meta.json'),
    JSON.stringify({
      name: 'India Crime Statistics API',
      latest_fetched_at: '2026-12-26T00:00:00Z',
      states_count: 2,
      families: { cybercrime: { count: 2 }, 'missing-persons': { count: 1 } },
      source: { name: 'NCRB via data.gov.in', url: 'https://www.data.gov.in/Godl', license: 'GODL' },
      note: 'Recorded cases, not actual crime. Do not add figures across tables.',
    }),
  );
  return dir;
}

function startServer(options = {}) {
  const { app } = createApp({ quiet: true, rateLimit: false, ...options });
  return new Promise((resolve) => {
    const server = http.createServer(app);
    server.listen(0, '127.0.0.1', () => {
      resolve({
        baseUrl: `http://127.0.0.1:${server.address().port}`,
        close: () => new Promise((r) => server.close(r)),
      });
    });
  });
}

test('routes return provenance, note, state filtering, and 404 with valid names on unknown state', async () => {
  const dir = makeFixtureDir();
  const srv = await startServer({ dataDir: dir });
  try {
    const health = await fetch(`${srv.baseUrl}/health`);
    assert.equal(health.status, 200);
    assert.equal(health.headers.get('cache-control'), 'no-store');
    assert.equal(health.headers.get('access-control-allow-origin'), '*');

    const states = await fetch(`${srv.baseUrl}/v1/states`);
    assert.equal(states.status, 200);
    const sj = await states.json();
    assert.deepEqual(sj.data, ['Andhra Pradesh', 'Arunachal Pradesh']);
    assert.equal(sj.meta.note, 'Recorded cases, not actual crime. Do not add figures across tables.');

    const cyber = await fetch(`${srv.baseUrl}/v1/cybercrime?state=Andhra%20Pradesh`);
    assert.equal(cyber.status, 200);
    const cj = await cyber.json();
    assert.equal(cj.data.length, 1);
    assert.equal(cj.data[0].fraud, 1334);
    assert.equal(cj.meta.note, 'Recorded cases, not actual crime. Do not add figures across tables.');

    const miss = await fetch(`${srv.baseUrl}/v1/missing-persons`);
    assert.equal(miss.status, 200);
    const mj = await miss.json();
    assert.equal(mj.data[0].missing_2020, 5484);

    // Unknown state -> 404 with valid list
    const bad = await fetch(`${srv.baseUrl}/v1/cybercrime?state=Narnia`);
    assert.equal(bad.status, 404);
    assert.equal(bad.headers.get('cache-control'), 'no-store');
    const bj = await bad.json();
    assert.equal(bj.error.code, 'UNKNOWN_STATE');
    assert.match(bj.error.message, /Andhra Pradesh/);

    // Invalid year -> 400
    const badYr = await fetch(`${srv.baseUrl}/v1/cybercrime?year=abc`);
    assert.equal(badYr.status, 400);
    assert.equal(badYr.headers.get('cache-control'), 'no-store');

    // No ranking/safety route
    const rank = await fetch(`${srv.baseUrl}/v1/ranking`);
    assert.equal(rank.status, 404);
  } finally {
    await srv.close();
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
