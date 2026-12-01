import { Controller, Get, Param } from '@nestjs/common';

import { PresetRepository } from './repository.js';

@Controller('preset')
export class PresetController {
  constructor(private readonly presets: PresetRepository) {}

  @Get(':id')
  async catelog(@Param('id') id: string): Promise<string[]> {
    return await this.presets.catelog(id);
  }
}
