import {
  GeneralConsoleMenuContributor,
  GeneralMenuContributor,
} from './menu.ts';
import { Provider, register } from './registry.ts';

import { consoleMenus, mainMenus } from './index.ts';

export default function (): Provider[] {
  return [
    register(mainMenus, GeneralMenuContributor),
    register(consoleMenus, GeneralConsoleMenuContributor),
  ];
}
