# Design Decisions — India Crime Statistics API

## 2026-12-26 — Provenance and caveats
- Every ingested record carries `resource_id`, `source_url`, `state`, and `state_original` so every number is traceable to its exact data.gov.in NCRB table.
- Every API response carries `note`: `"Recorded cases, not actual crime. Do not add figures across tables."`
- No ranking, score, or "safety" routes are offered. Records for 2024 or later are flagged `new_criminal_codes: true`.
- Tables for `crimes-against-women` and `cities` are omitted from routes until column-to-title verification succeeds with a real `DATA_GOV_API_KEY`.

## 2026-12-26 — Portal visual identity
- Derived from archival statistical bulletins and monochrome newsprint tables — calm, neutral, non-sensational — distinct from maritime navy/teal, ledger ivory/emerald, and regulatory cobalt:
  - Off-white paper (`#f6f6f4`), white table cards (`#ffffff`), charcoal ink (`#1f2428`), muted slate-plum accent (`#475569` / `#334155`), hairline borders (`#d4d8dc`).
  - Typography: `Newsreader` or `Lora` (editorial serif headings) + `Inter` (body) + `IBM Plex Mono` (resource IDs, figures, JSON).
