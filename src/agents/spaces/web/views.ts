import { signal } from '@angular/core';

export type EditState = 'create' | 'update' | 'delete';

export class SpaceFolder {
  readonly path: string;
  hide = false;
  readonly level: number;
  readonly nodes = new Map<string, SpaceFolder>();
  readonly items = new Map<string, SpaceItem>();
  readonly expanded = signal(false);
  readonly version = signal(0);
  constructor(
    public readonly name: string,
    public readonly folder: SpaceFolder,
  ) {
    this.path = folder ? `${folder.path}/${name}` : name;
    this.level = (folder?.level ?? -1) + 1;
  }
  dirty() {
    this.version.update((u) => u + 1);
  }
}

export class SpaceItemContent {
  constructor(
    public readonly accessor: () => Promise<any>,
    public readonly icon?: string,
  ) {}

  protected _content?: Promise<any>;
  get value(): Promise<any> {
    return (this._content ??= this.accessor().catch((error) => {
      this._content = undefined;
      throw error;
    }));
  }
}

export class SpaceItem {
  // 标记该项状态
  state?: EditState;
  readonly path: string;
  readonly level: number;
  constructor(
    public readonly name: string,
    public readonly folder: SpaceFolder,
    public readonly content: SpaceItemContent,
  ) {
    this.path = `${folder.path}/${name}`;
    this.level = folder.level + 1;
  }

  readonly viewtab = signal('');
}

export type SpaceNode = SpaceItem | SpaceFolder;

export interface SpaceChanges {
  deletes: SpaceItem[];
  creates: SpaceItem[];
  updates: SpaceItem[];
}

export type SpaceClipboard = {
  // set 用于检测剪切 改变文字颜色
  nodes: Set<SpaceNode>;
  iscut: boolean;
};

export class SpaceCroup {
  // 改组中打开的节点
  readonly nodes = signal<SpaceItem[]>([]);
  // 该组中激活的标签
  readonly node = signal<SpaceItem | null>(null);
}

export class SpaceLayout {
  constructor(public readonly type: 'horizontal' | 'vertical') {}
  // 改组中打开的节点
  readonly groups = signal<(SpaceCroup | SpaceLayout)[]>([new SpaceCroup()]);
}

export class SpaceContext {
  readonly root = new SpaceFolder('', undefined!);
  readonly clipboard = signal<SpaceClipboard | null>(null);
  // 当前重命名的路径
  readonly nameNode = signal<SpaceNode | null>(null);
  // 最后一个选中的node，触发重命名等事件
  readonly lastNode = signal<SpaceNode | null>(null);
  readonly dragNodes = signal<SpaceNode[] | null>(null);
  readonly dropFolder = signal<SpaceFolder | null>(null);
  // 当前激活的节点
  readonly curNodes = signal<Set<SpaceNode>>(new Set());

  readonly layout = signal<SpaceLayout>(new SpaceLayout('horizontal'));

  constructor() {
    this.root.expanded.set(true);
  }

  getFolder(path: string) {
    const { node, name } = this.path(path);
    return node.nodes.get(name);
  }

  getItem(path: string) {
    const { node, name } = this.path(path);
    return node.items.get(name);
  }

  private path(path: string) {
    const names = path.split('/');
    let node = this.root;
    for (let i = 1; i < names.length - 1; i++) {
      node = node.nodes.get(names[i])!;
    }
    return {
      node,
      name: names.at(-1)!,
    };
  }

  delete(node: SpaceNode) {
    return (
      (node instanceof SpaceFolder && this.deleteFolder(node)) ||
      (node instanceof SpaceItem && this.deleteItem(node))
    );
  }

  deleteFolder(node: SpaceFolder): boolean {
    if (node.hide) return false;
    for (const sub of node.items.values()) {
      this.deleteItem(sub);
    }
    for (const sub of node.nodes.values()) {
      this.deleteFolder(sub);
    }
    node.hide = true;
    node.folder?.dirty();
    return true;
  }

  deleteItem(node: SpaceItem): boolean {
    if (node.state === 'delete') return false;
    if (node.state === 'create') {
      node.folder.items.delete(node.name);
    } else {
      node.state = 'delete';
    }
    node.folder?.dirty();
    return true;
  }

