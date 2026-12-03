import { AdminGrad } from '@/identities/auth/web/guard.js';

import { BlankLayout } from './blank-layout.js';
import { ConsoleLayout } from './console-layout/comp.js';
import { ConsoleHomePage } from './console-layout/home.js';
import { MainLayout } from './main-layout/comp.js';
import { HomePage } from './main-layout/home.js';
import { RouteConfigureContext } from './router.js';
import { SignLayout } from './sign-layout/comp.js';

export default function (ctx: RouteConfigureContext) {
  ctx.layouts.main = {
    path: '',
    component: MainLayout,
    children: [{ path: '', component: HomePage }],
  };
  ctx.layouts.sign = { path: 'auth', component: SignLayout, children: [] };
  ctx.layouts.blank = { path: 'ex', component: BlankLayout, children: [] };
  ctx.layouts.console = {
    path: 'console',
    component: ConsoleLayout,
    children: [
      {
        path: '',
        component: ConsoleHomePage,
      },
    ],
    canActivate: [AdminGrad],
  };
}
