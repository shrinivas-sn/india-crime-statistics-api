# India Crime Statistics API (NCRB)

Researched 19/12/2026. Area: legal and public safety. **Question answered:** how many cybercrimes, missing women or other recorded cases did a state report, and what happened to them?

**Verdict: go, rank 16/21** (gap 2x3 + demand 2x2 + data quality 2x2 + scope 1 + cadence 1).

| # | Criterion | Result |
|---|---|---|
| 1 | Source and licence | pass |
| 2 | Not well served | pass (differentiator: official NCRB tables, each figure traceable to its source) |
| 3 | Cadence | unconfirmed: yearly report, one data.gov.in load seen |
| 4 | Buildable v1 | pass only with a narrow v1: 421 tables are too many |
| 5 | Awesome-list fit | pass: can be keyless with CORS |

## Source and licence
- National Crime Records Bureau tables on data.gov.in: 421 datasets updated 14/07/2026, mostly 2023 figures, including prison and accidental-death tables.
- Licence: https://www.data.gov.in/Godl gives users "a worldwide, royalty-free, non-exclusive license to use, adapt, publish". Attribution is required.

## Real records
Fetched through `api.data.gov.in/resource/<id>` on 19/12/2026.
- `2565c1b6-f729-48f6-a67b-55d83a2a166c` (cybercrime motives, 2023, 39 rows): Andhra Pradesh fraud 1,334; total 2,341.
- Same table: Arunachal Pradesh fraud 20.
- `416c7682-95d1-4a64-b997-26d131d154aa` (missing and traced women, 2020-2023, 39 rows): Andhra Pradesh 2020, 5,484 went missing and 5,193 were traced.

## v1 endpoints
`/v1/states`, `/v1/cybercrime`, `/v1/missing-persons`, `/v1/crimes-against-women`, `/v1/cities`. Add other families later.

## Limits that shape the build
- These are recorded cases, not actual crime. Every answer must say so, and the API must not produce a "safety score".
- Families overlap, so figures must never be added across them.
- 2024 figures will mix the old and new criminal codes; mark that break.
- Check every table's columns against its title before using it. On 19/12/2026, 55 road-accident tables on the same portal held prison and custody figures (see `road-accidents.md`). The NCRB tables have not been checked this way.

## Competitors
| Name | Free or paid | Key | Updated | Covers v1 | Checked by |
|---|---|---|---|---|---|
| [india-crime-analytics](https://github.com/ayushcmd/india-crime-analytics) | free, MIT, 78 stars | keyless; no CORS header seen | 17/12/2026 | 1,920 rows by category | called `/api/crimes` |
| data.gov.in API | free | key needed | 14/07/2026 | raw tables, one ID each | called |
| [CrimeBase](https://www.kaggle.com/datasets/chandranshbinjola/crimebase) | free file | login | 2001-2022 | dataset, no API | search result only |
| [OpenCity](https://data.opencity.in/dataset/crime-in-india-2023) | free | none | 2023 report | PDF files | search result only |

The README of india-crime-analytics says its API data has "not been independently reconciled with NCRB tables". Its API returns 2025 state counts, while the newest NCRB tables found here are for 2023. It also has no missing-persons route.

## Differentiator
Every number would link to the official table it came from.

## Demand
- india-crime-analytics has 78 stars and was updated 17/12/2026.
- GitHub search for "ncrb" gives 281 repositories, several updated in December 2026.
- No direct request for an API was found.

Competitor search log: `scout-2026-12-19-round2.md`.

## Re-check 25/12/2026
- New free source found: `https://indiandataproject.org/crime` (CC-BY-SA-4.0) serves static JSON files with `Access-Control-Allow-Origin: *` including `data/crime/2025-26/summary.json` (`dataYear: "2024"`, `lastUpdated: "2026-12-25"`, citing NCRB Crime in India 2024 + MoRTH 2024 + BPRD).
- Before building `ncrb-crime-statistics`, check full endpoint/table coverage of `indiandataproject.org/data/crime/2025-26/*.json` (summary/overview/women-safety/cybercrime) against our planned v1 endpoints; keep `ncrb-crime-statistics` at `validated` pending that coverage check.
