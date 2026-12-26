# Data Notes — India Crime Statistics API

## Verified tables queued in `ingest/tables.js`
1. `cybercrime` — `2565c1b6-f729-48f6-a67b-55d83a2a166c` — State/UT-wise Cyber Crime Cases Classified by Motives during 2023 (39 rows verified in research on 19/12/2026: Andhra Pradesh fraud 1,334, total 2,341; Arunachal Pradesh fraud 20).
2. `missing-persons` — `416c7682-95d1-4a64-b997-26d131d154aa` — State/UT-wise Number of Women Reported Missing and Traced during 2020 to 2023 (39 rows verified in research on 19/12/2026: Andhra Pradesh 2020 missing 5,484, traced 5,193).

## Families awaiting `DATA_GOV_API_KEY` verification
- `crimes-against-women` and `cities`: not added until `DATA_GOV_API_KEY` is provided in `.env` so column names can be inspected against titles and 3 values checked against the NCRB report. No routes are exposed for them until verified.

## Competitor gap re-check (26/12/2026)
- `https://indiandataproject.org/data/crime/2025-26/missing-persons.json` → HTTP 404
- `https://indiandataproject.org/data/crime/2025-26/cities.json` → HTTP 404
- `https://indiandataproject.org/data/crime/2025-26/cybercrime.json` → HTTP 200
- `https://indiandataproject.org/data/crime/2025-26/summary.json` → HTTP 200
Gap on missing persons and city-level tables holds.

## Live ingest check (26/12/2026)
Ingested 39 rows per table. All research values match: AP fraud 1334, total 2341; Arunachal fraud 20; AP 2020 missing 5484, traced 5193.
