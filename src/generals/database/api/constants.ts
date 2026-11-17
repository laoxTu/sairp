import { timestamp } from 'drizzle-orm/pg-core';

export const Drizzle = 'Drizzle';
export const at = (name: string) =>
  timestamp(name, { withTimezone: true, mode: 'date' });
