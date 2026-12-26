# India Crime Statistics API

Free, keyless REST API serving checked official National Crime Records Bureau (NCRB) tables from `data.gov.in` with row-level provenance (`resource_id`, `source_url`, and `state_original`).

- **Planned URL:** https://india-crime-statistics-api.vercel.app
- **Auth:** None (keyless)
- **CORS:** `*`
- **Rate limit:** 100 requests per 15 minutes per IP address on each server instance

## Endpoints

- `GET /health` — operational check without loading tables
- `GET /v1/states` — normalised state/UT list
- `GET /v1/cybercrime?state=&year=` — cybercrime motives (NCRB 2023)
- `GET /v1/missing-persons?state=&year=` — missing and traced women (NCRB 2020–2023)
- `GET /v1/meta` — table metadata, resource IDs, source URLs, and checksums

## Data caveat

Every answer carries: `"Recorded cases, not actual crime. Do not add figures across tables."`
There are no ranking, score, or safety-rating routes. Records for 2024 or later are flagged `new_criminal_codes: true`.

## Ingestion (requires owner `DATA_GOV_API_KEY`)

1. Copy `.env.example` to `.env` (git-ignored) and set `DATA_GOV_API_KEY`.
2. Run:
   ```bash
   npm run ingest
   npm test
   ```
3. Only add new table families (`crimes-against-women`, `cities`) to `ingest/tables.js` after verifying columns match the title and checking 3 figures in `DOCS/DATA-NOTES.md`.

## Attribution & licence

National Crime Records Bureau (NCRB) via `data.gov.in` under the Government Open Data License - India (GODL). Code in this repository is MIT licensed.

<!-- identity:start -->
## Built by

Built and maintained by [Shrinivas Nemagoudar](https://www.shrinivasn.com/) ([GitHub](https://github.com/shrinivas-sn)). Why this API exists, and how to report a bug, a data error or a feature request: [About page](https://india-crime-statistics-api.vercel.app/about).
More free India data APIs by Shrinivas Nemagoudar: [29 more on the About page](https://india-crime-statistics-api.vercel.app/about#more-apis).
<!-- identity:end -->
