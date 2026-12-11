import { InjectionToken, signal } from '@angular/core';
import { MenuItem } from 'primeng/api';

import { ServiceBase } from '@/generals/web/components.js';

import {
  instanceofSpaceTreeNode,
  Shortcut,
  sortByName,
  SpaceClipSession,
  SpaceDragSession,
  SpaceDragSource,
  SpaceDropItem,
  SpaceEditorItem,
  SpaceEditorLayout,
  SpaceEditorMember,
  SpaceEditorMemberDesc,
  SpaceEditorMemberView,
  SpaceEditorWindow,
  SpacePosition,
  SpaceTreeFolder,
  SpaceTreeMember,
  SpaceTreeNode,
} from './views.js';

export interface SpaceElements {
  triggerDrag: (event: DragEvent) => void;
  triggerMenu: (event: MouseEvent) => void;
}

export abstract class SpaceService extends ServiceBase {
  readonly clipSession = signal<SpaceClipSession | null>(null);
  readonly dragSession = signal<SpaceDragSession | null>(null);
  readonly layout = signal<SpaceEditorLayout>(new SpaceEditorLayout());

  // 当前重命名的路径
  readonly nameNode = signal<SpaceTreeNode | null>(null);
  // 当前激活
  readonly lastNode = signal<SpaceTreeNode | null>(null);
  // 当前激活的节点
  readonly curNodes = signal<Set<SpaceTreeNode>>(new Set());

  readonly root = signal<SpaceTreeFolder | null>(null);

  // 当前激活的窗口
  readonly window = signal<SpaceEditorWindow | null>(null);
  // 当前激活的区域，涉及到快捷键生效
  readonly area = signal<'tree' | 'editor'>('tree');

  elements!: () => SpaceElements;
  readonly shortcuts: Shortcut[] = [];
  menusItems: MenuItem[] = [];

  abstract getEditor(member: SpaceTreeMember): SpaceEditorMemberDesc;

  /**
   * 根据新节点判断应用节点
   * @param node 新节点（右键，拖拽）
   */
  activeNodes(node: SpaceTreeNode): SpaceTreeNode[] {
    this.lastNode.set(node);
    const nodes = this.curNodes();
    if (!nodes.has(node)) {
      this.curNodes.set(new Set([node]));
      return [node];
    }
    return [...nodes];
  }

  getTreeIcon(node: SpaceTreeNode) {
    if (node instanceof SpaceTreeFolder)
      return node.expanded()
        ? 'before:text-neutral-500 pi pi-chevron-down'
        : 'before:text-neutral-500 pi pi-chevron-right';

    return 'before:text-neutral-400 pi pi-file';
  }

  /**
   * 触发复制
   */
  async triggerCopy(move: boolean) {
    const nodes = this.curNodes();
    await navigator.clipboard.writeText(
      [...nodes].map((u) => u.path).join(' '),
    );
    this.clipSession.set({
      nodes,
      isCut: move,
    });
  }

  /**
   * 触发粘贴
   */
  async triggerPaste() {
    const clipboard = this.clipSession();
    if (!clipboard) return;
    const area = this.area();
    switch (area) {
      case 'tree':
        const node = this.lastNode();
        if (!node) return;
        const folder = node instanceof SpaceTreeMember ? node.folder : node;
        const { nodes, isCut } = clipboard;
        folder.expanded.set(true);
        await this.handleClip([...nodes], folder, isCut);
        return;
      case 'editor':
        // TODO 将路径粘贴到编辑器中
        return;
    }
  }

  /**
   * 处理移动或复制（拖拽或复制粘贴）
   */
  async handleClip(
    nodes: SpaceTreeNode[],
    folder: SpaceTreeFolder,
    move: boolean,
  ) {
    let hasSameName = false;
    for (const item of nodes) {
      if (item instanceof SpaceTreeFolder) {
        if (folder.path.startsWith(item.path + '/')) {
          await this.message.error($localize`不可以复制到内部文件夹！`);
          return;
        }
        hasSameName ||= folder !== item.folder && folder.folders.has(item.name);
      } else {
        hasSameName ||= folder !== item.folder && folder.members.has(item.name);
      }
    }
    if (hasSameName)
      if (!(await this.message.confirm($localize`是否覆盖所有同名文件？`))) {
        return;
      }
    for (const item of nodes) {
      item.copy(folder, item.name, move);
    }
    this.curNodes.set(new Set([folder]));
    this.lastNode.set(folder);
  }

