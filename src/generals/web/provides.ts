import { menuConfigurators } from '@g/web/providers.js';

import { GeneralMenuContributor } from './menu.js';
import { Provider, register } from './registry/types.js';

export default function (): Provider[] {
  return [register(menuConfigurators, GeneralMenuContributor)];
}
