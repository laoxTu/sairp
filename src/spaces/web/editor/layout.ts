import { Component, input } from '@angular/core';
import { SplitterModule, SplitterResizeEndEvent } from 'primeng/splitter';

import { ComponentBase } from '@/generals/web/components.js';
import {
  SpaceEditorItem,
  SpaceEditorLayout,
  SpaceEditorWindow,
} from '@/spaces/web/types.js';

import { SpaceEditorWindowComponent } from './window.js';

@Component({
  selector: 'space-editor-layout',
  templateUrl: `./layout.html`,
  styles: `
    :host {
      display: contents;
    }
  `,
  imports: [SplitterModule, SpaceEditorWindowComponent],
})
export class SpaceEditorLayoutComponent extends ComponentBase {
  readonly input = input.required<SpaceEditorLayout>();

  onResizeEndEvent(event: SplitterResizeEndEvent) {
    this.input().sizes.set(event.sizes as number[]);
  }

  isGroup(item: SpaceEditorItem) {
    return item instanceof SpaceEditorWindow;
  }
}
