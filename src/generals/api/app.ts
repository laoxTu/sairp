import { Module } from '@nestjs/common';

import modules from '@g/api/modules.js';

@Module({
  imports: modules,
  controllers: [],
  providers: [],
})
export class AppModule {}
