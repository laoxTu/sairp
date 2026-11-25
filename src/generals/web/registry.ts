import {
  Provider as AngularProvider,
  EnvironmentProviders,
  inject,
  InjectionToken,
  Type,
} from '@angular/core';

import { graph } from '../index.ts';

export interface Registerable {
  readonly key: string;
  readonly sequence?: number;
  readonly dependencies?: readonly string[];
}

export type Provider = EnvironmentProviders | AngularProvider;

export function register<T extends Registerable>(
  token: InjectionToken<T[]>,
  registrar: Type<T>,
): Provider {
  return {
    provide: token,
    useClass: registrar,
    multi: true,
  };
}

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
