'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const DATA_DIR = path.resolve(__dirname, '..', 'data');

test('cybercrime and missing-persons datasets match known NCRB truths when ingested', (t) => {
  const cyberPath = path.join(DATA_DIR, 'cybercrime.json');
  const missPath = path.join(DATA_DIR, 'missing-persons.json');
  if (!fs.existsSync(cyberPath) || !fs.existsSync(missPath)) {
    t.skip('Awaiting DATA_GOV_API_KEY in .env to run npm run ingest');
    return;
  }

  const cyber = JSON.parse(fs.readFileSync(cyberPath, 'utf8'));
  const apCyber = cyber.records.find((r) => r.state === 'Andhra Pradesh');
  assert.ok(apCyber, 'Expected Andhra Pradesh in cybercrime');
  assert.ok(Object.values(apCyber).some((v) => String(v) === '1334'), 'Expected fraud 1334');
  assert.ok(Object.values(apCyber).some((v) => String(v) === '2341'), 'Expected total 2341');

  const arCyber = cyber.records.find((r) => r.state === 'Arunachal Pradesh');
  assert.ok(arCyber, 'Expected Arunachal Pradesh in cybercrime');
  assert.ok(Object.values(arCyber).some((v) => String(v) === '20'), 'Expected fraud 20');

  const miss = JSON.parse(fs.readFileSync(missPath, 'utf8'));
  const apMiss = miss.records.find((r) => r.state === 'Andhra Pradesh');
  assert.ok(apMiss, 'Expected Andhra Pradesh in missing-persons');
  assert.ok(Object.values(apMiss).some((v) => String(v) === '5484'), 'Expected 2020 missing 5484');
  assert.ok(Object.values(apMiss).some((v) => String(v) === '5193'), 'Expected 2020 traced 5193');
});
