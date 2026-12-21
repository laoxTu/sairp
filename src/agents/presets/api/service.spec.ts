import { TestingModule } from '@nestjs/testing';

import { createTestModule } from '@/generals/database/api/provider.test.js';

import 'reflect-metadata';

import { PresetService } from '@/agents/presets/api/service.js';

describe('PresetController', () => {
  let service: PresetService;

  beforeEach(async () => {
    const app: TestingModule = await createTestModule();

    service = app.get(PresetService);

    await service.create({
      code: 'test',
      tags: ['test'],
      desc: {},
    });
  });

  describe('root', () => {
    it('should return "[]"', async () => {
      const list = await service.list({
        skip: 0,
        count: 10,
      });
      expect(list.total).toEqual(1);
      expect(list.items.length).toEqual(1);
      const item = list.items[0];
      expect(item.code).toEqual('test');
      expect(item.tags).toEqual(['test']);
    });
  });
});
