import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, input, TemplateRef } from '@angular/core';

import {
  sortByName,
  SpaceFolder,
  SpaceNode,
} from '@/agents/spaces/web/types.js';
import { ComponentBase } from '@/generals/web/components.js';

export interface TreeNodeContext {
  $implicit: SpaceNode;
}

@Component({
  selector: 'tree-folder',
  template: `
    @for (item of nodes(); track item.name) {
      <ng-container
        [ngTemplateOutlet]="nodeTemplate()"
        [ngTemplateOutletContext]="{
          $implicit: item,
        }"
      />
      @if (item.expanded()) {
        <tree-folder [node]="item" [nodeTemplate]="nodeTemplate()" />
      }
    }
    @for (item of items(); track item.name) {
      <ng-container
        [ngTemplateOutlet]="nodeTemplate()"
        [ngTemplateOutletContext]="{
          $implicit: item,
        }"
      />
    }
  `,
  styles: `
    :host {
      display: contents;
    }
  `,
  imports: [NgTemplateOutlet],
})
export class SpaceEditorFolder extends ComponentBase {
  readonly node = input.required<SpaceFolder>();
  readonly nodeTemplate = input.required<TemplateRef<TreeNodeContext>>();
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
