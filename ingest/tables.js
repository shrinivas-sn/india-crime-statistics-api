'use strict';

// Checked NCRB tables on api.data.gov.in.
// Add a table ONLY after verifying its column names match its title and
// checking 3 values against the published NCRB report (record in DOCS/DATA-NOTES.md).
const TABLES = [
  {
    family: 'cybercrime',
    resource_id: '2565c1b6-f729-48f6-a67b-55d83a2a166c',
    title: 'State/UT-wise Cyber Crime Cases Classified by Motives during 2023',
    year: 2023,
    source_url: 'https://api.data.gov.in/resource/2565c1b6-f729-48f6-a67b-55d83a2a166c',
    columns: ['state_ut', 'fraud', 'total'],
  },
  {
    family: 'missing-persons',
    resource_id: '416c7682-95d1-4a64-b997-26d131d154aa',
    title: 'State/UT-wise Number of Women Reported Missing and Traced during 2020 to 2023',
    year: 2023,
    source_url: 'https://api.data.gov.in/resource/416c7682-95d1-4a64-b997-26d131d154aa',
    columns: ['state_ut', 'missing', 'traced'],
  },
];

module.exports = { TABLES };
