import { InjectionToken, signal } from '@angular/core';
import { MenuItem } from 'primeng/api';

import { ServiceBase } from '@/generals/web/components.js';
import { defaultEditor } from '@/spaces/web/editors/default.js';

import {
  ItemTypeDescriptor,
  Shortcut,
  sortByName,
  SpaceClipSession,
  SpaceDragSession,
  SpaceDropItem,
  SpaceEditorLayout,
  SpaceEditorMember,
  SpaceEditorSession,
  SpaceEditorWindow,
  SpaceTreeFolder,
  SpaceTreeMember,
  SpaceTreeNode,
  SpaceTreeSession,
} from './types.js';

export interface SpaceElements {
  triggerDrag: (event: DragEvent, text: string) => void;
  triggerMenu: (event: MouseEvent, menuItems: MenuItem[]) => void;
}

export abstract class SpaceService extends ServiceBase {
  private _idCache = 1;
  elements?: () => SpaceElements;
  readonly shortcuts: Shortcut[] = [];
  readonly descriptors = new Map<string, ItemTypeDescriptor>();
  readonly clipSession = signal<SpaceClipSession | null>(null);
  readonly dragSession = signal<SpaceDragSession | null>(null);
  readonly layout = signal<SpaceEditorLayout>(new SpaceEditorLayout());
  readonly folder = signal<SpaceTreeFolder | null>(null);
  // 当前激活的区域，涉及到快捷键生效
  readonly area = signal<'tree' | 'editor'>('tree');

  protected constructor() {
    super();
    this.generateShortcut(this.shortcuts);
    this.generateDescriptors(this.descriptors);
  }

  // 树状态
  readonly treeSession = signal<SpaceTreeSession>({
    actives: new Set(),
    current: null,
    name: false,
  });

  /**
   * 触发复制
   */
  async onTreeNodeCopy(move: boolean) {
    const { actives } = this.treeSession();
    await navigator.clipboard.writeText(
      [...actives].map((u) => u.path).join(' '),
    );
    this.clipSession.set({
      nodes: actives,
      isCut: move,
    });
  }

  /**
   * 触发粘贴
   * 不包含拖动，只有右键菜单以及快捷键
   */
  async onTreeNodePaste() {
    const { current: node } = this.treeSession();
    const clipSession = this.clipSession();
    if (!node || !clipSession) return;
    const folder = node instanceof SpaceTreeMember ? node.folder : node;
    const { nodes, isCut } = clipSession;
    folder.expanded.set(true);
    await this.onTreeClipApply(folder, [...nodes], isCut);
    this.clipSession.set(null);
  }

  async onTreeNodeDelete() {
    if (await this.message.confirm($localize`确定要删除吗？`)) {
      for (const node of this.treeSession().actives) {
        node.delete();
      }
      this.treeSession.set({
        actives: new Set(),
        current: null,
        name: false,
      });
      this.layout().validate();
    }
  }

  /**
   * 处理移动或复制（拖拽或复制粘贴）
   */
  async onTreeClipApply(
    folder: SpaceTreeFolder,
    nodes: SpaceTreeNode[],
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
    this.treeSession.set({
      current: folder,
      name: false,
      actives: new Set([folder]),
    });
  }

  async onTreeNodeRename() {
    this.treeSession.update((u) => ({
      ...u,
      name: true,
    }));
  }

  async onTreeMembersOpen() {
    const { actives } = this.treeSession();
    const { window } = this.editorSession();
    const members = await Promise.all(
      [...actives]
        .filter((u) => u instanceof SpaceTreeMember)
        .map((u) => this.createEditorMember(u)),
    );
    if (!window) {
      const window = this.createWindow(members);
      this.layout().insert(window, 0);
      this.editorSession.set({ window });
    } else {
      window.insert(members);
    }
  }

  async createTreeMember(type: string) {
    const { current } = this.treeSession();
    if (!current) return;
    const folder =
      current instanceof SpaceTreeFolder ? current : current.folder;
    const descriptor = this.getDescriptor(type);
    const member = folder.createMember('', async () => ({
      descriptor: { type, fields: new Set() },
      content: structuredClone(descriptor.default),
    }));
    this.treeSession.set({
      name: true,
      current: member,
      actives: new Set([member]),
    });
    folder.expanded.set(true);
  }

  async createEditorMember(target: SpaceTreeMember) {
    const item = await target.value;
    const editor = this.getDescriptor(item.descriptor.type);
    return await SpaceEditorMember.create(target, editor);
  }

