// nestjs 提供的e2e测试，由于userid字符串和uuid的冲突不好测
// import { AuthenticationStorage } from '@nestjs/authentication';
// import { authenticationStoreContract } from '@nestjs/authentication/testing';
// import { sql } from 'drizzle-orm';

// import { provider } from '@/generals/database/api/provider.js';
// import { DrizzleDb } from '@/generals/database/api/types.js';

// import { DrizzleAuthenticationStore } from './store.ts';

// type Database = DrizzleDb;

// /** The store with a cap of 3 pending entries per table, so the suite can check it. */
// class CappedStore extends DrizzleAuthenticationStore {
//   protected override readonly maxPending = 3;
// }

// /** The store on empty tables, registered nowhere: the suite builds its own registry. */
// async function emptyStore(db: Database) {
//   await db.execute(sql`TRUNCATE session, refresh_token`);
//   const store = new CappedStore(db, new AuthenticationStorage());
//   return {
//     sessions: store,
//     refreshTokens: store,
//   };
// }

// describe('DrizzleAuthenticationStore on PGlite', () => {
//   const db = provider.useFactory() as Database;

//   for (const c of authenticationStoreContract(() => emptyStore(db), {
//     concurrent: true,
//     contracts: ['sessions', 'refreshTokens'],
//     maxPending: 3,
//   })) {
//     it(c.name, c.run);
//   }
// });
