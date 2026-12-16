import { computed, signal } from '@angular/core';

export type SpaceState = 'create' | 'update' | 'delete';
export interface SpaceItemDescriptor {
  // 类型
  type: string;
  // 当前开启单独编辑器的字段
  fields: Set<string>;
}
export interface SpaceItem<T = Record<string, any>> {
  // 描述信息
  descriptor: SpaceItemDescriptor;
  content: T;
}

export function createAccessor(item: SpaceItem, field: string) {
  const _parts = field.split('.');
  const _name = _parts.pop()!;
  const property = () => {
    return _parts.reduce((p, c) => {
      // 由模型决定，不校验 但模型需要规范，不让不同数据种类的命名重名，以防错误
      return p[c] ?? (p[c] = {});
    }, item.content);
  };
  return {
    get value(): string | undefined {
      return property()[_name];
    },
    set value(value: string) {
      property()[_name] = value;
    },
  };
}

export type SpaceItemAccessor = () => Promise<SpaceItem>;

abstract class SpaceTreeNodeBase<T extends SpaceTreeNodeBase<T> = any> {
  readonly path: string;
  readonly level: number;

  state?: SpaceState;

  protected constructor(
    public readonly name: string,
    public readonly folder: SpaceTreeFolder,
  ) {
    if (folder) {
      this.path = `${folder.path}/${name}`;
      this.level = folder.level + 1;
    } else {
      this.path = name;
      this.level = 0;
    }
  }

  abstract get self(): T;

  copy(folder: SpaceTreeFolder, name: string, move = false): T | undefined {
    // 已删除的文件不可复制
    if (this.state === 'delete') return;
    // 文件位置一样不可复制，但是返回目标文件
    if (this.folder === folder && name === this.name) return this.self;
    const target = this.copyImpl(folder, name);
    if (move) this.delete();
    return target;
  }

  delete(): this | undefined {
    if (this.state === 'delete') return;
    this.deleteImpl();
    this.folder?.dirty();
    return this;
  }

  abstract copyImpl(folder: SpaceTreeFolder, name: string): T;
  abstract deleteImpl(): void;

  update() {
    if (this.state !== 'create') this.state = 'update';
    this.folder?.update();
  }
}

export function sortByName(a: SpaceTreeNodeBase, b: SpaceTreeNodeBase) {
  return a.name.localeCompare(b.name);
}

export interface SpaceChanges {
  deletes: SpaceTreeMember[];
  creates: SpaceTreeMember[];
  updates: SpaceTreeMember[];
}

/**
 * 树菜单的文件夹
 */
export class SpaceTreeFolder extends SpaceTreeNodeBase<SpaceTreeFolder> {
  readonly folders = new Map<string, SpaceTreeFolder>();
  readonly members = new Map<string, SpaceTreeMember>();
  readonly expanded = signal(false);
  readonly version = signal(0);
  readonly getFolders = computed(() => {
    this.version();
    return [...this.folders.values()]
      .filter((u) => u.state !== 'delete')
      .sort(sortByName);
  });
  readonly getMembers = computed(() => {
    this.version();
    return [...this.members.values()]
      .filter((u) => u.state !== 'delete')
      .sort(sortByName);
  });

  constructor(name: string, folder: SpaceTreeFolder) {
    super(name, folder);
  }

  override get self(): SpaceTreeFolder {
    return this;
  }

  dirty() {
    this.version.update((u) => u + 1);
    this.update();
  }

  createFolder(name: string): SpaceTreeFolder {
    const origin = this.folders.get(name);
    if (origin) {
      if (origin.state === 'delete') {
        origin.state = 'update';
        this.dirty();
      }
      return origin;
    } else {
      const target = new SpaceTreeFolder(name, this);
      target.state = 'create';
      this.folders.set(name, target);
      this.dirty();
      return target;
    }
  }

  createMember(name: string, accessor: SpaceItemAccessor) {
    const origin = this.members.get(name);
    if (origin) {
      if (origin.state === 'delete') {
        origin.state = 'update';
        this.dirty();
      }
      origin.setAccessor(accessor);
      return origin;
    } else {
      const target = new SpaceTreeMember(name, this, accessor);
      target.state = 'create';
      this.members.set(name, target);
      this.dirty();
      return target;
    }
  }

  get(path: string, member: boolean = true) {
    const parts = path.split('/').filter(Boolean);
    const name = parts.pop();
    if (!name) return;
    const node = parts.reduce<SpaceTreeFolder | undefined>(
      (node, name) => node?.folders.get(name),
      this.self,
    );
    if (!node) return;
    return (member ? node.members : node.folders).get(name);
  }

  override copyImpl(folder: this, name: string): SpaceTreeFolder {
    const target = folder.createFolder(name);
    for (const item of this.members.values()) {
      item.copy(target, item.name);
    }
    for (const item of this.folders.values()) {
      item.copy(target, item.name);
    }
    return target;
  }

  override deleteImpl() {
    for (const sub of this.members.values()) {
      sub.delete();
    }
    for (const sub of this.folders.values()) {
      sub.delete();
    }
    this.state = 'delete';
  }

  solveChanges() {
    const res: SpaceChanges = {
      deletes: [],
      creates: [],
      updates: [],
    };
    collect(this.self);
    return res;

    function collect(node: SpaceTreeFolder) {
      for (const item of node.members.values()) {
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
      for (const item of node.folders.values()) {
        collect(item);
      }
    }
  }

  clearChanges() {
    collect(this.self);
    function collect(node: SpaceTreeFolder) {
      for (const item of node.members.values()) {
        switch (item.state) {
          case 'create':
          case 'update':
            item.state = undefined;
            break;
          case 'delete':
            node.members.delete(item.name);
            break;
        }
      }
      for (const item of node.folders.values()) {
        switch (item.state) {
          case 'create':
          case 'update':
            item.state = undefined;
            collect(item);
            break;
          case 'delete':
            node.folders.delete(item.name);
            break;
        }
      }
    }
  }
}

/**
 * 树菜单的成员
 */
export class SpaceTreeMember extends SpaceTreeNodeBase<SpaceTreeMember> {
  protected _content?: Promise<SpaceItem>;

  constructor(
    name: string,
    folder: SpaceTreeFolder,
    private accessor: SpaceItemAccessor,
  ) {
    super(name, folder);
  }

  override get self() {
    return this;
  }

  get value(): Promise<SpaceItem> {
    return (this._content ??= this.accessor().catch((error) => {
      this._content = undefined;
      throw error;
    }));
  }

  setAccessor(accessor: SpaceItemAccessor) {
    this.accessor = accessor;
    this._content = undefined;
  }

  override copyImpl(folder: SpaceTreeFolder, name: string): SpaceTreeMember {
    return folder.createMember(name, async () =>
      structuredClone(await this.value),
    );
  }

  override deleteImpl() {
    if (this.state === 'create') {
      this.folder.members.delete(this.name);
    }
    this.state = 'delete';
  }
}

export type SpaceTreeNode = SpaceTreeFolder | SpaceTreeMember;
