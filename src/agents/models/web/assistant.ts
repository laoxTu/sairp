import { Injectable, InjectionToken, Type } from '@angular/core';

import { MenuContributor } from '@/generals/web/layouts/types.js';
import { Registry } from '@/generals/web/registry/provider.js';
import { Registerable } from '@/generals/web/registry/types.js';

export interface Assistant {
  component: Type<unknown>;
}

export const assistantConfigurators = new InjectionToken<MenuContributor[]>(
  'assistant_configurator',
);

export interface AssistantProviderContext {
  providers: Map<string, Assistant>;
}

export interface AssistantContributor extends Registerable {
  configure(context: AssistantProviderContext): void | Promise<void>;
}
// TODO 两个ai的前端
@Injectable({ providedIn: 'root' })
export class AssistantProvider extends Registry<AssistantContributor> {
  private _context?: Promise<AssistantProviderContext>;
  constructor() {
    super(assistantConfigurators);
  }

  get context() {
    return (this._context ??= (async () => {
      const context: AssistantProviderContext = {
        providers: new Map<string, Assistant>(),
      };
      for (const configurator of this.sorted) {
        await configurator.configure(context);
      }
      return context;
    })());
  }
}
