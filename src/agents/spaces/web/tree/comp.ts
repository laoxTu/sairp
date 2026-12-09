import {
  Component,
  contentChild,
  inject,
  input,
  TemplateRef,
} from '@angular/core';

import { SpaceFolder } from '@/agents/spaces/web/types.js';
import { ComponentBase } from '@/generals/web/components.js';

import { SPACE_CONTEXT_SERVICE } from '../service.js';

import { SpaceEditorFolder, TreeNodeContext } from './folder.js';

@Component({
  selector: 'editor-tree',
  template: ` <tree-folder [node]="root()" [nodeTemplate]="nodeTemplate()" /> `,
  host: {
    class: 'size-full block',
    tabindex: '0',
    '(dragleave)': 'service.dragLeave($event)',
    '(dragover)': 'service.dragOver($event, service.context.root)',
    '(contextmenu)': 'service.onContextMenu($event, service.context.root)',
    '(keydown)': 'onKeydown($event)',
  },
  imports: [SpaceEditorFolder],
})
export class SpaceEditorTree extends ComponentBase {
  readonly service = inject(SPACE_CONTEXT_SERVICE);
  readonly root = input.required<SpaceFolder>();
  readonly nodeTemplate =
    contentChild.required<TemplateRef<TreeNodeContext>>('node');

  onKeydown(event: KeyboardEvent) {
    if (event.ctrlKey) {
      if (event.key === 'c') {
        event.preventDefault();
        this.service.copy();
      }
      if (event.key === 'v') {
        event.preventDefault();
        this.service.paste();
      }
      if (event.key === 'x') {
        event.preventDefault();
        this.service.cut();
      }
    }
    if (event.key === 'F2') {
      event.preventDefault();
      this.service.editname();
    }
  }
}
