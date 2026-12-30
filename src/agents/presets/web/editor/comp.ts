import { Component, inject, OnInit, signal, viewChild } from '@angular/core';
import { MenuItem } from 'primeng/api';
import { MenubarModule } from 'primeng/menubar';

import { PresetCreateDto, PresetUpdateDto } from '@/agents/presets/dto.js';
import { PresetCreateComponent } from '@/agents/presets/web/editor/create.js';
import { PresetListComponent } from '@/agents/presets/web/editor/list.js';
import { PresetUpdateComponent } from '@/agents/presets/web/editor/update.js';
import { check } from '@/generals/utils.js';
import { ComponentBase } from '@/generals/web/components.js';
import { LocaleSwitcherComponent } from '@/generals/web/localization/switcher.js';
import { ThemeSwitcherComponent } from '@/generals/web/theme/switcher.js';
import { generals, presets } from '@/generated/web/i18n.js';
import { UserItemComponent } from '@/identities/users/web/components/user-item.js';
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
    LocaleSwitcherComponent,
    ThemeSwitcherComponent,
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
          label: generals.item.save(presets.id),
          command: async () => {
            try {
              await this.service.savePreset(node.name);
            } catch (e) {
              await this.handle(e);
            }
          },
        },
        {
          label: generals.item.reload(presets.id),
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
          label: generals.item.delete(presets.id),
          command: async () => {
            try {
              await this.service.deletePreset(node.name);
            } catch (e) {
              await this.handle(e);
            }
          },
        },
        {
          label: generals.item.edit(presets.id),
          command: async () => {
            try {
              const preset = check.notNull(
                this.service.presets.get(node.name),
                'preset',
              );
              this.updateRef()?.show(node.name, preset);
            } catch (e) {
              await this.handle(e);
            }
          },
        },
      ];
    }

    return [
      {
        label: generals.item.create(presets.id),
        icon: 'i:l:folder-plus',
        command: () => this.createRef()?.show(),
      },
      {
        label: generals.item.open(presets.id),
        icon: 'i:l:folder-open',
        command: () => this.listRef()?.show(),
      },
    ];
  };

  async ngOnInit() {
    this.service.generateRootMenus = this.generateRootMenus;
    this.menus.set([
      {
        label: generals.dict.file,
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
