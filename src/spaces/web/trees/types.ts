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
  obj: () => any,
  parts: string[],
  name: string,
  defaultValue?: T,
) {
  const property = (obj: any) => {
    return parts.reduce((p, c) => {
      // 由模型决定，不校验 但模型需要规范，不让不同数据种类的命名重名，以防错误
      return p[c] ?? (p[c] = {});
    }, obj);
  };
  return {
    get value(): T | typeof defaultValue {
      return property(obj())[name] ?? defaultValue;
    },
    set value(value: T) {
      property(obj())[name] = value;
    },
  };
}

export interface SpaceItemContent {
  readonly content: Record<string, any>;
  readonly meta: Record<string, any>;
  readonly views: string[];
}

export class SpaceItem {
  public readonly fields = signal<Record<string, SpaceItemView>>({});
  public readonly views = computed(() => {
    return Object.keys(this.fields()).sort((a, b) => a.localeCompare(b));
  });

  protected _content;
  protected _meta: Record<string, any> = {};

  constructor(
    // 描述信息
    public readonly type: string,
    public readonly descriptor: ItemDescriptor,
  ) {
    this._content = structuredClone(descriptor.default);
  }

  get content() {
    return this._content;
  }

  get meta() {
    return this._meta;
  }

  async contentAsync() {
    return this.content;
  }

  async metaAsync() {
    return this.meta;
  }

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
    return createAccessor<T>(
      () => this._meta,
      key.split('.'),
      name,
      defaultValue,
    );
  }

  getField<T = string>(key: string, defaultValue?: T) {
    const parts = key.split('.');
    const name = parts.pop()!;
    return createAccessor<T>(() => this._content, parts, name, defaultValue);
  }
}

export type LazyAccessor = () => Promise<SpaceItemContent>;

export class LazySpaceItem extends SpaceItem {
  private _promise?: Promise<SpaceItemContent>;

  constructor(
    type: string,
    descriptor: ItemDescriptor,
    private readonly accessor: LazyAccessor,
  ) {
    super(type, descriptor);
  }

  getAwaitable() {
    this._promise ??= (async () => {
      const result = await this.accessor();
      this._content = result.content;
      this._meta = result.meta;
      result.views.map((u) => this.create(u));
      return result;
    })();
    return this._promise;
  }

  override get content() {
    void this.getAwaitable();
    return this._content;
  }

  override get meta() {
    void this.getAwaitable();
    return this._meta;
  }

  override async contentAsync() {
    const { content } = await this.getAwaitable();
    return content;
  }

  override async metaAsync(): Promise<Record<string, any>> {
    const { meta } = await this.getAwaitable();
    return meta;
  }
}

export function treeItemPosition({ y }: SpacePosition) {
  return y <= 0.1 ? 'before' : y >= 0.9 ? 'behind' : 'middle';
}

abstract class SpaceTreeNodeBase<T extends SpaceTreeNodeBase<T> = any> {
  readonly path: string;
  readonly level: number;

  readonly state = signal<SpaceState | undefined>(undefined);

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
    if (this.state() === 'delete') return;
    // 文件位置一样不可复制，但是返回目标文件
    if (this.folder === folder && name === this.name) return this.self;
    const target = this.copyImpl(folder, name, changes);
    if (move) this.delete();
    return target;
  }

  delete(): this | undefined {
    if (this.state() === 'delete') return;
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
    if (this.state() !== 'create') this.state.set('update');
    this.folder?.update();
  }
}

export function sortByName(a: SpaceTreeNodeBase, b: SpaceTreeNodeBase) {
  return a.name.localeCompare(b.name);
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
      .filter((u) => u.state() !== 'delete')
      .sort(sortByName);
  });
  readonly getMembers = computed(() => {
    this.version();
    return [...this.members.values()]
      .filter((u) => u.state() !== 'delete')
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

  collapseAll() {
    this.expanded.set(false);
    for (const folder of this.folders.values()) {
      folder.collapseAll();
    }
  }

  createFolder(name: string): SpaceTreeFolder {
    const origin = this.folders.get(name);
    if (origin) {
      if (origin.state() === 'delete') {
        origin.state.set('update');
        this.dirty();
      }
      return origin;
    } else {
      const target = new SpaceTreeFolder(name, this);
      target.state.set('create');
      this.folders.set(name, target);
      this.dirty();
      return target;
    }
  }

  createMember(name: string, item: SpaceItem) {
    const origin = this.members.get(name);
    if (origin) {
      if (origin.state() === 'delete') {
        origin.state.set('update');
        this.dirty();
      }
      origin.item = item;
      return origin;
    } else {
      const target = new SpaceTreeMember(name, this, item);
      target.state.set('create');
      this.members.set(name, target);
      this.dirty();
      return target;
    }
  }
  findPath(parts: string[], create: true): SpaceTreeFolder;
  findPath(parts: string[], create = false) {
    let node: SpaceTreeFolder | undefined = this.self;
    for (const part of parts) {
      if (!node) return undefined;
      const next = node.folders.get(part);
      node = !next && create ? node.createFolder(part) : next;
    }
    return node;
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
    this.state.set('delete');
  }

  solveChanges() {
    const res: Record<string, SpaceTreeMember | null> = {};
    collect(this.self);
    return res;

    function collect(node: SpaceTreeFolder) {
      for (const item of node.members.values()) {
        switch (item.state()) {
          case 'create':
          case 'update':
            res[item.path] = item;
            break;
          case 'delete':
            res[item.path] = null;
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
        switch (item.state()) {
          case 'create':
          case 'update':
            item.state.set(undefined);
            break;
          case 'delete':
            node.members.delete(item.name);
            break;
        }
      }
      for (const item of node.folders.values()) {
        switch (item.state()) {
          case 'create':
          case 'update':
            item.state.set(undefined);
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
    public item: SpaceItem,
  ) {
    super(name, folder);
  }

  override get self() {
    return this;
  }

  override copyImpl(
    folder: SpaceTreeFolder,
    name: string,
    changes: Record<string, SpaceTreeNode> | null,
  ): SpaceTreeMember {
    const { type, descriptor, contentAsync, metaAsync, views } = this.item;
    const item = new LazySpaceItem(type, descriptor, async () => ({
      content: structuredClone(await contentAsync()),
      meta: structuredClone(await metaAsync()),
      views: views(),
    }));
    const result = folder.createMember(name, item);
    if (changes) changes[this.path] = result;
    return result;
  }

  override deleteImpl() {
    if (this.state() === 'create') {
      this.folder.members.delete(this.name);
    }
    this.state.set('delete');
  }
}

export type SpaceTreeNode = SpaceTreeFolder | SpaceTreeMember;
