import { inject, Injectable } from '@angular/core';

import { PresetProxy } from '@/agents/presets/web/proxy.js';
import { Entry, EntryDesc } from '@/spaces/dto.js';
import { SpaceService, SpaceSession } from '@/spaces/web/service.js';
import { SpaceItem } from '@/spaces/web/trees/types.js';

@Injectable({ providedIn: 'root' })
export class PresetSpaceService extends SpaceService {
  readonly proxy = inject(PresetProxy);
  constructor() {
    super();
  }

  async loadItem(id: string, path: string): Promise<SpaceItem> {
    const {
      data,
      desc: { views, type, meta },
    }: { data: any; desc: EntryDesc } = await this.proxy.getItem(id, { path });

    const descriptor = this.getDescriptor(type);
    const item = new SpaceItem(type, descriptor, data, meta);
    views.map((u) => item.create(u));
    return item;
  }

  async load(id: string) {
    const session = new SpaceSession(id);
    const preset = await this.proxy.catalog(id);
    session.meta = preset;
    for (const path of preset.paths) {
      const parts = path.split('/').filter(Boolean);
      const name = parts.pop();
      if (!name) continue;
      const folder = session.folder.findPath(parts, true);
      folder.createMember(name, async () => this.loadItem(id, path));
    }
  }
  async save() {
    const { folder, id, meta } = this.session();
    const changes = folder.solveChanges();
    await this.proxy.update(id, {
      code: meta.code,
      tags: meta.tags,
      changes: await Promise.all(
        Object.entries(changes).map(async (u) => {
          const res: Entry = {
            path: u[0],
            content: null,
          };
          if (u[1]) {
            const item = await u[1].value;
            res.content = {
              data: item.content,
              desc: {
                type: item.type,
                views: item.views(),
                meta: item.meta,
              },
            };
          }
          return res;
        }),
      ),
    });
    folder.clearChanges();
  }
}
