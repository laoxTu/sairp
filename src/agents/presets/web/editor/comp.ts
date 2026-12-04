import { Component, inject, viewChild } from '@angular/core';
import { MenuItem } from 'primeng/api';
import { ContextMenu, ContextMenuModule } from 'primeng/contextmenu';

import { SPACE_CONTEXT_SERVICE } from '@/agents/spaces/web/service.js';
import { SpaceEditorFolder } from '@/agents/spaces/web/tree/folder.js';
import { SpaceEditorNode } from '@/agents/spaces/web/tree/node.js';
import { SpaceNode } from '@/agents/spaces/web/views.js';
import { ComponentBase } from '@/generals/web/components.js';

@Component({
  templateUrl: `./comp.html`,
  standalone: true,
  imports: [SpaceEditorFolder, SpaceEditorNode, ContextMenuModule],
})
export class PresetEditorTree extends ComponentBase {
  readonly service = inject(SPACE_CONTEXT_SERVICE);
  readonly menu = viewChild<ContextMenu>('contextmenu');
  menusItems: MenuItem[] = [];

  onContextMenu(event: any, node: SpaceNode) {
    const menu = this.menu();
    if (!menu) return;
    this.menusItems = this.service.menu(node);
    menu.show(event);
  }
}
