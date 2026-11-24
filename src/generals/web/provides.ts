import { GeneralMenuContributor } from './menu.ts';
import { menus } from './menus/provider.ts';
import { Provider, register } from './registry.ts';

export default function (): Provider[] {
  return [register(menus, GeneralMenuContributor)];
}
