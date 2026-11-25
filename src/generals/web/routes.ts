import { AdminGrad } from '@/identities/auth/web/guard.js';

import { ConsoleHomePage, HomePage } from '../../generals/web/home/index.ts';

import { BlankLayout } from './blank-layout.ts';
import { ConsoleLayout } from './console-layout/index.ts';
import { MainLayout } from './main-layout/index.ts';
import { SignLayout } from './sign-layout/index.ts';

import { RouteConfigureContext } from './index.ts';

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
