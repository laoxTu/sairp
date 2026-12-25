import { Component, inject, OnInit, signal, viewChild } from '@angular/core';
import { MenuItem } from 'primeng/api';
import { MenubarModule } from 'primeng/menubar';

import { PresetCreateDto, PresetUpdateDto } from '@/agents/presets/dto.js';
import { PresetCreateComponent } from '@/agents/presets/web/editor/create.js';
import { PresetListComponent } from '@/agents/presets/web/editor/list.js';
import { PresetUpdateComponent } from '@/agents/presets/web/editor/update.js';
import { check } from '@/generals/utils.js';
import { ComponentBase } from '@/generals/web/components.js';
import { UserItemComponent } from '@/generals/web/layouts/user-item.js';
import { SpaceComponent } from '@/spaces/web/comp.js';
import { SPACE_CONTEXT_SERVICE } from '@/spaces/web/service.js';
import { SpaceTreeNode } from '@/spaces/web/trees/types.js';

import { PresetSpaceService } from '../service.js';

@Component({
  selector: 'preset-editor',
  templateUrl: `./comp.html`,
  styleUrls: ['./comp.css'],
  host: { class: 'app' },
  imports: [
    SpaceComponent,
    MenubarModule,
    PresetUpdateComponent,
    PresetCreateComponent,
    PresetListComponent,
    UserItemComponent,
  ],
  providers: [
    {
      provide: SPACE_CONTEXT_SERVICE,
      useExisting: PresetSpaceService,
    },
  ],
})
export class PresetEditor extends ComponentBase implements OnInit {
  readonly service = inject(PresetSpaceService);
  readonly menus = signal<MenuItem[]>([]);
  protected readonly createRef = viewChild(PresetCreateComponent);
  protected readonly updateRef = viewChild(PresetUpdateComponent);
  protected readonly listRef = viewChild(PresetListComponent);

  readonly generateRootMenus = (node: SpaceTreeNode | null) => {
    if (node) {
      return [
        { separator: true },
        {
          label: $localize`:@@save-1:保存${this.service.i18n.preset}:item:`,
          command: async () => {
            try {
              await this.service.savePreset(node.name);
            } catch (e) {
              await this.handle(e);
            }
          },
        },
        {
          label: $localize`:@@reload-1:重载${this.service.i18n.preset}:item:`,
          command: async () => {
            try {
              const preset = check.notNull(
                this.service.presets.get(node.name),
                'preset',
              );
              await this.service.loadPreset(preset.id);
            } catch (e) {
              await this.handle(e);
            }
          },
        },
        {
          label: $localize`:@@delete-1:删除${this.service.i18n.preset}:item:`,
          command: async () => {
            try {
              await this.service.deletePreset(node.name);
            } catch (e) {
              await this.handle(e);
            }
          },
        },
        {
          label: $localize`:@@edit-1:编辑${this.service.i18n.preset}:item:`,
          command: async () => {
            try {
              const preset = check.notNull(
                this.service.presets.get(node.name),
                'preset',
              );
              this.updateRef()?.open(node.name, preset);
            } catch (e) {
              await this.handle(e);
            }
          },
        },
      ];
    }

    return [
      {
        label: $localize`:@@create-1:创建${this.service.i18n.preset}:item:`,
        icon: 'pi pi-folder-plus',
        command: () => this.createRef()?.open(),
      },
      {
        label: $localize`:@@open-1:打开${this.service.i18n.preset}:item:`,
        icon: 'pi pi-folder-open',
        command: () => this.listRef()?.open(),
      },
    ];
  };

  async ngOnInit() {
    this.service.generateRootMenus = this.generateRootMenus;
    this.menus.set([
      {
        label: $localize`:@@file:文件`,
        items: this.generateRootMenus(null),
      },
    ]);
  }

  readonly create = async (preset: PresetCreateDto) => {
    await this.service.createPreset(preset);
  };

  readonly update = async (code: string, preset: PresetUpdateDto) => {
    await this.service.updatePreset(code, preset);
  };
}
