import {
  PermissionConfigureContext,
  PermissionContributor,
} from '../roles/web/permissions/index.ts';

export class IdentityPermissionContributor implements PermissionContributor {
  key = 'identity';
  configure(context: PermissionConfigureContext) {
    context.permissions['admin'] = {
      name: $localize`管理员`,
      items: [
        {
          name: $localize`超级管理员`,
          code: 'admin',
        },
      ],
    };
  }
}
