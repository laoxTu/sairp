import { TestingModule } from '@nestjs/testing';
import { eq } from 'drizzle-orm';

import type { DrizzleDb } from '@/generals/api/db.js';
import { Drizzle } from '@/generals/api/db.js';
import {
  createTestModule,
  TEST_USER_ID,
} from '@/generals/database/api/provider.test.js';
import { RoleRepository } from '@/identities/roles/api/repository.js';

import 'reflect-metadata';

import * as dbt from '@g/api/dbt.js';

import { UserRepository } from './repository.js';

describe('UserRepository', () => {
  let users: UserRepository;
  let roles: RoleRepository;
  let db: DrizzleDb;

  beforeEach(async () => {
    const app: TestingModule = await createTestModule();
    users = app.get(UserRepository);
    roles = app.get(RoleRepository);
    db = app.get<DrizzleDb>(Drizzle);
  });

  const createUser = (email = 'member@example.com') =>
    users.create({ email, hash: 'hash' });

  const createRole = (code: string) =>
    roles.create({ code, name: code, desc: {} });

  it('refreshes the cached token when roles change', async () => {
    const user = await createUser();
    const reader = await createRole('reader');
    const writer = await createRole('writer');

    expect((await users.token.find(user.id))?.roles).toEqual([]);

    await users.roles.set(user, reader, true);
    await users.roles.set(user, reader, true);
    expect((await users.token.find(user.id))?.roles).toEqual([
      { code: 'reader' },
    ]);

    await users.roles.replace(user, [reader.id, writer.id]);
    await users.roles.set(user, reader, false);
    const codes = (await users.token.find(user.id))?.roles
      ?.map(({ code }) => code)
      .sort();
    expect(codes).toEqual(['writer']);

    await users.roles.replace(user, []);
    expect((await users.token.find(user.id))?.roles).toEqual([]);
  });

  it('refreshes the cached token after profile update and deletion', async () => {
    const user = await createUser();
    expect(await users.token.find(user.id)).toMatchObject({
      name: null,
      verified: false,
    });

    await users.update(user.id, { name: 'Updated', verified: true });
    expect(await users.token.find(user.id)).toMatchObject({
      name: 'Updated',
      verified: true,
    });

    await users.delete(user.id);
    expect(await users.token.find(user.id)).toBeNull();
  });

  it('soft deletes a user and records the operator', async () => {
    const user = await createUser('deleted@example.com');

    const result = await users.delete(user.id);

    expect(result).toEqual([{ id: user.id }]);
    const [deleted] = await db
      .select()
      .from(dbt.user)
      .where(eq(dbt.user.id, user.id));
    expect(deleted).toMatchObject({
      id: user.id,
      createdBy: TEST_USER_ID,
      deletedBy: TEST_USER_ID,
    });
    expect(deleted?.deletedAt).toBeInstanceOf(Date);
    expect(await users.get(user.id)).toBeUndefined();
    expect(await users.token.find(user.id)).toBeNull();
    const listed = await users.list({ skip: 0, count: 10 });
    expect(listed.items.map(({ id }) => id)).not.toContain(user.id);
  });

  it('normalizes a changed email, resets verification and refreshes the cache', async () => {
    const user = await createUser('Member@Example.com');
    await users.update(user.id, { verified: true });
    expect(await users.token.find(user.id)).toMatchObject({
      email: 'member@example.com',
      verified: true,
    });

    const changed = await users.email.set(user.id, '  New@Example.com  ');
    expect(changed).toEqual({ id: user.id, email: 'new@example.com' });
    expect(await users.token.find(user.id)).toMatchObject({
      email: 'new@example.com',
      verified: false,
    });
  });

  it('only verifies the current email of the given user', async () => {
    const user = await createUser('first@example.com');
    const other = await createUser('second@example.com');

    expect(await users.token.find(user.id)).toMatchObject({ verified: false });
    await expect(users.email.verify(user.id, other.email)).resolves.toBe(false);
    expect((await users.token.find(user.id))?.verified).toBe(false);

    await expect(
      users.email.verify(user.id, 'first@example.com'),
    ).resolves.toBe(true);
    expect((await users.token.find(user.id))?.verified).toBe(true);

    await users.email.set(user.id, 'new@example.com');
    await expect(
      users.email.verify(user.id, 'first@example.com'),
    ).resolves.toBe(false);
    expect((await users.token.find(user.id))?.verified).toBe(false);
  });
});
