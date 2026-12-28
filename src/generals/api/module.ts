import { Global, Module } from '@nestjs/common';
import { DiscoveryModule } from '@nestjs/core';

import { ContributorRegistryManager } from '@/generals/api/contributor.js';

import { DatabaseModule } from '../database/api/module.js';

@Global()
@Module({
  imports: [DatabaseModule, DiscoveryModule],
  controllers: [],
  providers: [ContributorRegistryManager],
  exports: [DatabaseModule, ContributorRegistryManager],
})
export class GeneralModule {}
