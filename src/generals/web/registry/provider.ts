import { inject, InjectionToken } from '@angular/core';

import { graph } from '../../utils.js';

import { Registerable } from './types.js';

export abstract class Registry<T extends Registerable> {
  protected constructor(token: InjectionToken<T[]>) {
    const map = new Map<string, T>();

    for (const registrar of inject(token, {
      optional: true,
    }) ?? []) {
      map.set(registrar.key, registrar);
    }

    this.registrars = map;
  }
  protected readonly registrars: ReadonlyMap<string, T>;
  private _sorted?: readonly T[];
  protected get sorted() {
    return (this._sorted ??= graph.list.sort(
      [...this.registrars.values()].sort(
        (a, b) => (a.sequence ?? 0) - (b.sequence ?? 0),
      ),
      (u) => u.key,
      (u) => u.dependencies,
    ));
  }
}
