import { Inject, Injectable } from '@nestjs/common';
import { eq } from 'drizzle-orm';

import type { DrizzleDb } from '@/generals/database/api/index.js';
import { Drizzle } from '@/generals/database/api/index.js';
import * as dbt from '@/generated/api/dbt.js';

import { normalizeEmail } from './constants.js';
import { UserCreate } from './models.js';

@Injectable()
export class UsersRepository {
  constructor(
    @Inject(Drizzle)
    private readonly db: DrizzleDb,
  ) {}

  async create(input: UserCreate) {
    const [user] = await this.db
      .insert(dbt.user)
      .values({ ...input, email: normalizeEmail(input.email) })
      .returning();
    return user ?? null;
  }

  async findById(id: string) {
    return (
      (await this.db.query.user.findFirst({
        where: { id },
        columns: { hash: false, stamp: false },
      })) ?? null
    );
  }

  async findByEmail(email: string) {
    return (
      (await this.db.query.user.findFirst({
        where: { email: normalizeEmail(email) },
        columns: { hash: false, stamp: false },
      })) ?? null
    );
  }

  /** For password sign-in only. */
  async findCredentials(email: string) {
    const select = await this.db.query.user.findFirst({
      where: { email: normalizeEmail(email) },
    });
    if (select) {
      const { hash, stamp, ...user } = select;
      return { user, hash, stamp };
    }
    return null;
  }

  async updatePasswordHash(id: string, hash: string) {
    await this.db.update(dbt.user).set({ hash }).where(eq(dbt.user.id, id));
  }

  async updateEmail(id: string, email: string) {
    const [user] = await this.db
      .update(dbt.user)
      .set({ email: normalizeEmail(email), verified: false })
      .where(eq(dbt.user.id, id))
      .returning({ id: dbt.user.id, email: dbt.user.email });
    return user ?? null;
  }

  /** Only if `email` is still the user's address: a link sent to an old one verifies nothing. */
  async markEmailVerified(id: string, email: string): Promise<boolean> {
    const row = await this.db.query.user.findFirst({
      where: { email: normalizeEmail(email) },
      columns: { email: true },
    });
    if (!row || row.email !== normalizeEmail(email)) {
      return false;
    }
    await this.db
      .update(dbt.user)
      .set({ verified: true })
      .where(eq(dbt.user.id, id));
    return true;
  }
}
