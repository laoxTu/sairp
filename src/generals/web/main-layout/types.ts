import { MegaMenuItem } from 'primeng/api';

import { Registerable } from '../registry/types.js';

export interface MainMenuConfigureContext {
  items: MegaMenuItem[];
}

export interface MainMenuContributor extends Registerable {
  configure(context: MainMenuConfigureContext): void | Promise<void>;
}
