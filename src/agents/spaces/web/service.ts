import {
  ElementRef,
  InjectionToken,
  Signal,
  WritableSignal,
} from '@angular/core';
import { MenuItem } from 'primeng/api';
import { ContextMenu } from 'primeng/contextmenu';

import { ServiceBase } from '@/generals/web/components.js';

import {
  sortByName,
  SpaceContext,
  SpaceFolder,
  SpaceItem,
  SpaceNode,
} from './views.js';

export interface SpaceView {
  dragPreview: Signal<ElementRef<HTMLElement> | undefined>;
  dragPreviewText: WritableSignal<string>;
  contextMenu: Signal<ContextMenu | undefined>;
}

export abstract class SpaceService extends ServiceBase {
  abstract get context(): SpaceContext;
  abstract get view(): SpaceView;

  async move(nodes: SpaceNode[], folder: SpaceFolder, copy = false) {
    let hasConflict = false;
    for (const item of nodes) {
      if (item instanceof SpaceFolder) {
        if (item === folder) return;
        if (folder.path.startsWith(item.path + '/')) {
          await this.message.error($localize`不可以复制到内部文件夹！`);
          return;
        }
      }
      hasConflict ||= this.context.hasConflict(folder, item);
    }
    if (
      hasConflict &&
      !(await this.message.confirm($localize`是否覆盖所有同名文件？`))
    )
      return;

    for (const item of nodes) {
      if (copy) this.context.copy(item, folder, item.name);
      else this.context.move(item, folder, item.name);
    }
    this.context.curNodes.set(new Set());
    this.context.lastNode.set(null);
  }

  async rename(name?: string) {
    const node = this.context.nameNode();
    if (!node) return;
    // 白名单外一律剔除
    const value = name?.trim();
    if (!value) {
      if (!node.name) this.context.delete(node);
    } else {
      this.context.move(node, node.folder, value);
    }
    this.context.nameNode.set(null);
  }

  editname() {
    this.context.nameNode.set(this.context.lastNode());
  }

  async delete() {
    if (await this.message.confirm($localize`确定要删除吗？`)) {
      for (const node of this.context.curNodes()) {
        this.context.delete(node);
      }
      this.context.curNodes.set(new Set());
      this.context.lastNode.set(null);
    }
  }

  menu(node: SpaceNode): MenuItem[] {
    const context = this.context;
    this.context.lastNode.set(node);
    if (!this.context.curNodes().has(node)) {
      this.context.curNodes.set(new Set([node]));
    }
    const res: MenuItem[] = [
      {
        label: $localize`新目录`,
        command: () => {
          const folder = node instanceof SpaceItem ? node.folder : node;
          const target = context.createFolder(folder, '');
          folder.expanded.set(true);
          this.context.nameNode.set(target);
        },
      },
      {
        label: $localize`粘贴`,
        shortcut: '⌘+V',
        get disabled() {
          return !context.clipboard();
        },
        command: () => this.paste(),
      },
    ];

    if (node.folder) {
      res.push(
        {
          label: $localize`复制`,
          shortcut: '⌘+C',
          command: () => this.copy(),
        },
        {
          label: $localize`剪切`,
          shortcut: '⌘+X',
          command: () => this.cut(),
        },
        {
          label: $localize`重命名`,
          shortcut: 'F2',
          command: () => this.editname(),
        },
        {
          label: $localize`删除`,
          shortcut: '⇧+Delete',
          command: () => this.delete(),
        },
      );
    }

    return res;
  }

  copy() {
    this.context.clipboard.set({
      nodes: this.context.curNodes(),
      iscut: false,
    });
  }

  cut() {
    this.context.clipboard.set({
      nodes: this.context.curNodes(),
      iscut: true,
    });
  }

  async paste() {
    const clipboard = this.context.clipboard();
    const select = this.context.lastNode();
    if (!clipboard || !select) return;
    const folder = select instanceof SpaceItem ? select.folder : select;
    const { nodes, iscut } = clipboard;
    folder.expanded.set(true);
    await this.move([...nodes], folder, !iscut);
  }