  generateTreeMenu(items: MenuItem[]) {
    const { current } = this.treeSession();
    if (current instanceof SpaceTreeFolder) {
      items.push(
        {
          label: $localize`新文件`,
          items: Object.entries(this.descriptors).map(
            ([k, v]: [string, ItemTypeDescriptor]) => ({
              label: v.name,
              command: () => this.createTreeMember(k),
            }),
          ),
        },
        {
          label: $localize`新目录`,
          command: () => {
            const target = current.createFolder('');
            current.expanded.set(true);
            this.treeSession.set({
              name: true,
              current: target,
              actives: new Set([target]),
            });
          },
        },
        {
          label: $localize`粘贴`,
          shortcut: '⌘+V',
          disabled: !this.clipSession(),
          command: () => this.onTreeNodePaste(),
        },
      );
    }

    if (current?.folder) {
      items.push(
        {
          label: $localize`复制`,
          shortcut: '⌘+C',
          command: () => this.onTreeNodeCopy(false),
        },
        {
          label: $localize`剪切`,
          shortcut: '⌘+X',
          command: () => this.onTreeNodeCopy(true),
        },
        {
          label: $localize`重命名`,
          shortcut: 'F2',
          command: () => this.onTreeNodeRename(),
        },
        {
          label: $localize`删除`,
          shortcut: '⇧+Delete',
          command: () => this.onTreeNodeDelete(),
        },
      );
    }
  }

  // 编辑器状态
  readonly editorSession = signal<SpaceEditorSession>({
    window: null,
  });
  generateTabMenu(
    items: MenuItem[],
    window: SpaceEditorWindow,
    node: SpaceEditorMember,
  ) {
    const members = window.members;
    const index = members.indexOf(node);
    items.push(
      {
        label: $localize`关闭标签`,
        command: () => {
          window.delete([node]);
          this.refreshWindow();
        },
      },
      {
        label: $localize`关闭其它标签`,
        command: () => {
          window.delete(members.filter((u) => u !== node));
          this.refreshWindow();
        },
      },
      {
        label: $localize`关闭所有标签`,
        command: () => {
          window.layout?.delete(window);
          this.refreshWindow();
        },
      },
      {
        label: $localize`关闭左侧标签`,
        command: () => {
          window.delete(members.slice(0, index));
          this.refreshWindow();
        },
      },
      {
        label: $localize`关闭右侧标签`,
        command: () => {
          window.delete(members.slice(index + 1));
          this.refreshWindow();
        },
      },
    );
  }

  createWindow(members: SpaceEditorMember[]) {
    return new SpaceEditorWindow(this._idCache++, members);
  }

  /**
   * 更新window激活状态，排除已经消失的window
   */
  refreshWindow() {
    const { window } = this.editorSession();
    if (window?.layout) return;
    this.editorSession.set({
      window: this.layout().firstWindow(),
    });
  }

  generateDescriptors(descriptors: Map<string, ItemTypeDescriptor>) {
    descriptors.set('default', defaultEditor);
  }
  generateShortcut(shortcuts: Shortcut[]) {
    shortcuts.push(
      {
        shift: false,
        ctrl: true,
        alt: false,
        key: 'c',
        invoke: async () => {
          if (this.area() === 'tree') {
            await this.onTreeNodeCopy(false);
            return true;
          }
          return false;
        },
      },
      {
        shift: false,
        ctrl: true,
        alt: false,
        key: 'x',
        invoke: async () => {
          if (this.area() === 'tree') {
            await this.onTreeNodeCopy(true);
            return true;
          }
          return false;
        },
      },
      {
        shift: false,
        ctrl: true,
        alt: false,
        key: 'v',
        invoke: async () => {
          if (this.area() === 'tree') {
            await this.onTreeNodePaste();
            return true;
          }
          return false;
        },
      },
      {
        shift: false,
        ctrl: false,
        alt: false,
        key: 'f2',
        invoke: async () => {
          if (this.area() === 'tree') {
            await this.onTreeNodeRename();
            return true;
          }
          return false;
        },
      },
      {
        shift: true,
        ctrl: false,
        alt: false,
        key: 'delete',
        invoke: async () => {
          if (this.area() === 'tree') {
            await this.onTreeNodeDelete();
            return true;
          }
          return false;
        },
      },
    );
  }

  getDescriptor(type: string) {
    const editor = this.descriptors.get(type);
    if (!editor) {
      throw new Error($localize`未能找到相应类型目标${type}`);
    }
    return editor;
  }
  getTreeIcon(node: SpaceTreeNode) {
    if (node instanceof SpaceTreeFolder)
      return node.expanded()
        ? 'before:text-neutral-500 pi pi-chevron-down'
        : 'before:text-neutral-500 pi pi-chevron-right';

    return 'before:text-neutral-400 pi pi-file';
  }

  setDropTarget(event: DragEvent, target: SpaceDropItem | null) {
    const session = this.dragSession();
    if (!session) return;
    event.preventDefault();
    event.stopPropagation();
    if (target) {
      const element = event.currentTarget as HTMLElement;
      const rect = element.getBoundingClientRect();
      session.target.set({
        ...target,
        position: {
          x: (event.clientX - rect.left) / rect.width,
          y: (event.clientY - rect.top) / rect.height,
        },
      });
    } else {
      session.target.set(null);
    }
  }

  /**
   * 获取所有可见节点
   */
  visibleNodes() {
    const root = this.folder();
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
}

export const SPACE_CONTEXT_SERVICE = new InjectionToken<SpaceService>(
  'SPACE_CONTEXT_SERVICE',
);
