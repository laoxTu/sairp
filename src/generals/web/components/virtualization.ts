import { signal } from '@angular/core';

import { PagedRequest, PagedResult } from '@/generals/dtos.js';

import { ComponentBase } from './base.js';

interface LazyEvent {
  first: number;
  last: number;
}

export class Virtualization<T, Q extends PagedRequest> {
  private _items: (T | null | undefined)[] = [];
  private readonly _pager;
  private _loading = 0;
  loadLazyTimeout: any;

  constructor(
    private component: ComponentBase,
    private fetch: (params: Q) => Promise<PagedResult<T>>,
    initial?: Omit<Q, 'skip' | 'count'>,
  ) {
    this._pager = signal(initial ?? {});
    void this.load();
  }

  get total() {
    return this._items.length;
  }

  get loading() {
    return this._loading > 0;
  }

  get items() {
    return this._items;
  }

  lazy(event: LazyEvent) {
    void this.load(event.first, event.last);
  }

  async load(start: number = 0, end: number = 20) {
    const items = this._items;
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
    this._loading++;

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

      await this.component.handle(error);
    } finally {
      this._loading--;
      this.component.refresh();
    }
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

    this._items = [];
    void this.load();
  }
}