  /**
   * 获取所有可见节点
   */
  visibleNodes() {
    const result: SpaceNode[] = [];

    const traverse = (node: SpaceFolder) => {
      if (node.hide) return;
      result.push(node);
      if (!node.expanded()) return;

      // 子文件夹
      [...node.nodes.values()]
        .filter((u) => !u.hide)
        .sort(sortByName)
        .forEach((u) => traverse(u));

      // 文件
      [...node.items.values()]
        .filter((u) => u.state !== 'delete')
        .sort(sortByName)
        .forEach((u) => result.push(u));
    };

    traverse(this.context.root);

    return result;
  }

  /**
   * 根据新节点判断应用节点
   * @param node 新节点（右键，拖拽）
   */
  activeNodes(node: SpaceNode | null): SpaceNode[] {
    const nodes = this.context.curNodes();
    return !node || nodes.has(node) ? [...nodes.values()] : [node];
  }

  /**
   * 点击节点
   */
  clickNode(event: MouseEvent, target: SpaceNode) {
    const origin = this.context.lastNode();

    // 只有原来有选择节点才会进入跨选操作
    if (event.shiftKey && origin) {
      const nodes = this.visibleNodes();
      const start = nodes.indexOf(origin);
      const end = nodes.indexOf(target);

      if (start !== -1 && end !== -1) {
        const range = nodes.slice(
          Math.min(start, end),
          Math.max(start, end) + 1,
        );
        this.context.curNodes.set(new Set(range));
        return;
      }
    }

    this.context.lastNode.set(target);

    if (event.ctrlKey || event.metaKey) {
      this.context.curNodes.update((u) => {
        const next = new Set(u);
        if (!next.delete(target)) next.add(target);
        return next;
      });
      return;
    }

    this.context.curNodes.set(new Set([target]));

    if (target instanceof SpaceFolder) target.expanded.update((u) => !u);
  }

  menusItems: MenuItem[] = [];
  onContextMenu(event: any, node: SpaceNode) {
    const menu = this.view.contextMenu();
    if (!menu) return;
    this.menusItems = this.menu(node);
    menu.show(event);
  }

  /**
   * 开始拖动节点
   */
  dragStart(event: DragEvent, node: SpaceNode) {
    const nodes = this.activeNodes(node);
    this.context.dragNodes.set(nodes);

    event.dataTransfer!.effectAllowed = 'move';

    this.view.dragPreviewText.set(
      nodes.length === 1 ? nodes[0].name : `${nodes.length}`,
    );
    const element = this.view.dragPreview()?.nativeElement;
    if (element) {
      event.dataTransfer!.setDragImage(element, 0, 0);
    }
  }

  dragOver(event: DragEvent, node: SpaceNode) {
    event.preventDefault();
    event.stopPropagation();
    if (node instanceof SpaceItem) {
      this.context.dropFolder.set(node.folder);
      return;
    }

    const element = event.currentTarget as HTMLElement;
    const rect = element.getBoundingClientRect();
    const ratio = (event.clientY - rect.top) / rect.height;

    const folder: SpaceFolder =
      ratio >= 0.1 && ratio <= 0.9 ? node : node.folder;

    this.context.dropFolder.set(folder);
  }

  dragLeave(event: DragEvent) {
    this.context.dropFolder.set(null);
  }

  dragEnd(event: DragEvent, node: SpaceNode) {
    this.context.dragNodes.set(null);
    this.context.dropFolder.set(null);
  }

  drop(event: DragEvent) {
    event.preventDefault();

    const source = this.context.dragNodes()?.reverse();
    const target = this.context.dropFolder();
    if (source && target) this.move(source, target);

    this.context.dropFolder.set(null);
  }
}

export const SPACE_CONTEXT_SERVICE = new InjectionToken<SpaceService>(
  'SPACE_CONTEXT_SERVICE',
);
