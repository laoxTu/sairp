import { Global, Module } from '@nestjs/common';

import { DatabaseModule } from '../database/api/module.js';

@Global()
@Module({
  imports: [DatabaseModule],
  controllers: [],
  providers: [],
  exports: [DatabaseModule],
})
export class GeneralModule {}
