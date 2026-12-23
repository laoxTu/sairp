import {
  PermissionConfigureContext,
  PermissionContributor,
} from '@g/web/types.js';

export class IdentityPermissionContributor implements PermissionContributor {
  key = 'identity';
  configure(context: PermissionConfigureContext) {
    context.permissions['admin'] = {
      name: $localize`:@@admin:管理员`,
      items: [
        {
          name: $localize`:@@admin:管理员`,
          code: 'admin',
        },
      ],
    };
  }
}