  async handleRename(name?: string) {
    const node = this.nameNode();
    if (!node) return;
    // 白名单外一律剔除
    const value = name?.trim();
    if (!value) {
      if (!node.name) node.delete();
    } else if (node.name !== value) {
      const target =
        node instanceof SpaceTreeFolder
          ? node.folder.folders.get(value)
          : node.folder.members.get(value);
      if (target && target.state !== 'delete') {
        await this.message.error($localize`当前文件夹已有重名文件。`);
      } else {
        node.copy(node.folder, value, true);
      }
    }
    this.nameNode.set(null);
  }

  async triggerRename() {
    const node = this.lastNode();
    if (node) this.nameNode.set(node);
  }

  async triggerDelete() {
    if (await this.message.confirm($localize`确定要删除吗？`)) {
      for (const node of this.curNodes()) {
        node.delete();
      }
      this.curNodes.set(new Set());
      this.lastNode.set(null);
    }
  }

  async setDragSource(event: DragEvent, source: SpaceDragSource) {
    this.dragSession.set({
      source,
      target: signal(null),
    });

    event.dataTransfer!.effectAllowed = 'move';
    this.elements().triggerDrag(event);
  }

  async setDropTarget(
    event: DragEvent,
    item: SpaceDropItem | null,
    position: SpacePosition | null,
  ) {
    const session = this.dragSession();
    if (!session) return;
    event.preventDefault();
    event.stopPropagation();

    if (!item) {
      session.target.set(null);
      return;
    }

    session.target.set({
      item,
      position,
    });
  }

  dragLeave() {
    this.dragSession()?.target.set(null);
  }

  /**
   * 通用，所有元素结束拖拽时都清空上下文
   */
  dragEnd() {
    this.dragSession.set(null);
  }

  async dropItem(event: DragEvent) {
    const session = this.dragSession();
    if (!session) return;
    event.preventDefault();

    const source = session.source;
    const target = session.target();
    if (!target) return;
    const { item, position } = target;

    // 拖放到树节点或文件夹
    if (instanceofSpaceTreeNode(item)) {
      const folder =
        item instanceof SpaceTreeMember || position !== null
          ? item.folder
          : item;

      const [move, items] =
        source.type === 'tree'
          ? [true, source.nodes]
          : [false, [source.member.node]];
      await this.handleClip(items, folder, move);

      return;
    }

    // 拖放到编辑器窗口
    switch (source.type) {
      case 'tree':
        // TODO 节点拖拽到树
        break;

      case 'editor':
        // TODO 拖拽到窗口或标签
        break;
    }
  }

  async handleShortcut(event: KeyboardEvent) {
    const shortcuts = this.shortcuts.filter(
      (s) =>
        (event.ctrlKey === s.ctrl || event.metaKey === s.ctrl) &&
        event.altKey === s.alt &&
        event.shiftKey === s.shift &&
        event.key === s.key,
    );

    if (shortcuts.length) await shortcuts[0].invoke();
  }

  triggerMenu(event: any, target: SpaceTreeNode | SpaceEditorMember | null) {
    if (instanceofSpaceTreeNode(target)) {
      this.menusItems = this.generateTreeMenu(target);
    } else if (target instanceof SpaceEditorMember) {
      this.menusItems = this.generateTabMenu(target);
    } else return;
    this.elements().triggerMenu(event);
  }

  generateTreeMenu(node: SpaceTreeNode): MenuItem[] {
    this.lastNode.set(node);
    this.activeNodes(node);

    const res: MenuItem[] = [];

    if (node instanceof SpaceTreeFolder) {
      res.push(
        {
          label: $localize`新目录`,
          command: () => {
            const target = node.createFolder('');
            node.expanded.set(true);
            this.nameNode.set(target);
          },
        },
        {
          label: $localize`粘贴`,
          shortcut: '⌘+V',
          disabled: !this.clipSession(),
          command: () => this.triggerPaste(),
        },
      );
    }

    if (node.folder) {
      res.push(
        {
          label: $localize`复制`,
          shortcut: '⌘+C',
          command: () => this.triggerCopy(false),
        },
        {
          label: $localize`剪切`,
          shortcut: '⌘+X',
          command: () => this.triggerCopy(true),
        },
        {
          label: $localize`重命名`,
          shortcut: 'F2',
          command: () => this.triggerRename(),
        },
        {
          label: $localize`删除`,
          shortcut: '⇧+Delete',
          command: () => this.triggerDelete(),
        },
      );
    }

    return res;
  }

