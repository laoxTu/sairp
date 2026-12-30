import { Provider, register } from '@/generals/web/registry/types.js';
import {
  menuConfigurators,
  permissions,
  personalConfigurators,
} from '@g/web/providers.js';

import { IdentityMenuContributor } from './menu.js';
import { IdentityPermissionContributor } from './permission.js';
import { IdentityPersonalContributor } from './personal.js';

export default function (): Provider[] {
  return [
    register(menuConfigurators, IdentityMenuContributor),
    register(permissions, IdentityPermissionContributor),
    register(personalConfigurators, IdentityPersonalContributor),
  ];
}
