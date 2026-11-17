import { Inject, Injectable } from '@nestjs/common';
import { eq } from 'drizzle-orm';

import type { DrizzleDb } from '@/generals/database/api/index.js';
import { Drizzle } from '@/generals/database/api/index.js';

import { presetItem } from '../../api/schemas.js';

@Injectable()
export class PresetRepository {
  constructor(
    @Inject(Drizzle)
    private readonly db: DrizzleDb,
  ) {}

  async catelog(id: string) {
    const catelog = await this.db
      .select({
        path: presetItem.path,
      })
      .from(presetItem)
      .where(eq(presetItem.pid, id));
    return catelog.map((u) => u.path);
  }
}
