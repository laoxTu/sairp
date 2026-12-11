import {
  Component,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { ContextMenu, ContextMenuModule } from 'primeng/contextmenu';

import { ComponentBase } from '@/generals/web/components.js';

import { SpaceEditorLayoutComponent } from './editor/layout.js';
import { SPACE_CONTEXT_SERVICE } from './service.js';
import { SpaceTreeFolderComponent } from './tree/folder.js';

@Component({
  selector: 'space',
  templateUrl: `./comp.html`,
  imports: [
    SpaceTreeFolderComponent,
    SpaceEditorLayoutComponent,
    ContextMenuModule,
  ],
})
export class SpaceComponent extends ComponentBase {
  readonly service = inject(SPACE_CONTEXT_SERVICE);

  readonly contextMenu = viewChild<ContextMenu>('contextmenu');
  readonly dragPreview = viewChild<ElementRef<HTMLElement>>('dragPreview');
  readonly dragPreviewText = signal('');

  constructor() {
    super();
    this.service.elements = () => ({
      triggerDrag: (event: DragEvent) => {
        const nodes = [...this.service.curNodes()];
        if (!event.dataTransfer || !nodes.length) return;
        this.dragPreviewText.set(
          nodes.length === 1 ? nodes[0].name : `${nodes.length}`,
        );
        const element = this.dragPreview()?.nativeElement;
        if (element) {
          event.dataTransfer!.setDragImage(element, 0, 0);
        }
        this.dragPreviewText.set('');
      },
      triggerMenu: (event: MouseEvent) => {
        this.contextMenu()?.show(event);
      },
    });
  }

  onKeyDown(event: KeyboardEvent) {
    void this.service.handleShortcut(event);
  }

  onDragLeave(event: DragEvent) {
    this.service.dragLeave();
  }

  onDragEnd(event: DragEvent) {
    this.service.dragEnd();
  }

  onDrop(event: DragEvent) {
    void this.service.dropItem(event);
  }

  onRootDragOver(event: DragEvent) {
    void this.service.setDropTarget(event, this.service.root(), null);
  }

  onRootClick(event: MouseEvent) {
    void this.service.clickTree(event, this.service.root());
  }

  onRootContextMenu(event: PointerEvent) {
    this.service.triggerMenu(event, this.service.root());
  }
}
