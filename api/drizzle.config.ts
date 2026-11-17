import 'dotenv/config';

import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  out: '../scripts/migrations',
  schema: '../src/**/schemas.ts',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
});
