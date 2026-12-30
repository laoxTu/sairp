import { MainHomePage } from '@/generals/web/layouts/main-home.js';
import { MainLayout } from '@/generals/web/layouts/main-layout.js';
import { AdminGrad, AuthGrad } from '@/identities/auth/web/guard.js';
import { PersonalLayout } from '@/identities/users/web/personal/layout.js';

import { ConsoleDashboardPage } from './layouts/console-dashboard.js';
import { ConsoleLayout } from './layouts/console-layout.js';
import { RouteConfigureContext } from './router.js';

export default function (ctx: RouteConfigureContext) {
  ctx.main = {
    path: '',
    component: MainLayout,
    children: [{ path: '', component: MainHomePage }],
  };
  ctx.console = {
    path: 'console',
    component: ConsoleLayout,
    children: [
      {
        path: '',
        component: ConsoleDashboardPage,
      },
    ],
    canActivate: [AdminGrad],
  };

  ctx.personal = {
    path: 'personal',
    component: PersonalLayout,
    children: [],
    canActivate: [AuthGrad],
  };
  ctx.root.push(ctx.main, ctx.console, ctx.personal);
}
