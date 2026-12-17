import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { generatePostgresSqlDump } from '../src/db/postgresSync.ts';
import { getStore } from '../src/server/store.ts';

function main() {
  const store = getStore();
  const sqlDump = generatePostgresSqlDump(store);
  const outDir = path.resolve(process.cwd(), 'postgres');
  if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
  }
  const outPath = path.join(outDir, 'dashamarg_schema_and_seed.sql');
  fs.writeFileSync(outPath, sqlDump, 'utf8');
  console.log(`Exported PostgreSQL schema & data dump to ${outPath} (${sqlDump.length} bytes).`);
}

main();
