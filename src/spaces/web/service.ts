import { InjectionToken, signal } from '@angular/core';
import { MenuItem } from 'primeng/api';
import { v7 } from 'uuid';

import { ServiceBase } from '@/generals/web/components.js';
import { defaultEditor } from '@/spaces/web/editors/default.js';

import {
  ItemDescriptor,
  Shortcut,
  sortByName,
  SpaceClipSession,
  SpaceDragSession,
  SpaceEditorLayout,
  SpaceEditorMember,
  SpaceEditorSession,
  SpaceEditorWindow,
  SpaceItem,
  SpaceTreeFolder,
  SpaceTreeMember,
  SpaceTreeNode,
  SpaceTreeSession,
  TreeDropTarget,
  treeItemPosition,
} from './types.js';

export interface SpaceElements {
  triggerDrag: (event: DragEvent, text: string) => void;
  triggerMenu: (event: any, menuItems: MenuItem[]) => void;
}

export class SpaceSession {
  readonly layout = new SpaceEditorLayout('horizontal');
  readonly folder = new SpaceTreeFolder('', undefined!);
  readonly clip = signal<SpaceClipSession | null>(null);
  readonly drag = signal<SpaceDragSession | null>(null);
  // 当前激活的区域，涉及到快捷键生效
  readonly area = signal<'tree' | 'editor'>('tree');
  // 树状态
  readonly tree = signal<SpaceTreeSession>({
    actives: new Set(),
    current: null,
    name: false,
  });
  // 编辑器状态
  readonly editor = signal<SpaceEditorSession>({
    window: null,
  });
  constructor(public readonly id: string) {}
}

export abstract class SpaceService extends ServiceBase {
  elements?: () => SpaceElements;
  readonly shortcuts: Shortcut[] = [];
  readonly descriptors = new Map<string, ItemDescriptor>();
  readonly session = signal(new SpaceSession(v7()));
  generateTabMenu(
    items: MenuItem[],
    window: SpaceEditorWindow,
    member: SpaceEditorMember,
  ) {
    const members = window.members();
    const index = members.indexOf(member);
    items.push(
      {
        label: $localize`:@@close-tag:关闭标签`,
        command: () => {
          window.delete((u) => u === member);
          this.refreshWindow();
        },
      },
      {
        label: $localize`:@@close-tag_other:关闭其它标签`,
        command: () => {
          window.delete((u) => u !== member);
          this.refreshWindow();
        },
      },
      {
        label: $localize`:@@close-tag_all:关闭所有标签`,
        command: () => {
          window.delete(() => true);
          this.refreshWindow();
        },
      },
      {
        label: $localize`:@@close-tag_left:关闭左侧标签`,
        command: () => {
          window.delete((_, i) => i < index);
          this.refreshWindow();
        },
      },
      {
        label: $localize`:@@close-tag_right:关闭右侧标签`,
        command: () => {
          window.delete((_, i) => i > index);
          this.refreshWindow();
        },
      },
    );
  }
  protected constructor() {
    super();
    this.generateShortcut(this.shortcuts);
    this.generateDescriptors(this.descriptors);
  }

  /**
   * 触发复制
   */
  async copyTreeNode(move: boolean) {
    const { folder, tree, clip } = this.session();
    const { actives, current } = tree();
    if (current === folder) return;
    await navigator.clipboard.writeText(
      [...actives].map((u) => u.path).join(' '),
    );
    clip.set({
      nodes: actives,
      isCut: move,
    });
  }

  /**
   * 触发粘贴
   * 不包含拖动，只有右键菜单以及快捷键
   */
  async pasteTreeNode() {
    const { tree, clip } = this.session();
    const { current: node } = tree();
    const clipSession = clip();
    if (!node || !clipSession) return;
    const folder = node instanceof SpaceTreeMember ? node.folder : node;
    const { nodes, isCut } = clipSession;
    folder.expanded.set(true);
    await this.applyTreeClip(folder, [...nodes], isCut);
    clip.set(null);
  }

  async deleteTreeNode() {
    const { tree } = this.session();
    if (
      await this.message.confirm(
        $localize`:@@info-delete_confirm:确定要删除${$localize`:@@target:目标`}:item:吗？`,
      )
    ) {
      for (const node of tree().actives) {
        node.delete();
      }
      tree.set({
        actives: new Set(),
        current: null,
        name: false,
      });
      this.onEditorValidateDeletion();
    }
  }

