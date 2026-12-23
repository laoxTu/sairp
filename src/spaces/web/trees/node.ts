import {
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { MenuItem } from 'primeng/api';
import { InputTextModule } from 'primeng/inputtext';

import { ComponentBase } from '@/generals/web/components.js';

import { SPACE_CONTEXT_SERVICE, SpaceService } from '../service.js';

import { positionFromDrag, SpaceTreeFolder, SpaceTreeNode } from './types.js';

export function selectTreeNode(service: SpaceService, node: SpaceTreeNode) {
  service.session().tree.update((u) => ({
    current: node,
    name: false,
    actives: u.actives.has(node) ? u.actives : new Set([node]),
  }));
}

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
  readonly isNaming = computed(() => {
    const { name, current } = this.service.session().tree();
    return name && current === this.input();
  });
  readonly isCuting = computed(() => {
    const clipboard = this.service.session().clip();
    return clipboard?.isCut && clipboard.nodes.has(this.input());
  });
  readonly isDrop = computed(() => {
    const node = this.input();
    const target = this.service.session().drag()?.target();
    if (target?.type === 'tree') {
      const folder = this.service.getDropFolder(target);
      return (
        folder && (folder === node || node.path.startsWith(folder.path + '/'))
      );
    }
    return false;
  });
  readonly draggable = computed(() => !this.isNaming());
  readonly cssClass = computed(() => {
    const node = this.input();
    const { area, tree } = this.service.session();
    const { name, current, actives } = tree();
    if (name && current === node) return '';
    const arr: string[] = [];
    if (current === node) {
      arr.push('border');
    }

    if (this.isDrop()) {
      arr.push('drop');
    } else if (actives.has(node)) {
      if (area() === 'tree') arr.push('deep');
      else arr.push('light');
    }
    return arr.join(' ');
  });

  readonly range = (count: number) =>
    Array.from({ length: count }, (_, i) => i);

  icon() {
    return this.service.getTreeIcon(this.input());
  }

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

  async onClick(event: MouseEvent) {
    event.stopPropagation();
    const { area, tree } = this.service.session();
    area.set('tree');

    const { current: origin } = tree();
    const target = this.input();

    // 只有原来有选择节点才会进入跨选操作
    if (event.shiftKey && origin) {
      const nodes = this.service.visibleNodes();
      const start = nodes.indexOf(origin);
      const end = nodes.indexOf(target);

      if (start !== -1 && end !== -1) {
        tree.update((u) => ({
          ...u,
          name: false,
          actives: new Set(
            nodes.slice(Math.min(start, end), Math.max(start, end) + 1),
          ),
        }));
        return;
      }
    }

    if (event.ctrlKey || event.metaKey) {
      tree.update((u) => {
        const actives = new Set(u.actives);
        if (!actives.delete(target)) actives.add(target);

        return {
          name: false,
          current: target,
          actives: actives,
        };
      });
      return;
    }

    tree.set({
      name: false,
      current: target,
      actives: new Set([target]),
    });

    if (target instanceof SpaceTreeFolder) {
      target.expanded.update((u) => !u);
    } else await this.service.onTreeMembersOpen();
  }

  onContextMenu(event: PointerEvent) {
    selectTreeNode(this.service, this.input());
    const menuItems: MenuItem[] = [];
    this.service.generateTreeMenu(menuItems);
    this.service.elements?.().triggerMenu(event, menuItems);
  }

  onDragStart(event: DragEvent) {
    event.stopPropagation();
    const { tree, drag } = this.service.session();
    selectTreeNode(this.service, this.input());
    const items = [...tree().actives];
    if (!items.length) return;
    drag.set({
      source: {
        type: 'tree',
        nodes: items,
      },
      target: signal(null),
    });

    event.dataTransfer!.effectAllowed = 'move';
    const text = items.length > 1 ? `${items.length}` : items[0].name;
    this.service.elements?.().triggerDrag(event, text);
  }

  onDragOver(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.service
      .session()
      .drag()
      ?.target.set({
        type: 'tree',
        node: this.input(),
        position: positionFromDrag(event),
      });
  }

  async onRename(element?: HTMLInputElement) {
    const { tree } = this.service.session();
    const { current, name } = tree();
    if (!current || !name) return;
    // 白名单外一律剔除
    const value = element?.value.trim();
    if (!value) {
      if (!current.name) current.delete();
    } else if (current.name !== value) {
      const target =
        current instanceof SpaceTreeFolder
          ? current.folder.folders.get(value)
          : current.folder.members.get(value);
      if (target && target.state() !== 'delete') {
        await this.message.error(
          $localize`:@@warn-filename_duplicated:当前文件夹已有重名文件。`,
        );
      } else {
        const changes = {};
        current.copy(current.folder, value, true, changes);
        await this.service.onEditorValidateRetrace(changes);
      }
    }
    tree.update((u) => ({
      ...u,
      name: false,
    }));
  }
}
