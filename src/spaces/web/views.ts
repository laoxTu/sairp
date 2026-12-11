import { computed, signal, Type, WritableSignal } from '@angular/core';
import { editor } from 'monaco-editor';

export type EditorOptions = editor.IStandaloneEditorConstructionOptions;
export type TextModel = editor.ITextModel;
export type CodeEditor = editor.IStandaloneCodeEditor;
export type SpaceState = 'create' | 'update' | 'delete';
export type SpaceDirection = 'horizontal' | 'vertical';
export type SpacePosition = 'left' | 'right' | 'top' | 'bottom';

let monacoInstance: Promise<typeof import('monaco-editor')> | null = null;
export const monaco = {
  get instance() {
    return (monacoInstance ??= import('monaco-editor'));
  },
};

export interface SpaceItem {
  // 描述信息
  desc: string[];
  content: Record<string, any>;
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
    } else {
      this.state = 'delete';
    }
  }
}

/**
 * 编辑器标签页状态
 */
export class SpaceEditorMember {
  // 该元素激活的标签，里面可能有属性编辑器或文本编辑器
  readonly view = signal<SpaceEditorMemberView | null>(null);
  private readonly _views;
  private disposed = false;

  constructor(
    public readonly node: SpaceTreeMember,
    public readonly desc: SpaceEditorMemberDesc,
    views: SpaceEditorMemberView[],
  ) {
    this._views = signal<SpaceEditorMemberView[]>(views);
  }

  views() {
    if (this.disposed) {
      throw new Error(
        `SpaceEditorMember "${this.node.path}" has been disposed.`,
      );
    }
    return this._views();
  }

  static async create(node: SpaceTreeMember, desc: SpaceEditorMemberDesc) {
    const item = await node.value;
    const views: SpaceEditorMemberView[] = [];
    const { editor, Uri } = await monaco.instance;
    for (const fieldName of item.desc) {
      const field = desc.fields[fieldName];
      const model = editor.createModel(
        '',
        field.options.language ?? 'plaintext',
        Uri.from({
          scheme: 'inmemory',
          authority: 'space',
          path: `/${node.path}/${fieldName}`,
        }),
      );
      const view = new SpaceEditorMemberView(model, item, field);
      model.setValue(view.value ?? '');
      model.onDidChangeContent(() => {
        view.value = model.getValue();
      });
      views.push(view);
    }
    return new SpaceEditorMember(node, desc, views);
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    for (const view of this.views()) {
      view.model.dispose();
    }
  }
}

interface NameEntry {
  parts: string[];
  member: SpaceEditorMember;
}

export class SpaceEditorItemBase {
  readonly layout = signal<SpaceEditorLayout | null>(null);
}

/**
 * 编辑器窗口状态
 */
export class SpaceEditorWindow extends SpaceEditorItemBase {
  // 改组中打开的节点
  readonly members;
  // 该组中激活的标签
  private readonly _member;
  private _editor: CodeEditor | null = null;

  constructor(initial: SpaceEditorMember) {
    super();
    this.members = signal<SpaceEditorMember[]>([initial]);
    this._member = signal<SpaceEditorMember>(initial);
  }

  // 计算所有标签的名称
  readonly names = computed(() => {
    const result: Record<string, string> = {};
    resolve(
      this.members().map((u) => ({
        parts: u.node.path.split('/'),
        member: u,
      })),
    );
    return result;

    function resolve(entries: NameEntry[], depth = 0) {
      if (entries.length === 1 || depth >= 5) {
        for (const entry of entries) {
          combine(entry, depth);
        }
        return;
      }

      const next = new Map<string, NameEntry[]>();

      for (const entry of entries) {
        if (entry.parts.length <= depth + 1) {
          // 超出根层级，直接赋值路径
          combine(entry, depth);
          continue;
        }
        const key = entry.parts[entry.parts.length - depth - 1];
        const arr = next.get(key) ?? next.set(key, []).get(key)!;
        arr.push(entry);
      }

      if (next.size) {
        for (const nextEntries of next.values()) {
          resolve(nextEntries, depth + 1);
        }
      }
    }

    function combine(entry: NameEntry, depth: number) {
      result[entry.member.node.path] =
        `${entry.member.node.name} ${entry.parts.slice(-depth - 1, -1).join('/')}`;
    }
  });

