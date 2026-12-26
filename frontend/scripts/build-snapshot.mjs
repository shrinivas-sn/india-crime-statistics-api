import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const { TABLES } = require(join(ROOT, 'ingest', 'tables.js'));
const OUT = join(ROOT, 'frontend', 'src', 'generated', 'snapshot.json');
const metaPath = join(ROOT, 'data', 'meta.json');
const meta = existsSync(metaPath) ? JSON.parse(readFileSync(metaPath, 'utf8')) : { families: {} };

mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(
  OUT,
  JSON.stringify(
    {
      families_count: TABLES.length,
      tables: TABLES.map((t) => ({
        family: t.family,
        resource_id: t.resource_id,
        title: t.title,
        year: t.year,
        ingested: Boolean(meta.families?.[t.family]),
      })),
    },
    null,
    2,
  ) + '\n',
  'utf8',
);
console.log('Wrote snapshot.json');
