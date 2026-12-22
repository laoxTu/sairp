import { inject, Injectable } from '@angular/core';
import { MenuItem } from 'primeng/api';

import { PresetDto } from '@/agents/presets/dto.js';
import { PresetProxy } from '@/agents/presets/web/proxy.js';
import { Entry, EntryDesc } from '@/spaces/dto.js';
import { SpaceService } from '@/spaces/web/service.js';
import { SpaceItem, SpaceTreeMember } from '@/spaces/web/trees/types.js';

@Injectable({ providedIn: 'root' })
export class PresetSpaceService extends SpaceService {
  readonly proxy = inject(PresetProxy);
  readonly presets = new Map<string, PresetDto>();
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

  override generateTreeMenu(items: MenuItem[]) {
    const { current } = this.session().tree();
    if (current?.folder?.folder) {
      super.generateTreeMenu(items);
      return;
    } else if (!current || current instanceof SpaceTreeMember) return;

    if (current.folder) {
      // 文件夹。创建，粘贴
      this.generateTreeFolderMenu(items);
      items.push(
        { separator: true },
        {
          label: $localize`保存预设`,
          command: () => this.savePreset(current.name),
        },
        {
          label: $localize`重载预设`,
          command: () => this.loadPreset(current.name),
        },
        {
          label: $localize`删除预设`,
          command: () => this.deletePreset(current.name),
        },
        {
          label: $localize`编辑预设`,
          // TODO 编辑预设
          // 缺少界面
          command: () => {
            throw new Error('not implemented');
          },
        },
      );
    }
    // TODO 根目录下，创建预设，打开预设
    else {
      items.push(
        {
          // 缺少界面
          label: $localize`创建预设`,
          command: () => {
            throw new Error('not implemented');
          },
        },
        {
          // 缺少界面
          label: $localize`打开预设`,
          command: () => {
            throw new Error('not implemented');
          },
        },
      );
    }
  }

  async deletePreset(code: string) {
    const { folder } = this.session();
    const preset = this.presets.get(code);
    const target = folder.folders.get(code);
    if (!preset || !target)
      throw new Error($localize`未找到预设${code}，无法删除`);
    await this.proxy.delete(preset.id);
    target.delete();
    target.clearChanges();
    this.presets.delete(code);
  }
  /**
   * 加载预设后放到根目录
   */
  async loadPreset(id: string) {
    const { folder } = this.session();
    const { paths, code, ...preset } = await this.proxy.catalog(id);
    this.presets.set(code, { id, code, ...preset });
    const origin = folder.folders.get(code);
    if (origin && !(await this.message.confirm($localize`是否确认重载预设？`)))
      return;
    origin?.delete();
    const target = folder.createFolder(code);
    target.clearChanges();

    for (const path of paths) {
      const parts = path.split('/').filter(Boolean);
      const name = parts.pop();
      if (!name) continue;
      const folder = target.findPath(parts, true);
      folder.createMember(name, async () => this.loadItem(id, path));
    }
  }

  /**
   * 保存只保存一个文件夹
   */
  async savePreset(code: string) {
    const { folder } = this.session();
    const preset = this.presets.get(code);
    const target = folder.folders.get(code);
    if (!preset || !target)
      throw new Error($localize`未找到预设${code}，无法保存`);
    const changes = target.solveChanges();
    await this.proxy.update(preset.id, {
      changes: await Promise.all(
        Object.entries(changes).map(async (u) => {
          const res: Entry = {
            path: u[0].substring(preset.code.length + 1),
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
    target.clearChanges();
  }
}