  /**
   * 处理移动或复制（拖拽或复制粘贴）
   */
  async applyTreeClip(
    folder: SpaceTreeFolder,
    nodes: SpaceTreeNode[],
    move: boolean,
  ) {
    console.debug(`copy`, folder, nodes, move);
    const { tree } = this.session();
    let hasSameName = false;
    for (const item of nodes) {
      if (item instanceof SpaceTreeFolder) {
        if (folder.path.startsWith(item.path + '/')) {
          await this.message.error(
            $localize`:@@warn-space-copy_target_invalid:不可以复制到内部文件夹！`,
          );
          return;
        }
        hasSameName ||= folder !== item.folder && folder.folders.has(item.name);
      } else {
        hasSameName ||= folder !== item.folder && folder.members.has(item.name);
      }
    }
    if (hasSameName)
      if (
        !(await this.message.confirm(
          $localize`:@@info-cover_file_confirm:是否覆盖所有同名文件？`,
        ))
      ) {
        return;
      }
    const dict: Record<string, SpaceTreeMember> = {};
    for (const item of nodes) {
      item.copy(folder, item.name, move, dict);
    }
    tree.set({
      current: folder,
      name: false,
      actives: new Set([folder]),
    });
    if (move) {
      await this.onEditorValidateRetrace(dict);
    }
  }

  async onTreeNodeRename() {
    this.session().tree.update((u) => ({
      ...u,
      name: true,
    }));
  }

