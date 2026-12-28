import { identities } from '@/identities/web/i18n.js';
import {
  PermissionConfigureContext,
  PermissionContributor,
} from '@g/web/types.js';

export class IdentityPermissionContributor implements PermissionContributor {
  key = 'identity';
  configure(context: PermissionConfigureContext) {
    context.permissions['admin'] = {
      name: identities.dict.admin,
      items: [
        {
          name: identities.dict.admin,
          code: 'admin',
        },
      ],
    };
  }
}
