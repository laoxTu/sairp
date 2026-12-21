import { PGlite } from '@electric-sql/pglite';
import { AuthenticationContext } from '@nestjs/authentication';
import { OnApplicationShutdown } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { readMigrationFiles } from 'drizzle-orm/migrator';
import { migrate } from 'drizzle-orm/pg-core';
import { drizzle } from 'drizzle-orm/pglite';

import { AppModule } from '@/generals/api/app.js';
import { Drizzle } from '@/generals/database/api/constants.js';
import * as dbt from '@g/api/dbt.js';
import relations from '@g/api/relations.js';

export const TEST_USER_ID = '00000000-0000-4000-8000-000000000001';

export interface CreateTestModuleOptions {
  alwaysAuthenticated?: boolean;
}

class TestDatabaseService implements OnApplicationShutdown {
  readonly db;

  constructor(private readonly client: PGlite) {
    this.db = drizzle({ client, relations });
  }

  async onApplicationShutdown() {
    await this.client.close();
  }
}

export async function createTestModule(options: CreateTestModuleOptions = {}) {
  const { alwaysAuthenticated = true } = options;
  const client = new PGlite();
  try {
    await client.waitReady;
    const testDatabase = new TestDatabaseService(client);
    const migrations = readMigrationFiles({
      migrationsFolder: '../scripts/migrations',
    });
    await migrate(migrations, testDatabase.db, './drizzle.config.ts');
    const builder = Test.createTestingModule({
      imports: [AppModule],
      controllers: [],
      providers: [
        {
          provide: TestDatabaseService,
          useValue: testDatabase,
        },
      ],
    })
      .overrideProvider(Drizzle)
      .useValue(testDatabase.db);

    if (alwaysAuthenticated) {
      const [testUser] = await testDatabase.db
        .insert(dbt.user)
        .values({
          id: TEST_USER_ID,
          email: 'test@example.com',
          name: 'Test User',
          verified: true,
        })
        .returning();

      builder.overrideProvider(AuthenticationContext).useValue({
        user: testUser,
        session: null,
        isAuthenticated: true,
        requireUser: () => testUser,
        run: <R>(_: unknown, fn: () => R) => fn(),
      });
    }

    return await builder.compile();
  } catch (error) {
    await client.close();
    throw error;
  }
}
