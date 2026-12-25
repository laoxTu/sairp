import { computed, signal } from '@angular/core';

import { PagedRequest, PagedResult } from '@/generals/dtos.js';

interface LazyEvent {
  first: number;
  last: number;
}

export class Virtualization<T, Q extends PagedRequest> {
  readonly items = signal<(T | null | undefined)[]>([]);
  private readonly _pager;
  private readonly _loading = signal(0);

  constructor(
    private fetch: (params: Q) => Promise<PagedResult<T>>,
    initial?: Omit<Q, 'skip' | 'count'>,
  ) {
    this._pager = signal(initial ?? {});
    void this.load();
  }

  readonly total = computed(() => this.items().length);
  readonly loading = computed(() => this._loading() > 0);

  lazy(event: LazyEvent) {
    void this.load(event.first, event.last);
  }

  async load(start: number = 0, end: number = 20) {
    const items = this.items().slice();
    while (start < end && items[start] !== undefined) {
      start++;
    }
    while (start < end && items[end - 1] !== undefined) {
      end--;
    }
    if (start >= end) return;

    for (let i = start; i < end; i++) {
      items[i] = null;
    }
    this._loading.update((u) => u++);

    try {
      const result = await this.fetch({
        ...this._pager(),
        skip: start,
        count: end - start,
      } as Q);

      items.length = result.total;

      result.items.forEach((item, i) => {
        items[start + i] = item;
      });
    } catch (error) {
      // 恢复请求失败的占位符
      for (let i = start; i < end; i++) {
        items[i] = undefined;
      }

      console.error(error);
    } finally {
      this.items.set(items);
      this._loading.update((u) => u--);
    }
  }

  item(item: unknown): T | undefined | null {
    if (typeof item === 'number') {
      return this.items()[item];
    }
    return item as T;
  }

  /**
   * 更新查询参数并清空缓存。
   * 不支持 reset 参数，任何查询条件变化都会重新加载数据。
   */
  update(params: Partial<Q>) {
    this._pager.update((state) => ({
      ...state,
      ...params,
    }));

    this.refresh();
  }

  refresh() {
    this.items.set([]);
    void this.load();
  }
}
