import { TestingModule } from '@nestjs/testing';

import { createTestModule } from '@/generals/database/api/provider.test.js';

import 'reflect-metadata';

import type { Entry } from '@/spaces/dto.js';

import { PresetRepository } from './repository.js';

describe('PresetRepository.change', () => {
  let presets: PresetRepository;

  beforeEach(async () => {
    const app: TestingModule = await createTestModule();
    presets = app.get(PresetRepository);
  });

  const content = (version: string) => ({
    type: 'text',
    desc: { meta: { version }, views: [] },
    data: { version },
  });

  const entry = (path: string, version?: string): Entry => ({
    path,
    content: version ? content(version) : null,
  });

  const stored = (path: string, version: string) => ({
    path,
    ...content(version),
  });

  const snapshot = async (id: string) =>
    ((await presets.get(id))?.items ?? [])
      .map(({ path, desc, data }) => ({ path, desc, data }))
      .sort((a, b) => a.path.localeCompare(b.path));

  const createPreset = (code: string) =>
    presets.create({ code, tags: ['test'], desc: {} });

  it('inserts new items and ignores deletions of missing items', async () => {
    const preset = await createPreset('insert');

    await presets.change(preset.id, []);
    expect(await snapshot(preset.id)).toEqual([]);

    await presets.change(preset.id, [
      entry('/a', 'v1'),
      entry('/b', 'v1'),
      entry('/missing'),
    ]);
    expect(await snapshot(preset.id)).toEqual([
      stored('/a', 'v1'),
      stored('/b', 'v1'),
    ]);
  });

  it('updates, inserts and deletes matching items without affecting others', async () => {
    const preset = await createPreset('target');
    const other = await createPreset('other');
    await presets.change(preset.id, [
      entry('/keep', 'v1'),
      entry('/remove', 'v1'),
      entry('/untouched', 'v1'),
    ]);
    await presets.change(other.id, [
      entry('/keep', 'other'),
      entry('/remove', 'other'),
    ]);

    await presets.change(preset.id, [
      entry('/keep', 'v2'),
      entry('/remove'),
      entry('/new', 'v2'),
    ]);

    expect(await snapshot(preset.id)).toEqual([
      stored('/keep', 'v2'),
      stored('/new', 'v2'),
      stored('/untouched', 'v1'),
    ]);
    expect(await snapshot(other.id)).toEqual([
      stored('/keep', 'other'),
      stored('/remove', 'other'),
    ]);
  });
});
