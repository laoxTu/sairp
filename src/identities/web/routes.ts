import { RouteConfigureContext } from '@/generals/web/index.js';

import { SigninGuard, SignInPage } from '../auth/web/signin/index.ts';
import { SignUpPage } from '../auth/web/signup/index.ts';
import { RoleManagePage } from '../roles/web/manage/index.ts';
import { UserManagePage } from '../users/web/manage/index.ts';

export default function (context: RouteConfigureContext) {
  context.layouts.sign.children?.push(
    {
      path: 'signin',
      component: SignInPage,
      canActivate: [SigninGuard],
    },
    {
      path: 'signup',
      component: SignUpPage,
    },
  );
  context.layouts.console.children?.push(
    {
      path: 'role',
      component: RoleManagePage,
    },
    {
      path: 'user',
      component: UserManagePage,
    },
  );
}
