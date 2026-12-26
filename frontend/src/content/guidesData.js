export const GUIDES = [
  {
    id: 'reading-recorded-case-tables',
    title: 'Reading NCRB recorded-case tables',
    summary: 'Why recorded cases differ from actual incidence and why figures must never be summed across tables.',
    date: '2026-12-26',
    modified: '2026-12-26',
    sections: [
      {
        heading: 'Recorded cases only',
        paragraphs: [
          'Every response from this API carries the note: "Recorded cases, not actual crime. Do not add figures across tables." Crime table families overlap conceptually and differ in unit and counting rules.',
          'The API provides no ranking, score, or safety rating routes.',
        ],
        code: { label: 'Check valid states', text: 'curl -s "{{BASE_URL}}/v1/states"' },
      },
    ],
  },
  {
    id: 'row-level-provenance',
    title: 'Tracing figures to data.gov.in tables',
    summary: 'Inspect resource_id, source_url, and state_original on every record returned by the API.',
    date: '2026-12-26',
    modified: '2026-12-26',
    sections: [
      {
        heading: 'Checking source tables before quoting numbers',
        paragraphs: [
          'Because some datasets on open data portals carry mismatched columns for their title, only checked tables enter ingest/tables.js. Each record preserves its original state label in state_original plus the exact resource_id and source_url.',
        ],
        code: { label: 'Query table metadata', text: 'curl -s "{{BASE_URL}}/v1/meta"' },
      },
    ],
  },
  {
    id: 'criminal-codes-2024-break',
    title: 'Handling the 2024 criminal-code transition',
    summary: 'How records from 2024 onward are flagged with new_criminal_codes: true.',
    date: '2026-12-26',
    modified: '2026-12-26',
    sections: [
      {
        heading: 'Comparing across years',
        paragraphs: [
          'India introduced new criminal codes during 2024, creating a structural break in recorded-case series. Any record or year filter for 2024 or later includes new_criminal_codes: true so comparisons stay transparent.',
        ],
        code: { label: 'Check cybercrime endpoint', text: 'curl -s "{{BASE_URL}}/v1/cybercrime"' },
      },
    ],
  },
];
