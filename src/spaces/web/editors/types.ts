import { computed, signal, Type } from '@angular/core';
import { editor } from 'monaco-editor';

import { array, math } from '@/generals/utils.js';
import {
  createAccessor,
  SpaceItem,
  SpaceTreeMember,
} from '@/spaces/web/trees/types.js';

export type EditorOptions = editor.IStandaloneEditorConstructionOptions;
export type TextModel = editor.ITextModel;
export type CodeEditor = editor.IStandaloneCodeEditor;
export type SpaceDirection = 'horizontal' | 'vertical';

let monacoInstance: Promise<typeof import('monaco-editor')> | null = null;
export const monaco = {
  get instance() {
    return (monacoInstance ??= import('monaco-editor'));
  },
};

/**
 * 编辑器标签页状态
 */
export class SpaceEditorMember {
  // 该元素激活的标签，里面可能有属性编辑器或文本编辑器
  private readonly _view = signal<SpaceEditorMemberView | null>(null);
  private readonly _views = signal<SpaceEditorMemberView[]>([]);
  private disposed = false;

  get view() {
    return this._view();
  }
  get views() {
    if (this.disposed) {
      throw new Error(
        `SpaceEditorMember "${this.node.path}" has been disposed.`,
      );
    }
    return this._views();
  }

  private constructor(
    public readonly item: SpaceItem,
    public readonly node: SpaceTreeMember,
    public readonly desc: ItemTypeDescriptor,
  ) {}

  async create(key: string) {
    const { editor, Uri } = await monaco.instance;
    const field = this.desc.fields[key];
    const item = await this.node.value;
    const model = editor.createModel(
      '',
      'plaintext',
      Uri.from({
        scheme: 'inmemory',
        authority: 'space',
        path: `/${this.node.path}/${key}`,
      }),
    );
    const view = new SpaceEditorMemberView(model, item, key, field);
    model.setValue(view.accessor.value ?? '');
    model.onDidChangeContent(() => {
      view.accessor.value = model.getValue();
    });
    this._views.update((u) => [...u, view]);
  }

  delete(key: string) {
    const { origins, targets } = array.separate(
      this._views(),
      (u) => u.key === key,
    );
    this._views.set(origins);
    if (targets.length) {
      this.disposeViews(targets);
      targets[0].item.descriptor.fields.delete(key);
    }
  }

  select(index: number | null) {
    if (index === null) {
      this._view.set(null);
      return null;
    } else {
      const views = this._views();
      const view = views[math.clamp(index, 0, views.length)];
      this._view.set(view);
      return view;
    }
  }

  static async create(node: SpaceTreeMember, desc: ItemTypeDescriptor) {
    const item = await node.value;
    const member = new SpaceEditorMember(await node.value, node, desc);
    for (const fieldName of item.descriptor.fields) {
      await member.create(fieldName);
    }
    return member;
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    this.disposeViews(this._views());
  }

  private disposeViews(views: SpaceEditorMemberView[]) {
    for (const view of views) {
      view.model.dispose();
    }
  }
}

export class SpaceEditorItemBase {
  _layout?: SpaceEditorLayout;
  get layout() {
    return this._layout;
  }
}

/**
 * 编辑器窗口状态
 */
export class SpaceEditorWindow extends SpaceEditorItemBase {
  // 改组中打开的节点
  private readonly _members;
  // 该组中激活的标签
  private readonly _member;
  private _editor: CodeEditor | null = null;

  get editor() {
    return this._editor;
  }
  set editor(editor) {
    this._editor = editor;
    this.review(this._member().view);
  }
  get member(): SpaceEditorMember {
    return this._member();
  }
  get members(): SpaceEditorMember[] {
    return this._members();
  }

  constructor(
    public readonly id: number,
    initial: SpaceEditorMember[],
  ) {
    super();
    this._members = signal<SpaceEditorMember[]>(initial);
    this._member = signal<SpaceEditorMember>(initial[0]);
  }

  dispose() {
    for (const member of this._members()) {
      member.dispose();
    }
  }

  select(index: number) {
    const members = this._members();
    const member = members[math.clamp(index, 0, members.length)];
    this._member.set(member);
    return member;
  }

  delete(members: SpaceEditorMember[]) {
    const remains: SpaceEditorMember[] = [];
    const deletes = new Set(members);
    for (const member of this._members()) {
      if (deletes.has(member)) member.dispose();
      else remains.push(member);
    }
    this._members.set(remains);
    if (!remains.length) {
      this._layout?.delete(this);
    } else if (deletes.has(this._member())) {
      this._member.set(remains[0]);
    }
  }

