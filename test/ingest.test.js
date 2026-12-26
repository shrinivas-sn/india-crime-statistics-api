'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { normalizeState, enrichRecord } = require('../ingest/fetch-crime');

test('normalizeState standardizes spelling while keeping state_original', () => {
  assert.deepEqual(normalizeState('Jammu & Kashmir*'), {
    state: 'Jammu and Kashmir',
    state_original: 'Jammu & Kashmir*',
  });
  assert.deepEqual(normalizeState('Orissa'), {
    state: 'Odisha',
    state_original: 'Orissa',
  });
});

test('enrichRecord attaches provenance and flags 2024+ with new_criminal_codes', () => {
  const r2023 = enrichRecord(
    { state_ut: 'Andhra Pradesh', fraud: '1334' },
    { resource_id: '2565c1b6-f729-48f6-a67b-55d83a2a166c', source_url: 'https://api.data.gov.in/resource/2565c1b6-f729-48f6-a67b-55d83a2a166c', year: 2023 },
  );
  assert.equal(r2023.resource_id, '2565c1b6-f729-48f6-a67b-55d83a2a166c');
  assert.equal(r2023.new_criminal_codes, undefined);

  const r2024 = enrichRecord(
    { state_ut: 'Andhra Pradesh', total: '100' },
    { resource_id: 'test-id', source_url: 'https://api.data.gov.in/resource/test-id', year: 2024 },
  );
  assert.equal(r2024.new_criminal_codes, true);
});
