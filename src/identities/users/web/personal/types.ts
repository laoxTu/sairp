import { MegaMenuItem, MenuItem } from 'primeng/api';

import { Registerable } from '@/generals/web/registry/types.js';

export interface PersonalMenuConfigureContext {
  items: MenuItem[];
}
export interface PersonalInfoConfigureContext {
  items: MegaMenuItem[];
}

export interface PersonalContributor extends Registerable {
  configureMenu?: (
    context: PersonalMenuConfigureContext,
  ) => void | Promise<void>;
  configureInfo?: (
    context: PersonalInfoConfigureContext,
  ) => void | Promise<void>;
}
