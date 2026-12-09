import {
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  input,
  output,
  viewChild,
} from '@angular/core';
import { InputTextModule } from 'primeng/inputtext';

import { ComponentBase } from '@/generals/web/components.js';

import { SPACE_CONTEXT_SERVICE } from '../service.js';
import { SpaceFolder, SpaceNode } from '../views.js';

@Component({
  selector: 'tree-node',
  template: `@let item = node();
    <div
      class="rounded border border-transparent flex hover:bg-gray-200"
      [draggable]="context.nameNode() !== item"
      [style.padding-left.px]="item.level * 16"
      [class.bg-slate-100]="context.curNodes().has(item)"
      [class.border-blue-400!]="
        context.lastNode() === item && context.nameNode() !== item
      "
      [class.bg-blue-100]="isDrop()"
      (dragstart)="service.dragStart($event, item)"
      (dragend)="service.dragEnd($event, item)"
      (dragover)="service.dragOver($event, item)"
      (drop)="service.drop($event)"
      (click)="service.clickNode($event, item)"
      (contextmenu)="service.onContextMenu($event, item)"
    >
      <i
        class="m-auto w-5 before:text-sm before:text-center"
        [class]="icon()"
      ></i>
      @if (isNaming()) {
        <input
          #name
          pInputText
          autofocus
          fluid
          class="h-5! rounded! text-sm! leading-5! px-0.5! border-blue-400!"
          [defaultValue]="item.name"
          (input)="onInput($event)"
          (keydown.enter)="service.rename(name.value)"
          (keydown.escape)="service.rename()"
          (blur)="service.rename(name.value)"
          (click)="$event.stopPropagation()"
          (contextmenu)="$event.stopPropagation()"
          (dragstart)="$event.stopPropagation()"
        />
      } @else {
        <span
          class="flex-1 h-5 text-sm leading-5 px-0.5 border-xl border-transparent"
          [class.text-neutral-400]="isCuting()"
          >{{ item.name }}</span
        >
      }
    </div> `,
  imports: [InputTextModule],
})
export class SpaceEditorNode extends ComponentBase {
  readonly service = inject(SPACE_CONTEXT_SERVICE);
  readonly node = input.required<SpaceNode>();
  readonly contextmenu = output<MouseEvent>();
  readonly nameInput = viewChild<ElementRef<HTMLInputElement>>('name');
  readonly icon = computed(() => {
    const item = this.node();
    if (item instanceof SpaceFolder)
      return item.expanded()
        ? 'before:text-neutral-500 pi pi-chevron-down'
        : 'before:text-neutral-500 pi pi-chevron-right';

    return item.content?.icon ?? 'before:text-neutral-400 pi pi-file';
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

  onInput(event: Event) {
    const input = event.target as HTMLInputElement;
    const value = input.value.replace(/[^\p{Script=Han}a-zA-Z0-9_-]/gu, '');
    input.value = value;
  }
}
