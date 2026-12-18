import { computed, signal } from '@angular/core';
import { v7 } from 'uuid';

import { array } from '@/generals/utils.js';
import {
  SpaceDirection,
  SpaceItem,
  SpaceTreeMember,
} from '@/spaces/web/trees/types.js';

/**
 * 编辑器标签页状态
 */
export class SpaceEditorMember {
  // 该元素激活的标签，里面可能有属性编辑器或文本编辑器
  readonly active = signal<string | undefined>(undefined);
  readonly field = computed(() => {
    const field = this.active();
    return field && this.item.fields()[field] ? field : undefined;
  });

  private constructor(
    public readonly item: SpaceItem,
    public readonly node: SpaceTreeMember,
  ) {}

  select(index?: number) {
    const fields = this.item.views();
    const value =
      index !== undefined && fields.length
        ? array.select(fields, index)
        : undefined;
    this.active.set(value);
    console.debug('select', value);
    return value;
  }

  static async create(node: SpaceTreeMember) {
    return new SpaceEditorMember(await node.value, node);
  }
}

/**
 * 编辑器窗口状态
 */
export class SpaceEditorWindow {
  readonly id = v7();
  // 改组中打开的节点
  readonly members = signal<SpaceEditorMember[]>([]);
  // 该组中激活的标签
  readonly member = signal<SpaceEditorMember | undefined>(undefined);
  layout?: SpaceEditorLayout;

  /**
   * 根据移动列表，重新计算成员
   */
  async retrace(
    dict: Record<string, SpaceTreeMember>,
    factory: (node: SpaceTreeMember) => Promise<SpaceEditorMember>,
  ): Promise<void> {
    console.debug(`retrace`, this);
    const list = [...this.members()];
    const member = this.member();
    let changed = false;
    for (let i = 0; i < list.length; i++) {
      const origin = list[i];
      const node = dict[origin.node.path];
      if (!node) continue;
      console.debug(`retrace`, origin.node, node);
      const target = await factory(node);
      list[i] = target;
      changed = true;
      if (member === origin) {
        this.member.set(target);
      }
      target.active.set(origin.active());
    }
    if (changed) this.members.set(list);
  }

  select(index: number) {
    const member = array.select(this.members(), index);
    this.member.set(member);
    return member;
  }

  delete(predicate: (t: SpaceEditorMember, i: number) => boolean) {
    const member = this.member();
    const members: SpaceEditorMember[] = this.members();
    const remains: SpaceEditorMember[] = members.filter(
      (v, i) => !predicate(v, i),
    );
    if (members.length === remains.length) return false;
    this.members.set(remains);
    if (!remains.some((u) => u === member)) {
      this.select(0);
    }
    if (!remains.length) {
      this.layout?.delete((u) => u === this);
    }
    return true;
  }

  insert(values: SpaceEditorMember[], position?: number) {
    const targets = [...this.members()];
    const hash = new Set(targets.map((u) => u.node.path));
    values = values.filter((u) => !hash.has(u.node.path));
    this.members.set(array.insert(targets, values, position));
    if (values.length) {
      this.member.set(values[0]);
    }
  }

  /**
   * 移动成员节点到目标位置
   */
  moveto(
    window: SpaceEditorWindow,
    predicate: (t: SpaceEditorMember, i: number) => boolean,
    position?: number,
  ) {
    // 源，需要
    const targets = [...window.members()];
    position ??= targets.length;
    // 记录目标位置，如果窗口一致，则需要此值
    let index = position;
    const { origins, targets: moves } = array.separate(
      this.members(),
      (u, i) => {
        const b = predicate(u, i);
        if (i < position && b) index--;
        return b;
      },
    );

    if (window === this) {
      // 原地排序, 无额外操作，直接设置
      origins.splice(index, 0, ...moves);
      window.members.set(origins);
    } else {
      // 先删除原来的，再设置目标
      targets.splice(position, 0, ...moves);
      window.members.set(targets);
      this.members.set(origins);
      if (!origins.length) {
        this.layout?.delete((u) => u === this);
      }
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
      this.members().map((u) => ({
        parts: u.node.path.split('/'),
        member: u,
      })),
    );

    console.debug(`name`, result);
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
        `${entry.member.node.name} ${entry.parts.slice(-Math.max(1, depth), -1).join('/')}`;
    }
  });
}

/**
 * 布局状态结构，不算信号元素
 */
export class SpaceEditorLayout {
  readonly items = signal<SpaceEditorItem[]>([]);
  sizes: number[] = [];
  layout?: SpaceEditorLayout;
  constructor(public readonly direction: SpaceDirection) {}

  createWindow(
    direction?: SpaceDirection,
    before?: boolean,
    position?: number,
  ) {
    direction ??= this.direction;
    const window = new SpaceEditorWindow();
    if (position === undefined) {
      this.insert([window]);
    } else {
      const items = this.items();
      const item = items.at(position);
      if (item instanceof SpaceEditorWindow) {
        if (direction === this.direction) {
          this.insert([window], before ? position : position + 1);
        } else {
          const layout = new SpaceEditorLayout(direction);
          this.insert([layout], position);
          this.delete((u) => u === item);
          layout.insert(before ? [window, item] : [item, window]);
        }
      } else {
        console.debug(this, direction, before, position);
        // 不是window，不能随便修改布局，防止错乱，直接报错提修改
        throw new Error('create window should use a window position');
      }
    }

    return window;
  }

  insert(values: SpaceEditorItem[], position?: number) {
    for (const value of values) {
      if (value.layout) {
        throw new Error('item already in a layout');
      }
      value.layout = this;
    }
    this.items.set(array.insert([...this.items()], values, position));
  }

  delete(predicate: (t: SpaceEditorItem, i: number) => boolean) {
    const origins = this.items();
    const targets = origins.filter((u, i) => {
      if (predicate(u, i)) {
        u.layout = undefined;
        return false;
      }
      return true;
    });
    if (targets.length === origins.length) return false;
    this.items.set(targets);
    if (targets.length === 0) {
      this.layout?.delete((u) => u === this);
    }
    this.compact();
    return true;
  }

  /**
   * 这里是子集仅剩一个 window时，可能会与父级合并
   * 父级与本级的排列一定是互斥的，所以window作为
   * 元素直接插入到目标位置
   */
  compact() {
    const items = this.items();
    if (items.length !== 1) return false;
    const layout = this.layout;
    const target = items[0];
    if (target instanceof SpaceEditorWindow && layout) {
      const results = [...layout.items()];
      const index = results.indexOf(this);
      if (index < 0) return false;
      // 处理move
      results.splice(index, 1, target);
      layout.items.set(results);
      target.layout = layout;
      layout.compact();
    }
    return true;
  }

  firstWindow(): SpaceEditorWindow | null {
    for (const item of this.items()) {
      if (item instanceof SpaceEditorWindow) return item;
      const window = item.firstWindow();
      if (window) return window;
    }
    return null;
  }
}

export type SpaceEditorItem = SpaceEditorWindow | SpaceEditorLayout;
