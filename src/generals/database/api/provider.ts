import 'dotenv/config';

import { drizzle } from 'drizzle-orm/node-postgres';

import relations from '@/generated/api/relations.js';

import { Drizzle } from './constants.js';

export const provider = {
  provide: Drizzle,
  useFactory: () =>
    drizzle(process.env.DATABASE_URL!, {
      relations,
    }),
};
