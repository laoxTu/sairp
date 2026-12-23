import { inject, Injectable } from '@angular/core';
import { MenuItem } from 'primeng/api';

import { PresetDto } from '@/agents/presets/dto.js';
import { PresetProxy } from '@/agents/presets/web/proxy.js';
import { Entry, EntryDesc } from '@/spaces/dto.js';
import { SpaceService } from '@/spaces/web/service.js';
import {
  LazySpaceItem,
  SpaceItemContent,
  SpaceTreeMember,
} from '@/spaces/web/trees/types.js';

@Injectable({ providedIn: 'root' })
export class PresetSpaceService extends SpaceService {
  readonly proxy = inject(PresetProxy);
  readonly presets = new Map<string, PresetDto>();
  readonly i18n = {
    preset: $localize`:@@preset:预设`,
    preset_1: (code: string) => $localize`:@@preset-1:预设[${code}:code:]`,
  };
  constructor() {
    super();
  }

  async loadItem(id: string, path: string): Promise<SpaceItemContent> {
    const {
      data,
      desc: { views, meta },
    }: { data: any; desc: EntryDesc } = await this.proxy.getItem(id, { path });
    return {
      content: data,
      meta,
      views,
    };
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
          label: $localize`:@@save-1:保存${this.i18n.preset}:item:`,
          command: () => this.savePreset(current.name),
        },
        {
          label: $localize`:@@reload-1:重载${this.i18n.preset}:item:`,
          command: () => this.loadPreset(current.name),
        },
        {
          label: $localize`:@@delete-1:删除${this.i18n.preset}:item:`,
          command: () => this.deletePreset(current.name),
        },
        {
          label: $localize`:@@edit-1:编辑${this.i18n.preset}:item:`,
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
          label: $localize`:@@create-1:创建${this.i18n.preset}:item:`,
          command: () => {
            throw new Error('not implemented');
          },
        },
        {
          // 缺少界面
          label: $localize`:@@open-1:打开${this.i18n.preset}:item:`,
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
      throw new Error(
        $localize`:@@warn-not_found-1:未找到${this.i18n.preset_1(code)}`,
      );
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
    const i18n_reloadPreset = $localize`:@@reload-1:重载${this.i18n.preset}:item:`;
    if (
      origin &&
      !(await this.message.confirm(
        $localize`:@@warn-ensure-1:是否确认${i18n_reloadPreset}？`,
      ))
    )
      return;
    origin?.delete();
    const target = folder.createFolder(code);
    target.clearChanges();

    for (const [path, type] of paths) {
      const parts = path.split('/').filter(Boolean);
      const name = parts.pop();
      if (!name) continue;
      const descriptor = this.getDescriptor(type);
      const folder = target.findPath(parts, true);
      const item = new LazySpaceItem(type, descriptor, async () =>
        this.loadItem(id, path),
      );
      folder.createMember(name, item);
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
      throw new Error(
        $localize`:@@warn-not_found-1:未找到${this.i18n.preset_1(code)}`,
      );
    const changes = target.solveChanges();
    await this.proxy.update(preset.id, {
      changes: await Promise.all(
        Object.entries(changes).map(async ([path, member]) => {
          const res: Entry = {
            path: path.substring(preset.code.length + 1),
            content: null,
          };
          if (member) {
            const { item } = member;
            res.content = {
              type: item.type,
              data: await item.contentAsync(),
              desc: {
                views: item.views(),
                meta: await item.metaAsync(),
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