  get editor() {
    return this._editor;
  }

  set editor(editor) {
    this._editor = editor;
    this.binding();
  }

  get member() {
    return this._member();
  }

  set member(member) {
    if (this._member() !== member) {
      this._member.set(member);
      this.binding();
    }
  }

  binding() {
    if (!this._editor) return;

    const view = this._member().view();
    if (view) {
      const { language, ...options } = view.field.options;
      this._editor.updateOptions(options);
      this._editor.setModel(view.model);
    } else {
      this._editor.setModel(null);
    }
  }

  getName(member: SpaceEditorMember) {
    return this.names()[member.node.path];
  }
}

/**
 * 布局状态结构，不算信号元素
 */
export class SpaceEditorLayout extends SpaceEditorItemBase {
  readonly items = signal<SpaceEditorItem[]>([]);
  readonly sizes = signal<number[]>([]);

  constructor(public readonly direction: SpaceDirection = 'horizontal') {
    super();
  }
}

export type SpaceTreeNode = SpaceTreeFolder | SpaceTreeMember;
export type SpaceEditorItem = SpaceEditorWindow | SpaceEditorLayout;

export function instanceofSpaceTreeNode(item: any) {
  return item instanceof SpaceTreeFolder || item instanceof SpaceTreeMember;
}

/**
 * 剪切板相关状态
 */
export interface SpaceClipSession {
  nodes: Set<SpaceTreeNode>;
  isCut: boolean;
}

export type SpaceDropItem =
  SpaceEditorWindow | SpaceTreeNode | SpaceEditorMember;

export interface TreeDragSource {
  type: 'tree';
  nodes: SpaceTreeNode[];
}

export interface EditorDragSource {
  type: 'editor';
  window: SpaceEditorWindow;
  member: SpaceEditorMember;
}

export type SpaceDragSource = TreeDragSource | EditorDragSource;

/**
 * 拖拽相关状态
 */
export interface SpaceDragSession {
  // 拖拽的元素
  source: SpaceDragSource;
  // 悬浮目标
  target: WritableSignal<{
    item: SpaceDropItem;
    position: SpacePosition | null;
  } | null>;
}

// 快捷键
export interface Shortcut {
  shift: boolean;
  ctrl: boolean;
  alt: boolean;
  key: string;
  invoke: () => Promise<boolean>;
}

/**
 * 可单独编辑的属性
 */
export interface SpaceEditorField {
  key: string;
  name: string;
  options: EditorOptions;
}

export class SpaceEditorMemberView {
  private readonly _parts;
  private readonly _name;

  constructor(
    public readonly model: TextModel,
    public readonly item: SpaceItem,
    public readonly field: SpaceEditorField,
  ) {
    this._parts = field.key.split('.');
    this._name = this._parts.pop()!;
  }

  get value(): string | undefined {
    return this.property()[this._name];
  }

  set value(value: string) {
    if (this.model.getValue() !== value) {
      this.model.setValue(value);
    }
    this.property()[this._name] = value;
  }

  private property() {
    return this._parts.reduce((p, c) => {
      // 由模型决定，不校验 但模型需要规范，不让不同数据种类的命名重名，以防错误
      return p[c] ?? (p[c] = {});
    }, this.item.content);
  }
}

/**
 * TODO 这是一个待注册的项目
 * 根据不同的文件类型，可能需要不同的属性
 */
export interface SpaceEditorMemberDesc {
  fields: Record<string, SpaceEditorField>;
  component: Type<unknown> | null;
}
