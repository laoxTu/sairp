import { Component, input } from '@angular/core';

import { ComponentBase } from '@/generals/web/components.js';
import { SpaceTreeFolder } from '@/spaces/web/types.js';

import { SpaceTreeNodeComponent } from './node.js';

@Component({
  selector: 'space-tree-folder',
  templateUrl: './folder.html',
  styles: `
    :host {
      display: contents;
    }
  `,
  imports: [SpaceTreeNodeComponent],
})
export class SpaceTreeFolderComponent extends ComponentBase {
  readonly input = input.required<SpaceTreeFolder>();

  get folders() {
    return this.input().getFolders();
  }
  get members() {
    return this.input().getMembers();
  }
}
