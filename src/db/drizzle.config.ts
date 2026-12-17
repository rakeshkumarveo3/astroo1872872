import 'dotenv/config';
import { defineConfig } from 'drizzle-kit';
import { getPostgresConnectionString } from './index.ts';

export default defineConfig({
  schema: './src/db/schema.ts',
  out: './drizzle',
  dialect: 'postgresql',
  dbCredentials: {
    url: getPostgresConnectionString() || 'postgresql://postgres:postgres@localhost:5432/dashamarg',
  },
});