  insert(values: SpaceEditorMember[], position?: number) {
    const targets = [...this._members()];
    const i = math.clamp(position ?? targets.length, 0, targets.length);
    const exists = new Set(targets.map((u) => u.node));
    const members: SpaceEditorMember[] = [];
    for (const u of values) {
      if (exists.has(u.node)) {
        u.dispose();
        continue;
      }
      exists.add(u.node);
      members.push(u);
    }
    if (members.length) {
      targets.splice(i, 0, ...members);
      this._members.set(targets);
      this._member.set(members[0]);
    }
  }

  move(
    target: SpaceEditorWindow,
    members: SpaceEditorMember[],
    position?: number,
  ) {
    const hash = new Set(members);
    let index = this._members().length;
    const { origins, targets } = array.separate(this._members(), (t, i) => {
      const result = hash.has(t);
      if (result && position && i < position) index--;
      return result;
    });

    if (target === this) {
      // window 相同，只做排序
      const i = math.clamp(index, 0, origins.length);
      origins.splice(i, 0, ...targets);
      this._members.set(origins);
    } else {
      this._members.set(origins);
      target.insert(targets, position);
      if (!origins.length) {
        this._layout?.delete(this);
      }
    }
  }

  review(view: SpaceEditorMemberView | null) {
    if (!this._editor) return;

    if (view) {
      const options = view.field.options(view.item);
      this._editor.updateOptions(options);
      this._editor.setModel(view.model);
    } else {
      this._editor.setModel(null);
    }
  }

  // 计算所有标签的名称
  readonly names = computed(() => {
    interface NameEntry {
      parts: string[];
      member: SpaceEditorMember;
    }
    const result: Record<string, string> = {};
    resolve(
      this._members().map((u) => ({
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

  getName(member: SpaceEditorMember) {
    return this.names()[member.node.path];
  }
}

/**
 * 布局状态结构，不算信号元素
 */
export class SpaceEditorLayout extends SpaceEditorItemBase {
  protected readonly _items = signal<SpaceEditorItem[]>([]);
  protected readonly _sizes = signal<number[]>([]);
  get sizes() {
    return this._sizes();
  }
  set sizes(sizes) {
    this._sizes.set(sizes);
  }
  get items() {
    return this._items();
  }
  constructor(public readonly direction: SpaceDirection = 'horizontal') {
    super();
  }
  dispose() {}
  insert(item: SpaceEditorItem, position: number) {
    if (item.layout === this) return;
    if (item.layout)
      item.layout._items.update((u) => u.filter((u) => u !== item));
    item._layout = this;

    const items = [...this._items()];
    const i = math.clamp(position, 0, items.length);
    items.splice(i, 0, item);
    this._items.set(items);
  }

  delete(item: SpaceEditorItem) {
    const items = [...this._items()];
    const index = items.findIndex((u) => u === item);
    if (index < 0) return;
    items.splice(index, 1);
    this._items.set(items);
    item._layout = undefined;
    item.dispose();
    if (!items.length) {
      this._layout?.delete(this);
    }
  }

  validate() {
    for (const item of this._items()) {
      if (item instanceof SpaceEditorLayout) {
        item.validate();
      } else {
        const members = item.members.filter((u) => u.node.state === 'delete');
        if (members.length) {
          item.delete(members);
        }
      }
    }
  }

  firstWindow(): SpaceEditorWindow | null {
    for (const item of this._items()) {
      if (item instanceof SpaceEditorWindow) return item;
      const window = item.firstWindow();
      if (window) return window;
    }
    return null;
  }
}

export type SpaceEditorItem = SpaceEditorWindow | SpaceEditorLayout;

/**
 * 可单独编辑的属性
 */
export interface SpaceEditorField<T = any> {
  name: string;
  options: (item: SpaceItem<T>) => EditorOptions;
}

export class SpaceEditorMemberView {
  readonly accessor;

  constructor(
    public readonly model: TextModel,
    public readonly item: SpaceItem,
    public readonly key: string,
    public readonly field: SpaceEditorField,
  ) {
    this.accessor = createAccessor(item, key);
  }
}

export interface ItemTypeDescriptor<T = any> {
  // 显示名称
  name: string;
  fields: Record<string, SpaceEditorField<T>>;
  // 默认值
  default: T;
  component: Type<unknown>;
}
