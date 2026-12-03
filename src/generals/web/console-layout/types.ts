import { MegaMenuItem } from 'primeng/api';

import { Registerable } from '../registry/types.js';

export interface ConsoleMenuConfigureContext {
  items: MegaMenuItem[];
}

export interface ConsoleMenuContributor extends Registerable {
  configure(context: ConsoleMenuConfigureContext): void | Promise<void>;
}
