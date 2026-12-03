import { consoleMenus, mainMenus } from '@g/web/providers.js';

import {
  GeneralConsoleMenuContributor,
  GeneralMenuContributor,
} from './menu.js';
import { Provider, register } from './registry/types.js';

export default function (): Provider[] {
  return [
    register(mainMenus, GeneralMenuContributor),
    register(consoleMenus, GeneralConsoleMenuContributor),
  ];
}
