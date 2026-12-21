import { TestingModule } from '@nestjs/testing';

import { createTestModule } from '@/generals/database/api/provider.test.js';
import { RoleService } from '@/identities/roles/api/service.js';

import 'reflect-metadata';

import { UserToken } from '@g/api/models.js';
import { UserRepository } from '@g/api/repository.js';

import { UserService } from './service.js';

describe('UserService.grant', () => {
  let service: UserService;
  let guest: UserToken;
  let member: UserToken;

  beforeEach(async () => {
    const app: TestingModule = await createTestModule();
    service = app.get(UserService);
    const roles = app.get(RoleService);
    const users = app.get(UserRepository);

    const createRole = async (
      code: string,
      grants: Record<string, boolean>,
    ) => {
      await roles.create({ code, name: code, desc: {} });
      const { items } = await roles.list({ skip: 0, count: 10 });
      const role = items.find((item) => item.code === code)!;
      await roles.grant.replace(
        role.id,
        Object.entries(grants).map(([code, active]) => ({ code, active })),
      );
      return role.id;
    };

    const reader = await createRole('reader', {
      view: true,
      read: true,
      write: false,
    });
    const writer = await createRole('writer', {
      view: true,
      read: false,
      write: true,
      publish: true,
    });

    const createUser = async (email: string, roleIds: string[]) => {
      await service.create({
        email,
        password: 'password',
        name: email,
        avatar: null,
        verified: true,
        lock: false,
        desc: {},
      });
      const user = (await users.email.find(email))!;
      await service.roles.replace(user.id, roleIds);
      return (await users.token.find(user.id))!;
    };

    guest = await createUser('guest@example.com', []);
    member = await createUser('member@example.com', [reader, writer]);
  });

  it('returns no permissions for a user without roles', async () => {
    await expect(service.grant.check(guest, 'view')).resolves.toBe(false);
    await expect(service.grant.list(guest)).resolves.toEqual([]);
  });

  it('allows a permission granted by any role and denies missing ones', async () => {
    await expect(service.grant.check(member, 'view')).resolves.toBe(true);
    await expect(service.grant.check(member, 'publish')).resolves.toBe(true);
    await expect(service.grant.check(member, 'missing')).resolves.toBe(false);
  });

  it('lets an explicit denial override another role grant in any order', async () => {
    const roles = member.roles ?? [];

    for (const order of [roles, [...roles].reverse()]) {
      const user = { ...member, roles: order };
      await expect(service.grant.check(user, 'read')).resolves.toBe(false);
      await expect(service.grant.check(user, 'write')).resolves.toBe(false);
      await expect(service.grant.check(user, 'publish')).resolves.toBe(true);
    }
  });

  it('lists each granted permission once and keeps explicit denials', async () => {
    const roles = member.roles ?? [];

    for (const order of [roles, [...roles].reverse()]) {
      const user = { ...member, roles: order };
      const granted = await service.grant.list(user);
      expect(granted.sort()).toEqual(['publish', 'view']);
    }
  });
});
