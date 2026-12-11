import { Test, TestingModule } from '@nestjs/testing';

import { PresetController } from './controller.js';
import { PresetsRepository } from './repository.js';

describe('PresetController', () => {
  let presetController: PresetController;
  const presetRepository = {
    catelog: vi.fn((id: string) => []),
  };
  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [PresetController],
      providers: [
        {
          provide: PresetsRepository,
          useValue: presetRepository,
        },
      ],
    }).compile();

    presetController = app.get(PresetController);
  });

  describe('root', () => {
    it('should return "[]"', async () => {
      expect(
        await presetController.list({
          skip: 0,
          count: 0,
        }),
      ).toEqual([]);
    });
  });
});