  generateTabMenu(node: SpaceEditorMember): MenuItem[] {
    const res: MenuItem[] = [];
    // TODO
    return res;
  }

  /**
   * 获取所有可见节点
   */
  visibleNodes() {
    const root = this.root();
    const result: SpaceTreeNode[] = [];
    if (!root) return result;
    traverse(root);
    return result;

    function traverse(node: SpaceTreeFolder) {
      if (node.state === 'delete') return;
      result.push(node);
      if (!node.expanded()) return;

      // 子文件夹
      [...node.folders.values()]
        .filter((u) => u.state !== 'delete')
        .sort(sortByName)
        .forEach((u) => traverse(u));

      // 文件
      [...node.members.values()]
        .filter((u) => u.state !== 'delete')
        .sort(sortByName)
        .forEach((u) => result.push(u));
    }
  }

  /**
   * 点击节点
   */
  async clickTree(event: MouseEvent, target: SpaceTreeNode | null) {
    if (!target) return;
    this.area.set('tree');

    const origin = this.lastNode();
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
        this.curNodes.set(new Set(range));
        return;
      }
    }

    this.lastNode.set(target);

    if (event.ctrlKey || event.metaKey) {
      this.curNodes.update((u) => {
        const next = new Set(u);
        if (!next.delete(target)) next.add(target);
        return next;
      });
      return;
    }

    if (target instanceof SpaceTreeFolder) target.expanded.update((u) => !u);
    else await this.openTreeMember(target);
  }

  async openTreeMember(target: SpaceTreeMember) {
    this.lastNode.set(target);
    this.curNodes.set(new Set([target]));
    const layout = this.layout();
    let window = this.window();
    if (!window) {
      const editor = this.getEditor(target);
      const member = await SpaceEditorMember.create(target, editor);
      window = new SpaceEditorWindow(member);
      layout.items.update((u) => [...u, window!]);
    }
    await this.createMember(window, target);
  }

  async deleteWindow(window: SpaceEditorWindow) {
    for (const member of window.members()) {
      member.dispose();
    }
    await this.deleteLayout(window);
    if (this.window() === window) await this.selectWindow();
  }

  protected async selectWindow() {
    const layouts = [this.layout()];
    for (let i = 0; i < layouts.length; i++) {
      const layout = layouts[i];
      for (const item of layout.items()) {
        if (item instanceof SpaceEditorWindow) {
          this.window.set(item);
          return;
        }
        layouts.push(item);
      }
    }
    this.window.set(null);
  }

  async deleteMember(window: SpaceEditorWindow, member: SpaceEditorMember) {
    member.dispose();
    window.members.update((u) => u.filter((v) => v !== member));
    if (!window.members().length) {
      await this.deleteLayout(window);
    } else if (window.member === member) {
      window.member = window.members()[0];
    }
    if (this.window() === window) await this.selectWindow();
  }

  async createMember(window: SpaceEditorWindow, node: SpaceTreeMember) {
    this.window.set(window);
    const members = window.members();
    let member = members.find((u) => u.node === node);
    if (!member) {
      const editor = this.getEditor(node);
      member = await SpaceEditorMember.create(node, editor);
      window.members.set([...members, member]);
    }
    window.member = member;
  }

  /**
   * 点击编辑器时触发
   * 根据点击位置，聚焦不同的内容
   */
  clickEditor(
    event: MouseEvent,
    window: SpaceEditorWindow,
    member?: SpaceEditorMember,
    view?: SpaceEditorMemberView | null,
  ) {
    event.stopPropagation();
    this.area.set('editor');
    this.window.set(window);
    if (!member) return;
    window.member = member;
    if (view === undefined) return;
    member.view.set(view);
    window.binding();
  }

  /**
   * 递归删除无效的父级，起始必须是一个{@link SpaceEditorWindow}
   */
  protected async deleteLayout(item: SpaceEditorItem) {
    const layout = item.layout();
    if (!layout) return;
    layout.items.update((u) => u.filter((v) => v !== item));
    if (!layout.items().length) {
      await this.deleteLayout(layout);
    }
  }
}

export const SPACE_CONTEXT_SERVICE = new InjectionToken<SpaceService>(
  'SPACE_CONTEXT_SERVICE',
);
