export const API_ENDPOINTS = [
  { method: 'GET', path: '/v1/states', summary: 'List normalised state and union territory names present in ingested tables.', query: 'No query parameters.', params: [], example: '/v1/states' },
  { method: 'GET', path: '/v1/cybercrime', summary: 'State/UT-wise cybercrime cases classified by motives (NCRB 2023).', query: 'Optional: state, year (4 digits).', params: ['state', 'year'], example: '/v1/cybercrime?state=Andhra%20Pradesh' },
  { method: 'GET', path: '/v1/missing-persons', summary: 'State/UT-wise women reported missing and traced (NCRB 2020–2023).', query: 'Optional: state, year (4 digits).', params: ['state', 'year'], example: '/v1/missing-persons?state=Andhra%20Pradesh' },
  { method: 'GET', path: '/v1/meta', summary: 'Dataset metadata, resource IDs, source URLs, and checksums.', query: 'No query parameters.', params: [], example: '/v1/meta' },
  { method: 'GET', path: '/health', summary: 'Operational check without loading dataset tables.', query: 'No query parameters.', params: [], example: '/health' },
];