  async renameTreeNode(current: SpaceTreeNode, value?: string) {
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
        await this.onEditorValidateRetrace(changes);
      }
    }
  }

  createTreeFolder() {
    const { tree } = this.session();
    const { current } = tree();
    if (!(current instanceof SpaceTreeFolder)) return;
    const target = current.createFolder('');
    current.expanded.set(true);
    tree.set({
      name: true,
      current: target,
      actives: new Set([target]),
    });
  }

  async openTreeMembers() {
    const { tree, editor, layout } = this.session();
    const { actives } = tree();
    const { window } = editor();
    const members = await Promise.all(
      [...actives]
        .filter((u) => u instanceof SpaceTreeMember)
        .map((u) => new SpaceEditorMember(u)),
    );
    console.debug('open tabs', members);
    const first = layout.firstWindow();
    if (!window || !first) {
      console.debug('create window');
      const window = layout.createWindow();
      window.insert(members);
      editor.set({ window });
    } else if (!window.layout) {
      // 放错，防止放到未激活的窗口
      first.insert(members);
    } else {
      window.insert(members);
    }
  }

  async createTreeMember(type: string) {
    const { tree } = this.session();
    const { current } = tree();
    if (!current) return;
    const folder =
      current instanceof SpaceTreeFolder ? current : current.folder;
    const descriptor = this.getDescriptor(type);
    const item = new SpaceItem(type, descriptor);
    const member = folder.createMember('', item);
    tree.set({
      name: true,
      current: member,
      actives: new Set([member]),
    });
    folder.expanded.set(true);
  }

  async createEditorMembers(nodes: SpaceTreeNode[]) {
    return await Promise.all(
      nodes
        .filter((u) => u instanceof SpaceTreeMember)
        .map((u) => new SpaceEditorMember(u)),
    );
  }

  generateFileMenu(items: MenuItem[]) {
    items.push(
      ...[...this.descriptors.entries()].map(
        ([k, v]: [string, ItemDescriptor]) => ({
          label: v.name,
          command: () => this.createTreeMember(k),
        }),
      ),
    );
  }

  generateTreeFolderMenu(items: MenuItem[]) {
    const { clip } = this.session();
    const fileMenus: MenuItem[] = [];
    this.generateFileMenu(fileMenus);
    items.push(
      {
        label: $localize`:@@new-1:新建${$localize`:@@file:文件`}:item:`,
        items: fileMenus,
      },
      {
        label: $localize`:@@new-1:新建${$localize`:@@folder:目录`}:item:`,
        command: () => {
          this.createTreeFolder();
        },
      },
      {
        label: $localize`:@@paste:粘贴`,
        shortcut: '⌘+V',
        disabled: !clip(),
        command: () => this.pasteTreeNode(),
      },
    );
  }

  generateTreeMenu(items: MenuItem[]) {
    const { tree } = this.session();
    const { current } = tree();
    if (current instanceof SpaceTreeFolder) {
      this.generateTreeFolderMenu(items);
    }

    if (current?.folder) {
      items.push(
        {
          label: $localize`:@@copy:复制`,
          shortcut: '⌘+C',
          command: () => this.copyTreeNode(false),
        },
        {
          label: $localize`:@@cut:剪切`,
          shortcut: '⌘+X',
          command: () => this.copyTreeNode(true),
        },
        {
          label: $localize`:@@rename:重命名`,
          shortcut: 'F2',
          command: () => this.onTreeNodeRename(),
        },
        {
          label: $localize`:@@delete:删除`,
          shortcut: 'Delete',
          command: () => this.deleteTreeNode(),
        },
      );
    }
  }

  /**
   * 更新window激活状态，排除已经消失的window
   */
  refreshWindow() {
    const { layout, editor } = this.session();
    const { window } = editor();
    if (window?.layout) return;
    editor.set({
      window: layout.firstWindow(),
    });
  }

  collectLayoutsAnWindows() {
    const layouts = [this.session().layout];
    const windows: SpaceEditorWindow[] = [];
    for (let i = 0; i < layouts.length; i++) {
      const layout = layouts[i];
      for (const item of layout.items()) {
        if (item instanceof SpaceEditorLayout) layouts.push(item);
        else windows.push(item);
      }
    }
    return { layouts, windows };
  }
  /**
   * 在删除某些文件后需要校验窗口是否销毁
   */
  onEditorValidateDeletion() {
    const { windows } = this.collectLayoutsAnWindows();
    for (const window of windows) {
      window.delete((u) => u.node.state() === 'delete');
    }
  }

  async onEditorValidateRetrace(dict: Record<string, SpaceTreeMember>) {
    const { windows } = this.collectLayoutsAnWindows();
    console.debug('retrace', windows);
    for (const window of windows) {
      await window.retrace(dict);
    }
  }

  generateDescriptors(descriptors: Map<string, ItemDescriptor>) {
    descriptors.set('default', defaultEditor);
  }
  generateShortcut(shortcuts: Shortcut[]) {
    const { area } = this.session();
    shortcuts.push(
      {
        shift: false,
        ctrl: true,
        alt: false,
        key: 'c',
        invoke: async () => {
          if (area() === 'tree') {
            await this.copyTreeNode(false);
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
          if (area() === 'tree') {
            await this.copyTreeNode(true);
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
          if (area() === 'tree') {
            await this.pasteTreeNode();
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
          if (area() === 'tree') {
            await this.onTreeNodeRename();
            return true;
          }
          return false;
        },
      },
      {
        shift: false,
        ctrl: false,
        alt: false,
        key: 'delete',
        invoke: async () => {
          if (area() === 'tree') {
            await this.deleteTreeNode();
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
      throw new Error(
        $localize`:@@warn-space-descriptor_not_found:未能找到相应类型目标${type}`,
      );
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

  getDropFolder(target: TreeDropTarget) {
    const { node, position } = target;
    if (node) {
      return node instanceof SpaceTreeMember ||
        treeItemPosition(position) !== 'middle'
        ? node.folder
        : node;
    } else {
      return this.session().folder;
    }
  }

  /**
   * 获取所有可见节点
   */
  visibleNodes() {
    const result: SpaceTreeNode[] = [];
    traverse(this.session().folder);
    return result;

    function traverse(node: SpaceTreeFolder) {
      if (node.state() === 'delete') return;
      result.push(node);
      if (!node.expanded()) return;

      // 子文件夹
      [...node.folders.values()]
        .filter((u) => u.state() !== 'delete')
        .sort(sortByName)
        .forEach((u) => traverse(u));

      // 文件
      [...node.members.values()]
        .filter((u) => u.state() !== 'delete')
        .sort(sortByName)
        .forEach((u) => result.push(u));
    }
  }
}

export const SPACE_CONTEXT_SERVICE = new InjectionToken<SpaceService>(
  'SPACE_CONTEXT_SERVICE',
);
