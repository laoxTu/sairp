import { NodePgDatabase } from 'drizzle-orm/node-postgres';

import relations from '@/generated/api/relations.js';

export type DrizzleDb = NodePgDatabase<typeof relations>;
