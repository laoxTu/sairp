import { NgTemplateOutlet } from '@angular/common';
import {
  Component,
  computed,
  contentChild,
  input,
  TemplateRef,
} from '@angular/core';

import {
  sortByName,
  SpaceFolder,
  SpaceNode,
} from '@/agents/spaces/web/types.js';
import { ComponentBase } from '@/generals/web/components.js';

interface TreeNodeContext {
  $implicit: SpaceNode;
}

@Component({
  selector: 'tree-folder',
  template: `<ng-container
      [ngTemplateOutlet]="nodeTemplate()"
      [ngTemplateOutletContext]="{
        $implicit: node(),
      }"
    />

    @if (node().expanded()) {
      @for (item of nodes(); track item.name) {
        <tree-folder [node]="item" />
      }
      @for (item of items(); track item.name) {
        <ng-container
          [ngTemplateOutlet]="nodeTemplate()"
          [ngTemplateOutletContext]="{
            $implicit: item,
          }"
        />
      }
    } `,
  styles: `
    :host {
      display: contents;
    }
  `,
  imports: [NgTemplateOutlet],
})
export class SpaceEditorFolder extends ComponentBase {
  readonly node = input.required<SpaceFolder>();
  readonly nodeTemplate =
    contentChild.required<TemplateRef<TreeNodeContext>>('node');
  readonly nodes = computed(() => {
    this.node().version();
    return [...this.node().nodes.values()]
      .filter((u) => !u.hide)
      .sort(sortByName);
  });
  readonly items = computed(() => {
    this.node().version();
    return [...this.node().items.values()]
      .filter((u) => u.state !== 'delete')
      .sort(sortByName);
  });
}