  createFolder(folder: SpaceFolder, name: string) {
    let item = folder.nodes.get(name);
    if (item) {
      item.hide = false;
    } else {
      item = new SpaceFolder(name, folder);
      folder.nodes.set(name, item);
    }
    folder.dirty();
    return item;
  }

  createItem(folder: SpaceFolder, name: string, content: SpaceItemContent) {
    const origin = folder.items.get(name);
    const target = new SpaceItem(name, folder, content);
    target.state = !origin || origin.state === 'create' ? 'create' : 'update';
    folder.items.set(name, target);
    folder.dirty();
    // 检查在外部检查，这里如果是创建或更新状态，不报错
  }

  updateItem(view: SpaceItem) {
    if (view.state !== 'create') view.state = 'update';
  }

  copy(node: SpaceNode, folder: SpaceFolder, name: string): boolean {
    return (
      (node instanceof SpaceFolder && this.copyFolder(node, folder, name)) ||
      (node instanceof SpaceItem && this.copyItem(node, folder, name))
    );
  }

  copyFolder(node: SpaceFolder, folder: SpaceFolder, name: string): boolean {
    if ((node.folder === folder && name === node.name) || node.hide)
      return false;
    const target = this.createFolder(folder, name);
    for (const item of node.items.values()) {
      this.copyItem(item, target, item.name);
    }
    for (const item of node.nodes.values()) {
      this.copyFolder(item, target, item.name);
    }
    target.hide = false;
    folder.dirty();
    return true;
  }

  copyItem(node: SpaceItem, folder: SpaceFolder, name: string): boolean {
    if (
      (node.folder === folder && name === node.name) ||
      node.state === 'delete'
    )
      return false;
    this.createItem(
      folder,
      name,
      new SpaceItemContent(
        async () => structuredClone(await node.content.value),
        node.content.icon,
      ),
    );
    folder.dirty();
    return true;
  }

  move(node: SpaceNode, folder: SpaceFolder, name: string): boolean {
    return (
      (node instanceof SpaceFolder && this.moveFolder(node, folder, name)) ||
      (node instanceof SpaceItem && this.moveItem(node, folder, name))
    );
  }

  moveFolder(node: SpaceFolder, folder: SpaceFolder, name: string): boolean {
    if (node.folder === folder && name === node.name) return false;
    this.copyFolder(node, folder, name);
    this.deleteFolder(node);
    return true;
  }

  moveItem(node: SpaceItem, folder: SpaceFolder, name: string): boolean {
    if (node.folder === folder && name === node.name) return false;
    this.copyItem(node, folder, name);
    this.deleteItem(node);
    return true;
  }

  hasConflict(folder: SpaceFolder, node: SpaceNode): boolean {
    if (node.folder === folder) return false;

    if (node instanceof SpaceItem) {
      const target = folder.items.get(node.name);
      return target !== undefined && target.state !== 'delete';
    }
    const target = folder.nodes.get(node.name);
    if (!target || target.hide) return false;

    for (const sub of node.items.values()) {
      if (this.hasConflict(target, sub)) return true;
    }

    for (const sub of node.nodes.values()) {
      if (this.hasConflict(target, sub)) return true;
    }
    return false;
  }

  solveChanges() {
    const res: SpaceChanges = {
      deletes: [],
      creates: [],
      updates: [],
    };
    collect(this.root);
    return res;

    function collect(node: SpaceFolder) {
      for (const item of node.items.values()) {
        switch (item.state) {
          case 'create':
            res.creates.push(item);
            break;
          case 'update':
            res.updates.push(item);
            break;
          case 'delete':
            res.deletes.push(item);
            break;
        }
      }
      for (const item of node.nodes.values()) {
        collect(item);
      }
    }
  }

  clearChanges() {
    collect(this.root);
    function collect(node: SpaceFolder) {
      for (const item of node.items.values()) {
        switch (item.state) {
          case 'create':
          case 'update':
            item.state = undefined;
            break;
          case 'delete':
            node.items.delete(item.name);
            break;
        }
      }
      for (const item of node.nodes.values()) {
        if (item.hide) node.nodes.delete(item.name);
        else collect(item);
      }
    }
  }
}
export function sortByName(a: SpaceNode, b: SpaceNode) {
  return a.name.localeCompare(b.name);
}
