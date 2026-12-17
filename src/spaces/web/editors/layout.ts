import { Component, computed, inject, input } from '@angular/core';
import { SplitterModule, SplitterResizeEndEvent } from 'primeng/splitter';

import { ComponentBase } from '@/generals/web/components.js';
import { SPACE_CONTEXT_SERVICE } from '@/spaces/web/service.js';
import { positionFromDrag } from '@/spaces/web/trees/types.js';

import {
  SpaceEditorItem,
  SpaceEditorLayout,
  SpaceEditorWindow,
} from './types.js';
import { SpaceEditorWindowComponent } from './window.js';

@Component({
  selector: 'space-editor-layout',
  templateUrl: `./layout.html`,
  styleUrls: ['./layout.css'],
  styles: `
    :host {
      display: contents;
    }
  `,
  imports: [SplitterModule, SpaceEditorWindowComponent],
})
export class SpaceEditorLayoutComponent extends ComponentBase {
  readonly service = inject(SPACE_CONTEXT_SERVICE);
  readonly input = input.required<SpaceEditorLayout>();
  readonly cover = computed(() => {
    const target = this.service.dragSession()?.target();
    if (
      target &&
      target.type === 'layout' &&
      target.layout === this.input() &&
      !target.window
    ) {
      return 'center';
    }
    return undefined;
  });
  onResizeEndEvent(event: SplitterResizeEndEvent) {
    this.input().sizes.set(event.sizes as number[]);
  }

  isGroup(item: SpaceEditorItem) {
    return item instanceof SpaceEditorWindow;
  }

  onDragOver(event: DragEvent) {
    event.preventDefault();
    this.service.dragSession()?.target.set({
      type: 'layout',
      layout: this.service.layout,
      position: positionFromDrag(event),
    });
  }
}
