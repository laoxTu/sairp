import { Injectable } from '@angular/core';
import {
  ActivatedRouteSnapshot,
  CanActivate,
  Router,
  RouterStateSnapshot,
} from '@angular/router';

import { admin } from '@/identities/permission.js';

import { AuthService } from './auth.service.js';

// 未登录的人员无法访问，直接跳转登录页
@Injectable({ providedIn: 'root' })
export class AuthGrad implements CanActivate {
  constructor(
    private authService: AuthService,
    private router: Router,
  ) {}

  async canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot) {
    if (await this.authService.currentUserAsync()) {
      return true;
    }
    return this.router.createUrlTree(['/auth/signin'], {
      queryParams: {
        source: state.url,
      },
    });
  }
}

// 未登录的人员无法访问，直接跳转登录页
@Injectable({ providedIn: 'root' })
export class AdminGrad implements CanActivate {
  constructor(
    private authService: AuthService,
    private router: Router,
  ) {}

  async canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot) {
    const user = await this.authService.currentUserAsync();
    if (user && user.grants.has(admin)) {
      return true;
    }
    return this.router.createUrlTree(['/'], {
      queryParams: {
        source: state.url,
      },
    });
  }
}
