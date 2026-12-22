import { join } from 'node:path';

import { Module } from '@nestjs/common';
import { ServeStaticModule } from '@nestjs/serve-static';

import modules from '@g/api/modules.js';

@Module({
  imports: [
    ...modules,
    ServeStaticModule.forRoot({
      rootPath: join(import.meta.dirname, '../web'),
      serveRoot: '/',
      exclude: ['/api/{*path}'],
    }),
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
