import {
  Component,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { EditorComponent } from 'ngx-monaco-editor-v2';
import { ContextMenu, ContextMenuModule } from 'primeng/contextmenu';

import { SPACE_CONTEXT_SERVICE } from '@/agents/spaces/web/service.js';
import { SpaceEditorTree } from '@/agents/spaces/web/tree/comp.js';
import { SpaceEditorNode } from '@/agents/spaces/web/tree/node.js';
import { ComponentBase } from '@/generals/web/components.js';

import { PresetSpaceService } from '../service.js';

@Component({
  templateUrl: `./comp.html`,
  standalone: true,
  imports: [
    SpaceEditorTree,
    SpaceEditorNode,
    ContextMenuModule,
    EditorComponent,
    FormsModule,
  ],
  providers: [
    PresetSpaceService,
    {
      provide: SPACE_CONTEXT_SERVICE,
      useExisting: PresetSpaceService,
    },
  ],
})
export class PresetEditor extends ComponentBase {
  readonly service = inject(PresetSpaceService);
  readonly menu = viewChild<ContextMenu>('contextmenu');
  readonly dragPreview = viewChild<ElementRef<HTMLElement>>('dragPreview');
  readonly dragPreviewText = signal('');

  constructor() {
    super();
    this.service._view = () => ({
      dragPreview: this.dragPreview,
      dragPreviewText: this.dragPreviewText,
      contextMenu: this.menu,
    });
  }

  editorOptions = { theme: 'vs-light', language: 'javascript' };
  code = 'function x() {\n  console.log("Hello world!");\n}';
}
