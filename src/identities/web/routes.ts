import { RouteConfigureContext } from '@/generals/web/router.js';

import { SigninGuard } from '../auth/web/signin/guard.js';
import { SignInPage } from '../auth/web/signin/page.js';
import { SignUpPage } from '../auth/web/signup/page.js';
import { RoleManagePage } from '../roles/web/manage/page.js';
import { UserManagePage } from '../users/web/manage/page.js';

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
