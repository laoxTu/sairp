import { MegaMenuItem } from 'primeng/api';

import { Registerable } from '../registry/types.js';

export interface MenuConfigureContext {
  items: MegaMenuItem[];
}

export interface MenuContributor extends Registerable {
  configureMain?: (context: MenuConfigureContext) => void | Promise<void>;
  configureConsole?: (context: MenuConfigureContext) => void | Promise<void>;
}
