import { RouteConfigureContext } from '@/generals/web/router.js';

import { UnsignedGuard } from '../auth/web/signin/guard.js';
import { SignInPage } from '../auth/web/signin/page.js';
import { SignUpPage } from '../auth/web/signup/page.js';
import { RoleManagePage } from '../roles/web/manage/page.js';
import { UserManagePage } from '../users/web/manage/page.js';
import { PersonalInfoComponent } from '../users/web/personal/info.js';

export default function (context: RouteConfigureContext) {
  context.root.push(
    {
      path: 'sign-in',
      component: SignInPage,
      canActivate: [UnsignedGuard],
    },
    {
      path: 'sign-up',
      component: SignUpPage,
    },
  );
  context.console.children?.push(
    {
      path: 'role',
      component: RoleManagePage,
    },
    {
      path: 'user',
      component: UserManagePage,
    },
  );
  context.personal.children?.push({
    path: '',
    component: PersonalInfoComponent,
  });
}
