import { computed, signal, Type } from '@angular/core';
import { editor } from 'monaco-editor';

export type SpaceState = 'create' | 'update' | 'delete';
export type EditorOptions = editor.IStandaloneEditorConstructionOptions;
export type CodeEditor = editor.IStandaloneCodeEditor;
export type SpaceDirection = 'horizontal' | 'vertical';
export interface SpacePosition {
  x: number;
  y: number;
}
export function positionDirection(p: SpacePosition) {
  if (p.x <= 0.1) return 'left';
  if (p.x >= 0.9) return 'right';
  if (p.y <= 0.1) return 'top';
  if (p.y >= 0.9) return 'bottom';
  return 'center';
}
export function positionFromDrag(event: DragEvent): SpacePosition {
  const element = event.currentTarget as HTMLElement;
  const rect = element.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) / rect.width,
    y: (event.clientY - rect.top) / rect.height,
  };
}
export interface ItemDescriptor<T = any> {
  // 显示名称
  name: string;
  fields: Record<
    string,
    {
      name: string;
      options: (item: SpaceItem) => EditorOptions;
    }
  >;
  // 默认值
  default: T;
  component: Type<unknown>;
}
export interface SpaceItemView {
  value?: string;
}

function createAccessor<T = string>(
  obj: any,
  parts: string[],
  name: string,
  defaultValue?: T,
) {
  const property = () => {
    return parts.reduce((p, c) => {
      // 由模型决定，不校验 但模型需要规范，不让不同数据种类的命名重名，以防错误
      return p[c] ?? (p[c] = {});
    }, obj);
  };
  return {
    get value(): T | typeof defaultValue {
      return property()[name] ?? defaultValue;
    },
    set value(value: T) {
      property()[name] = value;
    },
  };
}

export class SpaceItem {
  public readonly fields = signal<Record<string, SpaceItemView>>({});
  public readonly views = computed(() => {
    return Object.keys(this.fields()).sort((a, b) => a.localeCompare(b));
  });
  constructor(
    // 描述信息
    public readonly type: string,
    public readonly descriptor: ItemDescriptor,
    public readonly content: Record<string, any> = {},
    public readonly metadata: Record<string, any> = {},
  ) {}

  create(key: string) {
    const fields = this.fields();
    let result = fields[key];
    if (!result) {
      result = this.getField(key);
      this.fields.update((u) => ({
        ...u,
        [key]: result,
      }));
    }
    return result;
  }

  delete(key: string) {
    this.fields.update((u) => {
      const n = { ...u };
      delete n[key];
      return n;
    });
  }

  getMeta<T = string>(key: string, name: string, defaultValue?: T) {
    return createAccessor<T>(this.metadata, key.split('.'), name, defaultValue);
  }

  getField<T = string>(key: string, defaultValue?: T) {
    const parts = key.split('.');
    const name = parts.pop()!;
    return createAccessor<T>(this.content, parts, name, defaultValue);
  }
}

export function treeItemPosition({ y }: SpacePosition) {
  return y <= 0.1 ? 'before' : y >= 0.9 ? 'behind' : 'middle';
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

  copy(
    folder: SpaceTreeFolder,
    name: string,
    move: boolean,
    changes: Record<string, SpaceTreeNode> | null,
  ): T | undefined {
    // 已删除的文件不可复制
    if (this.state === 'delete') return;
    // 文件位置一样不可复制，但是返回目标文件
    if (this.folder === folder && name === this.name) return this.self;
    const target = this.copyImpl(folder, name, changes);
    if (move) this.delete();
    return target;
  }

  delete(): this | undefined {
    if (this.state === 'delete') return;
    this.deleteImpl();
    this.folder?.dirty();
    return this;
  }

  abstract copyImpl(
    folder: SpaceTreeFolder,
    name: string,
    changes: Record<string, SpaceTreeNode> | null,
  ): T;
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

  override copyImpl(
    folder: this,
    name: string,
    changes: Record<string, SpaceTreeNode> | null,
  ): SpaceTreeFolder {
    const target = folder.createFolder(name);
    for (const item of this.members.values()) {
      item.copy(target, item.name, false, changes);
    }
    for (const item of this.folders.values()) {
      item.copy(target, item.name, false, changes);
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

  override copyImpl(
    folder: SpaceTreeFolder,
    name: string,
    changes: Record<string, SpaceTreeNode> | null,
  ): SpaceTreeMember {
    const result = folder.createMember(name, async () => {
      const item = await this.value;
      const target = new SpaceItem(
        item.type,
        item.descriptor,
        structuredClone(item.content),
      );
      for (const key of item.views()) {
        item.create(key);
      }
      return target;
    });
    if (changes) changes[this.path] = result;
    return result;
  }

  override deleteImpl() {
    if (this.state === 'create') {
      this.folder.members.delete(this.name);
    }
    this.state = 'delete';
  }
}

export type SpaceTreeNode = SpaceTreeFolder | SpaceTreeMember;
