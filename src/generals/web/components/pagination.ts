import { resource, signal, WritableSignal } from '@angular/core';

import { PagedRequest, PagedResult } from '@/generals/dtos.js';

import { ComponentBase } from './base.js';

export class Pagination<T, Q extends PagedRequest> {
  private readonly _pager: WritableSignal<Q>;
  private readonly _state;

  constructor(
    private readonly component: ComponentBase,
    fetch: (params: Q) => Promise<PagedResult<T>>,
    initial?: Q,
  ) {
    this._pager = signal(initial ?? ({ count: 20, skip: 0 } as Q));
    this._state = resource({
      params: () => this._pager(),
      loader: async ({ params }) => {
        try {
          return await fetch(params);
        } catch (error) {
          await this.component.handle(error);
          throw error;
        }
      },
    });
  }

  get items() {
    return this._state.value()?.items ?? [];
  }
  get total() {
    return this._state.value()?.total ?? 0;
  }

  get skip() {
    return this._pager().skip;
  }

  // 普通属性式 API
  get page() {
    return this._pager().skip / this._pager().count;
  }
  set page(page) {
    this._pager.update((state) => ({
      ...state,
      skip: page * state.count,
    }));
  }
  get count() {
    return this._pager().count;
  }
  set count(count) {
    this._pager.update((state) => ({
      ...state,
      count,
      skip: 0,
    }));
  }
  get pages() {
    return Math.ceil(this.total / this.count);
  }
  get max() {
    return Math.max(0, this.pages - 1);
  }
  update(params: Partial<Q>, reset = true) {
    this._pager.update((state) => ({
      ...state,
      ...params,
      skip: reset ? (params.skip ?? 0) : (params.skip ?? state.skip),
    }));
  }

  refresh() {
    this._state.reload();
  }
}
