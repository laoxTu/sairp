import { Component, OnInit, signal } from '@angular/core';
import { MenuItem } from 'primeng/api';
import { MenubarModule } from 'primeng/menubar';

import { ComponentBase } from '@/generals/web/components.js';
import { SpaceComponent } from '@/spaces/web/comp.js';
import { SPACE_CONTEXT_SERVICE } from '@/spaces/web/service.js';

import { PresetSpaceService } from '../service.js';

@Component({
  selector: 'preset-editor',
  templateUrl: `./comp.html`,
  styleUrls: ['./comp.css'],
  host: { class: 'app' },
  imports: [SpaceComponent, MenubarModule],
  providers: [
    {
      provide: SPACE_CONTEXT_SERVICE,
      useExisting: PresetSpaceService,
    },
  ],
})
export class PresetEditor extends ComponentBase implements OnInit {
  readonly menus = signal<MenuItem[]>([]);
  async ngOnInit() {
    this.menus.set([
      {
        label: $localize`:@@file:文件`,
        items: [
          { label: $localize`:@@open:打开`, icon: 'pi pi-folder-open' },
          { label: $localize`:@@save:保存`, icon: 'pi pi-save' },
        ],
      },
    ]);
  }
}
