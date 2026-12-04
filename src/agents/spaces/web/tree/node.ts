import { Component, computed, inject, input, output } from '@angular/core';

import { ComponentBase } from '@/generals/web/components.js';

import { SPACE_CONTEXT_SERVICE } from '../service.js';
import { SpaceFolder, SpaceNode } from '../views.js';

@Component({
  selector: 'tree-node',
  template: `@let item = node();
    <div
      [style.padding-left.px]="item.level * 16"
      class="border border-transparent"
      [class.bg-neutral-300]="!context.curNodes().has(item)"
      [class.border-blue-400]="context.lastNode() !== item"
      [class.bg-blue-200]="isDrop()"
      draggable="true"
      (dragstart)="service.dragStart($event, item)"
      (dragend)="service.dragEnd($event, item)"
      (dragover)="service.dragOver($event, item)"
      (dragleave)="service.dragLeave($event, item)"
      (drop)="service.drop($event, item)"
      (click)="service.clickNode($event, item)"
      (contextmenu)="contextmenu.emit($event)"
    >
      <i [class]="icon()"></i>
      @if (isNaming()) {
        <input
          #name
          pInputText
          [defaultValue]="item.name"
          (keydown.enter)="service.rename(name.value)"
          (keydown.escape)="service.rename()"
          (blur)="service.rename()"
        />
      } @else {
        <span [class.text-grey-200]="isCuting()">{{ item.name }}</span>
      }
    </div> `,
  imports: [],
})
export class SpaceEditorNode extends ComponentBase {
  readonly service = inject(SPACE_CONTEXT_SERVICE);
  readonly node = input.required<SpaceNode>();
  readonly contextmenu = output<MouseEvent>();
  readonly icon = computed(() => {
    const item = this.node();
    if (item instanceof SpaceFolder)
      return item.expanded() ? 'pi pi-angle-down' : 'pi pi-angle-right';
    return 'pi pi-file';
  });

  get context() {
    return this.service.context;
  }

  readonly isNaming = computed(() => this.context.nameNode() === this.node());

  readonly isCuting = computed(() => {
    const clipboard = this.context.clipboard();
    return clipboard?.iscut && clipboard.nodes.has(this.node());
  });

  readonly isDrop = computed(() => {
    const folder = this.context.dropFolder();
    const node = this.node();
    return (
      folder && (folder === node || node.path.startsWith(folder.path + '/'))
    );
  });
}
