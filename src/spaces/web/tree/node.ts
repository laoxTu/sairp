import {
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  input,
  viewChild,
} from '@angular/core';
import { InputTextModule } from 'primeng/inputtext';

import { ComponentBase } from '@/generals/web/components.js';

import { SPACE_CONTEXT_SERVICE } from '../service.js';
import {
  instanceofSpaceTreeNode,
  SpacePosition,
  SpaceTreeMember,
  SpaceTreeNode,
} from '../views.js';

@Component({
  selector: 'space-tree-node',
  styleUrl: './node.css',
  templateUrl: './node.html',
  imports: [InputTextModule],
})
export class SpaceTreeNodeComponent extends ComponentBase {
  readonly service = inject(SPACE_CONTEXT_SERVICE);
  readonly input = input.required<SpaceTreeNode>();
  readonly nameInput = viewChild<ElementRef<HTMLInputElement>>('name');
  readonly isNaming = computed(() => this.service.nameNode() === this.input());
  readonly isCuting = computed(() => {
    const clipboard = this.service.clipSession();
    return clipboard?.isCut && clipboard.nodes.has(this.input());
  });
  readonly isDrop = computed(() => {
    const target = this.service.dragSession()?.target();
    const node = this.input();
    if (!target) return false;
    const { item, position } = target;

    // 拖放到树节点或文件夹
    if (instanceofSpaceTreeNode(item)) {
      const folder =
        item instanceof SpaceTreeMember || position !== null
          ? item.folder
          : item;
      return folder === node || node.path.startsWith(folder.path + '/');
    }

    return false;
  });
  readonly draggable = computed(() => this.service.nameNode() !== this.input());
  readonly cssClass = computed(() => {
    const node = this.input();
    if (this.service.nameNode() === node) return '';
    const arr: string[] = [];
    if (this.service.lastNode() === node) {
      arr.push('border');
    }

    if (this.isDrop()) {
      arr.push('drop');
    } else if (this.service.curNodes().has(node)) {
      if (this.service.area() === 'tree') arr.push('deep');
      else arr.push('light');
    }
    return arr.join(' ');
  });

  constructor() {
    super();
    effect(() => {
      const input = this.nameInput();
      if (input) {
        input.nativeElement.focus();
        input.nativeElement.select();
      }
    });
  }

  onInput(event: Event) {
    const input = event.target as HTMLInputElement;
    input.value = input.value.replace(/[^\p{Script=Han}a-zA-Z0-9_-]/gu, '');
  }

  onClick(event: MouseEvent) {
    void this.service.clickTree(event, this.input());
  }

  onContextMenu(event: PointerEvent) {
    void this.service.triggerMenu(event, this.input());
  }

  onDragStart(event: DragEvent) {
    void this.service.setDragSource(event, {
      type: 'tree',
      nodes: this.service.activeNodes(this.input()),
    });
  }

  onDragOver(event: DragEvent) {
    const p = 0.1;
    const element = event.currentTarget as HTMLElement;
    const rect = element.getBoundingClientRect();
    const ratio = (event.clientY - rect.top) / rect.height;
    const position: SpacePosition | null =
      ratio < p ? 'top' : ratio > 1 - p ? 'bottom' : null;
    void this.service.setDropTarget(event, this.input(), position);
  }

  onDragEnd(event: DragEvent) {
    void this.service.dragEnd();
  }

  onRename(name?: HTMLInputElement) {
    void this.service.handleRename(name?.value);
  }
}
