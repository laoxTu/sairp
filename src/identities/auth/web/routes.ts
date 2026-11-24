import { Routes } from '@angular/router';

import { SigninGuard, SignInPage } from './signin/index.ts';

export default [
  { path: 'signin', component: SignInPage, canActivate: [SigninGuard] },
] as Routes;
