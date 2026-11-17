import { Global, Module } from '@nestjs/common';

import { Drizzle } from './constants.js';
import { provider } from './provider.js';

@Global()
@Module({
  imports: [],
  controllers: [],
  providers: [provider],
  exports: [Drizzle],
})
export class DatabaseModule {}
